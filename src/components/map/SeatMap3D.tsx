"use client";

import { use, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Edges, Html, Line, OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { loadMap3d, type Map3D, type Ring } from "@/lib/map3d";
import { partyColor } from "@/lib/parties";
import { STATES, type StateCode } from "@/lib/states";
import type { SeatSummary } from "@/lib/types";

export type HeightMode = "margin" | "battleground";

// Every state's projected map is 1000 x 760 units; the scene works in units of 100, centred on the state.
const SCALE = 100;
const CX = 500;
const CY = 380;
const MAP_W = 10.4;
const MAP_D = 7.8;
const sx = (x: number) => (x - CX) / SCALE;
const sy = (y: number) => -(y - CY) / SCALE;

function toShapes(polys: Ring[][]) {
  return polys.map(([outer, ...holes]) => {
    const shape = new THREE.Shape(outer.map(([x, y]) => new THREE.Vector2(sx(x), sy(y))));
    shape.holes = holes.map((h) => new THREE.Path(h.map(([x, y]) => new THREE.Vector2(sx(x), sy(y)))));
    return shape;
  });
}

/** Column height in scene units for a seat's winning margin (% of valid votes). */
export function seatHeight(marginPct: number | null, mode: HeightMode) {
  const m = marginPct ?? 0;
  if (mode === "margin") return 0.05 + Math.min(m, 40) * 0.024;
  // Battleground: the closer the contest, the taller the column; anything over 20% stays flat.
  return 0.05 + Math.max(0, 20 - m) * 0.05;
}

type Props = {
  st: StateCode;
  seats: SeatSummary[];
  year: number;
  mode: HeightMode;
  focusParty: string | null;
  hovered: number | null;
  onHover: (no: number | null, x?: number, y?: number) => void;
  onSelect: (no: number) => void;
  reducedMotion: boolean;
  showRivers: boolean;
  showCities: boolean;
  /** Fraction of the canvas width covered by overlay panels on the right; the map shifts left of them. */
  rightInset?: number;
  /** Fraction of the canvas width covered by overlay panels on the left. */
  leftInset?: number;
  /** Touch screen: one finger scrolls the page, two turn and zoom the map. */
  touch?: boolean;
};

export default function SeatMap3D(props: Props) {
  const file = use(loadMap3d(props.st));
  const info = STATES[props.st];
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 14, 12], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={() => props.onHover(null)}
      aria-label={`3D map of ${info.name}'s ${info.seats} assembly constituencies`}
    >
      <hemisphereLight args={["#ffe9c7", "#12081b", 0.75]} />
      <directionalLight position={[-5, 8, 4]} intensity={2.3} color="#fff1dc" />
      <directionalLight position={[6, 3, -5]} intensity={0.7} color="#e2457a" />
      <pointLight position={[0, 2.5, 2]} intensity={6} distance={9} color="#ffb347" />
      <Rig rightInset={props.rightInset ?? 0} leftInset={props.leftInset ?? 0} reducedMotion={props.reducedMotion} touch={props.touch ?? window.matchMedia("(pointer: coarse)").matches} />
      <GroundGlow />
      <Scene {...props} file={file} />
      <Sparkles
        count={props.reducedMotion ? 0 : 90}
        scale={[MAP_W, 2.2, MAP_D]}
        position={[0, 1.3, 0]}
        size={3}
        speed={0.25}
        opacity={0.7}
        color="#ffc861"
        noise={0.6}
      />
    </Canvas>
  );
}

/**
 * Frames the whole state in the canvas at any size, leaving room for overlay panels, and flies
 * in from above on first load.
 */
function Rig({
  rightInset,
  leftInset,
  reducedMotion,
  touch,
}: {
  rightInset: number;
  leftInset: number;
  reducedMotion: boolean;
  touch: boolean;
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useThree((s) => s.size);
  const controls = useRef<OrbitControlsImpl>(null);
  const gl = useThree((s) => s.gl);
  // OrbitControls claims every touch; give vertical swipes back to the page on phones.
  useEffect(() => {
    if (touch) gl.domElement.style.setProperty("touch-action", "pan-y");
  }, [gl, touch]);
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const flying = useRef(!reducedMotion);

  useEffect(() => {
    const usableW = width * (1 - rightInset - leftInset);
    const usableH = height;
    const aspect = usableW / usableH;
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
    // Viewed at this tilt, the state's depth is foreshortened to about 70%.
    const dW = (MAP_W * 1.04) / 2 / Math.tan(hfov / 2);
    const dH = (MAP_D * 0.72) / 2 / Math.tan(vfov / 2);
    // Perspective makes the near edge larger, so a wide view can sit closer than the naive fit.
    // Tall phone screens are fitted by width, with room so the corners are not cut off.
    const d = Math.max(dW, dH) * (aspect > 1.3 ? 0.76 : aspect < 0.8 ? 1.0 : aspect < 0.95 ? 0.9 : 0.92) + 0.4;
    const dir = new THREE.Vector3(0, 0.78, 0.63).normalize();

    // Shift the look-at point so the map centres in the area the overlays leave free.
    const worldPerPx = (2 * d * Math.tan(vfov / 2)) / height;
    const target = new THREE.Vector3((width * (rightInset - leftInset) * worldPerPx) / 2, 0, 0.35);
    goal.current = { pos: target.clone().add(dir.multiplyScalar(d)), target };
    if (!flying.current) {
      camera.position.copy(goal.current.pos);
      controls.current?.target.copy(target);
      controls.current?.update();
    }
  }, [camera, width, height, rightInset, leftInset]);

  useFrame((_, dt) => {
    if (!flying.current || !goal.current) return;
    const k = 1 - Math.exp(-2.2 * dt);
    camera.position.lerp(goal.current.pos, k);
    controls.current?.target.lerp(goal.current.target, k);
    if (camera.position.distanceTo(goal.current.pos) < 0.02) flying.current = false;
  });

  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      minDistance={4}
      maxDistance={30}
      minPolarAngle={0.12}
      maxPolarAngle={1.22}
      enableDamping
      dampingFactor={0.08}
      onStart={() => (flying.current = false)}
      // One finger is left to the page so the map does not trap scrolling; two fingers turn and zoom.
      touches={touch ? { ONE: -1 as unknown as THREE.TOUCH, TWO: THREE.TOUCH.DOLLY_ROTATE } : undefined}
    />
  );
}

/** A warm pool of light under the state, like diyas on the ghats. */
function GroundGlow() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(255,170,60,0.55)");
    grad.addColorStop(0.45, "rgba(226,69,122,0.18)");
    grad.addColorStop(1, "rgba(18,8,27,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
      <planeGeometry args={[MAP_W * 1.7, MAP_D * 1.7]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
}

function Scene({ st, file, seats, year, mode, focusParty, hovered, onHover, onSelect, reducedMotion, showRivers, showCities }: Props & { file: Map3D }) {
  const byNo = useMemo(() => new Map(seats.map((s) => [s.no, s])), [seats]);

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {file.seats.map((s) => {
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
      {showRivers && <Rivers file={file} names={STATES[st].rivers} />}
      {showCities && <Cities file={file} />}
    </group>
  );
}

// Label each main river once, part-way along its longest stretch inside the state.
const riverLabels = (file: Map3D, names: string[]) => names.flatMap((name) => {
  const longest = file.rivers.filter((r) => r.name === name).sort((a, b) => b.line.length - a.line.length)[0];
  if (!longest) return [];
  const [x, y] = longest.line[Math.floor(longest.line.length * 0.62)];
  return [{ name, x, y }];
});

/**
 * The state's main rivers (the first two named are drawn thicker) and their tributaries, drawn as glowing lines that show through
 * the columns, so the river plains stay readable.
 */
function Rivers({ file, names }: { file: Map3D; names: string[] }) {
  const labels = useMemo(() => riverLabels(file, names), [file, names]);
  return (
    <group position={[0, 0, 0.02]}>
      {file.rivers.map((r, i) => {
        const pts = r.line.map(([x, y]) => new THREE.Vector3(sx(x), sy(y), 0));
        const major = names.slice(0, 2).includes(r.name);
        return (
          <group key={i}>
            <Line points={pts} color="#5fd4e6" lineWidth={major ? 9 : 6} transparent opacity={0.16} depthTest={false} renderOrder={10} />
            <Line points={pts} color="#bff3fb" lineWidth={major ? 2.2 : 1.4} transparent opacity={0.95} depthTest={false} renderOrder={11} />
          </group>
        );
      })}
      {labels.map(({ name, x, y }) => (
        <Html key={name} position={[sx(x), sy(y), 0.2]} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <span className="whitespace-nowrap font-deva text-[11px] italic tracking-wide text-ganga/90 [text-shadow:0_1px_6px_#12081b]">
            {name}
          </span>
        </Html>
      ))}
    </group>
  );
}

function Cities({ file }: { file: Map3D }) {
  const narrow = useThree((s) => s.size.width) < 640;
  return (
    <>
      {file.cities.filter((c) => !narrow || c.rank === 1).map((c) => (
        <Html key={c.name} position={[sx(c.x), sy(c.y), 1.15]} center zIndexRange={[6, 0]} style={{ pointerEvents: "none" }}>
          <div className="flex flex-col items-center leading-none [text-shadow:0_1px_8px_#12081b,0_0_2px_#12081b]">
            {c.hi && <span className={`font-poster text-voter ${c.rank === 1 ? "text-[15px]" : "text-[12px]"}`}>{c.hi}</span>}
            <span className={`mt-0.5 font-semibold text-fog-100 ${c.rank === 1 ? "text-[11px]" : "text-[10px]"}`}>{c.name}</span>
            <span className="mt-1 h-3 w-px bg-gradient-to-b from-fog-100 to-transparent" />
          </div>
        </Html>
      ))}
    </>
  );
}

const tmpColor = new THREE.Color();
const DIM = new THREE.Color("#2a1639");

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

  // West-to-east rise on first load, after the camera has started its descent.
  const delay = useMemo(() => {
    const xs = polys[0][0].map((p) => p[0]);
    return 0.35 + (xs.reduce((a, b) => a + b, 0) / xs.length / 1000) * 1.1;
  }, [polys]);

  useFrame((state, dt) => {
    const m = mesh.current;
    const mt = mat.current;
    if (!m || !mt) return;
    if (born.current === null) born.current = state.clock.elapsedTime;
    const started = reducedMotion || state.clock.elapsedTime - born.current > delay;
    const target = started ? (hovered ? height + 0.3 : height) : 0.001;
    m.scale.z = reducedMotion ? target : THREE.MathUtils.damp(m.scale.z, target, 6, dt);

    tmpColor.set(color);
    if (dim) tmpColor.copy(DIM);
    if (reducedMotion) mt.color.copy(tmpColor);
    else mt.color.lerp(tmpColor, 1 - Math.exp(-8 * dt));
    mt.emissive.copy(mt.color);
    mt.emissiveIntensity = THREE.MathUtils.damp(mt.emissiveIntensity, hovered ? 0.7 : dim ? 0 : 0.16, 10, dt);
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
      <meshStandardMaterial ref={mat} color={color} roughness={0.5} metalness={0.08} />
      <Edges threshold={20} color="#12081b" />
    </mesh>
  );
}
