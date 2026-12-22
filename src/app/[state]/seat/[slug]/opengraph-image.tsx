import { ImageResponse } from "next/og";
import { getMap, getSeat, getSeats } from "@/lib/data";
import { FOG, FOG2, GOLD, INK, OG_SIZE, OgFrame, ogFonts } from "@/lib/og";
import { party, partyColor } from "@/lib/parties";
import { regionOf } from "@/lib/content";
import { STATES, type StateCode } from "@/lib/states";

export const alt = "Election results for this assembly seat";
export const size = OG_SIZE;
export const contentType = "image/png";

// Drawn when first asked for. Drawing all 690 while building took most of the build's time.
export default async function Image({ params }: { params: Promise<{ state: StateCode; slug: string }> }) {
  const { state, slug } = await params;
  const st = STATES[state];
  const seat = st && getSeat(state, slug);
  if (!seat) return new Response("Not found", { status: 404 });
  const all = getSeats(state);
  const map = getMap(state);
  const e = seat.elections[2];
  const win = party(e.winner.party);
  const color = partyColor(e.winner.party);

  // Frame the seat's district, as the seat page's locator map does.
  const district = new Set(all.filter((s) => s.district === seat.district).map((s) => s.no));
  const shapes = map.seats.filter((s) => district.has(s.no));
  const xs = shapes.map((s) => s.cx);
  const ys = shapes.map((s) => s.cy);
  const pad = 45;
  let [x0, y0, w, h] = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2];
  if (w < h) [x0, w] = [x0 - (h - w) / 2, h];
  else [y0, h] = [y0 - (w - h) / 2, w];
  const winnerOf = new Map(all.map((s) => [s.no, s.elections[2].winner.party]));
  const near = map.seats.filter((s) => s.cx > x0 - 80 && s.cx < x0 + w + 80 && s.cy > y0 - 80 && s.cy < y0 + h + 80);

  return new ImageResponse(
    (
      <OgFrame accent={color} footer={`${st.name} · seat ${seat.no} of ${st.seats}`}>
        <div style={{ display: "flex", flex: 1, gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", fontSize: 28, color: GOLD, fontWeight: 500 }}>
              {seat.district} district · {regionOf(state, seat.subRegion)?.name ?? st.name}
            </div>
            <div style={{ display: "flex", fontSize: seat.name.length > 16 ? 76 : 96, fontWeight: 800, lineHeight: 1.05, marginTop: 12 }}>{seat.name}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 28, fontSize: 34 }}>
              <div style={{ display: "flex", width: 22, height: 22, borderRadius: 11, background: color }} />
              <div style={{ display: "flex" }}>
                {win.short} won in 2022 by {e.marginPct != null ? `${e.marginPct.toFixed(1)}%` : "–"}
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 26, color: FOG2, marginTop: 8 }}>{e.winner.name}</div>
            <div style={{ display: "flex", gap: 14, marginTop: "auto", marginBottom: 32 }}>
              {seat.elections.map((x) => (
                <div
                  key={x.year}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: "12px 20px",
                    borderRadius: 16,
                    border: `2px solid ${partyColor(x.winner.party)}`,
                    background: `${partyColor(x.winner.party)}22`,
                  }}
                >
                  <div style={{ display: "flex", fontSize: 20, color: FOG2 }}>{x.year}</div>
                  <div style={{ display: "flex", fontSize: 30, fontWeight: 800, color: FOG }}>{party(x.winner.party).short}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", width: 430, height: 430, alignSelf: "center", marginBottom: 32 }}>
            <svg width="430" height="430" viewBox={`${x0} ${y0} ${w} ${h}`}>
              {near.map((s) => (
                <path
                  key={s.no}
                  d={s.d}
                  fill={s.no === seat.no ? color : partyColor(winnerOf.get(s.no)!)}
                  fillOpacity={s.no === seat.no ? 1 : district.has(s.no) ? 0.35 : 0.12}
                  stroke={s.no === seat.no ? FOG : INK}
                  strokeWidth={s.no === seat.no ? w / 120 : w / 400}
                />
              ))}
            </svg>
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
