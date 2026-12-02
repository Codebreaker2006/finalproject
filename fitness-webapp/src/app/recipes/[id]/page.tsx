"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { sumMacros, roundMacros } from "@/lib/nutrition/types";

interface IngredientRow {
  id: string;
  description: string;
  grams: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  sugar_g: number;
  sodium_mg: number;
}

interface RecipeData {
  id: string;
  name: string;
  servings: number;
  recipe_ingredients: IngredientRow[];
}

export default function RecipeDetailPage() {
  const params = useParams<{ id: string }>();
  const [recipe, setRecipe] = useState<RecipeData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logging, setLogging] = useState(false);
  const [logged, setLogged] = useState(false);

  useEffect(() => {
    fetch(`/api/recipes/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setRecipe(data.recipe);
      });
  }, [params.id]);

  if (error) return <div className="px-6 py-10 max-w-xl mx-auto text-sm text-clay">{error}</div>;
  if (!recipe) return <div className="px-6 py-10 max-w-xl mx-auto text-sm text-ink/50">Loading…</div>;

  const totals = sumMacros(
    recipe.recipe_ingredients.map((i) => ({
      calories: i.calories,
      proteinG: i.protein_g,
      carbsG: i.carbs_g,
      fatG: i.fat_g,
      fiberG: i.fiber_g,
      sugarG: i.sugar_g,
      sodiumMg: i.sodium_mg,
    }))
  );
  const perServing = roundMacros({
    calories: totals.calories / recipe.servings,
    proteinG: totals.proteinG / recipe.servings,
    carbsG: totals.carbsG / recipe.servings,
    fatG: totals.fatG / recipe.servings,
    fiberG: totals.fiberG / recipe.servings,
    sugarG: totals.sugarG / recipe.servings,
    sodiumMg: totals.sodiumMg / recipe.servings,
  });

  async function logServing() {
    setLogging(true);
    try {
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "recipe",
          description: `${recipe!.name} (1 serving)`,
          calories: perServing.calories,
          proteinG: perServing.proteinG,
          carbsG: perServing.carbsG,
          fatG: perServing.fatG,
          fiberG: perServing.fiberG,
          sugarG: perServing.sugarG,
          sodiumMg: perServing.sodiumMg,
          nutrients: [],
        }),
      });
      if (res.ok) setLogged(true);
    } finally {
      setLogging(false);
    }
  }

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="max-w-xl mx-auto">
        <Link href="/recipes" className="text-sm text-ink/50 hover:text-ink">
          ← Recipes
        </Link>
        <h1 className="font-display text-xl mt-3 mb-1">{recipe.name}</h1>
        <p className="text-sm text-ink/60 mb-6">{recipe.servings} servings</p>

        <div className="border border-line bg-chalk p-4 mb-6">
          <p className="text-xs text-ink/50 uppercase tracking-wide mb-2">Per serving</p>
          <div className="grid grid-cols-4 gap-3 text-center mb-4">
            <Stat label="Calories" value={perServing.calories.toString()} />
            <Stat label="Protein" value={`${perServing.proteinG}g`} />
            <Stat label="Carbs" value={`${perServing.carbsG}g`} />
            <Stat label="Fat" value={`${perServing.fatG}g`} />
          </div>
          <button
            onClick={logServing}
            disabled={logging || logged}
            className="bg-glaucous text-chalk px-4 py-2 text-sm font-medium hover:bg-glaucousDark transition-colors disabled:opacity-60"
          >
            {logged ? "Logged ✓" : logging ? "Logging…" : "Log 1 serving"}
          </button>
        </div>

        <p className="text-xs text-ink/50 uppercase tracking-wide mb-2">Ingredients</p>
        <ul className="divide-y divide-line border-t border-b border-line">
          {recipe.recipe_ingredients.map((ing) => (
            <li key={ing.id} className="py-2 flex items-center justify-between text-sm">
              <span className="text-ink">{ing.description}</span>
              <span className="readout text-ink/60">{ing.grams}g</span>
            </li>
          ))}
        </ul>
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
