import { ImageResponse } from "next/og";
import { getStateSummary, YEARS } from "@/lib/data";
import { person, FACE } from "@/lib/media";
import { FOG, FOG2, OG_SIZE, OgFrame, faceUri, ogFonts } from "@/lib/og";
import { party, partyColor } from "@/lib/parties";
import { getContent, profile } from "@/lib/content";
import { STATE_CODES, STATES, type StateCode } from "@/lib/states";

export const alt = "A party's seats and vote share, 2012 to 2022";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return STATE_CODES.flatMap((state) => getContent(state).profiles.map((p) => ({ state, code: p.slug })));
}

export default async function Image({ params }: { params: Promise<{ state: StateCode; code: string }> }) {
  const { state: st, code } = await params;
  const p = profile(st, code)!;
  const color = partyColor(p.codes[0]);
  const state = getStateSummary(st);
  const byYear = YEARS.map((y) => {
    const rows = state.find((s) => s.year === y)!.parties.filter((r) => p.codes.includes(r.party) && y >= (p.from ?? 0));
    return { year: y, seats: rows.reduce((a, r) => a + r.seats, 0), share: rows.reduce((a, r) => a + r.share, 0) };
  });
  const max = Math.max(...byYear.map((b) => b.seats), 1);
  const faces = await Promise.all(
    p.leaders
      .slice(0, 3)
      .map((id) => person(id))
      .filter((x) => !!x)
      .map(async (x) => ({ id: x!.id, uri: await faceUri(x!.src) })),
  );

  return new ImageResponse(
    (
      <OgFrame accent={color} footer={p.allianceShort}>
        <div style={{ display: "flex", flex: 1, gap: 56 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", fontSize: 30, fontWeight: 800, color }}>{`${party(p.codes[0]).short} in ${STATES[st].name}`}</div>
            <div style={{ display: "flex", fontSize: p.name.length > 26 ? 60 : 76, fontWeight: 800, lineHeight: 1.05, marginTop: 8 }}>{p.name}</div>
            <div style={{ display: "flex", fontSize: 28, color: FOG2, marginTop: 16 }}>
              Founded {p.founded}
              {p.symbol ? ` · Symbol: ${p.symbol.en}` : ""}
            </div>
            <div style={{ display: "flex", gap: 18, marginTop: "auto", marginBottom: 36 }}>
              {faces.map((f) => (
                // Satori draws plain <img> tags; next/image does not apply to generated images.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={f.id}
                  alt=""
                  src={f.uri}
                  width={112}
                  height={112}
                  style={{
                    borderRadius: 56,
                    border: `4px solid ${color}`,
                    objectFit: "cover",
                    objectPosition: `${FACE[f.id]?.x ?? 50}% ${FACE[f.id]?.y ?? 30}%`,
                  }}
                />
              ))}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 420, gap: 26, marginBottom: 36 }}>
            {byYear.map((b) => (
              <div key={b.year} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: FOG2 }}>
                  <span>{b.year}</span>
                  <span style={{ color: FOG, fontWeight: 800 }}>
                    {b.seats} {b.seats === 1 ? "seat" : "seats"} · {b.share.toFixed(1)}%
                  </span>
                </div>
                <div style={{ display: "flex", height: 26, borderRadius: 13, background: "#3a2049" }}>
                  <div style={{ display: "flex", width: `${Math.max(2, (b.seats / max) * 100)}%`, borderRadius: 13, background: color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
