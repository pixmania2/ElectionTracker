// Shared pieces for the generated share images (Open Graph cards), rendered at build time.
// Satori draws these, so only flexbox layout and a subset of CSS are available. Devanagari
// is left out: Satori does not shape Indic scripts, so Hindi would render broken.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import LogoMark from "@/components/LogoMark";

export const OG_SIZE = { width: 1200, height: 630 };

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

export async function ogFonts() {
  const [bold, medium] = await Promise.all([font("bricolage-grotesque-latin-800-normal.woff"), font("bricolage-grotesque-latin-500-normal.woff")]);
  return [
    { name: "Bricolage", data: bold, weight: 800 as const, style: "normal" as const },
    { name: "Bricolage", data: medium, weight: 500 as const, style: "normal" as const },
  ];
}

export const INK = "#12081b";
export const FOG = "#fbf1e3";
export const FOG2 = "#b0948a";
export const GOLD = "#f2b83b";

/** The card frame: dusk background, a gold band at the top and the site's name at the bottom. */
export function OgFrame({ children, accent = GOLD, footer }: { children: ReactNode; accent?: string; footer?: string }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: `radial-gradient(circle at 78% 30%, ${accent}33, transparent 55%), linear-gradient(160deg, #291639, ${INK} 65%)`,
        color: FOG,
        fontFamily: "Bricolage",
      }}
    >
      <div style={{ height: 10, display: "flex", background: `linear-gradient(90deg, ${GOLD}, #ff9f1c, #e2457a)` }} />
      <div style={{ flex: 1, display: "flex", padding: "48px 64px 0" }}>{children}</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 64px 36px", fontSize: 26, color: FOG2 }}>
        <div style={{ display: "flex", alignItems: "center", fontWeight: 800, color: FOG }}>
          <LogoMark height={40} />
          <span style={{ marginLeft: 14 }}>Siyasat</span>
          <span style={{ color: GOLD, marginLeft: 8 }}>Bharat</span>
        </div>
        <div style={{ display: "flex" }}>{footer ?? "Every seat, every result"}</div>
      </div>
    </div>
  );
}

/** A leader's photo as a data URI, cropped round by the caller. */
export async function faceUri(src: string) {
  const buf = await readFile(join(process.cwd(), "public", src));
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}
