export function SectionHeading({
  eyebrow,
  title,
  tone = "dark",
  className = "",
}: {
  eyebrow: string;
  title: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <p className={`eyebrow ${tone === "dark" ? "text-gold-400" : ""}`}>{eyebrow}</p>
      <div className="mt-4 flex w-full items-center justify-center gap-6">
        <span className={`hidden h-px w-16 sm:block ${tone === "dark" ? "bg-gold-500/60" : "bg-gold-600/50"}`} />
        <h2
          className={`heading-display text-4xl sm:text-5xl ${tone === "dark" ? "text-cream-50" : "text-plum-900"}`}
        >
          {title}
        </h2>
        <span className={`hidden h-px w-16 sm:block ${tone === "dark" ? "bg-gold-500/60" : "bg-gold-600/50"}`} />
      </div>
    </div>
  );
}
