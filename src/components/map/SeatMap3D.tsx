"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Edges, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import map3d from "@/data/up/map3d.json";
import { partyColor } from "@/lib/parties";
import type { SeatSummary } from "@/lib/types";

export type HeightMode = "margin" | "battleground";

type Ring = number[][];
type Seat3D = { no: number; polys: Ring[][] };

// The projected map is 1000 x 760 units; the scene works in units of 100.
const SCALE = 100;
const CX = 500;
const CY = 380;

function toShapes(polys: Ring[][]) {
  return polys.map(([outer, ...holes]) => {
    const shape = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2((x - CX) / SCALE, -(y - CY) / SCALE)));
    shape.holes = holes.map((h) => new THREE.Path(h.map(([x, y]) => new THREE.Vector2((x - CX) / SCALE, -(y - CY) / SCALE))));
    return shape;
  });
}

/** Column height in scene units for a seat's winning margin (% of valid votes). */
export function seatHeight(marginPct: number | null, mode: HeightMode) {
  const m = marginPct ?? 0;
  if (mode === "margin") return 0.04 + Math.min(m, 40) * 0.02;
  // Battleground: the closer the contest, the taller the column; anything over 20% stays flat.
  return 0.04 + Math.max(0, 20 - m) * 0.045;
}

type Props = {
  seats: SeatSummary[];
  year: number;
  mode: HeightMode;
  focusParty: string | null;
  hovered: number | null;
  onHover: (no: number | null, x?: number, y?: number) => void;
  onSelect: (no: number) => void;
  reducedMotion: boolean;
};

export default function SeatMap3D(props: Props) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 8.6, 7.4], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => props.onHover(null)}
      aria-label="3D map of Uttar Pradesh's 403 assembly constituencies"
    >
      <hemisphereLight args={["#dfe6ff", "#0a1120", 0.7]} />
      <directionalLight position={[-5, 8, 4]} intensity={2.2} />
      <directionalLight position={[5, 4, -6]} intensity={0.45} color="#b9a6ff" />
      <FitCamera />
      <Scene {...props} />
      <OrbitControls
        enablePan={false}
        minDistance={5}
        maxDistance={26}
        minPolarAngle={0.15}
        maxPolarAngle={1.25}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  );
}

/** The state is wide; on narrow screens pull the camera back so all of it stays in frame. */
function FitCamera() {
  const camera = useThree((s) => s.camera);
  const { width, height } = useThree((s) => s.size);
  useEffect(() => {
    const aspect = width / height;
    const k = aspect < 1.5 ? Math.min(2, Math.pow(1.5 / aspect, 0.6)) : 1;
    camera.position.set(0, 8.6 * k, 7.4 * k);
    camera.lookAt(0, 0, 0);
  }, [camera, width, height]);
  return null;
}

function Scene({ seats, year, mode, focusParty, hovered, onHover, onSelect, reducedMotion }: Props) {
  const byNo = useMemo(() => new Map(seats.map((s) => [s.no, s])), [seats]);
  const data = map3d as Seat3D[];

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {data.map((s) => {
        const r = byNo.get(s.no)?.results[year];
        const p = r?.party ?? "";
        return (
          <SeatColumn
            key={s.no}
            no={s.no}
            polys={s.polys}
            color={partyColor(p)}
            height={seatHeight(r?.marginPct ?? null, mode)}
            dim={!!focusParty && p !== focusParty}
            hovered={hovered === s.no}
            onHover={onHover}
            onSelect={onSelect}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </group>
  );
}

const tmpColor = new THREE.Color();
const DIM = new THREE.Color("#1a2540");

function SeatColumn({
  no,
  polys,
  color,
  height,
  dim,
  hovered,
  onHover,
  onSelect,
  reducedMotion,
}: {
  no: number;
  polys: Ring[][];
  color: string;
  height: number;
  dim: boolean;
  hovered: boolean;
  onHover: Props["onHover"];
  onSelect: Props["onSelect"];
  reducedMotion: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const born = useRef<number | null>(null);

  const geometry = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(toShapes(polys), { depth: 1, bevelEnabled: false });
    g.computeVertexNormals();
    return g;
  }, [polys]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  // West-to-east rise on first load: each seat waits in proportion to its x position.
  const delay = useMemo(() => {
    const xs = polys[0][0].map((p) => p[0]);
    return (xs.reduce((a, b) => a + b, 0) / xs.length / 1000) * 0.9;
  }, [polys]);

  useFrame((state, dt) => {
    const m = mesh.current;
    const mt = mat.current;
    if (!m || !mt) return;
    if (born.current === null) born.current = state.clock.elapsedTime;
    const started = reducedMotion || state.clock.elapsedTime - born.current > delay;
    const target = started ? (hovered ? height + 0.25 : height) : 0.001;
    m.scale.z = reducedMotion ? target : THREE.MathUtils.damp(m.scale.z, target, 7, dt);

    tmpColor.set(color);
    if (dim) tmpColor.copy(DIM);
    if (reducedMotion) mt.color.copy(tmpColor);
    else mt.color.lerp(tmpColor, 1 - Math.exp(-8 * dt));
    mt.emissive.copy(mt.color);
    mt.emissiveIntensity = THREE.MathUtils.damp(mt.emissiveIntensity, hovered ? 0.55 : 0.12, 10, dt);
  });

  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      scale={[1, 1, 0.001]}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(no, e.nativeEvent.offsetX, e.nativeEvent.offsetY);
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(no);
      }}
    >
      <meshStandardMaterial ref={mat} color={color} roughness={0.55} metalness={0.05} />
      <Edges threshold={20} color="#0a1120" />
    </mesh>
  );
}
