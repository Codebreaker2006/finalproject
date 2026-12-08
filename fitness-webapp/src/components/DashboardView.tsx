"use client";

<<<<<<< HEAD
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
=======
import { useMemo, useState } from "react";
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
import {
  ProfileData,
  Sex,
  UnitSystem,
  getBmi,
  getIdealWeight,
  kgToLbs,
  metersToInches,
  ACTIVITY_LABELS,
  MEAL_LABELS,
  EXERCISE_LABELS,
} from "@/lib/fitness";
<<<<<<< HEAD
import { sumMacros, roundMacros, Macros } from "@/lib/nutrition/types";

type Tab = "profile" | "bmi" | "ideal" | "today";

interface LogEntry {
  id: string;
  logged_at: string;
  source: string;
  description: string;
  grams: number | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
}
=======

type Tab = "profile" | "bmi" | "ideal";
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d

const BMI_SCALE: { label: string; range: string; active: (bmi: number) => boolean }[] = [
  { label: "Underweight", range: "below 18.5", active: (b) => b < 18.5 },
  { label: "Normal weight", range: "18.5 – 24.9", active: (b) => b >= 18.5 && b < 25 },
  { label: "Overweight", range: "25 – 29.9", active: (b) => b >= 25 && b < 30 },
  { label: "Obese", range: "30 and above", active: (b) => b >= 30 },
];

<<<<<<< HEAD
const QUICK_ACTIONS: { href: string; label: string }[] = [
  { href: "/log/search", label: "Search & weigh" },
  { href: "/log/barcode", label: "Scan barcode" },
  { href: "/log/photo", label: "AI meal scan" },
  { href: "/recipes", label: "Recipes" },
  { href: "/compare", label: "Compare products" },
];

export default function DashboardView({ email, profile }: { email: string; profile: ProfileData }) {
  const router = useRouter();
  const supabase = createClient();
  const [tab, setTab] = useState<Tab>("today");
  const [signingOut, setSigningOut] = useState(false);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [loadingLog, setLoadingLog] = useState(true);
=======
export default function DashboardView({ profile }: { profile: ProfileData }) {
  const [tab, setTab] = useState<Tab>("profile");
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d

  const isMetric = profile.unitSystem === UnitSystem.Metric;
  const bmi = useMemo(() => getBmi(profile), [profile]);
  const ideal = useMemo(() => getIdealWeight(profile), [profile]);

  const displayWeight = isMetric ? profile.weightKg : kgToLbs(profile.weightKg);
  const displayHeight = isMetric ? profile.heightM : metersToInches(profile.heightM);

<<<<<<< HEAD
  useEffect(() => {
    fetch("/api/logs")
      .then((r) => r.json())
      .then((data) => setEntries(data.entries ?? []))
      .finally(() => setLoadingLog(false));
  }, []);

  const todayEntries = useMemo(() => {
    const todayStr = new Date().toDateString();
    return entries.filter((e) => new Date(e.logged_at).toDateString() === todayStr);
  }, [entries]);

  const todayTotals: Macros = useMemo(
    () =>
      roundMacros(
        sumMacros(
          todayEntries.map((e) => ({
            calories: e.calories,
            proteinG: e.protein_g,
            carbsG: e.carbs_g,
            fatG: e.fat_g,
            fiberG: 0,
            sugarG: 0,
            sodiumMg: 0,
          }))
        )
      ),
    [todayEntries]
  );

  async function handleSignOut() {
    setSigningOut(true);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <header className="flex items-center justify-between pb-6 border-b border-line">
          <div>
            <p className="font-display text-xl tracking-tight text-ink">Fitness Log</p>
            <p className="text-sm text-ink/50">{email}</p>
          </div>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="text-sm text-ink/60 hover:text-clay transition-colors"
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </header>

        <div className="flex flex-wrap gap-2 mt-6">
          {QUICK_ACTIONS.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="border border-line px-3.5 py-2 text-sm hover:border-glaucous hover:text-glaucousDark transition-colors"
            >
              {a.label}
            </Link>
          ))}
        </div>

        <nav className="flex gap-1 mt-6 border-b border-line">
          {(
            [
              ["today", "Today"],
=======
  return (
    <div className="min-h-screen px-6 py-10">
      <div className="max-w-2xl mx-auto">
        <header className="pb-6 border-b border-line">
          <p className="font-display text-xl tracking-tight text-ink">Fitness Log</p>
        </header>

        <nav className="flex gap-1 mt-6 border-b border-line">
          {(
            [
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
              ["profile", "Profile"],
              ["bmi", "BMI"],
              ["ideal", "Ideal weight"],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`px-4 py-2.5 text-sm -mb-px border-b-2 transition-colors ${
<<<<<<< HEAD
                tab === key ? "border-glaucous text-ink font-medium" : "border-transparent text-ink/50 hover:text-ink"
=======
                tab === key
                  ? "border-glaucous text-ink font-medium"
                  : "border-transparent text-ink/50 hover:text-ink"
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="py-10">
<<<<<<< HEAD
          {tab === "today" && (
            <div>
              <h2 className="font-display text-lg mb-6">Today&apos;s log</h2>
              {loadingLog ? (
                <p className="text-sm text-ink/50">Loading…</p>
              ) : (
                <>
                  <div className="grid grid-cols-4 gap-3 text-center mb-8">
                    <Stat label="Calories" value={Math.round(todayTotals.calories).toString()} />
                    <Stat label="Protein" value={`${todayTotals.proteinG.toFixed(0)}g`} />
                    <Stat label="Carbs" value={`${todayTotals.carbsG.toFixed(0)}g`} />
                    <Stat label="Fat" value={`${todayTotals.fatG.toFixed(0)}g`} />
                  </div>
                  {todayEntries.length === 0 ? (
                    <p className="text-sm text-ink/50">
                      Nothing logged yet today. Use one of the actions above to add something.
                    </p>
                  ) : (
                    <ul className="divide-y divide-line border-t border-b border-line">
                      {todayEntries.map((e) => (
                        <li key={e.id} className="py-3 flex items-center justify-between text-sm">
                          <div>
                            <p className="text-ink">{e.description}</p>
                            <p className="text-xs text-ink/40">
                              {new Date(e.logged_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                              {e.grams ? ` · ${e.grams}g` : ""} · {sourceLabel(e.source)}
                            </p>
                          </div>
                          <span className="readout text-ink/70">{Math.round(e.calories)} kcal</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}

=======
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
          {tab === "profile" && (
            <div>
              <h2 className="font-display text-lg mb-6">Your stats</h2>
              <dl className="divide-y divide-line border-t border-b border-line">
                <Row label="Sex" value={profile.sex === Sex.male ? "Male" : "Female"} />
<<<<<<< HEAD
                <Row label="Weight" value={`${displayWeight.toFixed(1)} ${isMetric ? "kg" : "lbs"}`} />
=======
                <Row
                  label="Weight"
                  value={`${displayWeight.toFixed(1)} ${isMetric ? "kg" : "lbs"}`}
                />
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
                <Row
                  label="Height"
                  value={
                    isMetric
                      ? `${displayHeight.toFixed(2)} m`
                      : `${Math.floor(displayHeight / 12)} ft ${Math.round(displayHeight % 12)} in`
                  }
                />
                <Row label="Activity level" value={ACTIVITY_LABELS[profile.activityLevel]} />
                <Row label="Meal logged most often" value={MEAL_LABELS[profile.mealType]} />
                <Row label="Preferred exercise" value={EXERCISE_LABELS[profile.exerciseCategory]} />
                <Row label="Unit system" value={isMetric ? "Metric" : "Imperial"} />
              </dl>
<<<<<<< HEAD
              <a href="/survey" className="inline-block mt-6 text-sm text-glaucous hover:text-glaucousDark underline underline-offset-2">
=======
              <a
                href="/survey"
                className="inline-block mt-6 text-sm text-glaucous hover:text-glaucousDark underline underline-offset-2"
              >
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
                Update my answers
              </a>
            </div>
          )}

          {tab === "bmi" && (
            <div>
              <h2 className="font-display text-lg mb-1">Body mass index</h2>
<<<<<<< HEAD
              <p className="text-sm text-ink/60 mb-8">Calculated from the weight and height you entered.</p>
=======
              <p className="text-sm text-ink/60 mb-8">
                Calculated from the weight and height you entered.
              </p>

>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
              <div className="flex items-baseline gap-3">
                <span className="readout text-6xl text-ink">{bmi.bmi.toFixed(1)}</span>
                <span className="text-base text-glaucous font-medium">{bmi.category}</span>
              </div>
<<<<<<< HEAD
=======

>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
              <div className="mt-8 border-t border-line pt-6 space-y-2">
                {BMI_SCALE.map((row) => (
                  <div
                    key={row.label}
                    className={`flex items-center justify-between py-2 px-3 text-sm ${
                      row.active(bmi.bmi) ? "bg-glaucous/10 text-ink" : "text-ink/50"
                    }`}
                  >
                    <span>{row.label}</span>
                    <span className="readout">{row.range}</span>
                  </div>
                ))}
              </div>
<<<<<<< HEAD
              <p className="mt-6 text-xs text-ink/40 max-w-md">
                BMI = weight ÷ height². It&apos;s a rough screening measure, not a diagnosis — it doesn&apos;t
=======

              <p className="mt-6 text-xs text-ink/40 max-w-md">
                BMI = weight ÷ height². It's a rough screening measure, not a diagnosis — it doesn't
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
                account for muscle mass, bone density, or body composition.
              </p>
            </div>
          )}

          {tab === "ideal" && (
            <div>
              <h2 className="font-display text-lg mb-1">Ideal weight</h2>
              <p className="text-sm text-ink/60 mb-8">
                The midpoint of the healthy BMI range (18.5–24.9) for your height.
              </p>
<<<<<<< HEAD
=======

>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
              <div className="flex items-baseline gap-3">
                <span className="readout text-6xl text-ink">
                  {(isMetric ? ideal.idealWeightKg : ideal.idealWeightLbs).toFixed(1)}
                </span>
                <span className="text-base text-ink/60">{isMetric ? "kg" : "lbs"}</span>
              </div>
<<<<<<< HEAD
=======

>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
              <div className="mt-8 border-t border-line pt-6 text-sm text-ink/70 space-y-1">
                <div className="flex justify-between py-1.5">
                  <span>Your current weight</span>
                  <span className="readout">
                    {displayWeight.toFixed(1)} {isMetric ? "kg" : "lbs"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span>Difference from ideal</span>
                  <span className="readout">
                    {(
                      (isMetric ? profile.weightKg : displayWeight) -
                      (isMetric ? ideal.idealWeightKg : ideal.idealWeightLbs)
                    ).toFixed(1)}{" "}
                    {isMetric ? "kg" : "lbs"}
                  </span>
                </div>
              </div>
<<<<<<< HEAD
              <p className="mt-6 text-xs text-ink/40 max-w-md">
                This is a general estimate based on height alone. It doesn&apos;t account for frame size,
                muscle mass, age, or individual health history.
=======

              <p className="mt-6 text-xs text-ink/40 max-w-md">
                This is a general estimate based on height alone. It doesn&apos;t account for frame
                size, muscle mass, age, or individual health history.
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

<<<<<<< HEAD
function sourceLabel(source: string): string {
  switch (source) {
    case "search":
      return "searched";
    case "barcode":
      return "scanned";
    case "recipe":
      return "recipe";
    case "photo_scan":
      return "AI scan";
    default:
      return source;
  }
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="readout text-lg text-ink">{value}</p>
      <p className="text-[11px] text-ink/50 uppercase tracking-wide">{label}</p>
    </div>
  );
}

=======
>>>>>>> c63983da0c058de1c0eb418df1f3c576dfab5b4d
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <dt className="text-sm text-ink/60">{label}</dt>
      <dd className="text-sm text-ink font-medium">{value}</dd>
    </div>
  );
}
