import { NextRequest, NextResponse } from "next/server";
<<<<<<< HEAD
import { createClient } from "@/lib/supabase/server";
=======
import { prisma } from "@/lib/prisma";
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
import {
  ActivityLevel,
  ExerciseCategory,
  HeightUnit,
  MealType,
  Sex,
  UnitSystem,
  WeightUnit,
  lbsToKg,
  inchesToMeters,
} from "@/lib/fitness";

<<<<<<< HEAD
=======
// No login: the app is single-user, so there's exactly one Profile row,
// always addressed by this fixed id (matches the schema's @default).
const SINGLETON_ID = "singleton";

>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
function isIn<T extends string>(value: unknown, enumObj: Record<string, T>): value is T {
  return typeof value === "string" && (Object.values(enumObj) as string[]).includes(value);
}

export async function GET() {
  try {
<<<<<<< HEAD
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

    const { data: profile, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (error) throw error;
=======
    const profile = await prisma.profile.findUnique({ where: { id: SINGLETON_ID } });
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
    return NextResponse.json({ profile });
  } catch (err) {
    console.error("GET /api/profile failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}

async function handlePost(req: NextRequest) {
<<<<<<< HEAD
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

=======
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request body." }, { status: 400 });

  const { sex, activityLevel, mealType, exerciseCategory, unitSystem, heightUnit, weightUnit, weight, height } = body;

  if (!isIn(sex, Sex)) return NextResponse.json({ error: "Invalid sex." }, { status: 400 });
  if (!isIn(activityLevel, ActivityLevel))
    return NextResponse.json({ error: "Invalid activity level." }, { status: 400 });
  if (!isIn(mealType, MealType)) return NextResponse.json({ error: "Invalid meal type." }, { status: 400 });
  if (!isIn(exerciseCategory, ExerciseCategory))
    return NextResponse.json({ error: "Invalid exercise category." }, { status: 400 });
  if (!isIn(unitSystem, UnitSystem)) return NextResponse.json({ error: "Invalid unit system." }, { status: 400 });
  if (!isIn(heightUnit, HeightUnit)) return NextResponse.json({ error: "Invalid height unit." }, { status: 400 });
  if (!isIn(weightUnit, WeightUnit)) return NextResponse.json({ error: "Invalid weight unit." }, { status: 400 });

  const weightNum = Number(weight);
  const heightNum = Number(height);
  if (!Number.isFinite(weightNum) || weightNum <= 0)
    return NextResponse.json({ error: "Weight must be a positive number." }, { status: 400 });
  if (!Number.isFinite(heightNum) || heightNum <= 0)
    return NextResponse.json({ error: "Height must be a positive number." }, { status: 400 });

<<<<<<< HEAD
  const weightKg = weightUnit === WeightUnit.lbs ? lbsToKg(weightNum) : weightNum;
  const heightM = heightUnit === HeightUnit.ftin ? inchesToMeters(heightNum) : heightNum;

  const { data: profile, error } = await supabase
    .from("profiles")
    .upsert({
      id: user.id,
      sex,
      activity_level: activityLevel,
      meal_type: mealType,
      exercise_category: exerciseCategory,
      unit_system: unitSystem,
      height_unit: heightUnit,
      weight_unit: weightUnit,
      weight_kg: weightKg,
      height_m: heightM,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
=======
  // Normalize to metric base units for storage, same convention
  // fitness.cpp's main() used before running the calculators.
  const weightKg = weightUnit === WeightUnit.lbs ? lbsToKg(weightNum) : weightNum;
  const heightM = heightUnit === HeightUnit.ftin ? inchesToMeters(heightNum) : heightNum;

  const profile = await prisma.profile.upsert({
    where: { id: SINGLETON_ID },
    update: {
      sex,
      activityLevel,
      mealType,
      exerciseCategory,
      unitSystem,
      heightUnit,
      weightUnit,
      weightKg,
      heightM,
    },
    create: {
      id: SINGLETON_ID,
      sex,
      activityLevel,
      mealType,
      exerciseCategory,
      unitSystem,
      heightUnit,
      weightUnit,
      weightKg,
      heightM,
    },
  });

>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
  return NextResponse.json({ profile });
}

export async function POST(req: NextRequest) {
  try {
    return await handlePost(req);
  } catch (err) {
    console.error("POST /api/profile failed:", err);
    const message = err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ error: `Server error: ${message}` }, { status: 500 });
  }
}
<<<<<<< HEAD
=======

const { age, targetWeight, goalWeeks } = body;
const parsedAge = Number.isFinite(Number(age)) && Number(age) > 0 ? Math.round(Number(age)) : 25;
const parsedWeeks = Number.isFinite(Number(goalWeeks)) && Number(goalWeeks) > 0 ? Math.round(Number(goalWeeks)) : 12;
const parsedTargetKg =
  Number.isFinite(Number(targetWeight)) && Number(targetWeight) > 0
    ? weightUnit === WeightUnit.lbs
      ? lbsToKg(Number(targetWeight))
      : Number(targetWeight)
    : null;
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
