"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { RecipeDetail, RecipeSummary } from "@/lib/nutrition/providers/spoonacular";
import { Macros } from "@/lib/nutrition/types";

interface MyRecipe {
  id: string;
  name: string;
  servings: number;
  ingredientCount: number;
  perServing: Macros;
}

export default function RecipesPage() {
  const [tab, setTab] = useState<"mine" | "find">("mine");
  const [myRecipes, setMyRecipes] = useState<MyRecipe[]>([]);
  const [loadingMine, setLoadingMine] = useState(true);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<RecipeSummary[]>([]);
  const [detail, setDetail] = useState<RecipeDetail | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/recipes")
      .then((r) => r.json())
      .then((data) => setMyRecipes(data.recipes ?? []))
      .finally(() => setLoadingMine(false));
  }, []);

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setError(null);
    setDetail(null);
    try {
      const res = await fetch(`/api/recipes/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Search failed.");
      else setResults(data.results);
    } catch {
      setError("Couldn't reach the server.");
    }
    setSearching(false);
  }

  async function openDetail(id: number) {
    setError(null);
    try {
      const res = await fetch(`/api/recipes/external/${id}`);
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "Couldn't load that recipe.");
      else setDetail(data.recipe);
    } catch {
      setError("Couldn't reach the server.");
    }
  }

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="max-w-xl mx-auto">
        <Link href="/dashboard" className="text-sm text-ink/50 hover:text-ink">
          ← Dashboard
        </Link>
        <h1 className="font-display text-xl mt-3 mb-6">Recipes</h1>

        <nav className="flex gap-1 mb-6 border-b border-line">
          {(
            [
              ["mine", "My recipes"],
              ["find", "Find recipes"],
            ] as [typeof tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-4 py-2.5 text-sm -mb-px border-b-2 transition-colors ${
                tab === key ? "border-glaucous text-ink font-medium" : "border-transparent text-ink/50 hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {tab === "mine" && (
          <div>
            <Link
              href="/recipes/new"
              className="inline-block mb-6 bg-glaucous text-chalk px-4 py-2 text-sm font-medium hover:bg-glaucousDark transition-colors"
            >
              + Build a recipe
            </Link>
            {loadingMine ? (
              <p className="text-sm text-ink/50">Loading…</p>
            ) : myRecipes.length === 0 ? (
              <p className="text-sm text-ink/50">No recipes yet. Build your first one.</p>
            ) : (
              <ul className="divide-y divide-line border-t border-b border-line">
                {myRecipes.map((r) => (
                  <li key={r.id}>
                    <Link
                      href={`/recipes/${r.id}`}
                      className="flex items-center justify-between py-3 px-2 -mx-2 hover:bg-chalk transition-colors"
                    >
                      <div>
                        <p className="text-sm text-ink">{r.name}</p>
                        <p className="text-xs text-ink/50">
                          {r.ingredientCount} ingredients · {r.servings} servings
                        </p>
                      </div>
                      <p className="readout text-sm text-ink/70">{r.perServing.calories} kcal / serving</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "find" && (
          <div>
            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. high protein chicken bowl"
                className="flex-1 bg-chalk border border-line px-3 py-2 text-ink placeholder:text-ink/30 focus:outline-none focus:ring-2 focus:ring-glaucous/50 focus:border-glaucous"
              />
              <button
                type="submit"
                disabled={searching}
                className="bg-glaucous text-chalk px-4 py-2 text-sm font-medium hover:bg-glaucousDark transition-colors disabled:opacity-60"
              >
                {searching ? "…" : "Search"}
              </button>
            </form>

            {error && <p className="text-sm text-clay mb-4">{error}</p>}

            {detail ? (
              <div className="border border-line bg-chalk p-4">
                <button onClick={() => setDetail(null)} className="text-sm text-ink/50 hover:text-ink mb-3">
                  ← Back to results
                </button>
                <p className="font-medium text-ink">{detail.title}</p>
                <p className="text-xs text-ink/50 mb-3">
                  {detail.servings} servings{detail.readyInMinutes ? ` · ${detail.readyInMinutes} min` : ""}
                </p>
                <div className="grid grid-cols-4 gap-3 text-center mb-4">
                  <Stat label="Calories" value={Math.round(detail.perServing.calories).toString()} />
                  <Stat label="Protein" value={`${detail.perServing.proteinG.toFixed(0)}g`} />
                  <Stat label="Carbs" value={`${detail.perServing.carbsG.toFixed(0)}g`} />
                  <Stat label="Fat" value={`${detail.perServing.fatG.toFixed(0)}g`} />
                </div>
                <p className="text-xs text-ink/50 uppercase tracking-wide mb-1">Ingredients</p>
                <ul className="text-sm text-ink/80 mb-4 space-y-0.5">
                  {detail.ingredients.map((ing, i) => (
                    <li key={i}>
                      {ing.amount} {ing.unit} {ing.name}
                    </li>
                  ))}
                </ul>
                {detail.sourceUrl && (
                  <a
                    href={detail.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-glaucous hover:text-glaucousDark underline underline-offset-2"
                  >
                    View full recipe instructions ↗
                  </a>
                )}
              </div>
            ) : (
              <ul className="divide-y divide-line border-t border-b border-line">
                {results.map((r) => (
                  <li key={r.id}>
                    <button
                      onClick={() => openDetail(r.id)}
                      className="w-full flex items-center justify-between py-3 px-2 -mx-2 hover:bg-chalk transition-colors text-left"
                    >
                      <span className="text-sm text-ink">{r.title}</span>
                      <span className="readout text-xs text-ink/50">{Math.round(r.perServing.calories)} kcal</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="readout text-lg text-ink">{value}</p>
      <p className="text-[11px] text-ink/50 uppercase tracking-wide">{label}</p>
    </div>
  );
}
