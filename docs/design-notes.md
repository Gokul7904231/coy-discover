# Design notes

I kept the deck to one composition. The photo takes 62% of the card with a rule under it, because the face is what you decide on and the rest is reference. White base, pink as the only accent, 2px borders and 3px offset shadows on the buttons. No blur and no gradient.

The PASS and LIKE stamps rotate and fade with drag distance, so the gesture is readable before you let go.

The match screen goes full-bleed pink with a white card tilted at -2deg. It is the one loud moment. Nothing animates on page load.

## Privacy

`publicProfile()` copies exactly the seven keys in `PUBLIC_FIELDS`. `likesYou` stays in `data/db.json` on the server. `tests/privacy.test.mjs` and `tests/logic.test.mjs` check the payloads for it.

Seed order puts a match early in the deck. No response says which profiles like you.

## Build choices

- `cacheComponents` is false in `next.config.mjs`. Next 16 turns it on by default, and it rejects `export const dynamic = "force-dynamic"`, which the API routes need.
- `npm test` lists the three test files by name because Node 24 does not accept a bare directory.
- `agentRules` is off so `next dev` does not write `AGENTS.md` into the repo.
