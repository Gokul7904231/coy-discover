import test from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

test("12. 20 parallel swipes on one profile record one swipe and one match", async () => {
  const file = path.join(os.tmpdir(), `coy-concurrency-${process.pid}-${Date.now()}.json`);
  process.env.COY_DB_FILE = file;

  const { mutate, read } = await import("../lib/db.mjs");
  const { applySwipe } = await import("../lib/logic.mjs");

  const results = await Promise.all(
    Array.from({ length: 20 }, () => mutate((db) => applySwipe(db, "p02", "like"))),
  );

  const { swipes, matches } = await read((db) => db);
  assert.equal(Object.keys(swipes).length, 1);
  assert.equal(swipes.p02.decision, "like");
  assert.ok(matches.length <= 1);
  assert.equal(matches.length, 1);
  assert.equal(results.filter((r) => r.ok).length, 1);
  assert.equal(results.filter((r) => r.error === "ALREADY_SWIPED").length, 19);

  await fs.rm(file, { force: true });
});
