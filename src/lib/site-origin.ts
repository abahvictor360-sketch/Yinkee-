import "server-only";
import { headers } from "next/headers";

/** The site's public origin, for links inside messages. */
export async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) return `${host.startsWith("localhost") ? "http" : "https"}://${host}`;
  return productionOrigin();
}

/** Origin for jobs that run without a visitor (the daily reminder job). */
export function productionOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "https://yin-ruddy.vercel.app";
}
