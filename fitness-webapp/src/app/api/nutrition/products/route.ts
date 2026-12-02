import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { searchProducts } from "@/lib/nutrition/providers/openfoodfacts";

// Name-based product search (Open Food Facts), used by the comparison tool
// for products you want to compare but don't have in hand to scan.
export async function GET(req: NextRequest) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const query = req.nextUrl.searchParams.get("q")?.trim();
    if (!query) return NextResponse.json({ error: "Missing search query." }, { status: 400 });

    const results = await searchProducts(query);
    return NextResponse.json({ results });
  } catch (err) {
    console.error("GET /api/nutrition/products failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}
