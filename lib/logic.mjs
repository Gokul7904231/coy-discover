// Public allowlist. Anything not listed here never leaves the server.
export const PUBLIC_FIELDS = ["id", "name", "age", "photo", "bio", "location", "interests"];

export function publicProfile(p) {
  const out = {};
  for (const key of PUBLIC_FIELDS) out[key] = p[key];
  return out;
}

export function buildFeed(db) {
  return db.profiles
    .filter((p) => !Object.prototype.hasOwnProperty.call(db.swipes, p.id))
    .map(publicProfile);
}

export function applySwipe(db, profileId, decision) {
  if (decision !== "like" && decision !== "pass") return { error: "INVALID_DECISION" };

  const profile = db.profiles.find((p) => p.id === profileId);
  if (!profile) return { error: "UNKNOWN_PROFILE" };
  if (Object.prototype.hasOwnProperty.call(db.swipes, profileId)) return { error: "ALREADY_SWIPED" };

  db.swipes[profileId] = { decision, at: new Date().toISOString() };

  if (decision !== "like" || !profile.likesYou) {
    return { ok: true, matched: false, match: null };
  }

  const createdAt = new Date().toISOString();
  const record = { id: globalThis.crypto.randomUUID(), profileId, createdAt };
  db.matches.push(record);

  return {
    ok: true,
    matched: true,
    match: { ...record, profile: publicProfile(profile) },
  };
}

export function listMatches(db) {
  return db.matches
    .slice()
    .reverse()
    .map((m) => {
      const profile = db.profiles.find((p) => p.id === m.profileId);
      return { id: m.id, createdAt: m.createdAt, profile: publicProfile(profile) };
    });
}
