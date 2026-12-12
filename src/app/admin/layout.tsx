import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Admin" };

export default function Layout({ children }: LayoutProps<"/admin">) {
  return <DashboardShell>{children}</DashboardShell>;
}
