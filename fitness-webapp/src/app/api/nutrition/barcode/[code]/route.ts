import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getProductByBarcode } from "@/lib/nutrition/providers/openfoodfacts";

// Barcode -> product lookup for the "Barcode scanning + cross-checking the
// label" feature. The barcode number itself is read client-side by the
// browser's camera (see components/BarcodeScanner.tsx); this route just
// resolves that number to nutrition data.
export async function GET(_req: Request, { params }: { params: { code: string } }) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const product = await getProductByBarcode(params.code);
    if (!product) {
      return NextResponse.json(
        { error: "No product found for that barcode in Open Food Facts." },
        { status: 404 }
      );
    }
    return NextResponse.json({ product });
  } catch (err) {
    console.error("GET /api/nutrition/barcode failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}
