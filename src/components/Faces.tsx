import Link from "next/link";
import { getContent } from "@/lib/content";
import type { StateCode } from "@/lib/states";
import { PersonCard } from "./Avatar";

/** The leaders who will shape 2027, grouped by the side they are on. */
export default function Faces({ st }: { st: StateCode }) {
  return (
    <section data-place="rammandir">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-poster text-xl text-voter">चेहरे</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">The faces of 2027</h2>
        </div>
        <Link href={`/${st}/party`} className="text-sm text-voter hover:underline">
          Meet the parties →
        </Link>
      </div>
      <div className={`grid gap-4 ${st === "up" ? "lg:grid-cols-[1.4fr_1fr_0.7fr]" : "lg:grid-cols-3"}`}>
        {getContent(st).faces.map((s) => (
          <div key={s.title} className="rounded-3xl border border-ink-700/60 bg-ink-900/70 p-5 backdrop-blur-md">
            <div className="mb-5 flex items-baseline gap-2">
              <span className="font-display font-bold">{s.title}</span>
              <span className="font-poster text-voter/80">{s.hi}</span>
            </div>
            <div className="flex flex-wrap justify-center gap-x-2 gap-y-6 sm:justify-start">
              {s.people.map((id) => (
                <PersonCard key={id} st={st} id={id} size={76} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
