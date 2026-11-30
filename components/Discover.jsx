"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import SwipeCard from "./SwipeCard";
import MatchModal from "./MatchModal";

export default function Discover() {
  const [feed, setFeed] = useState([]);
  const [cursor, setCursor] = useState(0);
  const [matches, setMatches] = useState([]);
  const [view, setView] = useState("discover");
  const [matchProfile, setMatchProfile] = useState(null);
  const [toast, setToast] = useState("");
  const [signal, setSignal] = useState({ dir: 1, n: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const cursorRef = useRef(0);
  const toastTimer = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2500);
  }, []);

  const load = useCallback(async () => {
    try {
      const [feedRes, matchesRes] = await Promise.all([fetch("/api/feed"), fetch("/api/matches")]);
      if (!feedRes.ok || !matchesRes.ok) throw new Error("load failed");
      const feedData = await feedRes.json();
      const matchesData = await matchesRes.json();
      setFeed(feedData.profiles ?? []);
      setMatches(matchesData.matches ?? []);
      setCursor(0);
      cursorRef.current = 0;
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  function retryLoad() {
    setLoadError(false);
    setLoading(true);
    load();
  }

  useEffect(() => {
    // Initial fetch, not a render loop.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    return () => clearTimeout(toastTimer.current);
  }, [load]);

  const decide = useCallback(
    async (profile, decision) => {
      const prev = cursorRef.current;
      setCursor(prev + 1);
      cursorRef.current = prev + 1;

      try {
        const res = await fetch("/api/swipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileId: profile.id, decision }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Swipe failed");

        if (data.matched && data.match) {
          setMatches((list) =>
            list.some((m) => m.id === data.match.id)
              ? list
              : [{ id: data.match.id, createdAt: data.match.createdAt, profile: data.match.profile }, ...list],
          );
          setMatchProfile(data.match.profile);
        }
      } catch {
        // Put the card back so a swipe is never silently lost.
        setCursor((c) => {
          if (c === prev + 1) {
            cursorRef.current = prev;
            return prev;
          }
          return c;
        });
        showToast("Couldn't save that swipe. The card is back in your deck.");
      }
    },
    [showToast],
  );

  const trigger = useCallback((dir) => {
    setSignal((s) => ({ dir, n: s.n + 1 }));
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (view !== "discover" || matchProfile) return;
      if (!feed[cursorRef.current]) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        trigger(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        trigger(1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, matchProfile, feed, trigger]);

  async function resetDemo() {
    try {
      await fetch("/api/reset", { method: "POST" });
      setView("discover");
      setMatchProfile(null);
      await load();
    } catch {
      showToast("Couldn't reset the demo. Try again.");
    }
  }

  const top = feed[cursor];
  const next = feed[cursor + 1];
  const exhausted = !loading && !loadError && !top;

  return (
    <div className="discover">
      <div className="seg" role="tablist" aria-label="Discover sections">
        <button
          role="tab"
          aria-selected={view === "discover"}
          className={view === "discover" ? "on" : ""}
          onClick={() => setView("discover")}
        >
          Discover
        </button>
        <button
          role="tab"
          aria-selected={view === "matches"}
          className={view === "matches" ? "on" : ""}
          onClick={() => setView("matches")}
        >
          Matches
          {matches.length > 0 && <span className="counter">{matches.length}</span>}
        </button>
      </div>

      {view === "matches" ? (
        matches.length === 0 ? (
          <div className="empty-card">
            <h2>No matches yet</h2>
            <p className="muted">Matches only show up when you both like each other.</p>
            <button className="btn small" onClick={() => setView("discover")}>Back to Discover</button>
          </div>
        ) : (
          <ul className="rows">
            {matches.map((m) => (
              <li className="row matched" key={m.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="avatar img" src={m.profile.photo} alt={m.profile.name} />
                <div className="row-main">
                  <div className="row-name">{m.profile.name}, {m.profile.age}</div>
                  <div className="row-sub">{m.profile.location}</div>
                </div>
              </li>
            ))}
          </ul>
        )
      ) : loading ? (
        <div className="empty-card" role="status">
          <p className="muted">Finding people near you…</p>
        </div>
      ) : loadError ? (
        <div className="empty-card">
          <h2>Couldn&apos;t load your deck</h2>
          <p className="muted">Check that the dev server is running, then try again.</p>
          <button className="btn small" onClick={retryLoad}>Try again</button>
        </div>
      ) : exhausted ? (
        <div className="empty-card">
          <h2>You&apos;re all caught up</h2>
          <p className="fine">
            {matches.length === 0
              ? "You haven't matched with anyone yet."
              : `You've matched with ${matches.length} ${matches.length === 1 ? "person" : "people"}.`}
          </p>
          <button className="btn small" onClick={() => setView("matches")}>View matches</button>
          <button className="text-btn muted" onClick={resetDemo}>Reset demo data</button>
        </div>
      ) : (
        <>
          <div className="deck">
            {top && (
              <SwipeCard
                key={top.id}
                profile={top}
                isTop
                signal={signal}
                onDecide={(decision) => decide(top, decision)}
              />
            )}
            {next && (
              <SwipeCard key={next.id} profile={next} isTop={false} signal={null} onDecide={() => {}} />
            )}
          </div>
          <div className="side-btns">
            <button className="rbtn pass" aria-label="Pass" onClick={() => trigger(-1)}>✕</button>
            <button className="rbtn like" aria-label="Like" onClick={() => trigger(1)}>♥</button>
          </div>
        </>
      )}

      <MatchModal
        profile={matchProfile}
        onClose={() => setMatchProfile(null)}
        onViewMatches={() => {
          setMatchProfile(null);
          setView("matches");
        }}
      />

      {toast && <div id="toast" role="status">{toast}</div>}
    </div>
  );
}
