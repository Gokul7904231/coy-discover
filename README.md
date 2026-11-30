# Coy Discover

A mobile-first Discover tab with swipe gestures and mutual-only matching. Built as a take-home for Coy.

## Stack

- Next.js App Router, JavaScript, React
- framer-motion for drag and match animation
- Plain CSS using Coy's supplied design tokens
- Server-only JSON store at `data/db.json`
- Pure logic in `.mjs` so `node --test` can import it directly

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 at 390x844. The app starts on Discover.

## Test

```bash
npm test
npm run build
```

## Demo flow

1. Swipe right on the first card (Aarav). No match, the deck advances.
2. Swipe right on the second card (Ananya). The match reveal appears.
3. Open Matches, or tap the count badge, to see the mutual match.
4. Drag left or right to see the PASS and LIKE stamps. ArrowLeft and ArrowRight also work.
5. Reset demo data from the empty deck, or `curl -X POST localhost:3000/api/reset`.

## API

| Method | Route | Result |
| --- | --- | --- |
| GET | `/api/feed` | `{ profiles, remaining }`, public fields only |
| POST | `/api/swipe` | `{ ok, matched, match }` or an error code |
| GET | `/api/matches` | `{ matches, count }`, newest first |
| POST | `/api/reset` | reseeds the demo store |

Swipe errors: `INVALID_JSON` and `INVALID_PROFILE_ID` (400), `INVALID_DECISION` (400), `UNKNOWN_PROFILE` (404), `ALREADY_SWIPED` (409).

## Privacy invariant

Never reveal who liked the user unless it is mutual. `publicProfile()` is an allowlist over `PUBLIC_FIELDS`, and every response passes through it. `likesYou` never leaves the server. This is covered by `tests/privacy.test.mjs`.

## Notes

- Persistence is a local JSON file, so this is not deployed to Vercel.
- `data/db.json` is gitignored and regenerated from the seed on first run.
