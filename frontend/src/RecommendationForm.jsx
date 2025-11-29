// RecommendationForm.jsx
import React, { useState } from "react";

export default function RecommendationForm({ onAsk = () => {}, loading = false }) {
  const [text, setText] = useState("");

  function submit(e) {
    e?.preventDefault();
    const t = text.trim();
    if (!t) return;
    onAsk(t);
  }

  return (
    <form className="reco-form" onSubmit={submit} aria-label="Recommendation form">
      <div className="search-wrap" role="search">
        <span className="search-icon" aria-hidden="true">
          {/* simple search icon (SVG) */}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
            <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>

        <input
          className="reco-input"
          placeholder='E.g. "I want a phone under $500"'
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Preference"
          disabled={loading}
        />

        <button
          type="submit"
          className="reco-btn"
          aria-label="Recommend"
          disabled={loading}
        >
          {loading ? "Thinking…" : "Recommend"}
        </button>
      </div>
    </form>
  );
}
