import type { TetrominoType } from "../types/tetris";

export const CELL_SIZE = 28;

export const BOARD_COLS = 10;
export const BOARD_VISIBLE_ROWS = 20;
export const BOARD_BUFFER_ROWS = 2;
export const BOARD_ROWS = BOARD_VISIBLE_ROWS + BOARD_BUFFER_ROWS;

export const NEXT_QUEUE_SIZE = 3;

export const DAS_MS = 250;
export const ARR_MS = 40;

export const LOCK_DELAY_MS = 500;
export const LOCK_RESET_LIMIT = 15;

export const CLEAR_ANIM_MS = 300;

export const SOFT_DROP_MULTIPLIER = 20;
export const SCORE_PER_LEVEL = 1000;
export const BASE_GRAVITY_MS = 1000;
export const GRAVITY_SPEEDUP_FACTOR = 0.9;
export const MIN_GRAVITY_MS = 100;

export const TETROMINO_COLORS: Record<TetrominoType, string> = {
  I: "#4dd9e8",
  O: "#f5d547",
  T: "#b980f0",
  S: "#5ce65c",
  Z: "#f0554c",
  J: "#4d7cf0",
  L: "#f0954c",
};

export function gravityIntervalMs(level: number): number {
  const interval = BASE_GRAVITY_MS * Math.pow(GRAVITY_SPEEDUP_FACTOR, level - 1);
  return Math.max(MIN_GRAVITY_MS, Math.round(interval));
}
