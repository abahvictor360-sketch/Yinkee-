import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Loading, PageTitle } from "@/components/dashboard/ui";
import { requireProfile } from "@/lib/auth";
import { NewDateForm } from "./new-date-form";

export default function NewDatePage() {
  return (
    <Suspense fallback={<Loading />}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  await requireProfile("/dashboard/dates/new");
  return (
    <div className="max-w-3xl">
      <Link href="/dashboard/dates" className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-ink/70 hover:text-plum-900">
        <ArrowLeft className="h-4 w-4" /> Date plans
      </Link>
      <PageTitle kicker="Plan a date" title="Create a date plan" />
      <p className="mt-3 max-w-xl text-ink/70">
        Add the options, then send the link to your partner. Their picks show up here on your account.
      </p>
      <NewDateForm />
    </div>
  );
}
