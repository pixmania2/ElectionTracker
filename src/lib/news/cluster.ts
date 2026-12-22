// Groups headlines about the same event so different outlets' framing can be read side by side.
// Headlines are compared by their distinctive words (Jaccard overlap), within one language.

const STOP = new Set(
  `a an the and or of in on at to for from by with as is are was were be been it its this that these those
  2027 polls poll election elections assembly ahead says said after over into amid will may
  can could would new news latest live updates what why how who not no his her their they he she we you
  key big top more than about vs his`
    .split(/\s+/)
    .filter(Boolean),
);

function tokens(title: string, stop: string[]) {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOP.has(w) && !stop.includes(w)),
  );
}

function jaccard(a: Set<string>, b: Set<string>) {
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / (a.size + b.size - inter || 1);
}

export function cluster<T extends { title: string; lang: string; outlet: string }>(items: T[], stop: string[], threshold = 0.3) {
  const groups: { tokens: Set<string>; lang: string; items: T[] }[] = [];
  for (const it of items) {
    const t = tokens(it.title, stop);
    if (t.size < 3) continue;
    let best: (typeof groups)[number] | null = null;
    let bestScore = threshold;
    for (const g of groups) {
      if (g.lang !== it.lang) continue;
      const s = jaccard(t, g.tokens);
      if (s >= bestScore) {
        best = g;
        bestScore = s;
      }
    }
    // Compare against each group's first headline only, so groups cannot drift by chaining.
    if (best) best.items.push(it);
    else groups.push({ tokens: t, lang: it.lang, items: [it] });
  }
  // A story worth comparing is one that at least two different outlets covered.
  return groups
    .map((g) => {
      const byOutlet = new Map<string, T>();
      for (const it of g.items) if (!byOutlet.has(it.outlet)) byOutlet.set(it.outlet, it);
      return [...byOutlet.values()];
    })
    .filter((g) => g.length >= 2)
    .sort((a, b) => b.length - a.length);
}
