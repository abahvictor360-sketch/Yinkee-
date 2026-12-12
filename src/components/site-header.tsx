"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { WhatsAppIcon } from "./icons";
import { nav } from "@/lib/site";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          {nav.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative py-2 text-[0.92rem] text-cream-50/90 transition hover:text-gold-300 ${
                i === 0 ? "text-gold-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold-400" : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Link href="/#book" className="btn-gold py-2.5">
            <WhatsAppIcon className="h-4 w-4" />
            Plan your event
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
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center border-b border-cream-50/10 text-cream-50/90 hover:text-gold-300"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/#book" onClick={() => setOpen(false)} className="btn-gold mt-5 w-full">
            <WhatsAppIcon className="h-4 w-4" />
            Plan your event
          </Link>
        </nav>
      )}
    </header>
  );
}
