import { promises as fs } from "node:fs";
import path from "node:path";
import { seed } from "./seed.mjs";

const FILE = process.env.COY_DB_FILE
  ? path.resolve(process.env.COY_DB_FILE)
  : path.join(process.cwd(), "data", "db.json");

let db = null;
let loading = null;
let queue = Promise.resolve();

async function persist(data) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, FILE);
}

async function load() {
  if (db) return db;
  if (!loading) {
    loading = (async () => {
      try {
        db = JSON.parse(await fs.readFile(FILE, "utf8"));
      } catch (err) {
        if (err.code !== "ENOENT") throw err;
        db = seed();
        await persist(db);
      }
      return db;
    })();
  }
  return loading;
}

// Reads wait for pending writes but do not extend the queue.
export function read(fn) {
  return queue.then(async () => fn(await load()));
}

// Every mutation runs one at a time so concurrent POSTs cannot lose updates.
export function mutate(fn) {
  const run = queue.then(async () => {
    const data = await load();
    const result = await fn(data);
    await persist(data);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

export function reset() {
  const run = queue.then(async () => {
    db = seed();
    await persist(db);
    return db;
  });
  queue = run.catch(() => {});
  return run;
}
