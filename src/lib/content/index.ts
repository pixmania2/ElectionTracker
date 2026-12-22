import "server-only";
import { notFound } from "next/navigation";
import { STATE_CODES, STATES, isState, type StateCode, type StateInfo } from "../states";
import { goa } from "./goa";
import { manipur } from "./manipur";
import { punjab } from "./punjab";
import type { StateContent } from "./types";
import { up } from "./up";
import { uttarakhand } from "./uttarakhand";

const CONTENT: Record<StateCode, StateContent> = { up, punjab, uttarakhand, goa, manipur };

export const getContent = (st: StateCode) => CONTENT[st];
export const regionOf = (st: StateCode, key: string) => CONTENT[st].regions.list.find((r) => r.key === key);
export const profile = (st: StateCode, slug: string) => CONTENT[st].profiles.find((p) => p.slug === slug);
export const profileForCode = (st: StateCode, code: string) => CONTENT[st].profiles.find((p) => p.codes.includes(code));

/** The state named in a page's address, or a 404. */
export async function stateParam(params: Promise<{ state: string }>): Promise<StateInfo> {
  const { state } = await params;
  if (!isState(state)) notFound();
  return STATES[state];
}
export const stateParams = () => STATE_CODES.map((state) => ({ state }));
