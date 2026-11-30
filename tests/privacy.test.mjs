import test from "node:test";
import assert from "node:assert/strict";
import { seed } from "../lib/seed.mjs";
import { buildFeed, applySwipe, listMatches } from "../lib/logic.mjs";

const FORBIDDEN = ["likesYou", "likedMe", "incomingLikes"];

function leakCheck(payload) {
  const json = JSON.stringify(payload);
  for (const word of FORBIDDEN) {
    assert.equal(json.includes(word), false, `leaked ${word}: ${json.slice(0, 200)}`);
  }
}

test("11. no response payload reveals who liked the user", () => {
  const db = seed();
  const liker = db.profiles.find((p) => p.likesYou);
  const nonLiker = db.profiles.find((p) => !p.likesYou);

  // Non-mutual like: response must not hint that this person liked the user (or not).
  const privateResult = applySwipe(db, nonLiker.id, "like");
  leakCheck(privateResult);
  assert.equal(privateResult.matched, false);

  // Mutual like: the match payload is allowed to exist, but carries only public fields.
  const mutualResult = applySwipe(db, liker.id, "like");
  leakCheck(mutualResult);

  leakCheck({ profiles: buildFeed(db), remaining: buildFeed(db).length });
  leakCheck({ matches: listMatches(db), count: listMatches(db).length });
});
