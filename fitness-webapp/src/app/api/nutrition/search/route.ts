import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { searchUsdaFoods } from "@/lib/nutrition/providers/usda";

// Manual search against USDA FoodData Central's verified (lab-analyzed)
// entries — the "Manual Search (Verified entries)" feature.
export async function GET(req: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const query = req.nextUrl.searchParams.get("q")?.trim();
    if (!query) return NextResponse.json({ error: "Missing search query." }, { status: 400 });

    const results = await searchUsdaFoods(query);
    return NextResponse.json({ results });
  } catch (err) {
    console.error("GET /api/nutrition/search failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}
