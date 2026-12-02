import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import DashboardView from "@/components/DashboardView";
import type { ProfileData } from "@/lib/fitness";

export default async function DashboardPage() {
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
}
