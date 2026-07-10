const LINE_CLEAR_BASE_POINTS: Record<number, number> = {
  1: 100,
  2: 300,
  3: 500,
  4: 800,
};

export function isDifficultClear(linesCleared: number): boolean {
  return linesCleared === 4;
}

export function lineClearScore(linesCleared: number, level: number, backToBack: boolean): number {
  const basePoints = LINE_CLEAR_BASE_POINTS[linesCleared] ?? 0;
  const multiplier = backToBack && isDifficultClear(linesCleared) ? 1.5 : 1;
  return Math.round(basePoints * level * multiplier);
}

export function comboScore(comboCount: number, level: number): number {
  return comboCount > 0 ? comboCount * 50 * level : 0;
}

export function softDropScore(rowsDropped: number): number {
  return rowsDropped;
}

export function hardDropScore(rowsDropped: number): number {
  return rowsDropped * 2;
}
