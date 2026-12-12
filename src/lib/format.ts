const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
export const formatNaira = (n: number) => naira.format(n);

const dateShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
/** "16 Jan 2027", as in the prototype. Accepts a YYYY-MM-DD date. */
export const formatDateShort = (d: string) => dateShort.format(new Date(`${d.slice(0, 10)}T12:00:00Z`));

const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" });
export const formatDateTime = (d: string) => dateTime.format(new Date(d));

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, "and")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "event";
}

/** Links look like /e/raph-and-blessing: lowercase letters, numbers and single hyphens. */
export const isValidSlug = (s: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length >= 3 && s.length <= 60;
