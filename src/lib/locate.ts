// Finds the assembly seat that contains a GPS position, using the same projected outlines as the
// 3D map. Runs in the browser; the position never leaves the device.
import { geoMercator } from "d3-geo";
import map3d from "@/data/up/map3d.json";

type Ring = number[][];
const data = map3d as unknown as {
  seats: { no: number; polys: Ring[][] }[];
  proj: { scale: number; translate: [number, number] };
};
const projection = geoMercator().scale(data.proj.scale).translate(data.proj.translate);

function inRing([x, y]: number[], ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The seat number at a longitude and latitude, or null when the point is outside Uttar Pradesh. */
export function seatAt(lon: number, lat: number): number | null {
  const p = projection([lon, lat]);
  if (!p) return null;
  for (const s of data.seats)
    for (const [outer, ...holes] of s.polys) if (inRing(p, outer) && !holes.some((h) => inRing(p, h))) return s.no;
  return null;
}

const KEY = "up2027:my-seat";
export const getMySeat = () => (typeof localStorage === "undefined" ? null : localStorage.getItem(KEY));
export const setMySeat = (slug: string) => {
  localStorage.setItem(KEY, slug);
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
