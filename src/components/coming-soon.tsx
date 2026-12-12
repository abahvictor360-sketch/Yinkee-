import Link from "next/link";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

/** Temporary page for sections of the prototype that are not built yet. */
export function ComingSoon({ title }: { title: string }) {
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-[70svh] place-items-center bg-gradient-to-b from-plum-950 to-plum-900 px-5 pt-28 pb-20 text-center">
        <div>
          <span className="mx-auto block h-px w-16 bg-gold-400" aria-hidden="true" />
          <h1 className="heading-display mt-6 text-5xl text-gold-300 italic sm:text-6xl">{title}</h1>
          <p className="mt-4 text-cream-50/75">Coming soon.</p>
          <Link href="/" className="btn-outline-light mt-8">
            Back to home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
