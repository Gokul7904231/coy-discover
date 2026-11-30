# Coy Discover

I built this as a take-home for Coy. It is a mobile-first Discover tab with swipe gestures. A match only appears when both people like each other.

![Demo: one card is passed, Ananya is liked, the match screen opens, and Matches still lists her after a reload.](docs/demo.gif)

Not affiliated with Coy. This is my own exercise, not an official product.

## Where the styling came from

I pulled the tokens, type scale, buttons, tab bar and match screen from the live stylesheet on `app.getcoy.com` and reused them. The font is Bricolage Grotesque, self-hosted through `next/font`. Nothing of theirs is hotlinked.

## What is in it

- Next.js App Router with plain JavaScript and React.
- framer-motion drives the drag and card animations.
- CSS is hand-written against those tokens.
- Profiles, swipes and matches live in `data/db.json` on the server.
- The matching logic sits in plain `.mjs` files, so `node --test` can import it without a build.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 at 390x844. It starts on Discover.

To check it:

```bash
npm test
npm run build
```

There are 12 tests. They cover the matching rules, the serializer that decides what leaves the server, and parallel swipes on one profile.

## What the demo does

1. Pass Aarav by dragging him left. No match.
2. Like Ananya by dragging her right. The match screen opens because she liked you in the seed.
3. Open Matches and she is listed.
4. ArrowLeft and ArrowRight do the same as dragging.
5. Reset demo data from the empty deck, or `curl -X POST localhost:3000/api/reset`.

## API

| Method | Route | Result |
| --- | --- | --- |
| GET | `/api/feed` | `{ profiles, remaining }`, public fields only |
| POST | `/api/swipe` | `{ ok, matched, match }` or an error code |
| GET | `/api/matches` | `{ matches, count }`, newest first |
| POST | `/api/reset` | reseeds the demo store |

Swipe errors: `INVALID_JSON` and `INVALID_PROFILE_ID` (400), `INVALID_DECISION` (400), `UNKNOWN_PROFILE` (404), `ALREADY_SWIPED` (409).

## What stays on the server

Each seeded profile has a `likesYou` flag. It never goes out. `publicProfile()` copies only the keys in `PUBLIC_FIELDS`, and every route maps through it, including the swipe reply. `tests/privacy.test.mjs` checks the payloads for the flag.

## Things to know

- Data is a local JSON file, so I did not deploy this to Vercel.
- Node 20.9.0 or newer. That is the Next 16.4.6 floor, set in `engines`.
- Seed photos are stored in `public/seed/` so the demo works offline. No external image host is called.
- `data/db.json` is gitignored and rebuilt from the seed on first run.
