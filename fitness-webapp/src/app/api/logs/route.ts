import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const VALID_SOURCES = ["search", "barcode", "recipe", "photo_scan"];

export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    const { data: entries, error } = await supabase
      .from("meal_log_entries")
      .select("*")
      .eq("user_id", user.id)
      .gte("logged_at", twoDaysAgo)
      .order("logged_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ entries });
  } catch (err) {
    console.error("GET /api/logs failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

    const { source, description, grams, calories, proteinG, carbsG, fatG, fiberG, sugarG, sodiumMg, nutrients } = body;

    if (!VALID_SOURCES.includes(source)) return NextResponse.json({ error: "Invalid source." }, { status: 400 });
    if (typeof description !== "string" || !description.trim())
      return NextResponse.json({ error: "Description is required." }, { status: 400 });

    const { data: entry, error } = await supabase
      .from("meal_log_entries")
      .insert({
        user_id: user.id,
        source,
        description,
        grams: typeof grams === "number" ? grams : null,
        calories: Number(calories) || 0,
        protein_g: Number(proteinG) || 0,
        carbs_g: Number(carbsG) || 0,
        fat_g: Number(fatG) || 0,
        fiber_g: Number(fiberG) || 0,
        sugar_g: Number(sugarG) || 0,
        sodium_mg: Number(sodiumMg) || 0,
        nutrients: Array.isArray(nutrients) ? nutrients : [],
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ entry });
  } catch (err) {
    console.error("POST /api/logs failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}
