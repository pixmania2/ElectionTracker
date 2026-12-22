import { notFound } from "next/navigation";
import { stateParams } from "@/lib/content";
import { getMap, getSeats } from "@/lib/data";
import { partyColor } from "@/lib/parties";
import { isState } from "@/lib/states";

export const generateStaticParams = stateParams;

/** A state's seats coloured by 2022 winner, as a plain image for the opening page. */
export async function GET(_: Request, { params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  if (!isState(state)) notFound();
  const map = getMap(state);
  const winner = new Map(getSeats(state).map((s) => [s.no, s.elections[2].winner.party]));
  // Maps share one canvas size, so trim each to its own shape.
  const nums = map.seats.map((s) => s.d.match(/-?\d+(?:\.\d+)?/g)!.map(Number));
  const xs = nums.flatMap((n) => n.filter((_, i) => i % 2 === 0));
  const ys = nums.flatMap((n) => n.filter((_, i) => i % 2 === 1));
  const min = (a: number[]) => a.reduce((x, y) => Math.min(x, y));
  const max = (a: number[]) => a.reduce((x, y) => Math.max(x, y));
  const [x0, y0, x1, y1] = [min(xs) - 4, min(ys) - 4, max(xs) + 4, max(ys) + 4];
  const paths = map.seats.map((s) => `<path d="${s.d}" fill="${partyColor(winner.get(s.no)!)}"/>`).join("");
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}"><g stroke="#12081b" stroke-width="0.8">${paths}</g></svg>`,
    { headers: { "content-type": "image/svg+xml" } },
  );
}
