/**
 * Shared nutrition data model.
 *
 * USDA FoodData Central, Open Food Facts, Spoonacular, and the AI photo
 * scanner all speak different shapes natively. Every provider file in
 * `lib/nutrition/providers/` translates its API's response into this one
 * shape, so every feature (manual search, barcode scan, recipe builder,
 * product comparison, photo scan) works against a single model instead of
 * special-casing each data source.
 */

export interface Macros {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
}

export const ZERO_MACROS: Macros = {
  calories: 0,
  proteinG: 0,
  carbsG: 0,
  fatG: 0,
  fiberG: 0,
  sugarG: 0,
  sodiumMg: 0,
};

/** One row of a full nutrient panel — vitamins, minerals, everything beyond
 * the headline macros, used for the "all nutrients are present" requirement
 * and the ingredient-label cross-check. */
export interface NutrientRow {
  name: string;
  amount: number;
  unit: string;
}

export type FoodSource = "usda" | "openfoodfacts" | "spoonacular" | "manual";

/** A single food/product/ingredient, normalized. Macros and nutrients are
 * always expressed per 100g, so any feature can scale them to an actual
 * weighed amount with one multiplication. */
export interface NormalizedFood {
  source: FoodSource;
  sourceId: string;
  description: string;
  brand?: string;
  imageUrl?: string;
  /** The manufacturer's stated serving size, when the source provides one
   * (branded/packaged items). Not used for scaling — grams always are. */
  servingSize?: { amount: number; unit: string };
  per100g: Macros;
  nutrients: NutrientRow[];
}

/** Scales a per-100g macro set to an actual weighed amount in grams. */
export function scaleMacros(per100g: Macros, grams: number): Macros {
  const factor = grams / 100;
  return {
    calories: per100g.calories * factor,
    proteinG: per100g.proteinG * factor,
    carbsG: per100g.carbsG * factor,
    fatG: per100g.fatG * factor,
    fiberG: per100g.fiberG * factor,
    sugarG: per100g.sugarG * factor,
    sodiumMg: per100g.sodiumMg * factor,
  };
}

export function scaleNutrients(per100g: NutrientRow[], grams: number): NutrientRow[] {
  const factor = grams / 100;
  return per100g.map((n) => ({ ...n, amount: n.amount * factor }));
}

export function sumMacros(items: Macros[]): Macros {
  return items.reduce(
    (total, m) => ({
      calories: total.calories + m.calories,
      proteinG: total.proteinG + m.proteinG,
      carbsG: total.carbsG + m.carbsG,
      fatG: total.fatG + m.fatG,
      fiberG: total.fiberG + m.fiberG,
      sugarG: total.sugarG + m.sugarG,
      sodiumMg: total.sodiumMg + m.sodiumMg,
    }),
    { ...ZERO_MACROS }
  );
}

export function roundMacros(m: Macros): Macros {
  return {
    calories: Math.round(m.calories),
    proteinG: Math.round(m.proteinG * 10) / 10,
    carbsG: Math.round(m.carbsG * 10) / 10,
    fatG: Math.round(m.fatG * 10) / 10,
    fiberG: Math.round(m.fiberG * 10) / 10,
    sugarG: Math.round(m.sugarG * 10) / 10,
    sodiumMg: Math.round(m.sodiumMg),
  };
}
