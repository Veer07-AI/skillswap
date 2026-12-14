# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**Roll No:** `2601010056`

A responsive peer-to-peer skill exchange web app where students teach what they know, learn what they need, and pay each other in time credits instead of money.

## Implemented Features

- **Skill Marketplace:** 14 seeded skill offers across 6 categories (`Programming`, `Design`, `Music`, `Languages`, `Academics`, `Career`), combined search (title/mentor), category & level filters, sorting (rating, cost low-to-high, cost high-to-low), `Fully Booked` handling, and self-booking protection.
- **Session Booking & Validation:** Modal slot picker enforcing all 5 booking blocks (insufficient credits, taken/past slot, max 3 active bookings, overlapping time range, self-booking) with immediate credit deduction and unique `BK-XXXX` booking IDs.
- **Credit Wallet:** Starts every member at 10 credits with a complete transaction ledger (`booking`, `refund`, `earning`) where `balance === 10 + sum(ledger)` at all times, plus CSV export.
- **My Sessions:** Lists learner bookings with status transitions (`Booked` → `Completed` or `Cancelled`), 2-hour cancellation refund rule (`>= 2h` full refund, `< 2h` 50% rounded down, slot reopened), and one-time 1–5 star ratings on completed sessions.
- **Mentor Desk:** Create new offers with validation (title, category, level, 30/60 min duration, 1–5 credits, >=1 future slot), view bookings sorted by start time, mark `Booked` sessions `Completed` only after start time (crediting the mentor's wallet), and view the Top Mentors leaderboard.
- **Persistence & Controls:** Full `localStorage` persistence, Demo Member Switcher, Reset Demo Data button, and Light/Dark mode toggle.

## Architecture

- `index.html` — Semantic layout, top-right Roll No badge, navigation, and modal/toast containers.
- `styles.css` — Daylight-first slate/indigo/emerald/amber/rose design system with `tabular-nums` and responsive grids.
- `seed.js` — Deterministic relative-time seed generator (5 demo members, 14 offers, past-start & <2h demo slots).
- `engine.js` — Centralized pure state engine for all booking, cancellation, completion, rating, and ledger rules.
- `app.js` — UI rendering, `localStorage` persistence, and event wiring.
- `tests.mjs` — Node.js automated test suite covering all 14+ self-test scenarios.

## Running Tests

```bash
node tests.mjs
```

## AI Tools Used

- Built with Google Antigravity.
