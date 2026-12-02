import { Macros, NormalizedFood, NutrientRow, ZERO_MACROS } from "../types";

/**
 * USDA FoodData Central — the "verified entries" manual-search source for
 * raw/whole ingredients. Restricted to the Foundation and SR Legacy data
 * types, which are USDA's lab-analyzed reference data (as opposed to
 * Branded, which is manufacturer-submitted and better covered by Open Food
 * Facts for packaged products via barcode).
 *
 * USDA reports all `foodNutrients` values per 100g regardless of food type,
 * so no serving-size math is needed to normalize — see
 * https://fdc.nal.usda.gov/api-guide.html
 */

interface UsdaNutrient {
  nutrientId: number;
  nutrientName: string;
  value: number;
  unitName: string;
}

interface UsdaFood {
  fdcId: number;
  description: string;
  brandOwner?: string;
  foodNutrients: UsdaNutrient[];
}

interface UsdaSearchResponse {
  foods: UsdaFood[];
}

function findNutrient(nutrients: UsdaNutrient[], ...nameFragments: string[]): number {
  const lower = nameFragments.map((f) => f.toLowerCase());
  const match = nutrients.find((n) => lower.some((f) => n.nutrientName.toLowerCase().includes(f)));
  return match?.value ?? 0;
}

function toMacros(nutrients: UsdaNutrient[]): Macros {
  if (!nutrients?.length) return { ...ZERO_MACROS };
  return {
    calories: findNutrient(nutrients, "energy"),
    proteinG: findNutrient(nutrients, "protein"),
    carbsG: findNutrient(nutrients, "carbohydrate, by difference"),
    fatG: findNutrient(nutrients, "total lipid (fat)"),
    fiberG: findNutrient(nutrients, "fiber, total dietary"),
    sugarG: findNutrient(nutrients, "sugars, total"),
    sodiumMg: findNutrient(nutrients, "sodium, na"),
  };
}

function toNutrientRows(nutrients: UsdaNutrient[]): NutrientRow[] {
  return (nutrients ?? []).map((n) => ({ name: n.nutrientName, amount: n.value, unit: n.unitName }));
}

function normalize(food: UsdaFood): NormalizedFood {
  return {
    source: "usda",
    sourceId: String(food.fdcId),
    description: food.description,
    brand: food.brandOwner,
    per100g: toMacros(food.foodNutrients),
    nutrients: toNutrientRows(food.foodNutrients),
  };
}

export async function searchUsdaFoods(query: string): Promise<NormalizedFood[]> {
  const apiKey = process.env.USDA_FDC_API_KEY;
  if (!apiKey) throw new Error("USDA_FDC_API_KEY is not set.");

  const url = new URL("https://api.nal.usda.gov/fdc/v1/foods/search");
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("query", query);
  url.searchParams.set("dataType", "Foundation,SR Legacy");
  url.searchParams.set("pageSize", "25");

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`USDA FoodData Central request failed (${res.status}).`);
  }
  const data = (await res.json()) as UsdaSearchResponse;
  return (data.foods ?? []).map(normalize);
}

export async function getUsdaFoodById(fdcId: string): Promise<NormalizedFood | null> {
  const apiKey = process.env.USDA_FDC_API_KEY;
  if (!apiKey) throw new Error("USDA_FDC_API_KEY is not set.");

  const url = new URL(`https://api.nal.usda.gov/fdc/v1/food/${encodeURIComponent(fdcId)}`);
  url.searchParams.set("api_key", apiKey);

  const res = await fetch(url.toString());
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`USDA FoodData Central request failed (${res.status}).`);

  const food = (await res.json()) as UsdaFood;
  return normalize(food);
}
