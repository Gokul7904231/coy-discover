"use client";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

const BURST = ["💗","✨","💘","🎉","💫","💖","✨","💗","🎊","💞"];

export default function MatchModal({ profile, onClose, onViewMatches }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!profile) return;
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [profile, onClose]);

  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          className="reveal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="reveal-inner">
            <div className="burst" aria-hidden>
              {BURST.map((e, i) => (
                <span key={i} style={{ left: `${6 + i * 9.5}%`, animationDelay: `${i * 0.18}s` }}>{e}</span>
              ))}
            </div>

            <div className="match-art">
              <div className="match-card">
                <div className="pair">
                  <div className="avatar lg">You</div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="avatar lg img" src={profile.photo} alt={profile.name} />
                  <span className="pair-heart" aria-hidden>💗</span>
                </div>
                <strong>{profile.name}, {profile.age}</strong>
                <span>{profile.location}</span>
              </div>
            </div>

            <h2 id="match-title">It&apos;s a match!</h2>
            <p>You both liked each other. Nobody knew until now.</p>

            <div className="actions">
              <button className="btn block" onClick={onViewMatches}>See matches</button>
              <button className="btn block quiet" onClick={onClose} ref={closeRef}>Keep swiping</button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
