"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { NormalizedFood } from "@/lib/nutrition/types";
import LogFoodPanel from "@/components/LogFoodPanel";

export default function SearchLogPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NormalizedFood[]>([]);
  const [selected, setSelected] = useState<NormalizedFood | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setSelected(null);
    try {
      const res = await fetch(`/api/nutrition/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Search failed.");
        setResults([]);
      } else {
        setResults(data.results);
      }
    } catch {
      setError("Couldn't reach the server.");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="max-w-xl mx-auto">
        <Link href="/dashboard" className="text-sm text-ink/50 hover:text-ink">
          ← Dashboard
        </Link>
        <h1 className="font-display text-xl mt-3 mb-1">Search &amp; weigh</h1>
        <p className="text-sm text-ink/60 mb-6">
          Verified entries from USDA FoodData Central. Weigh out your ingredient and enter the grams.
        </p>

        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. chicken breast, raw"
            className="flex-1 bg-chalk border border-line px-3 py-2 text-ink placeholder:text-ink/30 focus:outline-none focus:ring-2 focus:ring-glaucous/50 focus:border-glaucous"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-glaucous text-chalk px-4 py-2 text-sm font-medium hover:bg-glaucousDark transition-colors disabled:opacity-60"
          >
            {loading ? "Searching…" : "Search"}
          </button>
        </form>

        {error && <p className="text-sm text-clay mb-4">{error}</p>}

        {selected ? (
          <div>
            <button onClick={() => setSelected(null)} className="text-sm text-ink/50 hover:text-ink mb-3">
              ← Back to results
            </button>
            <LogFoodPanel food={selected} source="search" />
          </div>
        ) : (
          <ul className="divide-y divide-line border-t border-b border-line">
            {results.map((food) => (
              <li key={food.sourceId}>
                <button
                  onClick={() => setSelected(food)}
                  className="w-full text-left py-3 hover:bg-chalk transition-colors px-2 -mx-2"
                >
                  <p className="text-sm text-ink">{food.description}</p>
                  <p className="text-xs text-ink/50 readout">{Math.round(food.per100g.calories)} kcal / 100g</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
