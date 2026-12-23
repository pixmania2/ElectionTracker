import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Instrument_Sans, JetBrains_Mono, Tiro_Bangla, Tiro_Devanagari_Hindi, Tiro_Gurmukhi, Yatra_One } from "next/font/google";
import "./globals.css";
import PlaceBackdrop from "@/components/PlaceBackdrop";
import { BottomNav, StateSwitcher, TopNav } from "@/components/SiteNav";
import { PLACES } from "@/lib/media";

const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const instrument = Instrument_Sans({ variable: "--font-instrument", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const tiro = Tiro_Devanagari_Hindi({ variable: "--font-tiro", subsets: ["devanagari"], weight: "400" });
// Punjab's and Manipur's names in their own scripts; only their pages load these.
const gurmukhi = Tiro_Gurmukhi({ variable: "--font-gurmukhi", subsets: ["gurmukhi"], weight: "400", preload: false });
const bangla = Tiro_Bangla({ variable: "--font-bangla", subsets: ["bengali"], weight: "400", preload: false });
// Hand-painted signboard lettering, as on north India's shopfronts, trucks and rally banners.
const yatra = Yatra_One({ variable: "--font-yatra", subsets: ["devanagari", "latin"], weight: "400" });

export const metadata: Metadata = {
  // Absolute links for share images. Set NEXT_PUBLIC_SITE_URL if the site moves to another address.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://siyasat-bharat.vercel.app"),
  title: {
    default: "Siyasat Bharat: state elections, seat by seat",
    template: "%s · Siyasat Bharat",
  },
  description:
    "The build-up to the 2027 assembly elections in Uttar Pradesh, Punjab, Uttarakhand, Goa and Manipur: 3D seat maps, past results, campaign coverage and polls for every seat.",
  applicationName: "Siyasat Bharat",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${instrument.variable} ${jetbrains.variable} ${tiro.variable} ${yatra.variable} ${gurmukhi.variable} ${bangla.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col text-fog-100">
        <PlaceBackdrop places={PLACES} fallback="taj" />
        <header className="sticky top-0 z-30 bg-ink-950/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <Link href="/" className="group flex shrink-0 items-center gap-2.5 sm:gap-3" title="All states">
              <InkMark />
              <span className="font-display text-lg font-extrabold tracking-tight">
                Siyasat <span className="text-voter">Bharat</span>
              </span>
              <span className="hidden font-poster text-base text-voter/80 lg:inline">सियासत भारत</span>
            </Link>
            <TopNav />
            <StateSwitcher />
          </div>
        </header>
        <div className="zari" aria-hidden />
        <main className="flex-1">{children}</main>
        <div className="zari mt-16" aria-hidden />
        <footer>
          <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 text-xs leading-relaxed text-fog-500 sm:px-6 md:pb-16 lg:pb-6 lg:pr-72">
            Results: Trivedi Centre for Political Data, Ashoka University (Lok Dhaba), compiled from Election
            Commission of India statistical reports. Boundaries: DataMeet. Coverage links go to each publisher.{" "}
            <Link href="/sources" className="text-fog-300 underline decoration-ink-600 underline-offset-2 hover:text-fog-100">
              Sources and methodology
            </Link>
          </div>
        </footer>
        <BottomNav />
      </body>
    </html>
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
