import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono, Tiro_Devanagari_Hindi, Yatra_One } from "next/font/google";
import "./globals.css";
import PlaceBackdrop from "@/components/PlaceBackdrop";
import { PLACES } from "@/lib/media";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const tiro = Tiro_Devanagari_Hindi({ variable: "--font-tiro", subsets: ["devanagari"], weight: "400" });
// Hand-painted signboard lettering, as on UP's shopfronts, trucks and rally banners.
const yatra = Yatra_One({ variable: "--font-yatra", subsets: ["devanagari", "latin"], weight: "400" });

export const metadata: Metadata = {
  // Absolute links for share images. Set NEXT_PUBLIC_SITE_URL once the site has a public address.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "UP 2027 Election Tracker",
    template: "%s · UP 2027 Election Tracker",
  },
  description:
    "Constituency-level history and build-up to the 2027 Uttar Pradesh assembly election: a 3D seat map, past results, campaign coverage and polls for all 403 seats.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${instrument.variable} ${jetbrains.variable} ${tiro.variable} ${yatra.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col text-fog-100">
        <PlaceBackdrop places={PLACES} fallback="taj" />
        <header className="sticky top-0 z-30 bg-ink-950/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
            <Link href="/" className="group flex shrink-0 items-center gap-3">
              <InkMark />
              <span className="font-display text-lg font-extrabold tracking-tight">
                UP<span className="text-voter">·</span>2027
              </span>
              <span className="hidden font-poster text-base text-voter/80 sm:inline">उत्तर प्रदेश चुनाव</span>
            </Link>
            <nav className="-mr-2 flex gap-0.5 overflow-x-auto text-sm [scrollbar-width:none] sm:mr-0 sm:gap-1">
              <NavLink href="/">Map</NavLink>
              <NavLink href="/story">Story</NavLink>
              <NavLink href="/swing">Swing</NavLink>
              <NavLink href="/quiz">Quiz</NavLink>
              <NavLink href="/lok-sabha">Lok Sabha</NavLink>
              <NavLink href="/people">Who votes</NavLink>
              <NavLink href="/party">Parties</NavLink>
              <NavLink href="/mlas">MLAs</NavLink>
              <NavLink href="/how-up-votes">Explainer</NavLink>
              <NavLink href="/news">Coverage</NavLink>
              <NavLink href="/sources">Sources</NavLink>
            </nav>
          </div>
        </header>
        <div className="zari" aria-hidden />
        <main className="flex-1">{children}</main>
        <div className="zari mt-16" aria-hidden />
        <footer>
          <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 text-xs leading-relaxed text-fog-500 sm:px-6 lg:pb-6 lg:pr-72">
            Results: Trivedi Centre for Political Data, Ashoka University (Lok Dhaba), compiled from Election
            Commission of India statistical reports. Boundaries: DataMeet. Coverage links go to each publisher.{" "}
            <Link href="/sources" className="text-fog-300 underline decoration-ink-600 underline-offset-2 hover:text-fog-100">
              Sources and methodology
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 text-fog-300 sm:px-3 transition hover:bg-ink-800 hover:text-fog-100">
      {children}
    </Link>
  );
}

/** The indelible-ink line voters get on the left index finger. */
function InkMark() {
  return (
    <svg width="14" height="22" viewBox="0 0 14 22" aria-hidden className="transition group-hover:scale-110">
      <rect x="1" y="1" width="12" height="20" rx="6" fill="none" stroke="#74596a" strokeWidth="1.5" />
      <rect x="6" y="4" width="2.5" height="11" rx="1.25" fill="#f2b83b" />
    </svg>
  );
}
