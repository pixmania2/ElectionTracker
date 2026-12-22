import { ImageResponse } from "next/og";
import { getContent, stateParam, stateParams } from "@/lib/content";
import { getMap, getSeats, getStateSummary } from "@/lib/data";
import { FOG, FOG2, GOLD, INK, OG_SIZE, OgFrame, ogFonts } from "@/lib/og";
import { party, partyColor } from "@/lib/parties";

export const alt = "The state's assembly seats, coloured by who won them in 2022";
export const size = OG_SIZE;
export const contentType = "image/png";

export const generateStaticParams = stateParams;

export default async function Image({ params }: { params: Promise<{ state: string }> }) {
  const st = await stateParam(params);
  const map = getMap(st.code);
  const winner = new Map(getSeats(st.code).map((s) => [s.no, s.elections[2].winner.party]));
  const y22 = getStateSummary(st.code).find((y) => y.year === 2022)!;
  const top = y22.parties.slice(0, 4);
  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", flex: 1, gap: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 470 }}>
            <div style={{ display: "flex", fontSize: 30, color: GOLD, fontWeight: 500 }}>{st.name} votes in 2027</div>
            <div style={{ display: "flex", fontSize: getContent(st.code).hero.title.length > 26 ? 60 : 70, fontWeight: 800, lineHeight: 1.04, marginTop: 10 }}>{`${st.seats} seats. ${getContent(st.code).hero.title}`}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: "auto", marginBottom: 36, fontSize: 26 }}>
              {top.map((r) => (
                <div key={r.party} style={{ display: "flex", alignItems: "center", gap: 8, color: FOG2 }}>
                  <div style={{ display: "flex", width: 16, height: 16, borderRadius: 8, background: partyColor(r.party) }} />
                  <span style={{ color: FOG, fontWeight: 800 }}>{party(r.party).short}</span> {r.seats}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
            <svg width="620" height="471" viewBox={`0 0 ${map.width} ${map.height}`}>
              {map.seats.map((s) => (
                <path key={s.no} d={s.d} fill={partyColor(winner.get(s.no)!)} stroke={INK} strokeWidth={0.8} />
              ))}
            </svg>
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
