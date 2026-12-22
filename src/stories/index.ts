import type { StateCode } from "@/lib/states";
import { goa } from "./goa";
import type { Step } from "./kit";
import { manipur } from "./manipur";
import { punjab } from "./punjab";
import { up } from "./up";
import { uttarakhand } from "./uttarakhand";

/** Each state's scrolling story, written from its own results. */
export const STORIES: Record<StateCode, () => Step[]> = { up, punjab, uttarakhand, goa, manipur };
