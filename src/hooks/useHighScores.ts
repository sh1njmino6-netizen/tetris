import { useCallback, useState } from "react";
import type { HighScoreEntry } from "../types/tetris";

const STORAGE_KEY = "web-tetris:high-scores";
const MAX_ENTRIES = 5;

function readScores(): HighScoreEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HighScoreEntry[]) : [];
  } catch {
    return [];
  }
}

interface UseHighScoresResult {
  readonly scores: readonly HighScoreEntry[];
  readonly bestScore: number;
  readonly submitScore: (entry: HighScoreEntry) => boolean;
}

export function useHighScores(): UseHighScoresResult {
  const [scores, setScores] = useState<HighScoreEntry[]>(readScores);

  const submitScore = useCallback(
    (entry: HighScoreEntry): boolean => {
      const previousBest = scores.length > 0 ? scores[0].score : 0;
      const updated = [...scores, entry].sort((a, b) => b.score - a.score).slice(0, MAX_ENTRIES);
      setScores(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return entry.score > previousBest;
    },
    [scores],
  );

  return {
    scores,
    bestScore: scores.length > 0 ? scores[0].score : 0,
    submitScore,
  };
}
