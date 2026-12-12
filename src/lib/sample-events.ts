import type { StaticImageData } from "next/image";
import couple from "../../public/images/couple-wedding-portrait.jpg";
import baby from "../../public/images/naming-baby.jpg";
import burial from "../../public/images/burial-white-casket.jpg";

/** Sample public events shown until the events table in Supabase is live. */
export type PublicEvent = {
  slug: string;
  type: "Wedding" | "Child naming" | "Burial" | "Birthday";
  title: string;
  date: string; // ISO date
  city: string;
  venue: string;
  members: number;
  img: StaticImageData;
};

export const sampleEvents: PublicEvent[] = [
  { slug: "raph-and-blessing", type: "Wedding", title: "Raph & Blessing", date: "2027-01-16", city: "Lagos", venue: "Grace Court Event Centre", members: 214, img: couple },
  { slug: "baby-adaeze", type: "Child naming", title: "Baby Adaeze Okeke", date: "2026-12-26", city: "Enugu", venue: "Okeke family compound", members: 63, img: baby },
  { slug: "pa-emmanuel-ojo", type: "Burial", title: "Pa Emmanuel Adebayo Ojo", date: "2027-01-02", city: "Ibadan", venue: "St. Peter’s Cathedral, Aremo", members: 178, img: burial },
];
