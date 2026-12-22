"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Place } from "@/lib/media";
import { STATES, stateFromPath } from "@/lib/states";

/**
 * Shared sections name a UP landmark; elsewhere that stands for the photo in the same position
 * of the state's own list, so one page layout travels across any state.
 */
const localPlace = (id: string, own: string[]) => {
  if (own.includes(id)) return id;
  const i = STATES.up.places.indexOf(id);
  return own[Math.max(i, 0) % own.length];
};

/**
 * A full-screen photo of one of the state's landmarks behind the page. Any element with a
 * data-place="<id>" attribute switches the photo when it reaches the middle of the screen,
 * so the backdrop travels across the state as the reader scrolls.
 */
export default function PlaceBackdrop({ places, fallback }: { places: Place[]; fallback: string }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const st = stateFromPath(pathname);
  const [active, setActive] = useState(fallback);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.getAttribute("data-place")!);
      },
      // A thin band across the middle of the screen decides which section is current.
      { rootMargin: "-45% 0px -45% 0px" },
    );
    // Pages can arrive in pieces, so sections that turn up later are picked up too.
    const seen = new WeakSet<Element>();
    const scan = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-place]"));
      if (els[0] && !seen.has(els[0]) && window.scrollY < 40) setActive(els[0].dataset.place!);
      for (const el of els) {
        if (seen.has(el)) continue;
        seen.add(el);
        io.observe(el);
      }
    };
    let t = setTimeout(() => {
      if (window.scrollY < 40) setActive(fallback);
      scan();
    }, 0);
    const mo = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(scan, 150);
    });
    mo.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      clearTimeout(t);
    };
  }, [pathname, fallback]);

  const id = st ? localPlace(active, st.places) : active;
  const p = places.find((x) => x.id === id) ?? places[0];
  if (!p) return null;

  return (
    <div aria-hidden data-backdrop className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div
          key={p.id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
        >
          <motion.div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${p.src})` }}
            initial={{ scale: 1.12 }}
            animate={{ scale: reduced ? 1.12 : 1 }}
            transition={{ duration: 22, ease: "linear" }}
          />
        </motion.div>
      </AnimatePresence>
      {/* Dusk wash: keeps text readable and ties every photo to the site's colours. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,8,27,0.72)_0%,rgba(18,8,27,0.84)_45%,rgba(18,8,27,0.93)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(242,184,59,0.16),transparent_60%)] mix-blend-screen" />
      <AnimatePresence mode="wait">
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.6 }}
          className="absolute bottom-4 right-5 hidden text-right sm:block"
        >
          <div className="font-poster text-xl leading-tight text-voter/90 drop-shadow">{p.hi}</div>
          <div className="text-xs text-fog-300/80">
            {p.name}, {p.city}
          </div>
          <div className="mt-0.5 text-[10px] text-fog-500/70">
            Photo: {p.credit.artist.slice(0, 40)}, {p.credit.license}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
