"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const SECTIONS = [
  { href: "/", label: "Map", hi: "नक्शा", icon: "map" },
  { href: "/story", label: "Story", hi: "कहानी", icon: "story" },
  { href: "/2027", label: "2027", hi: "२०२७", icon: "swing" },
  { href: "/voters", label: "Voters", hi: "मतदाता", icon: "voters" },
  { href: "/party", label: "Parties", hi: "दल", icon: "parties" },
  { href: "/learn", label: "Learn", hi: "जानें", icon: "learn" },
] as const;

const active = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

/** The top links on wide screens. */
export function TopNav() {
  const path = usePathname();
  return (
    <nav className="hidden gap-1 text-sm md:flex" aria-label="Main">
      {SECTIONS.map((s) => (
        <Link
          key={s.href}
          href={s.href}
          aria-current={active(path, s.href) ? "page" : undefined}
          className={`rounded-lg px-3 py-1.5 transition ${
            active(path, s.href) ? "bg-ink-800 text-voter" : "text-fog-300 hover:bg-ink-800 hover:text-fog-100"
          }`}
        >
          {s.label}
        </Link>
      ))}
    </nav>
  );
}

/** An app-style tab bar pinned to the bottom of the screen on phones. */
export function BottomNav() {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-voter/15 bg-ink-950/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-6">
        {SECTIONS.map((s) => {
          const on = active(path, s.href);
          return (
            <li key={s.href}>
              <Link
                href={s.href}
                aria-current={on ? "page" : undefined}
                className={`relative flex flex-col items-center gap-0.5 pb-2 pt-2.5 text-[10.5px] font-medium transition ${on ? "text-voter" : "text-fog-500"}`}
              >
                {on && <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-voter shadow-[0_0_12px_var(--color-voter)]" />}
                <Icon name={s.icon} />
                {s.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Icon({ name }: { name: (typeof SECTIONS)[number]["icon"] }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      {name === "map" && (
        <>
          <path {...p} d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z" />
          <path {...p} d="M9 4v13M15 7v13" />
        </>
      )}
      {name === "story" && (
        <>
          <path {...p} d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0z" />
          <path {...p} d="M12 5.5V19" />
        </>
      )}
      {name === "swing" && (
        <>
          <path {...p} d="M4 17a8 8 0 0 1 16 0" />
          <path {...p} d="M12 17l4-6" />
          <circle cx="12" cy="17" r="1.6" fill="currentColor" />
        </>
      )}
      {name === "voters" && (
        <>
          <circle {...p} cx="9" cy="8" r="3" />
          <path {...p} d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <circle {...p} cx="17" cy="9" r="2.3" />
          <path {...p} d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5" />
        </>
      )}
      {name === "parties" && (
        <>
          <path {...p} d="M6 21V4" />
          <path {...p} d="M6 4h11l-2.5 4L17 12H6" />
        </>
      )}
      {name === "learn" && (
        <>
          <circle {...p} cx="12" cy="12" r="8.5" />
          <path {...p} d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4" />
          <circle cx="12" cy="16.8" r="1" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
