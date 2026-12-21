"use client";

import { useState } from "react";

/** Share this page: the phone's share sheet where there is one, otherwise WhatsApp, X and copy link. */
export default function ShareButtons({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => window.location.href;
  const native = () => {
    if (navigator.share) navigator.share({ text, url: url() }).catch(() => {});
  };
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");
  const btn = "rounded-full border border-ink-600 px-3 py-1.5 text-sm text-fog-300 transition hover:border-voter hover:text-fog-100";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-fog-500">Share</span>
      <button className={`${btn} sm:hidden`} onClick={native}>
        Share…
      </button>
      <button className={`${btn} hidden sm:inline-block`} onClick={() => open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url()}`)}`)}>
        WhatsApp
      </button>
      <button className={`${btn} hidden sm:inline-block`} onClick={() => open(`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url())}`)}>
        X
      </button>
      <button
        className={btn}
        onClick={() =>
          navigator.clipboard.writeText(url()).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          })
        }
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
