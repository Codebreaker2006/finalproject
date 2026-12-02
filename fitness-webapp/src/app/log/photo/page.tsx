"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Macros } from "@/lib/nutrition/types";

interface ScannedItem {
  food: string;
  estimatedGrams: number;
  matchedDescription: string | null;
  macros: Macros;
}

function fileToBase64(file: File): Promise<{ data: string; mediaType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string; // "data:image/jpeg;base64,...."
      const [header, data] = result.split(",");
      const mediaType = header.match(/data:(.*);base64/)?.[1] ?? file.type;
      resolve({ data, mediaType });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function PhotoScanPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [items, setItems] = useState<ScannedItem[] | null>(null);
  const [totals, setTotals] = useState<Macros | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logging, setLogging] = useState(false);
  const [logged, setLogged] = useState(false);

  async function handleFile(file: File) {
    setError(null);
    setNote(null);
    setItems(null);
    setTotals(null);
    setLogged(false);
    setPreview(URL.createObjectURL(file));
    setScanning(true);
    try {
      const { data, mediaType } = await fileToBase64(file);
      const res = await fetch("/api/scan/photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: data, mediaType }),
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error ?? "Scan failed.");
      } else {
        setItems(result.items);
        setTotals(result.totals);
        if (result.note) setNote(result.note);
      }
    } catch {
      setError("Couldn't reach the server.");
    }
    setScanning(false);
  }

  async function handleLog() {
    if (!totals || !items) return;
    setLogging(true);
    try {
      const description = items.map((i) => i.matchedDescription ?? i.food).join(", ");
      const res = await fetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "photo_scan",
          description: `AI meal scan: ${description}`,
          calories: totals.calories,
          proteinG: totals.proteinG,
          carbsG: totals.carbsG,
          fatG: totals.fatG,
          fiberG: totals.fiberG,
          sugarG: totals.sugarG,
          sodiumMg: totals.sodiumMg,
          nutrients: [],
        }),
      });
      if (res.ok) setLogged(true);
    } finally {
      setLogging(false);
    }
  }

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="max-w-xl mx-auto">
        <Link href="/dashboard" className="text-sm text-ink/50 hover:text-ink">
          ← Dashboard
        </Link>
        <h1 className="font-display text-xl mt-3 mb-1">AI meal scan</h1>
        <p className="text-sm text-ink/60 mb-6">
          Take or upload a photo of your meal. Claude identifies what&apos;s on the plate and estimates
          portions; nutrition numbers come from USDA FoodData Central. Treat this as an estimate, not a
          precise measurement — weighing ingredients (Search &amp; weigh) is more accurate.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />

        {!preview ? (
          <button
            onClick={() => inputRef.current?.click()}
            className="w-full border-2 border-dashed border-line py-12 text-center text-sm text-ink/50 hover:border-glaucous hover:text-ink transition-colors"
          >
            Take or choose a photo
          </button>
        ) : (
          <div>
            <img src={preview} alt="Meal" className="w-full max-h-72 object-cover border border-line mb-4" />
            <button onClick={() => inputRef.current?.click()} className="text-sm text-glaucous hover:text-glaucousDark mb-4">
              Choose a different photo
            </button>
          </div>
        )}

        {scanning && <p className="text-sm text-ink/60 mt-2">Scanning photo…</p>}
        {error && <p className="text-sm text-clay mt-2">{error}</p>}
        {note && <p className="text-sm text-ink/60 mt-2">{note}</p>}

        {items && items.length > 0 && totals && (
          <div className="mt-6 border border-line bg-chalk p-4">
            <p className="text-xs text-ink/50 uppercase tracking-wide mb-2">Identified items</p>
            <ul className="mb-4 divide-y divide-line border-t border-b border-line text-sm">
              {items.map((item, i) => (
                <li key={i} className="py-2 flex items-center justify-between">
                  <div>
                    <p className="text-ink">{item.matchedDescription ?? item.food}</p>
                    {!item.matchedDescription && <p className="text-xs text-clay">No database match — excluded from totals</p>}
                  </div>
                  <span className="readout text-ink/60">~{Math.round(item.estimatedGrams)}g</span>
                </li>
              ))}
            </ul>

            <p className="text-xs text-ink/50 uppercase tracking-wide mb-2">Estimated totals</p>
            <div className="grid grid-cols-4 gap-3 text-center mb-4">
              <Stat label="Calories" value={Math.round(totals.calories).toString()} />
              <Stat label="Protein" value={`${totals.proteinG.toFixed(0)}g`} />
              <Stat label="Carbs" value={`${totals.carbsG.toFixed(0)}g`} />
              <Stat label="Fat" value={`${totals.fatG.toFixed(0)}g`} />
            </div>

            <button
              onClick={handleLog}
              disabled={logging || logged}
              className="bg-glaucous text-chalk px-4 py-2 text-sm font-medium hover:bg-glaucousDark transition-colors disabled:opacity-60"
            >
              {logged ? "Logged ✓" : logging ? "Logging…" : "Log this meal"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="readout text-lg text-ink">{value}</p>
      <p className="text-[11px] text-ink/50 uppercase tracking-wide">{label}</p>
    </div>
  );
}
