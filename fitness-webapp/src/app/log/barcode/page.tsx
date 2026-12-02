"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { NormalizedFood } from "@/lib/nutrition/types";
import LogFoodPanel from "@/components/LogFoodPanel";

// The camera only exists in the browser, so this loads client-side only —
// rendering it during server-side rendering would crash (no `navigator`).
const BarcodeScanner = dynamic(() => import("@/components/BarcodeScanner"), { ssr: false });

export default function BarcodeLogPage() {
  const [product, setProduct] = useState<NormalizedFood | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");

  async function lookup(code: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/nutrition/barcode/${encodeURIComponent(code)}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Lookup failed.");
      } else {
        setProduct(data.product);
      }
    } catch {
      setError("Couldn't reach the server.");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen px-6 py-10">
      <div className="max-w-xl mx-auto">
        <Link href="/dashboard" className="text-sm text-ink/50 hover:text-ink">
          ← Dashboard
        </Link>
        <h1 className="font-display text-xl mt-3 mb-1">Scan a barcode</h1>
        <p className="text-sm text-ink/60 mb-6">
          Looked up against Open Food Facts. Compare the numbers shown here against the product&apos;s
          printed label — crowd-sourced data occasionally lags a label change.
        </p>

        {!product && (
          <>
            <BarcodeScanner onDetected={lookup} />

            <div className="mt-4 flex items-center gap-2">
              <span className="text-xs text-ink/40">or enter the number manually:</span>
              <input
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="e.g. 0123456789012"
                className="flex-1 bg-chalk border border-line px-2 py-1.5 text-sm text-ink placeholder:text-ink/30 focus:outline-none focus:ring-2 focus:ring-glaucous/50 focus:border-glaucous"
              />
              <button
                onClick={() => manualCode && lookup(manualCode)}
                className="text-sm text-glaucous hover:text-glaucousDark"
              >
                Look up
              </button>
            </div>
          </>
        )}

        {loading && <p className="mt-4 text-sm text-ink/60">Looking up product…</p>}
        {error && (
          <div className="mt-4">
            <p className="text-sm text-clay">{error}</p>
            <button onClick={() => setError(null)} className="mt-2 text-sm text-glaucous hover:text-glaucousDark">
              Try again
            </button>
          </div>
        )}

        {product && (
          <div className="mt-4">
            <button onClick={() => setProduct(null)} className="text-sm text-ink/50 hover:text-ink mb-3">
              ← Scan another
            </button>
            <LogFoodPanel food={product} source="barcode" />
          </div>
        )}
      </div>
    </div>
  );
}
