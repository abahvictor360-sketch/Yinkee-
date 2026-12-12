import { Mail, MapPin, Phone } from "lucide-react";
import { Botanical, WhatsAppIcon } from "../icons";
import { site } from "@/lib/site";

export function CtaBand() {
  return (
    <section id="contact" className="relative overflow-hidden bg-gradient-to-r from-plum-900 via-plum-800 to-plum-900">
      <Botanical className="pointer-events-none absolute -bottom-6 -left-4 hidden md:block h-56 w-40 text-gold-500/70 sm:h-64 sm:w-48" />
      <Botanical className="pointer-events-none absolute -right-4 hidden md:block -bottom-6 h-56 w-40 -scale-x-100 text-gold-500/70 sm:h-64 sm:w-48" />
      <div className="relative mx-auto grid max-w-5xl gap-10 px-8 py-16 sm:px-16 md:grid-cols-[1.4fr_1fr] md:items-center md:divide-x md:divide-gold-500/30">
        <div className="text-center md:pr-10 md:text-left">
          <h2 className="heading-display text-4xl text-cream-50 sm:text-[2.7rem]">Let’s plan your next celebration</h2>
          <p className="mt-3 text-cream-50/75">
            Get in touch and we’ll make the day memorable, and the planning stress-free.
          </p>
          <a href={site.whatsapp} className="btn-gold mt-7">
            <WhatsAppIcon className="h-5 w-5" />
            Enquire on WhatsApp
          </a>
        </div>
        <ul className="mx-auto space-y-4 text-cream-50/90 md:mx-0 md:pl-10">
          <li className="flex items-center gap-3">
            <Phone className="h-5 w-5 text-gold-400" />
            <a href={`tel:${site.phoneIntl}`} className="hover:text-gold-300">{site.phone}</a>
          </li>
          <li className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-gold-400" />
            <a href={`mailto:${site.email}`} className="hover:text-gold-300">{site.email}</a>
          </li>
          <li className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-gold-400" />
            {site.city}
          </li>
        </ul>
      </div>
    </section>
  );
}
