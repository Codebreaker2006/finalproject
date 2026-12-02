import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Macros, sumMacros, roundMacros } from "@/lib/nutrition/types";

interface IngredientInput {
  source: "usda" | "openfoodfacts" | "manual";
  sourceId?: string;
  description: string;
  grams: number;
  macros: Macros;
  nutrients: { name: string; amount: number; unit: string }[];
}

// GET: the user's own built recipes (not Spoonacular results — those are
// looked up live via /api/recipes/search and never stored here), with
// per-serving totals computed from their saved ingredients.
export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const { data, error } = await supabase
      .from("recipes")
      .select("id, name, servings, created_at, recipe_ingredients(calories, protein_g, carbs_g, fat_g, fiber_g, sugar_g, sodium_mg)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const recipes = (data ?? []).map((r) => {
      const totals = sumMacros(
        (r.recipe_ingredients ?? []).map((i) => ({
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
        calories: totals.calories / r.servings,
        proteinG: totals.proteinG / r.servings,
        carbsG: totals.carbsG / r.servings,
        fatG: totals.fatG / r.servings,
        fiberG: totals.fiberG / r.servings,
        sugarG: totals.sugarG / r.servings,
        sodiumMg: totals.sodiumMg / r.servings,
      });
      return {
        id: r.id,
        name: r.name,
        servings: r.servings,
        ingredientCount: r.recipe_ingredients?.length ?? 0,
        perServing,
      };
    });

    return NextResponse.json({ recipes });
  } catch (err) {
    console.error("GET /api/recipes failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}

async function handlePost(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const servings = Number(body.servings) || 1;
  const ingredients: IngredientInput[] = Array.isArray(body.ingredients) ? body.ingredients : [];

  if (!name) return NextResponse.json({ error: "Recipe needs a name." }, { status: 400 });
  if (servings <= 0) return NextResponse.json({ error: "Servings must be at least 1." }, { status: 400 });
  if (ingredients.length === 0)
    return NextResponse.json({ error: "Add at least one ingredient." }, { status: 400 });

  const { data: recipe, error: recipeError } = await supabase
    .from("recipes")
    .insert({ user_id: user.id, name, servings })
    .select()
    .single();
  if (recipeError) throw recipeError;

  const rows = ingredients.map((i) => ({
    recipe_id: recipe.id,
    source: i.source,
    source_id: i.sourceId ?? null,
    description: i.description,
    grams: i.grams,
    calories: i.macros.calories,
    protein_g: i.macros.proteinG,
    carbs_g: i.macros.carbsG,
    fat_g: i.macros.fatG,
    fiber_g: i.macros.fiberG,
    sugar_g: i.macros.sugarG,
    sodium_mg: i.macros.sodiumMg,
    nutrients: i.nutrients,
  }));

  const { error: ingredientsError } = await supabase.from("recipe_ingredients").insert(rows);
  if (ingredientsError) throw ingredientsError;

  return NextResponse.json({ recipe });
}

export async function POST(req: NextRequest) {
  try {
    return await handlePost(req);
  } catch (err) {
    console.error("POST /api/recipes failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}
