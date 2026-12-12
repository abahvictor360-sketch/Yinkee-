import Link from "next/link";

/** YIN wordmark: a gold ring monogram plus the name in display serif. */
export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  const text = tone === "light" ? "text-cream-50" : "text-plum-900";
  return (
    <Link href="/" className="group inline-flex items-center gap-3" aria-label="YIN home">
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0 text-gold-400" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="24" cy="24" r="18.5" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
        <path
          d="M15 14.5 L24 25 L33 14.5 M24 25 V34"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="9.5" r="1.3" fill="currentColor" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.9rem] font-semibold tracking-[0.12em] ${text}`}>YIN</span>
        <span className="mt-0.5 text-[0.58rem] font-medium tracking-[0.42em] text-gold-400 uppercase">
          Events
        </span>
      </span>
    </Link>
  );
}
