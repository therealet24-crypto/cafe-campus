# Café Campus — CBTL Singapore Student Campaign Prototype

An interactive student-loyalty and gamified coffee-ordering web app designed for **The Coffee Bean & Tea Leaf (CBTL) Singapore**, built during a Y3S1 polytechnic marketing campaign project to drive top-of-mind awareness and repeat study-session visits (inspired by digital-first habit loops like Luckin Coffee).

**Live Demo:** https://cafecampus.vercel.app

## Problem → System → Outcome

- **Problem:** University and polytechnic students treat café chains interchangeably; traditional promo flyers rarely build repeat visit habits.
- **System:** A mobile-first React + TypeScript web app combining an archetype quiz, a multi-station **Barista Mama** mini-game, a 7-day punch-card streak, 10-craft SKU mastery tracking, and outlet stamp rallies—backed by pure, unit-tested scoring and cap logic.
- **Outcome:** Delivered a working interactive prototype alongside the campaign deck, demonstrating how software and gamification can reinforce student retention and brand recall.

## Key Features

- **Barista Mama Mini-Game:** Multi-station interactive flow (grind, timing gauge, trace pour, bakery & whip) with forgiving 1–3 star scoring and daily shift/point caps (`3 shifts/day`, `150 game pts/day`).
- **Loyalty & Habit Mechanics:** 7-day punch-card streak unlocking a free drink on Day 7, 10/10 SKU Mastery voucher unlocks, 15% Study Squad group discount (3+ friends), and `.edu.sg` Espresso Elite pricing tier.
- **Unit-Tested Business Rules:** Core scoring, caps, streak, and discount logic isolated in `src/utils/gameScoring.ts` and verified with **Vitest** (`src/__tests__/gameScoring.test.ts`).
- **Campus Hub & Handbook:** Archetype quiz, quest log, mastery vault, squishy shelf, and interactive outlet stamp rally across Singapore locations.

## Tech Stack

- **Frontend:** React 19, TypeScript 5.7, Tailwind CSS v4, Motion, Lucide React
- **Build & Testing:** Vite 6, Vitest 3
- **Architecture:** Modular React Context (`src/context/CampusContext.tsx`), typed data catalogs (`src/data/`), pure scoring utilities (`src/utils/gameScoring.ts`)

## Run Locally

```bash
npm install
npm run dev      # start Vite dev server
npm test         # run Vitest unit tests
npm run build    # type-check (tsc --noEmit) and build production bundle
```

> **Note:** Concept prototype created for educational/portfolio purposes only; not affiliated with or endorsed by The Coffee Bean & Tea Leaf.
