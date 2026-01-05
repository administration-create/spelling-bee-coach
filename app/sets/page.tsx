"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { loadWords, saveWords, clearAll } from "@/lib/storage";
import type { WordItem } from "@/lib/types";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * Parser:
 * - If first non-empty line contains a comma => CSV with header row.
 * - Otherwise => one word per line.
 */
function parseInput(text: string): { rows: Record<string, string>[] } {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return { rows: [] };

  const first = lines[0];

  // CSV mode (simple, no quoted commas)
  if (first.includes(",")) {
    const headers = first.split(",").map((h) => h.trim().toLowerCase());
    const rows: Record<string, string>[] = lines.slice(1).map((line) => {
      const cells = line.split(",").map((c) => c.trim());
      const row: Record<string, string> = {};
      headers.forEach((h, i) => (row[h] = cells[i] ?? ""));
      return row;
    });
    return { rows };
  }

  // Plain text mode: one word per line
  const rows: Record<string, string>[] = lines.map((w) => ({ word: w }));
  return { rows };
}

export default function SetsPage() {
  const existing = useMemo(() => loadWords(), []);
  const [setName, setSetName] = useState("My Set");
  const [csv, setCsv] = useState(
    "word,definition,sentence\nbenevolent,kind and generous,The benevolent donor helped the school.\ncourageous,brave,She made a courageous decision."
  );
  const [status, setStatus] = useState("");

  function onImport() {
    const { rows } = parseInput(csv);

    const items: WordItem[] = rows
      .filter((r) => (r["word"] ?? "").trim().length > 0)
      .map((r) => ({
        id: uid(),
        word: (r["word"] ?? "").trim(),
        definition: (r["definition"] ?? "").trim() || undefined,
        sentence: (r["sentence"] ?? "").trim() || undefined,
        origin: (r["origin"] ?? "").trim() || undefined,
        setName: setName.trim() || "My Set",
      }));

    if (items.length === 0) {
      setStatus("No words found. Add words (CSV or one-per-line) and try again.");
      return;
    }

    // Deduplicate against existing words (case-insensitive)
    const existingWords = new Set(existing.map((w) => w.word.trim().toLowerCase()));
    const uniqueItems = items.filter((w) => {
      const key = w.word.trim().toLowerCase();
      if (existingWords.has(key)) return false;
      existingWords.add(key);
      return true;
    });

    const next = [...existing, ...uniqueItems];
    saveWords(next);

    setStatus(`Imported ${uniqueItems.length} new words into "${setName}". Total saved: ${next.length}.`);
  }

  function onClear() {
    clearAll();
    setStatus("Cleared all saved words and attempts. Refresh the page.");
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold">Word Sets</h1>
          <div className="flex gap-4">
            <Link className="text-sm underline text-gray-700" href="/practice">
              Practice
            </Link>
            <Link className="text-sm underline text-gray-700" href="/review">
              Review Missed
            </Link>
            <Link className="text-sm underline text-gray-700" href="/">
              Home
            </Link>
          </div>
        </div>

        <p className="mt-2 text-gray-600">
          Upload a CSV file, or paste CSV / one word per line. Minimum column is <b>word</b>.
          Optional: definition, sentence, origin.
        </p>

        <div className="mt-6 space-y-3">
          <label className="block text-sm font-medium">Set name</label>
          <input
            className="w-full rounded-xl border p-3"
            value={setName}
            onChange={(e) => setSetName(e.target.value)}
          />

          <label className="block text-sm font-medium">Upload CSV file</label>
          <input
            type="file"
            accept=".csv,text/csv"
            className="w-full rounded-xl border p-3"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const text = await file.text();
              setCsv(text);
              setStatus(`Loaded file: ${file.name}. Now click "Import".`);
            }}
          />

          <label className="block text-sm font-medium">Paste text (CSV or one word per line)</label>
          <textarea
            className="w-full rounded-xl border p-3 font-mono text-sm"
            rows={12}
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
          />

          <div className="flex flex-wrap gap-3">
            <button
              onClick={onImport}
              className="rounded-xl bg-black text-white px-4 py-2 hover:opacity-90"
            >
              Import
            </button>
            <button
              onClick={onClear}
              className="rounded-xl border px-4 py-2 hover:bg-gray-50"
              title="Deletes saved words and attempts"
            >
              Clear all data
            </button>
          </div>

          {status && <div className="text-sm text-gray-700">{status}</div>}

          <div className="mt-8 rounded-2xl border p-4">
            <div className="font-medium">Currently saved words</div>
            <div className="text-sm text-gray-600 mt-1">{existing.length} words</div>
            <div className="text-sm text-gray-600 mt-2">
              After importing, go to <b>Practice</b> and refresh.
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
