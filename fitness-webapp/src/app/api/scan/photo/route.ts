import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { identifyFoodsFromImage } from "@/lib/nutrition/providers/ai-photo-scan";
import { searchUsdaFoods } from "@/lib/nutrition/providers/usda";
import { scaleMacros, sumMacros, roundMacros, Macros } from "@/lib/nutrition/types";

interface ScannedItem {
  food: string;
  estimatedGrams: number;
  matchedDescription: string | null;
  macros: Macros;
}

async function handlePost(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const imageBase64 = body?.imageBase64;
  const mediaType = body?.mediaType;
  if (typeof imageBase64 !== "string" || typeof mediaType !== "string") {
    return NextResponse.json({ error: "Missing image data." }, { status: 400 });
  }

  const identified = await identifyFoodsFromImage(imageBase64, mediaType);
  if (identified.length === 0) {
    return NextResponse.json({
      items: [],
      totals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, sugarG: 0, sodiumMg: 0 },
      note: "Couldn't identify any food in that photo. Try a clearer, well-lit shot.",
    });
  }

  // Look up each identified food against USDA in parallel — a scan with
  // several items on the plate shouldn't take several sequential round trips.
  const items: ScannedItem[] = await Promise.all(
    identified.map(async (item): Promise<ScannedItem> => {
      try {
        const matches = await searchUsdaFoods(item.food);
        const best = matches[0] ?? null;
        return {
          food: item.food,
          estimatedGrams: item.estimatedGrams,
          matchedDescription: best?.description ?? null,
          macros: best ? scaleMacros(best.per100g, item.estimatedGrams) : { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, sugarG: 0, sodiumMg: 0 },
        };
      } catch {
        return {
          food: item.food,
          estimatedGrams: item.estimatedGrams,
          matchedDescription: null,
          macros: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, sugarG: 0, sodiumMg: 0 },
        };
      }
    })
  );

  const totals = roundMacros(sumMacros(items.map((i) => i.macros)));
  return NextResponse.json({ items, totals });
}

export async function POST(req: NextRequest) {
  try {
    return await handlePost(req);
  } catch (err) {
    console.error("POST /api/scan/photo failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}
