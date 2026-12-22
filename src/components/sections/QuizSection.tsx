import Quiz, { type QuizSeat } from "@/components/Quiz";
import { getSeats } from "@/lib/data";
import { regionOf } from "@/lib/content";
import type { StateCode } from "@/lib/states";

export default function QuizSection({ st }: { st: StateCode }) {
  // Seats worth asking about: ones that changed hands or were close, so knowing the state's
  // overall result is not enough to get them right.
  const pool: QuizSeat[] = getSeats(st)
    .filter((s) => {
      const [, e17, e22] = s.elections;
      return e17.winner.party !== e22.winner.party || (e22.marginPct ?? 99) < 5;
    })
    .map((s) => {
      const [, e17, e22] = s.elections;
      const top = e22.candidates
        .filter((c) => c.party !== "NOTA")
        .slice(0, 3)
        .map((c) => ({ party: c.party, name: c.name, share: c.share ?? 0 }));
      return {
        slug: s.slug,
        name: s.name,
        district: s.district,
        region: regionOf(st, s.subRegion)?.name ?? "",
        before: e17.winner.party,
        winner: e22.winner.party,
        winnerName: e22.winner.name,
        marginPct: e22.marginPct ?? 0,
        margin: e22.margin ?? 0,
        options: top,
      };
    })
    .filter((s) => new Set(s.options.map((o) => o.party)).size === 3);
  return <Quiz st={st} pool={pool} />;
}
