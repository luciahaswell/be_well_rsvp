# Plan: RSVP Site Build

## Overview
Build a standalone Next.js RSVP website in the empty `be_well_rsvp/` git repo, using the exact same design system as the existing save-the-date site.

---

## Design system (from reference site)

**Colors**
```css
--burgundy:   #591e2a   /* dark wine — buttons, section bg */
--gold:       #C4A870
--orange:     #B87448   /* terracotta — section bg */
--periwinkle: #8899AB   /* muted blue-grey — form section bg */
--olive:      #464719   /* dark olive — body text */
--mauve:      #DDD5BF   /* warm cream — default bg */
```
Plus sage green `#7A8A42` for the hero section.

**Fonts**
- `Molle` (italic cursive) — display/hero headings
- `Space Grotesk` (600–700) — section headings
- `DM Sans` (300–500) — body text
- `Syne` (600–800) — label utility

---

## Architecture

**Stack:** Next.js 16.2.7 · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (base-nova)

```
be_well_rsvp/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx
│   └── api/rsvp/route.ts
├── components/
│   ├── PasswordGate.tsx
│   ├── MainContent.tsx
│   ├── RsvpForm.tsx
│   └── ui/
│       ├── button.tsx
│       ├── input.tsx
│       └── card.tsx
├── lib/utils.ts
├── .env.local.example
├── package.json
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
└── components.json
```

---

## Page structure

### 1. Password gate
Full-screen mauve background, Molle script "Etienne & Lucia", password input, burgundy submit button. Password: `loosheti`.

### 2. Main content (single scrolling page)

**Section A — Welcome to Beyul** (`bg: #7A8A42` sage)
Small-caps label, heading, intro copy about the retreat weekend.
Wave divider → burgundy.

**Section B — The Weekend** (`bg: #591e2a` burgundy)
Label "THE SHAPE OF THE WEEKEND". Four day-cards: Thu / Fri / Sat / Sun with the provided copy.
Wave divider → terracotta.

**Section C — RSVP** (`bg: #8899AB` periwinkle)
RSVP deadline note, then `RsvpForm`.

**Footer** — simple, periwinkle or mauve.

---

## RSVP Form — per-party flow

The form collects one submission per party/household. The step flow:

```
Step 1 — Party Info
  Party leader name + email
  Q: Will your party be attending?
    ├─ No  → Step: Decline (optional note) → Submit
    └─ Yes → Step 2

Step 2 — Party members
  "Who's coming?" — dynamic list
  • Party leader's name is pre-filled from Step 1 (editable)
  • "Add another guest" button adds a name field row
  • Party can be 1–N people

Step 3 — Accommodation
  Select one option for the whole party:
  A — On-site cabin / lodge room
  B — On-site camping
  C — Off-site / day guest
      Sub-question: staying multiple days OR coming just for the wedding day?

Step 4 — Transportation
  How are you getting to Beyul?
  • Driving — have space for passengers from Denver → text: how many can you fit?
  • Driving — no room for extra passengers
  • Would like a ride from Denver
  • Not sure yet

Step 5 — Dietary restrictions (per person)
  For each name collected in Step 2, render:
    ┌─ [Guest name]
    │  ☐ Vegetarian
    │  ☐ Pescatarian
    │  ☐ Vegan
    │  ☐ Gluten-free
    │  ☐ Dairy-free
    │  ☐ Nut allergy
    │  ☐ Other: _______
    │  ☐ No dietary restrictions
    └─────────────────────────────
  Rules:
  - Multi-select checkboxes (not radio buttons — people can have multiple)
  - "No dietary restrictions" is mutually exclusive — selecting it unchecks all
    others; checking any allergy unchecks "No dietary restrictions"
  - At least one box must be checked per person before the step can proceed
    (enforced per-person, not just globally)

Step 6 — Review
  Summary card of all answers, with a "Change" link back to any step.
  Submit button.

→ Thank-you state (attending) or Decline thank-you state
```

### Form state shape (TypeScript)

```ts
type DietaryOption =
  | "vegetarian" | "pescatarian" | "vegan"
  | "gluten-free" | "dairy-free" | "nut-allergy"
  | "other" | "none";

type GuestDietary = {
  name: string;
  restrictions: DietaryOption[];   // ["none"] if no restrictions
  otherText?: string;
};

type FormState = {
  leaderName: string;
  email: string;
  attending: "yes" | "no" | null;
  declineNote: string;
  partyNames: string[];            // includes leader, editable
  accommodation: "cabin" | "camping" | "offsite" | null;
  offsiteDuration: "multiday" | "weddingday" | null;
  transport: "driving-space" | "driving-nospace" | "need-ride" | "unsure" | null;
  carpoolCapacity: string;
  dietary: GuestDietary[];         // one entry per partyNames item
};
```

---

## API route

`POST /api/rsvp` accepts the full `FormState` as JSON. Flattens it for the webhook:

- `leader_name`, `email`, `attending`, `decline_note`
- `party_names` (comma-joined)
- `accommodation`, `offsite_duration`, `transport`, `carpool_capacity`
- `dietary_[name]` — one key per guest, value = comma-joined restrictions

Posts to `RSVP_WEBHOOK_URL` server env var as `application/x-www-form-urlencoded`.

`.env.local.example`:
```
RSVP_WEBHOOK_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
```

---

## Tasks

1. Bootstrap project files + npm install
2. Copy design system (globals.css + layout.tsx)
3. Add lib/utils.ts + shadcn UI primitives
4. Build PasswordGate component
5. Build MainContent with weekend-info scroll sections
6. Build multi-step RsvpForm (Steps 1–5 + review)
7. Wire API route + webhook submission
8. Compose page.tsx
9. Verify build
