import { ImageResponse } from "next/og";
import { getMap, getSeats } from "@/lib/data";
import { FOG2, GOLD, INK, OG_SIZE, OgFrame, ogFonts } from "@/lib/og";
import { partyColor } from "@/lib/parties";
import { STATE_LIST } from "@/lib/states";

export const alt = "Siyasat Bharat: the 2027 elections in Uttar Pradesh, Punjab, Uttarakhand, Goa and Manipur";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <OgFrame footer="Every seat, every result since 2012">
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>Five states vote in 2027.</div>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 500, color: GOLD, marginTop: 10 }}>Pick yours, and see every seat.</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "auto", marginBottom: 30 }}>
            {STATE_LIST.map((st) => {
              const map = getMap(st.code);
              const winner = new Map(getSeats(st.code).map((s) => [s.no, s.elections[2].winner.party]));
              return (
                <div key={st.code} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, fontSize: 24, color: FOG2 }}>
                  <svg width="205" height="156" viewBox={`0 0 ${map.width} ${map.height}`}>
                    {map.seats.map((s) => (
                      <path key={s.no} d={s.d} fill={partyColor(winner.get(s.no)!)} stroke={INK} strokeWidth={0.8} />
                    ))}
                  </svg>
                  {st.name}
                </div>
              );
            })}
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
