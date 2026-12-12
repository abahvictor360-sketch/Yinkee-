import Image from "next/image";
import type { Photo } from "@/lib/event-page";

/** A host photo: a bundled sample image or a public Supabase Storage URL. */
export function EventPhoto({ src, alt, sizes, className = "", preload = false }: { src: Photo; alt: string; sizes: string; className?: string; preload?: boolean }) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      placeholder={typeof src === "string" ? "empty" : "blur"}
      className={`object-cover ${className}`}
    />
  );
}
