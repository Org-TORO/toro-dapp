# Landing Page Redesign — Design Brief

**Status:** chapter map implemented (2026-09-26) — pending visual pass
**Scope:** `app/page.tsx` (+ minor `layout.tsx` font links, `globals.css`)

## Problem

The old landing followed the default SaaS formula: hero + stats bar + 4
feature cards + field-app video + debut video + awards + roadmap timeline +
team circles. Generic patterns (glassmorphism cards, glow borders, gradient
blobs, fade-in-every-block) make it read as "template UI" regardless of polish.
No narrative — nothing the visitor can *follow*.

## Core idea

**One can, one journey.** TORO-01 is a real, on-chain trace with a beginning
(catch off Bình Định), middle (factory), and end (shipment). The can is the
protagonist; the blockchain is the plot device, not the headline.

## Chapter map

| # | Chapter | Content | Data source |
|---|---------|---------|-------------|
| 0 | **The Can** | Full-screen hero: 3D can, one story line ("Every can remembers the ocean"), scroll cue. Can drifts/rotates subtly as you scroll away. | — |
| 1 | **The Catch** | Real source data: Yellowfin, Longline, Bình Định, Pacific Ocean, 800 kg, HACCP. Editorial spec-sheet rows + ocean visual. | `traceIndex.json` → TORO-01 batch stage 1 |
| 2 | **The Factory** | 1,950 kg in → 3,900 cans out; facility footage (kept). | batch stages 2–3 |
| 3 | **The Proof** | Cold storage 2 °C, warehouse, shipment — then the reveal: every step is a signed tx on Solana. Show real tx hash / recorder key / Solscan link in mono. | lot stages 4–5 |
| 4 | **Your Turn** | "Scan it yourself." QR of the trace URL + CTA to `/explorer/TORO-01`. | generated client-side |
| 5 | **Epilogue** | Compressed: partners marquee, awards (3 items), team (4 avatars), roadmap link, footer as usual. | static |

Post-brief addition: **Expansion** chapter (between Voyage and Epilogue),
`components/ExpansionMap.tsx` — react-simple-maps dark nautical map, Quy
Nhơn home port with dotted lanes to Busan, Tokyo, Rotterdam; pilot-partner
call to action.

## Design principles

- **Editorial, not component-library.** Big display serif (Fraunces) for
  headlines; monospace (JetBrains Mono) for on-chain data as texture; dotted
  spec-sheet rows instead of cards.
- **Real data only.** Every number on the page comes from `traceIndex.json`
  (TORO-01) so re-indexing after a re-seed never makes the story false.
- **Scroll-driven motion** (framer-motion `useScroll`) over per-block
  `whileInView` fades. The page should feel like a descent through water.
- **Restraint.** No stats bar, no feature-card grid, no glassmorphism. One
  material metaphor: ocean depth.
- Vietnamese locale (`lang="vi"`) stays; dates render `vi-VN` like the rest
  of the app.

## Current design rules (2026-12-28)

These win over older notes in this file.

- **One chapter, one claim, one picture.** A short plain headline built from TORO-01's record, and a single thing that proves it. No kickers, chapter numbers, italics or slogans, and no fact told twice.
- **Everything hangs in the water.** No cards, no cream or paper surfaces, no bordered panels on the landing page. Pale rope (`#cbe8e8`) on the blue sea; gold only for what you press or should notice.
- **Pictures come from fishing:** the five records hang from a longline (TORO-01 was caught by longline), signatures are drawn in the water, the roadmap is a chart course (sailed legs solid, legs ahead dashed), the expansion is a sea map.
- **Type:** Philosopher Bold for headlines and figures (its curves match the painted sea and the can's label), Be Vietnam Pro for text, JetBrains Mono for signatures. Three sizes per chapter: headline, lead, figures. Headlines are large and pure white; text is much smaller, regular weight and pale aqua (`#cbe6e8`), so the two never look alike. No yellow headlines.
- **Width:** 84rem with one gutter shared by header, chapters and footer. Layouts differ from chapter to chapter and use the edges.
- **Height:** content sets it, on every screen. Contents stay compact (headlines up to 4.5rem) and stand alone: with one chapter in the middle of a desktop window, its neighbours are out of sight (46% of the window height between two chapters, 16rem on phones).
- **Only empty sea separates chapters.** No lines, foam, tints, darker layers or transition effects between them; all were tried and rejected.
- **One rope joins the chapters** on wide screens (`components/StoryRope.tsx`): from the boat, behind the phone, along the longline, under the can, past the signatures and the roadmap, home to Quy Nhơn. It never crosses text and never ends in open water. The current carries it left and right all the time, its parts out of step, and it is held only where it is tied to something.
- **Roadmap:** one pencilled arrow, "We are here", points at the current phase (`CURRENT_PHASE` in `app/LandingChapters.tsx`). It is the only handwriting (Patrick Hand) on the page.
- **Scroll:** paced, but gently (`LINGER` 0.4), so it does not stop at each chapter.
- **Sea life frames the copy.** Two jellyfish stay in the margins; on phones a soft shadow on the text itself keeps it readable.
- **Arrival:** titles start refracted, as if seen through water, and settle clear in about 1s. Blocks rise behind them, once.
- **Hover depends on the control:**
  - solid button (`.buoy`): rocks once like a float; its fill never changes
  - text link (`.drift`): the arrow or label is carried a few pixels
  - navigation (`.swim`): a small gold tuna swims in under the label
  - outlined, empty button (`.tide`): water rises inside the outline
  - record on the longline: the hook is tugged as if something bit
  - award in the list: the name moves in a little; the selected one is gold
  - never a brighter colour plus an underline, and never water over a solid button or a text link
- **Page change:** the painted shallows, then the deep, sweep over the window while the can's own tuna swim past the next page's name. Browser back and forward play it too, from the opposite direction, and return to the earlier scroll position.
- **Loading waits for the 3D** (`components/OceanWait.tsx`): deep water with a bobbing float covers the page until the ocean has drawn its first frame, then drains away. The 3D can loads right after it, off screen. The flat sky, boat and can are only for devices that cannot run 3D; they never stand in while it loads.
- Reduced motion turns all of this off.

## Removed from the old page

- Stats bar (fold key facts into chapters)
- "Why Toro" 4-card grid
- Full DEBUT/achievements/timeline/team sections → compressed epilogue
- Old SVG annotation overlay on the can hover (replaced by minimal hero)

## Implementation checklist

All items implemented 2026-09-26; pending a visual pass in `npm run dev`.

- [x] `layout.tsx`: Google Fonts links (Fraunces, JetBrains Mono)
- [x] `globals.css`: font-family vars / utility classes
- [x] `page.tsx` chapters 0–5 wired to TORO-01 data
- [x] Hero scroll-away parallax on the can
- [x] Ocean chapter visual (depth gradient + light rays)
- [x] Proof chapter: tx hashes + Solscan links
- [x] Your Turn: QR (qrcode lib, already a dep)
- [x] Epilogue: partners + awards + team
- [x] `npm run build` green; real-data render verified in exported HTML

## Future ideas (not in scope now)

- Pinned can that follows the scroll through all chapters (sticky + chapter
  transforms)
- Sound design (subtle ocean ambience)
- GSAP ScrollTrigger-level choreography
- Horizontal-scroll factory chapter with facility photography
