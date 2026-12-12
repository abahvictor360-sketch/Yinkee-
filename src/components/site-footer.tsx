import Link from "next/link";
import { ChevronRight, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from "./icons";
import { nav, site } from "@/lib/site";

const services = [
  "Wedding pages",
  "Child naming pages",
  "Burials & memorials",
  "Birthdays & thanksgivings",
  "Full event planning",
  "Ushering",
];

export function SiteFooter() {
  return (
    <footer className="bg-plum-950 text-cream-50/80">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:gap-0 lg:divide-x lg:divide-gold-500/20">
        <div className="lg:pr-10">
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">
            One page for every guest, and a team that runs the day. Weddings, naming ceremonies, burials, birthdays
            and thanksgivings.
          </p>
          <div className="mt-6 flex gap-3">
            {[
              { label: "WhatsApp", href: site.whatsapp, Icon: WhatsAppIcon },
              { label: "Instagram", href: "#", Icon: InstagramIcon },
              { label: "Facebook", href: "#", Icon: FacebookIcon },
            ].map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-lg border border-gold-500/60 text-gold-400 transition hover:bg-gold-400 hover:text-plum-950"
              >
                <Icon className="h-[18px] w-[18px]" />
              </a>
            ))}
          </div>
        </div>

        <FooterList title="Quick links">
          {nav.map((n) => (
            <FooterLink key={n.href} href={n.href}>
              {n.label}
            </FooterLink>
          ))}
        </FooterList>

        <FooterList title="What we do">
          {services.map((s) => (
            <FooterLink key={s} href="/#services">
              {s}
            </FooterLink>
          ))}
        </FooterList>

        <div className="lg:pl-10">
          <h3 className="font-display text-xl font-semibold text-gold-300">Get in touch</h3>
          <ul className="mt-5 space-y-4 text-sm">
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-gold-400" />
              <a href={`tel:${site.phoneIntl}`} className="hover:text-gold-300">{site.phone}</a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-gold-400" />
              <a href={`mailto:${site.email}`} className="hover:text-gold-300">{site.email}</a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-gold-400" />
              {site.city}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gold-500/25">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {2026} YIN. All rights reserved.</p>
          <p className="italic text-gold-300/80">{site.tagline}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterList({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="lg:px-10">
      <h3 className="font-display text-xl font-semibold text-gold-300">{title}</h3>
      <ul className="mt-5 space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="group inline-flex min-h-8 items-center gap-1.5 hover:text-gold-300">
        <ChevronRight className="h-3.5 w-3.5 text-gold-500 transition group-hover:translate-x-0.5" />
        {children}
      </Link>
    </li>
  );
}
