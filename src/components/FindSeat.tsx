"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import { getMySeat, seatAt, setMySeat, subscribeMySeat } from "@/lib/locate";
import { party, partyColor } from "@/lib/parties";
import { STATES, type StateCode } from "@/lib/states";

export type SeatLite = { no: number; slug: string; name: string; district: string; party: string };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

export default function FindSeat({
  st,
  seats,
  compact = false,
  stay = false,
}: {
  st: StateCode;
  seats: SeatLite[];
  compact?: boolean;
  /** Remember the seat without leaving the page, as the story does. */
  stay?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const mine = useSyncExternalStore(subscribeMySeat, () => getMySeat(st), () => null);
  const mySeat = seats.find((s) => s.slug === mine);

  const matches = useMemo(() => {
    const n = norm(q);
    if (n.length < 2) return [];
    // Seat names first, then whole districts, so "Lucknow" lists all nine Lucknow seats.
    const byName = seats.filter((s) => norm(s.name).includes(n));
    const byDistrict = seats.filter((s) => norm(s.district).includes(n) && !byName.includes(s));
    return [...byName, ...byDistrict].slice(0, 12);
  }, [q, seats]);

  const choose = (s: SeatLite) => {
    setMySeat(st, s.slug);
    setQ("");
    if (!stay) router.push(`/${st}/seat/${s.slug}`);
  };

  const locate = () => {
    if (!("geolocation" in navigator)) return setStatus("This browser can't share a location. Type your town instead.");
    setStatus("Finding you…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const no = await seatAt(st, pos.coords.longitude, pos.coords.latitude);
        const s = seats.find((x) => x.no === no);
        if (!s) return setStatus(`You seem to be outside ${STATES[st].name}. Type a town or district instead.`);
        setStatus(null);
        choose(s);
      },
      () => setStatus("Location wasn't shared. Type your town or district instead."),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  };

  return (
    <div className={compact ? "" : "rounded-3xl border border-ink-700/70 bg-ink-900/80 p-6 backdrop-blur-xl sm:p-8"}>
      {!compact && (
        <>
          <p className="font-poster text-xl text-voter">आपकी सीट</p>
          <h2 className="font-display text-2xl font-bold">Find your seat</h2>
          <p className="mt-1 text-sm text-fog-300">
            Type your town or district, or let the site find you. Your location stays on your device.
          </p>
        </>
      )}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && matches[0] && choose(matches[0])}
            placeholder={`Town, seat or district, e.g. ${STATES[st].searchHint}`}
            aria-label="Search for your seat by town, seat or district"
            className="w-full rounded-xl border border-ink-600 bg-ink-950/70 px-4 py-3 text-fog-100 outline-none placeholder:text-fog-700 focus:border-voter"
          />
          {matches.length > 0 && (
            <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-auto rounded-xl border border-ink-700 bg-ink-900 py-1 shadow-2xl">
              {matches.map((s) => (
                <li key={s.no}>
                  <button onClick={() => choose(s)} className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-ink-800">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: partyColor(s.party) }} />
                    <span className="font-medium">{s.name}</span>
                    <span className="ml-auto text-xs text-fog-500">{s.district}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          onClick={locate}
          className="flex items-center justify-center gap-2 rounded-xl border border-voter/50 px-4 py-3 font-semibold text-voter transition hover:bg-voter hover:text-ink-950"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            <circle cx="12" cy="12" r="8" />
          </svg>
          Use my location
        </button>
      </div>
      {status && <p className="mt-2 text-sm text-fog-300">{status}</p>}
      {mySeat && (
        <p className="mt-3 text-sm text-fog-500">
          Your seat:{" "}
          <Link href={`/${st}/seat/${mySeat.slug}`} className="font-semibold text-fog-100 underline decoration-voter/60 underline-offset-4">
            {mySeat.name}
          </Link>
          , won by the {party(mySeat.party).short} in 2022. {stay ? "It's marked on the map below." : "The story follows it too."}
        </p>
      )}
    </div>
  );
}
