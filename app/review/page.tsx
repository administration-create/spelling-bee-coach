"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { loadAttempts, loadWords, addAttempt } from "@/lib/storage";
import { speak } from "@/lib/tts";
import type { Attempt, WordItem } from "@/lib/types";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function normalize(s: string) {
  return s.trim().toLowerCase();
}

export default function ReviewMissedPage() {
  const words = useMemo(() => loadWords(), []);
  const attempts = useMemo(() => loadAttempts(), []);

  const missedIds = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of attempts) {
      if (!a.isCorrect) counts.set(a.wordId, (counts.get(a.wordId) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id);
  }, [attempts]);

  const missedWords = useMemo(() => {
    const byId = new Map(words.map((w) => [w.id, w]));
    return missedIds.map((id) => byId.get(id)).filter(Boolean) as WordItem[];
  }, [words, missedIds]);

  const [current, setCurrent] = useState<WordItem | null>(null);
  const [typed, setTyped] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (missedWords.length > 0) pickNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pickNext() {
    if (missedWords.length === 0) return;
    const w = missedWords[Math.floor(Math.random() * missedWords.length)];
    setCurrent(w);
    setTyped("");
    setShowAnswer(false);
    setMessage("");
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
    setMessage(correct ? "Correct." : "Not quite. Tap Speak and try again, or Next.");
  }

  if (words.length === 0) {
    return (
      <main className="min-h-screen p-6 md:p-10">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-2xl font-semibold">Review Missed</h1>
          <p className="mt-2 text-gray-600">
            No words yet. Add a list in <Link className="underline" href="/sets">Word Sets</Link>.
          </p>
        </div>
      </main>
    );
  }

  if (missedWords.length === 0) {
    return (
      <main className="min-h-screen p-6 md:p-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-semibold">Review Missed</h1>
            <Link className="text-sm underline text-gray-700" href="/">
              Home
            </Link>
          </div>
          <p className="mt-2 text-gray-600">
            No missed words yet. Do some practice first in{" "}
            <Link className="underline" href="/practice">Practice</Link>.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold">Review Missed</h1>
          <div className="flex gap-4">
            <Link className="text-sm underline text-gray-700" href="/practice">
              Practice
            </Link>
            <Link className="text-sm underline text-gray-700" href="/progress">
              Progress
            </Link>
            <Link className="text-sm underline text-gray-700" href="/">
              Home
            </Link>
          </div>
        </div>

        {current && (
          <div className="mt-6 rounded-2xl border p-5">
            <div className="text-sm text-gray-600">
              Reviewing missed words (top {missedWords.length})
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                className="rounded-xl bg-black text-white px-4 py-2 hover:opacity-90"
                onClick={() => speak(current.word, 0.9)}
              >
                Speak
              </button>
              <button
                className="rounded-xl border px-4 py-2 hover:bg-gray-50"
                onClick={() => speak(current.word, 0.8)}
              >
                Repeat (slow)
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

            <div className="mt-5">
              <label className="block text-sm font-medium">Type the spelling</label>
              <input
                className="mt-2 w-full rounded-xl border p-3 text-lg"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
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
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
