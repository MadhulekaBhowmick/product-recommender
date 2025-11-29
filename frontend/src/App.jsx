// App.jsx
import React, { useState } from "react";
import ProductList from "./ProductList";
import RecommendationForm from "./RecommendationForm";
import "./index.css"; // adjust if your css filename is different

const PRODUCTS = [
  { id: "p1", title: "Budget Phone A", price: 299, category: "phone", brand: "BrandX", features: ["dual-sim", "64GB"] },
  { id: "p2", title: "Mid Phone B", price: 499, category: "phone", brand: "BrandY", features: ["128GB", "5G"] },
  { id: "p3", title: "Flagship Phone C", price: 899, category: "phone", brand: "BrandZ", features: ["256GB", "5G"] },
  { id: "p4", title: "Cheap Headphones", price: 49, category: "audio", brand: "SoundCo", features: ["wireless"] },
  { id: "p5", title: "Budget Laptop", price: 450, category: "laptop", brand: "CompA", features: ["8GB RAM"] },
  { id: "p6", title: "Premium Laptop", price: 1299, category: "laptop", brand: "CompB", features: ["16GB RAM"] }
];

export default function App() {
  const [recommendedIds, setRecommendedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  // main function — calls backend, falls back when needed
  async function askRecommendation(preference) {
    setLoading(true);
    setRecommendedIds([]);

    try {
      const res = await fetch("http://localhost:4000/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preference, products: PRODUCTS })
      });

      const data = await res.json();

      // Use AI only if it returns a non-empty array of IDs
      if (data && data.ids && Array.isArray(data.ids) && data.ids.length > 0) {
        console.log("Using AI IDs:", data.ids);
        setRecommendedIds(data.ids);
        setLoading(false);
        return;
      }

      // otherwise fallback
      console.warn("Backend returned no usable IDs → falling back", data);
      const picked = fallbackRecommend(preference);
      console.log("Fallback picked:", picked.map(p => p.id));
      setRecommendedIds(picked.map(p => p.id));

    } catch (err) {
      console.error("Request failed → fallback", err);
      const picked = fallbackRecommend(preference);
      console.log("Fallback picked (error):", picked.map(p => p.id));
      setRecommendedIds(picked.map(p => p.id));
    } finally {
      setLoading(false);
    }
  }

  function fallbackRecommend(pref) {
    const pf = (pref || "").toLowerCase().trim();

    // 1) parse price with multiple patterns (under/below/less than / < / $)
    let maxPrice = Infinity;
    const pricePatterns = [
      /(?:under|below|less than)\s*\$?\s*([\d,]+)/i,
      /(?:<|<=)\s*\$?\s*([\d,]+)/,
      /\$([\d,]+)/,
      /\b([\d]{2,6})\b/
    ];
    for (const re of pricePatterns) {
      const m = pf.match(re);
      if (m && m[1]) {
        const n = Number(String(m[1]).replace(/,/g, ""));
        if (!Number.isNaN(n) && n > 0) {
          maxPrice = n;
          break;
        }
      }
    }

    // 2) detect category
    let category = null;
    if (/\b(laptop|notebook|macbook|dell|hp)\b/.test(pf)) category = "laptop";
    else if (/\b(phone|mobile|smartphone)\b/.test(pf)) category = "phone";
    else if (/\b(headphone|headphones|audio|earbud|earbuds)\b/.test(pf)) category = "audio";

    // 3) strict price filter first
    let considered = PRODUCTS.filter(p => p.price <= maxPrice);

    // 4) strict category filtering if user specified one
    if (category) considered = considered.filter(p => p.category === category);

    // 5) relax if empty because budget too low
    if (considered.length === 0 && category) considered = PRODUCTS.filter(p => p.category === category);

    // 6) fallback to all products
    if (considered.length === 0) considered = PRODUCTS.slice();

    // 7) scoring
    const featureKeywords = ["wireless","5g","dual-sim","128gb","256gb","8gb","16gb","cheap","budget","gaming"];
    const words = pf.split(/\W+/).filter(Boolean);

    const scored = considered.map(p => {
      let score = 0;
      const text = (p.title + " " + p.brand + " " + p.features.join(" ")).toLowerCase();

      for (const w of words) {
        if (text.includes(w)) score += 6;
      }

      for (const fk of featureKeywords) {
        if (pf.includes(fk) && text.includes(fk)) score += 10;
      }

      if (pf.includes("cheap") || pf.includes("budget")) {
        score += Math.max(0, 300 - p.price);
      }

      return { p, score };
    });

    scored.sort((a,b) => b.score - a.score);
    const chosen = scored.slice(0,5).map(s => s.p);
    return chosen;
  }

  // toggle pick state for a product ID
  function onTogglePick(id) {
    setRecommendedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="title">AI Product Recommender</h1>

        <div className="right-controls">
          {/* RecommendationForm should call props.onAsk(preference) when submitted */}
          <RecommendationForm onAsk={askRecommendation} loading={loading} />
        </div>
      </header>

      <main>
        <ProductList
          products={PRODUCTS}
          recommendedIds={recommendedIds}
          onTogglePick={onTogglePick}
        />
      </main>

      <footer className="app-footer">
        <div className="picked-summary">
          {recommendedIds.length > 0 ? `${recommendedIds.length} picked` : "No picks yet"}
        </div>
      </footer>
    </div>
  );
}
