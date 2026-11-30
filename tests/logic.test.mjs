import test from "node:test";
import assert from "node:assert/strict";
import { seed } from "../lib/seed.mjs";
import { PUBLIC_FIELDS, buildFeed, applySwipe, listMatches } from "../lib/logic.mjs";

const fresh = () => seed();
const liker = (db) => db.profiles.find((p) => p.likesYou);
const nonLiker = (db) => db.profiles.find((p) => !p.likesYou);

test("feed never exposes likesYou", () => {
  const json = JSON.stringify(buildFeed(fresh()));
  assert.equal(json.includes("likesYou"), false);
});

test("public profiles carry only the allowlisted keys", () => {
  for (const p of buildFeed(fresh())) {
    assert.deepEqual(Object.keys(p).sort(), ["age", "bio", "id", "interests", "location", "name", "photo"]);
  }
  assert.equal(PUBLIC_FIELDS.length, 7);
});

test("the seed has at least 30 profiles", () => {
  assert.ok(fresh().profiles.length >= 30);
});

test("a swiped profile stays out of the feed", () => {
  const db = fresh();
  const id = db.profiles[0].id;
  applySwipe(db, id, "pass");
  assert.equal(buildFeed(db).some((p) => p.id === id), false);
});

test("liking someone who did not like you creates no match", () => {
  const db = fresh();
  const id = nonLiker(db).id;
  const res = applySwipe(db, id, "like");
  assert.equal(res.ok, true);
  assert.equal(res.matched, false);
  assert.equal(res.match, null);
  assert.equal(db.matches.length, 0);
});

test("passing on someone who liked you creates no match", () => {
  const db = fresh();
  const id = liker(db).id;
  const res = applySwipe(db, id, "pass");
  assert.equal(res.matched, false);
  assert.equal(listMatches(db).length, 0);
});

test("a mutual like creates one match", () => {
  const db = fresh();
  const id = liker(db).id;
  const res = applySwipe(db, id, "like");
  assert.equal(res.matched, true);
  assert.equal(res.match.profileId, id);
  assert.equal(db.matches.length, 1);
  assert.equal(listMatches(db).length, 1);
});

test("a second swipe on the same profile is rejected", () => {
  const db = fresh();
  const id = liker(db).id;
  applySwipe(db, id, "like");
  const again = applySwipe(db, id, "like");
  assert.equal(again.error, "ALREADY_SWIPED");
  assert.equal(db.matches.length, 1);
});

test("invalid decisions and unknown ids are rejected", () => {
  const db = fresh();
  assert.equal(applySwipe(db, db.profiles[0].id, "maybe").error, "INVALID_DECISION");
  assert.equal(applySwipe(db, "nope", "like").error, "UNKNOWN_PROFILE");
  assert.equal(db.matches.length, 0);
  assert.equal(Object.keys(db.swipes).length, 0);
});

test("a full deck run leaves only mutual likes matched", () => {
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
