import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const { data: recipe, error } = await supabase
      .from("recipes")
      .select("id, name, servings, created_at, recipe_ingredients(*)")
      .eq("id", params.id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) throw error;
    if (!recipe) return NextResponse.json({ error: "Recipe not found." }, { status: 404 });

    return NextResponse.json({ recipe });
  } catch (err) {
    console.error("GET /api/recipes/[id] failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const { error } = await supabase.from("recipes").delete().eq("id", params.id).eq("user_id", user.id);
    if (error) throw error;

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/recipes/[id] failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}
