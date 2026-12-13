import type { StaticImageData } from "next/image";
import type { EventType } from "./event-options";
import { noGames, type Games, type SocialItem, type WishItem } from "./page-extras";
import couple from "../../public/images/couple-wedding-portrait.jpg";
import baby from "../../public/images/naming-baby.jpg";
import burial from "../../public/images/burial-white-casket.jpg";
import rings from "../../public/images/rings-on-flower.jpg";
import ceremony from "../../public/images/ceremony-red-drapes.jpg";
import bridesmaids from "../../public/images/bride-bridesmaids-stairs.jpg";
import stageGlow from "../../public/images/stage-white-glow.jpg";
import redGold from "../../public/images/reception-red-gold-table.jpg";
import pinkWhite from "../../public/images/reception-pink-white.jpg";
import chandelier from "../../public/images/stage-floral-chandelier-hero.jpg";
import archSofa from "../../public/images/stage-floral-arch-sofa.jpg";
import orangeWhite from "../../public/images/table-orange-white.jpg";
import autumn from "../../public/images/table-autumn-brown.jpg";

export type Photo = string | StaticImageData;
export type StoryItem = { mark: string; title: string; text: string };
export type PersonItem = { group: string; name: string; role: string };
export type ProgrammeItem = { time: string; item: string };
export type ColorItem = { name: string; hex: string };
export type ContactItem = { name: string; role: string; phone: string };
export type Account = { bank: string; name: string; number: string };
export type WallItem = { who: string; amount: number | null; message: string | null; status: string; at: string };

/** Everything the public page at /e/{slug} needs. */
export type EventPage = {
  slug: string;
  type: EventType;
  title: string;
  subtitle: string;
  host: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM, may be empty
  venue: string;
  city: string;
  address: string;
  intro: string;
  cover: Photo | null;
  gallery: Photo[];
  story: StoryItem[];
  people: PersonItem[];
  programme: ProgrammeItem[];
  dressNote: string;
  colors: ColorItem[];
  contacts: ContactItem[];
  accounts: Account[];
  hasSides: boolean;
  sectionsOff: string[];
  wallMode: "Names and amounts" | "Names only" | "Hidden";
  allowAnonymous: boolean;
  raised: number;
  givers: number;
  wall: WallItem[];
  sample: boolean;
  memoryPhoto: string | null;
  memoryCaption: string;
  socials: SocialItem[];
  games: Games;
  confetti: boolean;
  celebrations: number;
  wishes: WishItem[];
  /** Set when the event is not live yet: only its host or an admin can load it. */
  draft?: { eventId: string; status: string };
  /** Per-event wording that replaces the type defaults (used by the samples). */
  copy?: Partial<(typeof pageCopy)[EventType]>;
  notes?: Record<string, string>;
};

/** Per-type wording, taken from the prototype's sample events. */
export const pageCopy: Record<
  EventType,
  { kicker: string; countLabel: string; storyTitle: string; giveTitle: string; giveShort: string; giveLine: string; msgPh: string; coverHint: string }
> = {
  Wedding: {
    kicker: "The wedding of",
    countLabel: "Until we say I do",
    storyTitle: "Our love story",
    giveTitle: "Gifts & contributions",
    giveShort: "Send a gift",
    giveLine: "Your presence is the gift. If you would like to bless the couple further, send a contribution to either account below.",
    msgPh: "Congratulations to you both…",
    coverHint: "Drop a photo of the couple",
  },
  "Child naming": {
    kicker: "The naming ceremony of",
    countLabel: "Until the naming",
    storyTitle: "Baby’s names",
    giveTitle: "Gifts & contributions",
    giveShort: "Send a gift",
    giveLine: "Send a gift to the account below. The parents will thank you personally.",
    msgPh: "Welcome to the world, little one…",
    coverHint: "Drop a photo of baby",
  },
  Burial: {
    kicker: "Celebrating the life of",
    countLabel: "Until the funeral service",
    storyTitle: "Life story",
    giveTitle: "Support the family",
    giveShort: "Support the family",
    giveLine: "Condolence contributions go directly to the family to help with the funeral arrangements.",
    msgPh: "",
    coverHint: "Drop a portrait",
  },
  Birthday: {
    kicker: "Celebrating",
    countLabel: "Until the day",
    storyTitle: "About",
    giveTitle: "Gifts & contributions",
    giveShort: "Send a gift",
    giveLine: "Your presence is the gift. If you would like to send something, use the account below.",
    msgPh: "",
    coverHint: "Drop a photo",
  },
  Other: {
    kicker: "You are invited to",
    countLabel: "Until the day",
    storyTitle: "About",
    giveTitle: "Gifts & contributions",
    giveShort: "Send a gift",
    giveLine: "Your presence is the gift. If you would like to send something, use the account below.",
    msgPh: "",
    coverHint: "Drop a photo",
  },
};

/** People-group headings and notes, from the prototype. */
export const groupNotes: Record<string, string> = {
  "The groomsmen": "The men in suits, led by the best man.",
  "The bridal train": "The bride’s ladies, led by the chief bridesmaid.",
  Godparents: "Standing with the baby and the parents.",
  "The children": "Receiving condolences on behalf of the family.",
};

/** Which page sections a creator switch turns off. */
export const sectionKeys = {
  countdown: ["Countdown"],
  story: ["Love story", "Baby’s names", "Life story", "About"],
  gallery: ["Photo gallery"],
  people: ["Groomsmen", "Bridal train", "Godparents", "Family"],
  programme: ["Programme"],
  venue: ["Venue & map"],
  dress: ["Dress code"],
  give: ["Contributions", "Condolence contributions"],
  rsvp: ["RSVP"],
  wishes: ["Well wishes", "Wishes", "Condolence messages", "Birthday wishes", "Messages"],
} as const;

export const copyFor = (ev: Pick<EventPage, "type" | "copy">) => ({ ...pageCopy[ev.type], ...ev.copy });

export const isOn = (ev: Pick<EventPage, "sectionsOff">, key: keyof typeof sectionKeys) =>
  !sectionKeys[key].some((s) => ev.sectionsOff.includes(s));

/** Start of the event as a timestamp, read as Lagos time (UTC+1, no daylight saving). */
export const eventStart = (ev: Pick<EventPage, "date" | "time">) =>
  new Date(`${ev.date}T${ev.time || "00:00"}:00+01:00`).getTime();

export const mapUrl = (ev: Pick<EventPage, "venue" | "address" | "city">) =>
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent([ev.venue, ev.address || ev.city].filter(Boolean).join(", "));

const yinContact: ContactItem = { name: "YIN", role: "Planning & ushering", phone: "0813 361 8599" };

const base = { sectionsOff: [], wallMode: "Names and amounts" as const, allowAnonymous: true, sample: true, wall: [], memoryPhoto: null, memoryCaption: "", socials: [], games: noGames, confetti: true, celebrations: 0, wishes: [] };

/** The prototype's three sample events, shown until real events exist. */
export const samplePages: EventPage[] = [
  {
    ...base,
    slug: "raph-and-blessing",
    type: "Wedding",
    title: "Raph & Blessing",
    subtitle: "",
    host: "Raph & Blessing",
    date: "2027-01-16",
    time: "11:00",
    venue: "Grace Court Event Centre",
    city: "Lagos",
    address: "Admiralty Way, Lekki Phase 1, Lagos",
    intro: "We met in a church choir in 2019 and have been singing the same song since. Join us as we say yes before God and everyone we love.",
    cover: couple,
    gallery: [rings, ceremony, bridesmaids, stageGlow, redGold, pinkWhite],
    story: [
      { mark: "2019", title: "First note", text: "Blessing joined the choir at St. Luke’s, Yaba. Raph was the tenor who kept missing his cue." },
      { mark: "2021", title: "First date", text: "Suya in Ikoyi and a three-hour conversation that ended only because the spot was closing." },
      { mark: "2024", title: "Long distance", text: "A year apart between Lagos and Abuja, kept alive by voice notes and weekend flights." },
      { mark: "2026", title: "The question", text: "Raph proposed on the Lekki–Ikoyi bridge at sunset. She said yes before he finished the sentence." },
    ],
    people: [
      { group: "The groomsmen", name: "Tunde Bakare", role: "Best man" },
      { group: "The groomsmen", name: "Emeka Obi", role: "Groomsman" },
      { group: "The groomsmen", name: "Seyi Adewale", role: "Groomsman" },
      { group: "The groomsmen", name: "David Okon", role: "Groomsman" },
      { group: "The groomsmen", name: "Ifeanyi Nwosu", role: "Groomsman" },
      { group: "The groomsmen", name: "Kola Ade", role: "Groomsman" },
      { group: "The bridal train", name: "Ada Eze", role: "Chief bridesmaid" },
      { group: "The bridal train", name: "Funmi Lawal", role: "Bridesmaid" },
      { group: "The bridal train", name: "Chioma Udeh", role: "Bridesmaid" },
      { group: "The bridal train", name: "Zainab Bello", role: "Bridesmaid" },
      { group: "The bridal train", name: "Tolu Ajayi", role: "Bridesmaid" },
      { group: "The bridal train", name: "Esther Mark", role: "Flower girl" },
    ],
    programme: [
      { time: "10:00", item: "Guests arrive, YIN ushers at the church gate" },
      { time: "11:00", item: "Church ceremony, St. Luke’s Anglican Church, Yaba" },
      { time: "13:30", item: "Photographs with family and friends" },
      { time: "15:00", item: "Reception opens at Grace Court" },
      { time: "16:00", item: "Couple’s entrance and first dance" },
      { time: "17:30", item: "Cutting of the cake and toasts" },
      { time: "19:00", item: "Dancing until late" },
    ],
    dressNote: "Family and friends of the couple: emerald green and gold aso-ebi. Other guests: formal wear in any colour.",
    colors: [
      { name: "Emerald", hex: "#0f6b4f" },
      { name: "Gold", hex: "#c9a227" },
      { name: "Ivory", hex: "#f1ebdc" },
    ],
    contacts: [
      { name: "Tunde Bakare", role: "Best man · groom’s side", phone: "0803 214 5567" },
      { name: "Ada Eze", role: "Chief bridesmaid · aso-ebi", phone: "0812 778 3301" },
      yinContact,
    ],
    accounts: [
      { bank: "GTBank", name: "Blessing Nwankwo", number: "0123456789" },
      { bank: "Access Bank", name: "Raphael Adeyemi", number: "0987654321" },
    ],
    hasSides: true,
    notes: { "The bridal train": "Blessing’s ladies, led by the chief bridesmaid." },
    raised: 1180000 + 50000 + 100000 + 25000 + 150000,
    givers: 45,
  },
  {
    ...base,
    slug: "baby-adaeze",
    type: "Child naming",
    title: "Baby Adaeze Okeke",
    subtitle: "",
    host: "Chidi & Ngozi Okeke",
    date: "2026-12-26",
    time: "10:00",
    venue: "Okeke family compound",
    city: "Enugu",
    address: "14 Ogui Road, Enugu",
    intro: "God has blessed our home with a daughter. Come and help us welcome her and give her a name.",
    cover: baby,
    gallery: [orangeWhite, archSofa, pinkWhite],
    story: [
      { mark: "Adaeze", title: "Daughter of the king", text: "Chosen by her father, after his grandmother." },
      { mark: "Chiamaka", title: "God is beautiful", text: "Chosen by her mother." },
      { mark: "Oluchi", title: "The work of God", text: "Chosen by her grandparents." },
    ],
    people: [
      { group: "Godparents", name: "Obinna Eze", role: "Godfather" },
      { group: "Godparents", name: "Uche Eze", role: "Godmother" },
    ],
    programme: [
      { time: "10:00", item: "Arrival of guests" },
      { time: "10:30", item: "Prayers and thanksgiving" },
      { time: "11:00", item: "Naming rites: water, honey, salt, kola" },
      { time: "12:00", item: "Presentation of the child" },
      { time: "12:30", item: "Lunch and celebration" },
    ],
    dressNote: "White and lilac for everyone.",
    colors: [
      { name: "White", hex: "#f6f5f1" },
      { name: "Lilac", hex: "#b49fcc" },
    ],
    contacts: [
      { name: "Chidi Okeke", role: "Father", phone: "0806 455 1290" },
      { name: "Aunty Nkechi", role: "Family · directions", phone: "0813 902 4478" },
      yinContact,
    ],
    accounts: [{ bank: "Zenith Bank", name: "Ngozi Okeke", number: "2034567811" }],
    hasSides: false,
    copy: {
      storyTitle: "Her names",
      giveTitle: "Gifts for Adaeze",
      giveLine: "Send a gift for Adaeze to the account below. Her parents will thank you personally.",
    },
    notes: { Godparents: "Standing with Adaeze and her parents." },
    raised: 220000 + 100000 + 10000 + 50000,
    givers: 17,
  },
  {
    ...base,
    slug: "pa-emmanuel-ojo",
    type: "Burial",
    title: "Pa Emmanuel Adebayo Ojo",
    subtitle: "1938 – 2026",
    host: "The Ojo family",
    date: "2027-01-02",
    time: "09:00",
    venue: "St. Peter’s Cathedral, Aremo",
    city: "Ibadan",
    address: "Aremo, Ibadan, Oyo State",
    intro: "With gratitude to God for a life well spent, the Ojo family announces the passing of our father, grandfather and friend, aged 88.",
    cover: burial,
    gallery: [chandelier, autumn, stageGlow],
    story: [
      { mark: "1938", title: "Born in Ogbomoso", text: "The third of seven children of a cocoa farmer and a cloth trader." },
      { mark: "1962", title: "The teacher", text: "Began teaching mathematics at Oke-Ado Grammar School, where he later served as principal for 22 years." },
      { mark: "1965", title: "Married Comfort", text: "Fifty-eight years of marriage, four children and eleven grandchildren." },
      { mark: "1998", title: "Church warden", text: "In retirement he served St. Peter’s as warden and ran its Saturday lessons for young people." },
      { mark: "2026", title: "Called home", text: "He passed peacefully, surrounded by his family." },
    ],
    people: [
      { group: "His children", name: "Dr. Kemi Ojo-Bello", role: "Daughter" },
      { group: "His children", name: "Engr. Tayo Ojo", role: "Son" },
      { group: "His children", name: "Mrs. Bisi Adeleke", role: "Daughter" },
      { group: "His children", name: "Mr. Femi Ojo", role: "Son" },
    ],
    programme: [
      { time: "Thu, 5pm", item: "Service of songs at the family house, Bodija" },
      { time: "Fri, 7pm", item: "Wake keeping" },
      { time: "Sat, 9am", item: "Funeral service, St. Peter’s Cathedral" },
      { time: "Sat, 12pm", item: "Interment, family plot" },
      { time: "Sat, 2pm", item: "Reception, Oke-Ado Grammar School hall" },
    ],
    dressNote: "Black and white for guests. Family in navy aso-oke.",
    colors: [
      { name: "Black", hex: "#1c1c1c" },
      { name: "White", hex: "#f6f5f1" },
      { name: "Navy", hex: "#1f2f55" },
    ],
    contacts: [
      { name: "Engr. Tayo Ojo", role: "Family spokesperson", phone: "0802 331 6654" },
      { name: "Femi Ojo", role: "Transport & buses", phone: "0809 117 2083" },
      yinContact,
    ],
    accounts: [{ bank: "First Bank", name: "Kemi Ojo-Bello", number: "3012345678" }],
    hasSides: false,
    copy: { storyTitle: "His life", msgPh: "May his soul rest in peace…" },
    notes: { "His children": "Receiving condolences on behalf of the family." },
    raised: 1450000 + 250000 + 50000 + 75000,
    givers: 40,
  },
];

const sampleWall: Record<string, WallItem[]> = {
  "raph-and-blessing": [
    { who: "Chioma Udeh", amount: 30000, message: "Can’t wait to dance!", status: "pending", at: "5" },
    { who: "Aunty Funke Adeyemi", amount: 50000, message: "God bless your home. Love, Aunty F.", status: "confirmed", at: "35" },
    { who: "Anonymous", amount: 100000, message: "Happy married life to you both.", status: "confirmed", at: "80" },
    { who: "Tunde Bakare", amount: 25000, message: "My guy! Finally.", status: "confirmed", at: "160" },
    { who: "St. Luke’s Choir", amount: 150000, message: "From all your choir family.", status: "confirmed", at: "300" },
  ],
  "baby-adaeze": [
    { who: "Grandma Okeke", amount: 100000, message: "Welcome, my princess.", status: "confirmed", at: "140" },
    { who: "Anonymous", amount: 10000, message: "Long life and good health.", status: "confirmed", at: "260" },
    { who: "Obinna Eze", amount: 50000, message: null, status: "confirmed", at: "400" },
  ],
  "pa-emmanuel-ojo": [
    { who: "Oke-Ado Grammar School Old Students", amount: 250000, message: "Rest well, Principal.", status: "confirmed", at: "200" },
    { who: "Anonymous", amount: 50000, message: "He taught me. May his soul rest in peace.", status: "confirmed", at: "500" },
    { who: "Bodija Estate Residents", amount: 75000, message: null, status: "confirmed", at: "900" },
  ],
};
for (const p of samplePages) p.wall = sampleWall[p.slug] ?? [];
