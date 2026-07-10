import type { TetrominoType } from "../types/tetris";
import { ALL_TETROMINO_TYPES } from "./tetrominoes";

function shuffle(items: readonly TetrominoType[]): TetrominoType[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function createBag(): TetrominoType[] {
  return shuffle(ALL_TETROMINO_TYPES);
}

/** bag/queue를 최소 size개까지 채운다. bag이 비면 새 7-bag을 생성해 이어붙인다. */
export function ensureQueueSize(
  bag: readonly TetrominoType[],
  queue: readonly TetrominoType[],
  size: number,
): { bag: TetrominoType[]; queue: TetrominoType[] } {
  let currentBag = [...bag];
  const currentQueue = [...queue];
  while (currentQueue.length < size) {
    if (currentBag.length === 0) {
      currentBag = createBag();
    }
    const piece = currentBag[0];
    currentQueue.push(piece);
    currentBag = currentBag.slice(1);
  }
  return { bag: currentBag, queue: currentQueue };
}
