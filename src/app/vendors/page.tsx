import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Vendors & venues" };

export default function Page() {
  return <ComingSoon title="Vendors & venues" />;
}
