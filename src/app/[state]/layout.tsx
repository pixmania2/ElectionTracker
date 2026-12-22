import type { Metadata } from "next";
import { stateParams } from "@/lib/content";
import { STATES, isState } from "@/lib/states";

export const generateStaticParams = stateParams;

export async function generateMetadata({ params }: LayoutProps<"/[state]">): Promise<Metadata> {
  const { state } = await params;
  if (!isState(state)) return {};
  const st = STATES[state];
  return {
    title: { absolute: `${st.name} election 2027 · Siyasat Bharat`, template: `%s · ${st.short} 2027 · Siyasat Bharat` },
    description: `The build-up to the 2027 ${st.name} assembly election: a 3D map of all ${st.seats} seats, results since 2012, campaign coverage and polls.`,
  };
}

export default function StateLayout({ children }: LayoutProps<"/[state]">) {
  return children;
}
