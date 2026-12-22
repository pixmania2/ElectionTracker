// Each state's outlines, rivers and cities for the 3D map, loaded in the browser only when that
// state's map or "Use my location" needs them.
import type { StateCode } from "./states";

export type Ring = number[][];
export type Map3D = {
  seats: { no: number; polys: Ring[][] }[];
  rivers: { name: string; line: number[][] }[];
  cities: { name: string; hi: string; rank: number; x: number; y: number }[];
  proj: { scale: number; translate: [number, number] };
};

const LOADERS: Record<StateCode, () => Promise<{ default: unknown }>> = {
  up: () => import("@/data/up/map3d.json"),
  punjab: () => import("@/data/punjab/map3d.json"),
  uttarakhand: () => import("@/data/uttarakhand/map3d.json"),
  goa: () => import("@/data/goa/map3d.json"),
  manipur: () => import("@/data/manipur/map3d.json"),
};

const loaded = new Map<StateCode, Promise<Map3D>>();

/** The same promise every time for a state, so React's use() can wait on it. */
export function loadMap3d(st: StateCode) {
  let p = loaded.get(st);
  if (!p) {
    p = LOADERS[st]().then((m) => m.default as Map3D);
    loaded.set(st, p);
  }
  return p;
}
