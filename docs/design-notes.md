# Coy Discover: design notes

## Design read

Reading this as: a swipe discovery surface inside Coy's existing consumer app, for daters aged 19 to 27 in Indian cities and campuses, in Coy's hard-edged light pop language, dial ENERGY 3 / RHYTHM 2 / MOTION 2.

Why those dials:

- ENERGY 3: the supplied system is already loud. Pink takeover, near-black edges, hard offset shadows, a rotated sticker.
- RHYTHM 2: the deck keeps one steady composition, then matches, empty deck and the match reveal deliberately change rhythm.
- MOTION 2: motion exists only for gestures and one match reveal. Nothing animates on page load.

## Reasons (one line each)

- Palette: supplied Coy tokens. White base keeps photos and pink legible, pink is the single accent, pastel chips carry interest variety without adding UI colors.
- Type: Bricolage Grotesque via next/font, 800 for headings and 400 for body. It is the production face and keeps personality in the letterforms.
- 2px borders and 3px hard offset shadows: the card reads as a physical card and not a floating SaaS panel. No blur, no gradient.
- Photo at 62% with a rule under it: the face is the decision surface, the meta is the reference. No scrim, because Coy does not use gradients.
- PASS and LIKE stamps rotate and fade with drag distance: the gesture is legible before release, and the sticker language is already Coy's.
- Match reveal: full-bleed pink, white card at -2deg, overlapping avatars, 38px heart. It is the one loud moment and mirrors the production match screen.
- Copy: plain and specific. The empty state names the actual rule (mutual likes only). There are no testimonials, statistics or security claims in this demo.

## Privacy

- `PUBLIC_FIELDS` is an allowlist; `publicProfile()` copies exactly those seven keys.
- Every route maps through it, including the non-mutual swipe response.
- `likesYou` stays in `data/db.json` on the server only. Tests 1, 2 and 11 assert there is no leak.
- Seed order makes a demo match happen early, but no response exposes which profiles like the user.

## Deliberate changes from the default scaffold

- Next 16 ships `cacheComponents: true`, which rejects the required `export const dynamic = "force-dynamic"`. It is set to false.
- `npm test` runs `node --test "tests/*.test.mjs"` because Node 24 does not accept a bare directory argument.
- `agentRules` is disabled so `next dev` does not re-create `AGENTS.md`.
