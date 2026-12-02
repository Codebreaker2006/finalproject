"use client";

import { useMemo, useState } from "react";
import { NormalizedFood, scaleMacros, scaleNutrients, roundMacros } from "@/lib/nutrition/types";

/**
 * Shared "weigh it out and log it" UI. Used after a food is found via
 * manual search or a barcode scan: enter the weighed grams, see the
 * macros and full nutrient panel scale live, then log it.
 */
export default function LogFoodPanel({
  food,
  source,
  onLogged,
}: {
  food: NormalizedFood;
  source: "search" | "barcode";
  onLogged?: () => void;
}) {
  const [grams, setGrams] = useState("100");
  const [logging, setLogging] = useState(false);
  const [logged, setLogged] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAllNutrients, setShowAllNutrients] = useState(false);

  const gramsNum = Number(grams) || 0;
  const macros = useMemo(() => roundMacros(scaleMacros(food.per100g, gramsNum)), [food, gramsNum]);
  const nutrients = useMemo(() => scaleNutrients(food.nutrients, gramsNum), [food, gramsNum]);

  async function handleLog() {
    if (gramsNum <= 0) {
      setError("Enter a weight greater than zero.");
      return;
    }
    setError(null);
    setLogging(true);
    try {
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          description: food.brand ? `${food.description} (${food.brand})` : food.description,
          grams: gramsNum,
          calories: macros.calories,
          proteinG: macros.proteinG,
          carbsG: macros.carbsG,
          fatG: macros.fatG,
          fiberG: macros.fiberG,
          sugarG: macros.sugarG,
          sodiumMg: macros.sodiumMg,
          nutrients,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Couldn't log this item.");
        setLogging(false);
        return;
      }
      setLogged(true);
      setLogging(false);
      onLogged?.();
    } catch {
      setError("Couldn't reach the server.");
      setLogging(false);
    }
  }

  return (
    <div className="border border-line bg-chalk p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-ink">{food.description}</p>
          {food.brand && <p className="text-xs text-ink/50">{food.brand}</p>}
        </div>
        <span className="text-xs text-ink/40 uppercase tracking-wide">{food.source}</span>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <label className="text-sm text-ink/70">Weight</label>
        <input
          type="number"
          min="0"
          step="1"
          value={grams}
          onChange={(e) => setGrams(e.target.value)}
          className="w-24 bg-paper border border-line px-2 py-1.5 text-ink focus:outline-none focus:ring-2 focus:ring-glaucous/50 focus:border-glaucous"
        />
        <span className="text-sm text-ink/60">grams</span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-3 text-center">
        <Stat label="Calories" value={macros.calories.toString()} />
        <Stat label="Protein" value={`${macros.proteinG}g`} />
        <Stat label="Carbs" value={`${macros.carbsG}g`} />
        <Stat label="Fat" value={`${macros.fatG}g`} />
      </div>

      <button
        onClick={() => setShowAllNutrients((v) => !v)}
        className="mt-3 text-xs text-glaucous hover:text-glaucousDark underline underline-offset-2"
      >
        {showAllNutrients ? "Hide full nutrient panel" : "Show full nutrient panel"}
      </button>

      {showAllNutrients && (
        <dl className="mt-3 divide-y divide-line border-t border-b border-line text-sm">
          <Row label="Fiber" value={`${macros.fiberG} g`} />
          <Row label="Sugar" value={`${macros.sugarG} g`} />
          <Row label="Sodium" value={`${macros.sodiumMg} mg`} />
          {nutrients.map((n) => (
            <Row key={n.name} label={n.name} value={`${Math.round(n.amount * 100) / 100} ${n.unit}`} />
          ))}
        </dl>
      )}

      {error && <p className="mt-3 text-sm text-clay">{error}</p>}

      <button
        onClick={handleLog}
        disabled={logging || logged}
        className="mt-4 bg-glaucous text-chalk px-4 py-2 text-sm font-medium hover:bg-glaucousDark transition-colors disabled:opacity-60"
      >
        {logged ? "Logged ✓" : logging ? "Logging…" : "Log this"}
      </button>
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

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <dt className="text-ink/60">{label}</dt>
      <dd className="readout text-ink">{value}</dd>
    </div>
  );
}
