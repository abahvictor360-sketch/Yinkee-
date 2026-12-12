"use client";

import { useState } from "react";
import { Download, Loader2, Printer } from "lucide-react";

type Props = { svg: string; png: string; title: string; dateLabel: string; url: string; fileBase: string };

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

function download(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Wraps text onto lines no wider than max. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function QrTools({ svg, png, title, dateLabel, url, fileBase }: Props) {
  const [busy, setBusy] = useState(false);

  async function downloadCard() {
    setBusy(true);
    try {
      const W = 1240, H = 1754; // A5 at 150 dpi, portrait
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d")!;
      const display = getComputedStyle(document.querySelector(".font-display") ?? document.body).fontFamily;
      const body = getComputedStyle(document.body).fontFamily;
      await document.fonts.ready;

      ctx.fillStyle = "#fdf9f3";
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#b8862f";
      ctx.lineWidth = 4;
      ctx.strokeRect(50, 50, W - 100, H - 100);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(68, 68, W - 136, H - 136);

      ctx.textAlign = "center";
      ctx.fillStyle = "#8c6116";
      ctx.font = `500 34px ${body}`;
      ctx.letterSpacing = "10px";
      ctx.fillText("ORDER OF PROGRAMME", W / 2, 230);
      ctx.letterSpacing = "0px";

      ctx.fillStyle = "#330c29";
      ctx.font = `italic 600 96px ${display}`;
      const lines = wrap(ctx, title, W - 260).slice(0, 3);
      let y = 360;
      for (const l of lines) {
        ctx.fillText(l, W / 2, y);
        y += 104;
      }
      ctx.fillStyle = "rgba(42,11,34,0.75)";
      ctx.font = `400 36px ${body}`;
      ctx.fillText(dateLabel, W / 2, y + 10);

      const qr = await loadImage(png);
      const size = 760;
      const qy = Math.max(y + 80, 700);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect((W - size) / 2 - 30, qy - 30, size + 60, size + 60);
      ctx.drawImage(qr, (W - size) / 2, qy, size, size);

      ctx.fillStyle = "#330c29";
      ctx.font = `600 52px ${display}`;
      ctx.fillText("Scan with your phone camera", W / 2, qy + size + 130);
      ctx.fillStyle = "rgba(42,11,34,0.6)";
      ctx.font = `400 28px ${body}`;
      ctx.fillText(url.replace(/^https?:\/\//, ""), W / 2, qy + size + 185);

      download(canvas.toDataURL("image/png"), `${fileBase}-programme-card.png`);
    } finally {
      setBusy(false);
    }
  }

  const outline =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-plum-900/25 px-5 text-sm font-medium text-plum-900 transition hover:border-plum-900";

  return (
    <div className="flex flex-wrap gap-3 print:hidden">
      <button type="button" className="btn-gold" onClick={downloadCard} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        Download printable card
      </button>
      <button type="button" className={outline} onClick={() => download(png, `${fileBase}-programme-qr.png`)}>
        <Download className="h-4 w-4" /> QR code (PNG)
      </button>
      <button
        type="button"
        className={outline}
        onClick={() => download(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, `${fileBase}-programme-qr.svg`)}
      >
        <Download className="h-4 w-4" /> QR code (SVG)
      </button>
      <button type="button" className={outline} onClick={() => window.print()}>
        <Printer className="h-4 w-4" /> Print
      </button>
    </div>
  );
}
