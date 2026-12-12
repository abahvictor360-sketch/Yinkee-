import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "My dashboard" };

export default function Page() {
  return <ComingSoon title="My dashboard" />;
}
