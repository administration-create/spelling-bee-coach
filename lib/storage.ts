"use client";

import type { Attempt, WordItem } from "./types";

const WORDS_KEY = "sbc_words_v1";
const ATTEMPTS_KEY = "sbc_attempts_v1";

export function loadWords(): WordItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(WORDS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveWords(words: WordItem[]) {
  localStorage.setItem(WORDS_KEY, JSON.stringify(words));
}

export function loadAttempts(): Attempt[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function addAttempt(a: Attempt) {
  const current = loadAttempts();
  current.unshift(a);
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(current.slice(0, 2000)));
}

export function clearAll() {
  localStorage.removeItem(WORDS_KEY);
  localStorage.removeItem(ATTEMPTS_KEY);
}
