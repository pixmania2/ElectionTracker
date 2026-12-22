"use client";

import { useSyncExternalStore } from "react";
import { getMySeat, setMySeat, subscribeMySeat } from "@/lib/locate";
import type { StateCode } from "@/lib/states";

/** Marks this seat as the reader's own, so the story and the map can follow it. */
export default function MySeatButton({ st, slug }: { st: StateCode; slug: string }) {
  const mine = useSyncExternalStore(subscribeMySeat, () => getMySeat(st), () => null);
  const isMine = mine === slug;
  return (
    <button
      onClick={() => setMySeat(st, slug)}
      disabled={isMine}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm transition ${
        isMine ? "border-voter/60 bg-voter/10 text-voter" : "border-ink-600 text-fog-300 hover:border-voter hover:text-fog-100"
      }`}
    >
      <span aria-hidden>{isMine ? "★" : "☆"}</span>
      {isMine ? "Your seat" : "This is my seat"}
    </button>
  );
}
