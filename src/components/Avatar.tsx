import Link from "next/link";
import { profileForCode } from "@/lib/content";
import { FACE, person } from "@/lib/media";
import { party, partyColor } from "@/lib/parties";
import type { StateCode } from "@/lib/states";

/** A round portrait with a ring in the person's party colour. */
export function Face({ id, size = 64, className = "" }: { id: string; size?: number; className?: string }) {
  const p = person(id);
  if (!p) return null;
  const f = FACE[id] ?? { x: 50, y: 30, zoom: 1.2 };
  const color = partyColor(p.party);
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-ink-800 ${className}`}
      style={{ width: size, height: size, boxShadow: `0 0 0 2px ${color}, 0 0 0 4px #12081b, 0 8px 24px -6px ${color}88` }}
      title={`${p.name}, ${party(p.party).short}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- small local photos; a plain img keeps the crop maths simple */}
      <img
        src={p.src}
        alt={p.name}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: `${f.x}% ${f.y}%`, transform: `scale(${f.zoom})`, transformOrigin: `${f.x}% ${f.y}%` }}
      />
    </span>
  );
}

/** Portrait with name and role underneath, linking to the person's party page. */
export function PersonCard({ st, id, size = 84 }: { st: StateCode; id: string; size?: number }) {
  const p = person(id);
  if (!p) return null;
  const profile = profileForCode(st, p.party);
  return (
    <Link href={profile ? `/${st}/party/${profile.slug}` : `/${st}/party`} className="group flex w-36 flex-col items-center text-center">
      <span className="transition duration-300 group-hover:-translate-y-1 group-hover:scale-105">
        <Face id={id} size={size} />
      </span>
      <span className="mt-3 text-sm font-semibold leading-tight group-hover:text-voter">{p.name}</span>
      <span className="mt-1 text-[11px] leading-snug text-fog-500">{p.role}</span>
    </Link>
  );
}
