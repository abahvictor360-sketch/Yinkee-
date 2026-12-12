import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { AuthForm } from "./auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-plum-950 lg:block">
        <div className="absolute inset-0 bg-[url('/images/stage-floral-arch-sofa.jpg')] bg-cover bg-center opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-plum-950 via-plum-950/60 to-plum-950/20" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo />
          <div>
            <p className="heading-display text-5xl text-gold-300 italic">Every guest. One page.</p>
            <p className="mt-3 font-display text-2xl text-cream-50 italic">Smooth event, happy guests!</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center bg-cream-100 px-5 py-16">
        <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-2xl shadow-plum-900/10 ring-1 ring-plum-900/5 sm:p-10">
          <div className="mb-8 lg:hidden">
            <div className="inline-block rounded-2xl bg-plum-950 px-4 py-3">
              <Logo />
            </div>
          </div>
          <h1 className="heading-display text-4xl text-plum-900">My dashboard</h1>
          <p className="mt-2 mb-8 text-sm text-ink/70">Sign in to manage your events, guests and contributions.</p>
          <Suspense>
            <AuthFormWithParams searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function AuthFormWithParams({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const sp = await searchParams;
  const raw = typeof sp.next === "string" ? sp.next : "/dashboard";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/dashboard";
  // Already signed in: go straight where they were heading.
  if (await getCurrentProfile()) redirect(next);
  return <AuthForm next={next} linkError={sp.error === "link"} />;
}
