// Event page extras: social handles, games, wishes and confetti. Shared by the editor, actions and page.
import type { EventType } from "./event-options";

export const socialPlatforms = ["Instagram", "TikTok", "X", "Facebook", "Snapchat", "YouTube", "LinkedIn", "Hashtag"] as const;
export type SocialPlatform = (typeof socialPlatforms)[number];
export type SocialItem = { platform: SocialPlatform; handle: string };

const isPlatform = (v: unknown): v is SocialPlatform => (socialPlatforms as readonly string[]).includes(v as string);

/** Strip @, # and pasted profile URLs down to the bare handle. */
export function cleanHandle(platform: SocialPlatform, raw: string) {
  let h = raw.trim();
  if (platform === "Hashtag") h = h.replace(/^#+/, "");
  else h = h.replace(/^https?:\/\/[^/]+\/(?:add\/|in\/)?/i, "").replace(/[/?#].*$/, "").replace(/^@+/, "");
  return /^[\p{L}\p{N}._-]{1,60}$/u.test(h) ? h : "";
}

export function socialUrl({ platform, handle }: SocialItem) {
  const h = encodeURIComponent(handle);
  switch (platform) {
    case "Instagram": return `https://www.instagram.com/${h}`;
    case "TikTok": return `https://www.tiktok.com/@${h}`;
    case "X": return `https://x.com/${h}`;
    case "Facebook": return `https://www.facebook.com/${h}`;
    case "Snapchat": return `https://www.snapchat.com/add/${h}`;
    case "YouTube": return `https://www.youtube.com/@${h}`;
    case "LinkedIn": return `https://www.linkedin.com/in/${h}`;
    case "Hashtag": return `https://www.instagram.com/explore/tags/${h}`;
  }
}

export const socialLabel = (s: SocialItem) => (s.platform === "Hashtag" ? `#${s.handle}` : `@${s.handle}`);

export function cleanSocials(v: unknown): SocialItem[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object" && isPlatform(r.platform))
    .map((r) => ({ platform: r.platform as SocialPlatform, handle: cleanHandle(r.platform as SocialPlatform, String(r.handle ?? "")) }))
    .filter((s) => s.handle)
    .slice(0, 8);
}

export type QuizItem = { q: string; options: string[]; answer: number };
export type Games = { puzzle: boolean; puzzlePhoto: string; memory: boolean; quiz: QuizItem[] };
export const noGames: Games = { puzzle: false, puzzlePhoto: "", memory: false, quiz: [] };

const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Validate a games object; photo URLs are checked by the caller's isPhoto. */
export function cleanGames(v: unknown, isPhoto: (u: string) => boolean = () => true): Games {
  if (!v || typeof v !== "object") return noGames;
  const g = v as Record<string, unknown>;
  const quiz = (Array.isArray(g.quiz) ? g.quiz : [])
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
    .map((r) => {
      const options = (Array.isArray(r.options) ? r.options : []).map((o) => s(o, 100)).slice(0, 4);
      const answer = Number(r.answer);
      return { q: s(r.q, 200), options, answer: Number.isInteger(answer) ? answer : 0 };
    })
    .map((r) => {
      // Drop empty options, keeping the correct answer pointed at the same text.
      const right = r.options[r.answer];
      const options = r.options.filter(Boolean);
      return { q: r.q, options, answer: Math.max(0, options.indexOf(right ?? "")) };
    })
    .filter((r) => r.q && r.options.length >= 2 && r.options[r.answer])
    .slice(0, 10);
  const photo = s(g.puzzlePhoto, 500);
  return { puzzle: g.puzzle === true, puzzlePhoto: photo && isPhoto(photo) ? photo : "", memory: g.memory === true, quiz };
}

export const hasGames = (g: Games, photos: number) => (g.puzzle && !!g.puzzlePhoto) || (g.memory && photos >= 3) || g.quiz.length > 0;

/** Confetti suits celebrations, never a burial. */
export const confettiTypes: EventType[] = ["Wedding", "Birthday"];

export type WishItem = { who: string | null; anonymous: boolean; message: string; at: string };

export const wishesCopy: Record<EventType, { section: string; title: string; note: string; placeholder: string; button: string; empty: string; thanks: string }> = {
  Wedding: { section: "Well wishes", title: "Well wishes", note: "Leave a message for the couple. Sign it, or post it anonymously.", placeholder: "Your wish for the couple", button: "Post my wish", empty: "Be the first to leave a wish.", thanks: "Thank you. Your wish is on the wall." },
  "Child naming": { section: "Wishes", title: "Wishes for the baby", note: "Leave a prayer or a wish. Sign it, or post it anonymously.", placeholder: "Your wish or prayer for the baby", button: "Post my wish", empty: "Be the first to leave a wish.", thanks: "Thank you. Your wish is on the wall." },
  Burial: { section: "Condolence messages", title: "Condolence messages", note: "Share a memory or a word of comfort for the family. Sign it, or post it anonymously.", placeholder: "Your condolence message or a memory", button: "Post my message", empty: "Be the first to leave a message for the family.", thanks: "Thank you. Your message has been shared with the family." },
  Birthday: { section: "Birthday wishes", title: "Birthday wishes", note: "Leave a birthday wish. Sign it, or post it anonymously.", placeholder: "Your birthday wish", button: "Post my wish", empty: "Be the first to leave a wish.", thanks: "Thank you. Your wish is on the wall." },
  Other: { section: "Messages", title: "Messages", note: "Leave a message. Sign it, or post it anonymously.", placeholder: "Your message", button: "Post my message", empty: "Be the first to leave a message.", thanks: "Thank you. Your message is on the wall." },
};
