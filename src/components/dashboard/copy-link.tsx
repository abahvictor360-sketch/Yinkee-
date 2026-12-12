"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";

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
