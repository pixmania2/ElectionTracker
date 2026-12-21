"use client";

import { useEffect, useState } from "react";

/**
 * Chips for the parts of a long page, pinned under the header. The chip for the part on screen is
 * lit, and the row scrolls sideways on phones to keep it in view.
 */
export default function ChapterNav({ chapters }: { chapters: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState(chapters[0]?.id);

  // The lit chip is the last part whose top has passed just under the pinned bars.
  useEffect(() => {
    const update = () => {
      let id = chapters[0]?.id;
      for (const c of chapters) {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top <= 160) id = c.id;
      }
      setCurrent(id);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("hashchange", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("hashchange", update);
    };
  }, [chapters]);

  useEffect(() => {
    document.getElementById(`chip-${current}`)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [current]);

  return (
    <div className="sticky top-[52px] z-20 md:top-[56px] border-b border-ink-700/50 bg-ink-950/80 backdrop-blur-xl">
      <nav aria-label="On this page" className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:px-6">
        {chapters.map((c) => (
          <a
            key={c.id}
            id={`chip-${c.id}`}
            href={`#${c.id}`}
            aria-current={c.id === current ? "true" : undefined}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm transition ${
              c.id === current ? "border-voter bg-voter text-ink-950" : "border-ink-700 text-fog-300 hover:border-fog-500 hover:text-fog-100"
            }`}
          >
            {c.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

/** Wraps one part of a long page so ChapterNav can find it and anchor links land below the pins. */
export function Chapter({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32">
      {children}
    </section>
  );
}
