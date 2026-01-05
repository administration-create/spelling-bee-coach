"use client";

import { useMemo } from "react";
import Link from "next/link";
import { loadAttempts } from "@/lib/storage";

function dayKeyLocal(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function isMorning(ts: number) {
  const h = new Date(ts).getHours();
  return h < 12;
}

export default function ProgressPage() {
  const attempts = useMemo(() => loadAttempts(), []);

  const todayKey = dayKeyLocal(Date.now());

  let morningWords = new Set<string>();
  let eveningWords = new Set<string>();

  for (const a of attempts) {
    if (dayKeyLocal(a.at) !== todayKey) continue;
    if (isMorning(a.at)) {
      morningWords.add(a.wordId);
    } else {
      eveningWords.add(a.wordId);
    }
  }

  const MORNING_GOAL = 300;
  const EVENING_GOAL = 300;

  const morningCount = morningWords.size;
  const eveningCount = eveningWords.size;

  const morningPct = Math.min(100, Math.round((morningCount / MORNING_GOAL) * 100));
  const eveningPct = Math.min(100, Math.round((eveningCount / EVENING_GOAL) * 100));

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold">Daily Progress</h1>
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

        {/* Morning */}
        <div className="mt-8 rounded-2xl border p-4">
          <div className="flex justify-between">
            <div className="font-medium">Morning session</div>
            <div className="text-sm text-gray-600">
              {morningCount} / {MORNING_GOAL}
            </div>
          </div>
          <div className="mt-2 h-3 w-full bg-gray-200 rounded">
            <div
              className="h-3 bg-black rounded"
              style={{ width: `${morningPct}%` }}
            />
          </div>
          {morningCount >= MORNING_GOAL && (
            <div className="mt-2 text-sm text-green-600">Morning goal complete ✓</div>
          )}
        </div>

        {/* Evening */}
        <div className="mt-6 rounded-2xl border p-4">
          <div className="flex justify-between">
            <div className="font-medium">Evening session</div>
            <div className="text-sm text-gray-600">
              {eveningCount} / {EVENING_GOAL}
            </div>
          </div>
          <div className="mt-2 h-3 w-full bg-gray-200 rounded">
            <div
              className="h-3 bg-black rounded"
              style={{ width: `${eveningPct}%` }}
            />
          </div>
          {eveningCount >= EVENING_GOAL && (
            <div className="mt-2 text-sm text-green-600">Evening goal complete ✓</div>
          )}
        </div>

        <div className="mt-6 text-sm text-gray-600">
          Goals reset automatically every day at midnight.
        </div>
      </div>
    </main>
  );
}
