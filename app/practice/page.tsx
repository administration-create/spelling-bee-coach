"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { loadWords, addAttempt, loadAttempts } from "@/lib/storage";
import { speak } from "@/lib/tts";
import type { Attempt, WordItem } from "@/lib/types";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function normalize(s: string) {
  return s.trim().toLowerCase();
}

function dayKeyLocal(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function isMorning(ts: number) {
  return new Date(ts).getHours() < 12;
}

export default function PracticePage() {
  const words = useMemo(() => loadWords(), []);
  const [current, setCurrent] = useState<WordItem | null>(null);
  const [typed, setTyped] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [reveal, setReveal] = useState(false);

  // Triggers goal bar refresh after each submission
  const [attemptTick, setAttemptTick] = useState(0);

  const MORNING_GOAL = 300;
  const EVENING_GOAL = 300;

  const goals = useMemo(() => {
    const attempts = loadAttempts();
    const todayKey = dayKeyLocal(Date.now());

    const morningSet = new Set<string>();
    const eveningSet = new Set<string>();

    for (const a of attempts) {
      if (dayKeyLocal(a.at) !== todayKey) continue;
      if (isMorning(a.at)) morningSet.add(a.wordId);
      else eveningSet.add(a.wordId);
    }

    const morningCount = morningSet.size;
    const eveningCount = eveningSet.size;

    const morningPct = Math.min(100, Math.round((morningCount / MORNING_GOAL) * 100));
    const eveningPct = Math.min(100, Math.round((eveningCount / EVENING_GOAL) * 100));

    return { morningCount, eveningCount, morningPct, eveningPct };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptTick]);

  useEffect(() => {
    if (words.length > 0) pickNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pickNext() {
    if (words.length === 0) return;
    const w = words[Math.floor(Math.random() * words.length)];
    setCurrent(w);
    setTyped("");
    setShowAnswer(false);
    setMessage("");
    setReveal(false);
    setTimeout(() => speak(w.word, 0.9), 150);
  }

  function submit() {
    if (!current) return;
    const correct = normalize(typed) === normalize(current.word);

    const a: Attempt = {
      id: uid(),
      wordId: current.id,
      word: current.word,
      typed,
      isCorrect: correct,
      at: Date.now(),
    };
    addAttempt(a);

    setShowAnswer(true);
    setMessage(correct ? "Correct." : "Not quite. Try again or tap Next.");

    // Refresh goal counters
    setAttemptTick((t) => t + 1);
  }

  if (words.length === 0) {
    return (
      <main className="min-h-screen p-6 md:p-10">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-2xl font-semibold">Practice</h1>
          <p className="mt-2 text-gray-600">
            No words yet. Add a set first in{" "}
            <Link className="underline" href="/sets">
              Word Sets
            </Link>
            .
          </p>
          <div className="mt-6">
            <Link className="underline" href="/">
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold">Practice</h1>
          <div className="flex gap-4">
            <Link className="text-sm underline text-gray-700" href="/review">
              Review Missed
            </Link>
            <Link className="text-sm underline text-gray-700" href="/progress">
              Progress
            </Link>
            <Link className="text-sm underline text-gray-700" href="/">
              Home
            </Link>
          </div>
        </div>

        {/* Daily goals (Morning / Evening) */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border p-4">
            <div className="flex items-center justify-between">
              <div className="font-medium">Morning goal</div>
              <div className="text-sm text-gray-600">
                {goals.morningCount} / {MORNING_GOAL}
              </div>
            </div>
            <div className="mt-2 h-3 w-full rounded bg-gray-200">
              <div className="h-3 rounded bg-black" style={{ width: `${goals.morningPct}%` }} />
            </div>
            {goals.morningCount >= MORNING_GOAL && (
              <div className="mt-2 text-sm text-green-600">Morning complete ✓</div>
            )}
            <div className="mt-2 text-xs text-gray-600">Counts unique words attempted before 12:00.</div>
          </div>

          <div className="rounded-2xl border p-4">
            <div className="flex items-center justify-between">
              <div className="font-medium">Evening goal</div>
              <div className="text-sm text-gray-600">
                {goals.eveningCount} / {EVENING_GOAL}
              </div>
            </div>
            <div className="mt-2 h-3 w-full rounded bg-gray-200">
              <div className="h-3 rounded bg-black" style={{ width: `${goals.eveningPct}%` }} />
            </div>
            {goals.eveningCount >= EVENING_GOAL && (
              <div className="mt-2 text-sm text-green-600">Evening complete ✓</div>
            )}
            <div className="mt-2 text-xs text-gray-600">Counts unique words attempted from 12:00 onward.</div>
          </div>
        </div>

        {current && (
          <div className="mt-6 rounded-2xl border p-5">
            <div className="flex flex-wrap gap-3">
              <button
                className="rounded-xl bg-black text-white px-4 py-2 hover:opacity-90"
                onClick={() => speak(current.word, 0.9)}
              >
                Speak
              </button>

              <button
                className="rounded-xl border px-4 py-2 hover:bg-gray-50"
                onClick={() => speak(current.word, 0.8)}
                title="Slower"
              >
                Repeat (slow)
              </button>

              <button
                className="rounded-xl border px-4 py-2 hover:bg-gray-50"
                onClick={() => {
                  setReveal(true);
                  setTimeout(() => setReveal(false), 3000); // 3 seconds
                }}
                title="Shows the word briefly"
              >
                Reveal word (3s)
              </button>

              {current.definition && (
                <button
                  className="rounded-xl border px-4 py-2 hover:bg-gray-50"
                  onClick={() => speak(current.definition!, 0.95)}
                >
                  Definition
                </button>
              )}

              {current.sentence && (
                <button
                  className="rounded-xl border px-4 py-2 hover:bg-gray-50"
                  onClick={() => speak(current.sentence!, 0.95)}
                >
                  Sentence
                </button>
              )}
            </div>

            {reveal && (
              <div className="mt-4 rounded-xl bg-gray-50 p-4">
                <div className="text-sm text-gray-600">Revealed word</div>
                <div className="text-xl font-semibold">{current.word}</div>
              </div>
            )}

            <div className="mt-5">
              <label className="block text-sm font-medium">Type the spelling</label>
              <input
                className="mt-2 w-full rounded-xl border p-3 text-lg"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit();
                }}
                autoFocus
              />

              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  className="rounded-xl bg-black text-white px-4 py-2 hover:opacity-90"
                  onClick={submit}
                >
                  Submit
                </button>
                <button
                  className="rounded-xl border px-4 py-2 hover:bg-gray-50"
                  onClick={pickNext}
                >
                  Next
                </button>
              </div>

              {message && <div className="mt-4 text-sm text-gray-700">{message}</div>}

              {showAnswer && (
                <div className="mt-4 rounded-xl bg-gray-50 p-4">
                  <div className="text-sm text-gray-600">Correct spelling</div>
                  <div className="text-xl font-semibold">{current.word}</div>
                  {current.origin && (
                    <div className="mt-2 text-sm text-gray-600">Origin: {current.origin}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-6 text-sm text-gray-600">
          Tip: Press <b>Enter</b> to submit. Goals count unique words only (retries don’t add extra).
        </div>
      </div>
    </main>
  );
}
