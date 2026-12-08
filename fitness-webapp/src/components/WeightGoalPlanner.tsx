"use client";

import { useState, useMemo } from "react";
import { generateFitnessPlan, kgToLbs, type ExtendedProfileData } from "@/lib/fitness";

interface WeightLogItem {
  id: string;
  weightKg: number;
  loggedAt: string | Date;
}

export default function WeightGoalPlanner({
  profile,
  initialLogs,
}: {
  profile: ExtendedProfileData;
  initialLogs: WeightLogItem[];
}) {
  const isLbs = profile.weightUnit === "lbs";
  const unitLabel = isLbs ? "lbs" : "kg";
  const toDisplay = (kg: number) => Number((isLbs ? kgToLbs(kg) : kg).toFixed(1));

  const [age, setAge] = useState(profile.age || 25);
  const [targetDisplay, setTargetDisplay] = useState(
    toDisplay(profile.targetWeightKg ?? profile.weightKg)
  );
  const [goalWeeks, setGoalWeeks] = useState(profile.goalWeeks || 12);
  const [newWeight, setNewWeight] = useState("");
  const [logs, setLogs] = useState(initialLogs);
  const [saving, setSaving] = useState(false);

  const liveProfile: ExtendedProfileData = useMemo(
    () => ({
      ...profile,
      age,
      goalWeeks,
      targetWeightKg: isLbs ? targetDisplay / 2.2046226218 : targetDisplay,
    }),
    [profile, age, goalWeeks, targetDisplay, isLbs]
  );

  const plan = useMemo(() => generateFitnessPlan(liveProfile), [liveProfile]);

  async function saveGoals() {
    setSaving(true);
    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...profile,
          weight: toDisplay(profile.weightKg),
          height: profile.heightUnit === "ftin" ? profile.heightM / 0.0254 : profile.heightM,
          age,
          targetWeight: targetDisplay,
          goalWeeks,
        }),
      });
    } finally {
      setSaving(false);
    }
  }

  async function logWeight() {
    if (!newWeight) return;
    const res = await fetch("/api/weight-logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight: Number(newWeight) }),
    });
    if (res.ok) {
      const { log } = await res.json();
      setLogs((prev) => [...prev, log]);
      setNewWeight("");
    }
  }

  // SVG chart coordinates
  const W = 600, H = 220, PAD = 36;
  const projWeights = plan.weightCurve.map((p) => toDisplay(p.projectedKg));
  const logWeights = logs.map((l) => toDisplay(l.weightKg));
  const allVals = [...projWeights, ...logWeights, targetDisplay];
  const minW = Math.min(...allVals) - 2;
  const maxW = Math.max(...allVals) + 2;
  const range = Math.max(1, maxW - minW);

  const xPos = (week: number) =>
    PAD + (week / Math.max(1, goalWeeks)) * (W - PAD * 2);
  const yPos = (val: number) =>
    H - PAD - ((val - minW) / range) * (H - PAD * 2);

  const curvePoints = plan.weightCurve
    .map((p) => `${xPos(p.week)},${yPos(toDisplay(p.projectedKg))}`)
    .join(" ");

  return (
    <div className="space-y-6 mt-6">
      {/* Goal Controls */}
      <div className="rounded-xl border p-4 bg-white shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <label className="text-sm font-medium">
          Age
          <input type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1.5" />
        </label>
        <label className="text-sm font-medium">
          Target Weight ({unitLabel})
          <input type="number" step="0.1" value={targetDisplay} onChange={(e) => setTargetDisplay(Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1.5" />
        </label>
        <label className="text-sm font-medium">
          Timeframe (weeks)
          <input type="number" min={1} max={104} value={goalWeeks} onChange={(e) => setGoalWeeks(Number(e.target.value))} className="mt-1 w-full rounded border px-2 py-1.5" />
        </label>
        <button onClick={saveGoals} disabled={saving} className="rounded bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700">
          {saving ? "Saving..." : "Save Goal"}
        </button>
      </div>

      {/* Weight Projection & Log Graph */}
      <div className="rounded-xl border p-4 bg-white shadow-sm">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
          <h3 className="font-semibold text-lg">Weight Trend ({goalWeeks}-Week Projection)</h3>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.1"
              placeholder={`Log ${unitLabel}`}
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              className="w-28 rounded border px-2 py-1 text-sm"
            />
            <button onClick={logWeight} className="rounded bg-slate-800 text-white px-3 py-1 text-sm">
              Log Weight
            </button>
          </div>
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-56 overflow-visible">
          {/* Target line */}
          <line x1={PAD} x2={W - PAD} y1={yPos(targetDisplay)} y2={yPos(targetDisplay)} stroke="#16a34a" strokeDasharray="5 5" strokeWidth="1.5" />
          <text x={W - PAD} y={yPos(targetDisplay) - 6} textAnchor="end" className="fill-green-700 text-[11px]">
            Goal: {targetDisplay} {unitLabel}
          </text>

          {/* Projected curve */}
          <polyline fill="none" stroke="#2563eb" strokeWidth="3" points={curvePoints} />
          {plan.weightCurve.map((p) => (
            <circle key={p.week} cx={xPos(p.week)} cy={yPos(toDisplay(p.projectedKg))} r="3" className="fill-blue-600" />
          ))}

          {/* Logged weigh-ins (plotted along timeline) */}
          {logs.map((l, idx) => {
            const cx = PAD + ((idx / Math.max(1, logs.length)) * (W - PAD * 2)) * 0.25;
            return <circle key={l.id} cx={cx} cy={yPos(toDisplay(l.weightKg))} r="4" className="fill-amber-500" />;
          })}

          {/* Axis labels */}
          <text x={PAD} y={H - 8} className="fill-slate-500 text-[11px]">Week 0 ({toDisplay(profile.weightKg)} {unitLabel})</text>
          <text x={W - PAD} y={H - 8} textAnchor="end" className="fill-slate-500 text-[11px]">Week {goalWeeks}</text>
        </svg>
      </div>

      {/* Calorie & Exercise Adjustment */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border p-4 bg-white shadow-sm space-y-2">
          <h3 className="font-semibold text-lg">Daily Calorie &amp; Exercise Plan</h3>
          <p className="text-sm text-slate-600">
            Maintenance (TDEE): <strong>{plan.currentTdee} kcal/day</strong>
          </p>
          <p className="text-sm text-slate-800">
            Target intake: <strong>{plan.recommendedCalories} kcal/day</strong>{" "}
            ({plan.dailyCalorieDelta >= 0 ? `+${plan.dailyCalorieDelta}` : plan.dailyCalorieDelta} kcal/day)
          </p>
          <p className="text-sm text-blue-700 bg-blue-50 rounded p-2.5">{plan.activityAdvice}</p>
        </div>

        {/* Recommended Meals */}
        <div className="rounded-xl border p-4 bg-white shadow-sm space-y-2">
          <h3 className="font-semibold text-lg">Recommended Daily Meals</h3>
          <ul className="divide-y text-sm">
            {plan.meals.map((m) => (
              <li key={m.mealType} className={`py-2 flex justify-between gap-2 ${m.mealType === profile.mealType ? "font-semibold text-blue-700" : ""}`}>
                <div>
                  <span className="capitalize">{m.mealType}:</span> {m.name}
                </div>
                <span className="shrink-0 text-slate-600">{m.calories} kcal · {m.proteinG}g P</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}