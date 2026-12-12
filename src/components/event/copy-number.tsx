"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export function CopyNumber({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          /* clipboard blocked: the number is still on screen */
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-gold-300/60 px-4 text-sm font-medium text-gold-100 transition hover:bg-gold-300 hover:text-plum-950"
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      <span aria-live="polite">{copied ? "Copied" : "Copy number"}</span>
    </button>
  );
}
