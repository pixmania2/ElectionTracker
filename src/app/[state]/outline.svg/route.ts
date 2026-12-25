import { notFound } from "next/navigation";
import { stateParams } from "@/lib/content";
import { getMap } from "@/lib/data";
import { isState } from "@/lib/states";

export const generateStaticParams = stateParams;

/** The state's shape in one flat colour, for the small inset map on every seat page. */
export async function GET(_: Request, { params }: { params: Promise<{ state: string }> }) {
  const { state } = await params;
  if (!isState(state)) notFound();
  const map = getMap(state);
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${map.width} ${map.height}"><path fill="#3a2049" d="${map.seats.map((s) => s.d).join("")}"/></svg>`,
    { headers: { "content-type": "image/svg+xml" } },
  );
}
