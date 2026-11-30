"use client";
import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

export default function SwipeCard({ profile, isTop, onDecide, signal }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const likeOpacity = useTransform(x, [20, 110], [0, 1]);
  const passOpacity = useTransform(x, [-110, -20], [1, 0]);

  // Latch: a drag-end and a button click in the same tick must not fire twice.
  const fired = useRef(false);
  const lastSignal = useRef(signal ? signal.n : 0);
  const wasTop = useRef(isTop);

  function flyOut(dir) {
    if (fired.current) return;
    fired.current = true;
    animate(x, dir * 700, {
      duration: 0.28,
      ease: "easeIn",
      onComplete: () => onDecide(dir > 0 ? "like" : "pass"),
    });
  }

  useEffect(() => {
    // A back card becoming top must not replay the signal that moved the last card.
    if (isTop && !wasTop.current) {
      wasTop.current = true;
      lastSignal.current = signal ? signal.n : lastSignal.current;
      return;
    }
    wasTop.current = isTop;
    if (!isTop || !signal) return;
    if (signal.n === lastSignal.current) return;
    lastSignal.current = signal.n;
    flyOut(signal.dir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTop, signal]);

  function handleDragEnd(_, info) {
    const power = info.offset.x + info.velocity.x * 0.2;
    if (power > 120) flyOut(1);
    else if (power < -120) flyOut(-1);
    else animate(x, 0, { type: "spring", stiffness: 300, damping: 30 });
  }

  const style = isTop
    ? { x, rotate, zIndex: 2 }
    : { x, rotate, scale: 0.96, y: 12, zIndex: 1, pointerEvents: "none" };

  return (
    <motion.article
      className="card"
      style={style}
      drag={isTop ? "x" : false}
      dragElastic={0.6}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={isTop ? handleDragEnd : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="photo" src={profile.photo} alt={profile.name} draggable={false} />
      {isTop && <motion.span className="stamp like" style={{ opacity: likeOpacity }}>LIKE</motion.span>}
      {isTop && <motion.span className="stamp pass" style={{ opacity: passOpacity }}>PASS</motion.span>}
      <div className="card-meta">
        <h2>{profile.name}, {profile.age}</h2>
        <p className="row-sub">{profile.location}</p>
        <p className="bio">{profile.bio}</p>
        <div className="chips">{profile.interests.map(i => <span key={i} className="chip">{i}</span>)}</div>
      </div>
    </motion.article>
  );
}
