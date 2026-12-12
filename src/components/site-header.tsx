"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogIn, Menu, Plus, X } from "lucide-react";
import { Logo } from "./logo";
import { nav } from "@/lib/site";
import { useSignedIn } from "@/lib/client/use-signed-in";

// "My dashboard" sits as a button beside Create event instead of in the menu.
const menu = nav.filter((item) => item.href !== "/dashboard");

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const signedIn = useSignedIn();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        open
          ? "bg-plum-950/95 backdrop-blur-xl"
          : scrolled
            ? "border-b border-white/10 bg-plum-950/65 shadow-[0_8px_32px_-12px_rgba(34,7,27,0.6),inset_0_-1px_0_rgba(243,207,120,0.12)] backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative py-2 text-[0.92rem] text-cream-50/90 transition after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gold-400 after:transition hover:text-gold-300 hover:after:scale-x-100"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <AccountButton signedIn={signedIn} className="btn-outline-light py-2.5" />
          <Link href="/dashboard/new" prefetch={false} className="btn-gold py-2.5">
            <Plus className="h-4 w-4" />
            Create event
          </Link>
        </div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full text-cream-50 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" className="border-t border-gold-500/20 px-5 pt-2 pb-6 lg:hidden" aria-label="Mobile">
          {menu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center border-b border-cream-50/10 text-cream-50/90 hover:text-gold-300"
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <AccountButton signedIn={signedIn} className="btn-outline-light w-full" onClick={() => setOpen(false)} />
            <Link href="/dashboard/new" prefetch={false} onClick={() => setOpen(false)} className="btn-gold w-full">
              <Plus className="h-4 w-4" />
              Create event
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

/** "My dashboard" when signed in, "Sign in" when not; nothing until known, so it never flickers. */
function AccountButton({ signedIn, className, onClick }: { signedIn: boolean | null; className: string; onClick?: () => void }) {
  if (signedIn === null) return null;
  return signedIn ? (
    <Link href="/dashboard" prefetch={false} onClick={onClick} className={className}>
      <LayoutDashboard className="h-4 w-4" />
      My dashboard
    </Link>
  ) : (
    <Link href="/login" prefetch={false} onClick={onClick} className={className}>
      <LogIn className="h-4 w-4" />
      Sign in
    </Link>
  );
}
