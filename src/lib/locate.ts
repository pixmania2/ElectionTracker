// Finds the assembly seat that contains a GPS position, using the same projected outlines as the
// 3D map. Runs in the browser; the position never leaves the device.
import { geoMercator } from "d3-geo";
import { loadMap3d, type Ring } from "./map3d";
import type { StateCode } from "./states";

function inRing([x, y]: number[], ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The seat number at a longitude and latitude, or null when the point is outside the state. */
export async function seatAt(st: StateCode, lon: number, lat: number): Promise<number | null> {
  const data = await loadMap3d(st);
  const p = geoMercator().scale(data.proj.scale).translate(data.proj.translate)([lon, lat]);
  if (!p) return null;
  for (const s of data.seats)
    for (const [outer, ...holes] of s.polys) if (inRing(p, outer) && !holes.some((h) => inRing(p, h))) return s.no;
  return null;
}

// UP keeps the key it had before the site covered other states, so saved seats survive.
const key = (st: StateCode) => (st === "up" ? "up2027:my-seat" : `siyasat:my-seat:${st}`);
export const getMySeat = (st: StateCode) => (typeof localStorage === "undefined" ? null : localStorage.getItem(key(st)));
export const setMySeat = (st: StateCode, slug: string) => {
  localStorage.setItem(key(st), slug);
  window.dispatchEvent(new Event("my-seat"));
};
export const subscribeMySeat = (cb: () => void) => {
  window.addEventListener("my-seat", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("my-seat", cb);
    window.removeEventListener("storage", cb);
  };
};
