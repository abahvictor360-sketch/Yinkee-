import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Plan & budget" };

export default function Page() {
  return <ComingSoon title="Plan & budget" />;
}
