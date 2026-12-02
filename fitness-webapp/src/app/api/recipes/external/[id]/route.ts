import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getRecipeDetail } from "@/lib/nutrition/providers/spoonacular";

// Full detail (ingredients + full nutrient panel) for one Spoonacular
// recipe found via /api/recipes/search.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const recipe = await getRecipeDetail(params.id);
    return NextResponse.json({ recipe });
  } catch (err) {
    console.error("GET /api/recipes/external failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}
