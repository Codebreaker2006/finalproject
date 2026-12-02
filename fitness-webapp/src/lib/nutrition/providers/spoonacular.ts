import { Macros, NutrientRow, ZERO_MACROS } from "../types";

/**
 * Spoonacular — recipe search with nutrition data, used for "look up
 * recipes from a database that has already been made." Nutrition values
 * Spoonacular returns are already per-serving (not per the whole recipe),
 * which is what we want to show and log directly.
 * Docs: https://spoonacular.com/food-api/docs
 */

interface SpoonacularNutrient {
  name: string;
  amount: number;
  unit: string;
}

interface SpoonacularNutrition {
  nutrients: SpoonacularNutrient[];
}

interface SpoonacularRecipe {
  id: number;
  title: string;
  image?: string;
  servings: number;
  readyInMinutes?: number;
  sourceUrl?: string;
  nutrition?: SpoonacularNutrition;
  extendedIngredients?: { id: number; name: string; amount: number; unit: string }[];
}

export interface RecipeSummary {
  id: number;
  title: string;
  image?: string;
  servings: number;
  readyInMinutes?: number;
  perServing: Macros;
}

export interface RecipeDetail extends RecipeSummary {
  sourceUrl?: string;
  ingredients: { name: string; amount: number; unit: string }[];
  nutrients: NutrientRow[];
}

function findNutrient(nutrients: SpoonacularNutrient[], name: string): number {
  return nutrients.find((n) => n.name.toLowerCase() === name.toLowerCase())?.amount ?? 0;
}

function toMacros(nutrition: SpoonacularNutrition | undefined): Macros {
  if (!nutrition?.nutrients?.length) return { ...ZERO_MACROS };
  const n = nutrition.nutrients;
  return {
    calories: findNutrient(n, "Calories"),
    proteinG: findNutrient(n, "Protein"),
    carbsG: findNutrient(n, "Carbohydrates"),
    fatG: findNutrient(n, "Fat"),
    fiberG: findNutrient(n, "Fiber"),
    sugarG: findNutrient(n, "Sugar"),
    sodiumMg: findNutrient(n, "Sodium"),
  };
}

function toSummary(r: SpoonacularRecipe): RecipeSummary {
  return {
    id: r.id,
    title: r.title,
    image: r.image,
    servings: r.servings,
    readyInMinutes: r.readyInMinutes,
    perServing: toMacros(r.nutrition),
  };
}

function apiKeyOrThrow(): string {
  const key = process.env.SPOONACULAR_API_KEY;
  if (!key) throw new Error("SPOONACULAR_API_KEY is not set.");
  return key;
}

export async function searchRecipes(query: string): Promise<RecipeSummary[]> {
  const url = new URL("https://api.spoonacular.com/recipes/complexSearch");
  url.searchParams.set("apiKey", apiKeyOrThrow());
  url.searchParams.set("query", query);
  url.searchParams.set("addRecipeNutrition", "true");
  url.searchParams.set("number", "20");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Spoonacular search failed (${res.status}).`);

  const data = (await res.json()) as { results: SpoonacularRecipe[] };
  return (data.results ?? []).map(toSummary);
}

export async function getRecipeDetail(id: string | number): Promise<RecipeDetail> {
  const url = new URL(`https://api.spoonacular.com/recipes/${id}/information`);
  url.searchParams.set("apiKey", apiKeyOrThrow());
  url.searchParams.set("includeNutrition", "true");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Spoonacular recipe lookup failed (${res.status}).`);

  const r = (await res.json()) as SpoonacularRecipe;
  return {
    ...toSummary(r),
    sourceUrl: r.sourceUrl,
    ingredients: (r.extendedIngredients ?? []).map((i) => ({ name: i.name, amount: i.amount, unit: i.unit })),
    nutrients: (r.nutrition?.nutrients ?? []).map((n) => ({ name: n.name, amount: n.amount, unit: n.unit })),
  };
}
