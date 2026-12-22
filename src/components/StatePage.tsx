import { Suspense, type ReactNode } from "react";
import { stateParam } from "@/lib/content";
import type { StateInfo } from "@/lib/states";

/**
 * Reads the state from a page's address and hands it to the page. Reading it inside Suspense
 * lets an address for a state the site does not track end in the 404 page.
 */
export default function StatePage({ params, children }: { params: Promise<{ state: string }>; children: (st: StateInfo) => ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Inner params={params}>{children}</Inner>
    </Suspense>
  );
}

async function Inner({ params, children }: { params: Promise<{ state: string }>; children: (st: StateInfo) => ReactNode }) {
  return children(await stateParam(params));
}
