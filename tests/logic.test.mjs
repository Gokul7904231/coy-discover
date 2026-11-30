import test from "node:test";
import assert from "node:assert/strict";
import { seed } from "../lib/seed.mjs";
import { PUBLIC_FIELDS, buildFeed, applySwipe, listMatches } from "../lib/logic.mjs";

const fresh = () => seed();
const liker = (db) => db.profiles.find((p) => p.likesYou);
const nonLiker = (db) => db.profiles.find((p) => !p.likesYou);

test("1. feed JSON contains no likesYou", () => {
  const json = JSON.stringify(buildFeed(fresh()));
  assert.equal(json.includes("likesYou"), false);
});

test("2. every public profile has exactly the 7 PUBLIC_FIELDS keys", () => {
  for (const p of buildFeed(fresh())) {
    assert.deepEqual(Object.keys(p).sort(), ["age", "bio", "id", "interests", "location", "name", "photo"]);
  }
  assert.equal(PUBLIC_FIELDS.length, 7);
});

test("3. seed has at least 30 profiles", () => {
  assert.ok(fresh().profiles.length >= 30);
});

test("4. a swiped profile never reappears in the feed", () => {
  const db = fresh();
  const id = db.profiles[0].id;
  applySwipe(db, id, "pass");
  assert.equal(buildFeed(db).some((p) => p.id === id), false);
});

test("5. like on a non-liker creates no match", () => {
  const db = fresh();
  const id = nonLiker(db).id;
  const res = applySwipe(db, id, "like");
  assert.equal(res.ok, true);
  assert.equal(res.matched, false);
  assert.equal(res.match, null);
  assert.equal(db.matches.length, 0);
});

test("6. pass on a liker creates no match and is absent from listMatches", () => {
  const db = fresh();
  const id = liker(db).id;
  const res = applySwipe(db, id, "pass");
  assert.equal(res.matched, false);
  assert.equal(listMatches(db).length, 0);
});

test("7. mutual like creates exactly one match", () => {
  const db = fresh();
  const id = liker(db).id;
  const res = applySwipe(db, id, "like");
  assert.equal(res.matched, true);
  assert.equal(res.match.profileId, id);
  assert.equal(db.matches.length, 1);
  assert.equal(listMatches(db).length, 1);
});

test("8. second swipe on the same profile is rejected, still one match", () => {
  const db = fresh();
  const id = liker(db).id;
  applySwipe(db, id, "like");
  const again = applySwipe(db, id, "like");
  assert.equal(again.error, "ALREADY_SWIPED");
  assert.equal(db.matches.length, 1);
});

test("9. invalid decision and unknown id are rejected", () => {
  const db = fresh();
  assert.equal(applySwipe(db, db.profiles[0].id, "maybe").error, "INVALID_DECISION");
  assert.equal(applySwipe(db, "nope", "like").error, "UNKNOWN_PROFILE");
  assert.equal(db.matches.length, 0);
  assert.equal(Object.keys(db.swipes).length, 0);
});

test("10. full-deck run empties the feed and only mutual likes match", () => {
  const db = fresh();
  for (const p of db.profiles) applySwipe(db, p.id, "like");

  assert.equal(buildFeed(db).length, 0);
  assert.equal(db.matches.length, 6);

  for (const m of db.matches) {
    const profile = db.profiles.find((p) => p.id === m.profileId);
    assert.equal(db.swipes[m.profileId].decision, "like");
    assert.equal(profile.likesYou, true);
  }

  const ids = db.matches.map((m) => m.profileId);
  assert.equal(new Set(ids).size, ids.length);
});
