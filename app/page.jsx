"use client";
import { useState } from "react";
import Discover from "@/components/Discover";

export default function Page() {
  const [tab, setTab] = useState("discover");
  return (
    <div className="sheet">
      <header className="top">
        <strong style={{ fontSize: "1.375rem", fontWeight: 800, letterSpacing: "-.03em" }}>coy</strong>
        <span className="sticker">demo</span>
      </header>

      {tab === "home"
        ? <div className="empty-card"><p className="muted">Home — Coy&apos;s existing experience lives here.</p></div>
        : <Discover />}

      <nav className="tabbar">
        <div className="tabbar-in">
          <button className={`tab ${tab === "home" ? "on" : ""}`} onClick={() => setTab("home")}>
            <span className="tab-ic" aria-hidden>🏠</span>Home
          </button>
          <button className={`tab ${tab === "discover" ? "on" : ""}`} onClick={() => setTab("discover")}>
            <span className="tab-ic" aria-hidden>🔥</span>Discover
          </button>
        </div>
      </nav>
    </div>
  );
}
