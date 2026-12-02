import { Macros, NormalizedFood, NutrientRow, ZERO_MACROS } from "../types";

/**
 * Open Food Facts — free, no API key, crowd-sourced database of packaged
 * products indexed by barcode (UPC/EAN). This is what powers barcode
 * scanning and the "cross-check the label" feature, and doubles as the
 * product search behind the comparison tool.
 * Docs: https://openfoodfacts.github.io/openfoodfacts-server/api/
 */

interface OffNutriments {
  [key: string]: number | string | undefined;
}

interface OffProduct {
  product_name?: string;
  brands?: string;
  image_url?: string;
  serving_size?: string;
  nutriments?: OffNutriments;
}

function num(nutriments: OffNutriments | undefined, key: string): number {
  const v = nutriments?.[key];
  return typeof v === "number" ? v : 0;
}

function toMacros(nutriments: OffNutriments | undefined): Macros {
  if (!nutriments) return { ...ZERO_MACROS };
  return {
    calories: num(nutriments, "energy-kcal_100g"),
    proteinG: num(nutriments, "proteins_100g"),
    carbsG: num(nutriments, "carbohydrates_100g"),
    fatG: num(nutriments, "fat_100g"),
    fiberG: num(nutriments, "fiber_100g"),
    sugarG: num(nutriments, "sugars_100g"),
    // Open Food Facts reports sodium in grams per 100g; our model uses mg.
    sodiumMg: num(nutriments, "sodium_100g") * 1000,
  };
}

const NUTRIENT_LABELS: Record<string, string> = {
  "saturated-fat_100g": "Saturated fat",
  "trans-fat_100g": "Trans fat",
  "cholesterol_100g": "Cholesterol",
  "potassium_100g": "Potassium",
  "calcium_100g": "Calcium",
  "iron_100g": "Iron",
  "vitamin-a_100g": "Vitamin A",
  "vitamin-c_100g": "Vitamin C",
  "vitamin-d_100g": "Vitamin D",
  "salt_100g": "Salt",
};

function toNutrientRows(nutriments: OffNutriments | undefined): NutrientRow[] {
  if (!nutriments) return [];
  const rows: NutrientRow[] = [];
  for (const [key, label] of Object.entries(NUTRIENT_LABELS)) {
    const v = nutriments[key];
    if (typeof v === "number") {
      const unit = key.includes("cholesterol") || key.includes("potassium") || key.includes("calcium") || key.includes("iron") ? "mg" : "g";
      rows.push({ name: label, amount: v, unit });
    }
  }
  return rows;
}

function normalize(barcode: string, product: OffProduct): NormalizedFood {
  return {
    source: "openfoodfacts",
    sourceId: barcode,
    description: product.product_name || "Unnamed product",
    brand: product.brands,
    imageUrl: product.image_url,
    servingSize: product.serving_size ? parseServingSize(product.serving_size) : undefined,
    per100g: toMacros(product.nutriments),
    nutrients: toNutrientRows(product.nutriments),
  };
}

function parseServingSize(text: string): { amount: number; unit: string } | undefined {
  const match = text.match(/([\d.]+)\s*([a-zA-Z]+)/);
  if (!match) return undefined;
  return { amount: parseFloat(match[1]), unit: match[2] };
}

export async function getProductByBarcode(barcode: string): Promise<NormalizedFood | null> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`;
  const res = await fetch(url, { headers: { "User-Agent": "FitnessLog - learning project" } });
  if (!res.ok) throw new Error(`Open Food Facts request failed (${res.status}).`);

  const data = (await res.json()) as { status: number; product?: OffProduct };
  if (data.status !== 1 || !data.product) return null;
  return normalize(barcode, data.product);
}

export async function searchProducts(query: string): Promise<NormalizedFood[]> {
  const url = new URL("https://world.openfoodfacts.org/cgi/search.pl");
  url.searchParams.set("search_terms", query);
  url.searchParams.set("json", "1");
  url.searchParams.set("page_size", "20");
  url.searchParams.set("fields", "code,product_name,brands,image_url,serving_size,nutriments");

  const res = await fetch(url.toString(), { headers: { "User-Agent": "FitnessLog - learning project" } });
  if (!res.ok) throw new Error(`Open Food Facts search failed (${res.status}).`);

  const data = (await res.json()) as { products?: (OffProduct & { code: string })[] };
  return (data.products ?? [])
    .filter((p) => p.product_name)
    .map((p) => normalize(p.code, p));
}
