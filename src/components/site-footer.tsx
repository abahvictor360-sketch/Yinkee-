import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { Logo } from "./logo";
import { Botanical, WhatsAppIcon } from "./icons";
import { nav, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer id="contact" className="relative overflow-hidden bg-plum-950 text-cream-50/80">
      <Botanical className="pointer-events-none absolute -bottom-8 -left-6 hidden h-64 w-48 text-gold-500/50 md:block" />
      <Botanical className="pointer-events-none absolute -right-6 -bottom-8 hidden h-64 w-48 -scale-x-100 text-gold-500/50 md:block" />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.2fr_1fr_1fr] md:gap-0 md:divide-x md:divide-gold-500/20">
        <div className="md:pr-10">
          <Logo />
          <p className="mt-5 text-sm leading-relaxed">YIN · Event planning &amp; ushering</p>
          <p className="mt-1 font-display text-lg text-gold-300 italic">Smooth event, happy guests!</p>
        </div>

        <nav aria-label="Footer" className="md:px-10">
          <ul className="space-y-1">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} prefetch={n.href.startsWith("/dashboard") ? false : undefined} className="inline-flex min-h-9 items-center text-sm hover:text-gold-300">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="space-y-2 text-sm md:pl-10">
          <li>
            <a href={`tel:${site.phoneIntl}`} className="inline-flex min-h-10 items-center gap-3 hover:text-gold-300">
              <Phone className="h-4 w-4 text-gold-400" />
              {site.phone}
            </a>
          </li>
          <li>
            <a href={`mailto:${site.email}`} className="inline-flex min-h-10 items-center gap-3 hover:text-gold-300">
              <Mail className="h-4 w-4 text-gold-400" />
              {site.email}
            </a>
          </li>
          <li>
            <a href={site.whatsapp} className="inline-flex min-h-10 items-center gap-3 hover:text-gold-300">
              <WhatsAppIcon className="h-4 w-4 text-gold-400" />
              WhatsApp us
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
