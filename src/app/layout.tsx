import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "UP 2027 Election Tracker",
    template: "%s · UP 2027 Election Tracker",
  },
  description:
    "Constituency-level history and build-up to the 2027 Uttar Pradesh assembly election: maps, past results and candidates for all 403 seats.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-stone-50 text-stone-900">
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-tight">UP 2027</span>
              <span className="text-sm text-stone-500">Election Tracker</span>
            </Link>
            <nav className="flex gap-5 text-sm text-stone-600">
              <Link href="/" className="hover:text-stone-900">
                Map
              </Link>
              <Link href="/sources" className="hover:text-stone-900">
                Sources
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <footer className="border-t border-stone-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-5 text-xs leading-relaxed text-stone-500 sm:px-6">
            Results data: Trivedi Centre for Political Data, Ashoka University (Lok Dhaba), compiled from Election
            Commission of India statistical reports. Boundaries: DataMeet. See{" "}
            <Link href="/sources" className="underline">
              sources and methodology
            </Link>
            .
          </div>
        </footer>
      </body>
    </html>
  );
}
