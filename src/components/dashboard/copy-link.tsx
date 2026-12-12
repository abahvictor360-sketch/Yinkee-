"use client";

import { useState } from "react";
import { Link2, Share2 } from "lucide-react";

export function CopyLink({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn-plum"
      onClick={async () => {
        await navigator.clipboard.writeText(`${window.location.origin}${path}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    >
      <Link2 className="h-4 w-4" />
      <span aria-live="polite">{copied ? "Copied" : "Copy share link"}</span>
    </button>
  );
}

export function ShareWhatsApp({ path, title }: { path: string; title: string }) {
  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900"
      onClick={() => {
        const url = `${window.location.origin}${path}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(`${title}: ${url}`)}`, "_blank", "noopener");
      }}
    >
      <Share2 className="h-4 w-4" /> Share on WhatsApp
    </button>
  );
}
