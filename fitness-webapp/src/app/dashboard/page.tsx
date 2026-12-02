import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardView from "@/components/DashboardView";
import type { ProfileData } from "@/lib/fitness";

export default async function DashboardPage() {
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
}
