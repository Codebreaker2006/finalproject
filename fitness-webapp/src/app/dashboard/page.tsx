import { redirect } from "next/navigation";
<<<<<<< HEAD
import { createClient } from "@/lib/supabase/server";
=======
import { prisma } from "@/lib/prisma";
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
import DashboardView from "@/components/DashboardView";
import type { ProfileData } from "@/lib/fitness";

export default async function DashboardPage() {
<<<<<<< HEAD
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (!profile) redirect("/survey");

  const profileData: ProfileData = {
    sex: profile.sex,
    activityLevel: profile.activity_level,
    mealType: profile.meal_type,
    exerciseCategory: profile.exercise_category,
    unitSystem: profile.unit_system,
    heightUnit: profile.height_unit,
    weightUnit: profile.weight_unit,
    weightKg: profile.weight_kg,
    heightM: profile.height_m,
  };

  return <DashboardView email={user.email ?? ""} profile={profileData} />;
=======
  const profile = await prisma.profile.findUnique({ where: { id: "singleton" } });
  if (!profile) redirect("/survey");

  const profileData: ProfileData = {
    sex: profile.sex as ProfileData["sex"],
    activityLevel: profile.activityLevel as ProfileData["activityLevel"],
    mealType: profile.mealType as ProfileData["mealType"],
    exerciseCategory: profile.exerciseCategory as ProfileData["exerciseCategory"],
    unitSystem: profile.unitSystem as ProfileData["unitSystem"],
    heightUnit: profile.heightUnit as ProfileData["heightUnit"],
    weightUnit: profile.weightUnit as ProfileData["weightUnit"],
    weightKg: profile.weightKg,
    heightM: profile.heightM,
  };

  return <DashboardView profile={profileData} />;
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
}
