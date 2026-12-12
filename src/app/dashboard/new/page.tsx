import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/ui";
import { CreateForm } from "./create-form";

export const metadata: Metadata = { title: "Create your event" };

export default function NewEventPage() {
  return (
    <div className="max-w-4xl">
      <PageTitle kicker="Host dashboard" title="Create your event" />
      <CreateForm />
    </div>
  );
}
