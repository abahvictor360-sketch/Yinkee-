# YIN — project brief

YIN is the product name. It replaces the "Yinkee Ltd" prototype (`docs/reference/yinkee-prototype.html`).
We build it page by page and feature by feature, backed by Supabase and deployed on Vercel.

## Copy rule

All page text comes word for word from the prototype (`docs/reference/yinkee-prototype.html`), with "Yinkee" renamed to "YIN". Only the design changes. Exceptions the owner asked for: the header button reads "Create event".

## What the prototype does (features to rebuild)

| Screen | Purpose |
|---|---|
| **Home** | Hero ("Every guest. One page. No more WhatsApp groups."), event types (weddings, child naming, burials & memorials, birthdays & thanksgivings), how it works, upcoming public events, planning & ushering services, "Book us" quote form (name, phone, type, date, guests, city, services) |
| **Browse** | Public events list with search/filter by type; private events reachable only by link |
| **Create** | Multi-step wizard: event type → details (title, date, time, venue, city, welcome) → page sections on/off → payout bank accounts (up to 2) → visibility (listed/unlisted, contribution wall on/off, allow anonymous) → "is live" share screen (copy link, WhatsApp share) |
| **Event page** | Kicker, title, intro, date/venue/host, live countdown, story timeline, photo groups (people + roles), programme, dress code + colours, venue + Google Maps, gift registry (mark item to avoid duplicates), contributions summary + recent wall, contact persons (WhatsApp), chat preview |
| **Give** | Send to listed account (copy number) → "I've sent it" with amount, quick amounts, show as named/anonymous, message → pending until host confirms → public wall |
| **Chat** | One chat per event; join with just a name; pinned host message; online count |
| **RSVP** | Name, phone, attending, party size, guest of (bride/groom side etc.), notes → access code for ushers at the gate |
| **Dashboard** | Host view: link, countdown, stats, confirm contributions, RSVPs, manage content |
| **Plan & budget** | Budget planner |
| **Vendors & venues** | Directory |

Demo events: wedding (Raph & Blessing), naming, burial. Currency ₦. Contact: 0813 361 8599, WhatsApp.

## Visual style (from `docs/reference/style-reference.jpg`)

Use the *style* only — layout rhythm, palette, typography. Not the reference company's name, logo or copy; all branding is YIN.

- **Palette:** deep plum / aubergine backgrounds (~`#3a0f2e` → `#5a1846`), warm gold accents (~`#d4a64a`, button fill ~`#f3c969`), cream/ivory light sections (~`#faf5ee`), dark plum text on cream.
- **Type:** elegant serif display headings, gold italic for hero lines; clean sans for body and nav.
- **Section labels:** small uppercase gold eyebrow text flanked by thin gold rules ("— OUR SERVICES —").
- **Hero:** dark plum left with large italic serif headline, pipe-separated event types, gold pill primary button + outlined secondary; full-bleed event photo right, fading into plum.
- **Cards:** rounded image cards; services cards with circular gold-outlined icon badge overlapping the photo bottom.
- **Gallery:** filter pills (active = plum filled, others outlined), row of rounded photos.
- **CTA band:** plum with gold botanical line-art flourishes, WhatsApp gold pill, contact list with gold icons.
- **Footer:** plum, 4 columns with gold headings, gold-outlined social icons, thin gold divider, copyright row.
- Alternating dark (plum) / light (cream) sections; generous spacing; soft shadows; photos warm and glowing.

## Stack (planned)

- Next.js (App Router) + TypeScript + Tailwind, deployed to Vercel (team: abahvictor360-3017's projects).
- Supabase: Postgres + Auth (hosts) + Storage (photos) + Realtime (chat, wall). RLS on every table.
- Images provided by the owner; backgrounds removed where needed.

## Photo library (`public/images/`)

| File | Planned use |
|---|---|
| stage-floral-chandelier-hero.jpg | Home hero (right side, fades into plum) |
| stage-floral-arch-sofa.jpg | Hero alt / gallery |
| couple-wedding-portrait.jpg | Weddings card, demo wedding event page |
| rings-on-flower.jpg | Weddings / about section |
| bride-bridesmaids-stairs.jpg | Gallery, wedding story |
| ceremony-red-drapes.jpg | Gallery, ceremonies |
| stage-white-glow.jpg | Gallery, planning & ushering |
| reception-red-gold-table.jpg | About / table setting, gallery |
| reception-pink-white.jpg | Gallery, receptions |
| table-autumn-brown.jpg | Gallery, thanksgivings |
| table-orange-white.jpg | Gallery, decor & styling |
| birthday-burgundy-backdrop.jpg | Birthdays card |
| naming-baby.jpg | Child naming card, demo naming event |
| burial-white-casket.jpg | Burials & memorials card, demo burial event |

Notes: stage-floral-chandelier-hero.jpg carries a "Sveloria Studio" watermark at the bottom and naming-baby.jpg has a small studio logo; crop or replace before launch.
All photos are ~736px wide, so they suit cards and half-width hero panels but will look soft full-bleed on large screens.

## Design skills (installed in `.claude/skills/`)

| Skill | Source | How we use it on YIN |
|---|---|---|
| `ui-ux-pro-max` | nextlevelbuilder/ui-ux-pro-max-skill (MIT) | Pre-delivery checklist, UX/accessibility rules, Next.js stack guidance (`python3 scripts/search.py "<query>" --stack nextjs`). Its generated palette (pink) is **not** used: the owner's plum and gold style wins. |
| `apple-design` | dickwu/apple-design-skill (MIT) | HIG-based review: 4.5:1 contrast on all text (`node scripts/contrast.mjs --fg … --bg …`), 44px touch targets, short motion that respects reduced motion. |
| `liquid-glass` | haider-nawaz/liquid-glass-skill | SwiftUI-only APIs, so only its principle applies to the web: translucent "glass" belongs on the navigation layer (header), never on content. |

### Rules every page follows
- Text on cream/white uses `gold-700` (#8c6116), not `gold-600`/`gold-500` (those are ~3:1, decoration only).
- Muted text on light surfaces is at least `ink/60`; on plum at least `cream-50/65`.
- Every tap target is at least 44×44px (`min-h-11`, `h-11 w-11`).
- Forms: visible labels, inline errors linked with `aria-describedby`, `aria-invalid`, focus moves to the first error, and values are kept after a failed submit.
- Toggle filters use `aria-pressed` buttons, not tabs.
- `prefers-reduced-motion` turns off smooth scrolling and transitions.
- Header is the only glass surface: `bg-plum-950/65 backdrop-blur-xl backdrop-saturate-150` once scrolled.
- No made-up testimonials or reviews; social proof only from real clients.

## Dashboards (built)

- **Auth:** Supabase email + password (`/login`), session cookies via `@supabase/ssr`, refreshed in `src/proxy.ts`, which also sends signed-out visitors from `/dashboard` and `/admin` to `/login`. Every page and server action re-checks the user on the server.
- **Host dashboard** (`/dashboard`): My events with Received / Pending / Attending per event; `/dashboard/new` (Create your event, prototype wizard fields on one page); `/dashboard/events/[id]` (prototype "Host dashboard": Copy share link, stats, Contributions with "Confirm received", Guest list with access codes, payout accounts).
- **Admin dashboard** (`/admin`, role `admin` only): totals, quote requests with status (New / Contacted / Booked / Closed), all events with host, users with Make admin / Remove admin.
- **Database:** `supabase/migrations/0002_dashboards.sql`: profiles (role host/admin, created on sign-up), events, event_accounts, rsvps (YIN-#### access code generated by the database), contributions (pending → confirmed). RLS tested locally: hosts only see their own events' guests and money, nobody can make themselves admin, guests can only add pending contributions and can't pick access codes.
- **First admin:** after the owner signs up, run `update public.profiles set role = 'admin' where email = '<owner email>';` once.
