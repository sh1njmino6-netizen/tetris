import type { ActivePiece, GameAction, GameState } from "../types/tetris";
import {
  clearRows,
  createEmptyBoard,
  findFullRows,
  getPieceCells,
  isValidPosition,
  mergePieceIntoBoard,
  spawnPosition,
} from "./board";
import {
  CLEAR_ANIM_MS,
  LOCK_DELAY_MS,
  LOCK_RESET_LIMIT,
  NEXT_QUEUE_SIZE,
  SCORE_PER_LEVEL,
  SOFT_DROP_MULTIPLIER,
  gravityIntervalMs,
} from "./constants";
import { ensureQueueSize } from "./randomizer";
import { tryRotate } from "./rotation";
import { comboScore, hardDropScore, isDifficultClear, lineClearScore, softDropScore } from "./scoring";

export function createInitialState(): GameState {
  return {
    phase: "title",
    board: createEmptyBoard(),
    active: null,
    holdType: null,
    canHold: true,
    nextQueue: [],
    bag: [],
    score: 0,
    level: 1,
    linesCleared: 0,
    combo: -1,
    backToBack: false,
    isSoftDropping: false,
    dropAccumulatorMs: 0,
    lockTimerMs: null,
    lockResetCount: 0,
    clearingRows: [],
    clearTimerMs: 0,
    isNewBest: false,
  };
}

function startNewGame(): GameState {
  const { bag, queue } = ensureQueueSize([], [], NEXT_QUEUE_SIZE + 1);
  const [firstType, ...restQueue] = queue;
  const { bag: refilledBag, queue: refilledQueue } = ensureQueueSize(bag, restQueue, NEXT_QUEUE_SIZE);

  return {
    ...createInitialState(),
    phase: "playing",
    active: { type: firstType, rotation: 0, position: spawnPosition(firstType) },
    nextQueue: refilledQueue,
    bag: refilledBag,
  };
}

function isResting(state: GameState, piece: ActivePiece): boolean {
  const oneDown: ActivePiece = {
    ...piece,
    position: { row: piece.position.row + 1, col: piece.position.col },
  };
  return !isValidPosition(state.board, getPieceCells(oneDown));
}

function applyLockReset(state: GameState, movedPiece: ActivePiece): GameState {
  if (!isResting(state, movedPiece)) {
    return { ...state, active: movedPiece, lockTimerMs: null };
  }
  if (state.lockTimerMs !== null && state.lockResetCount < LOCK_RESET_LIMIT) {
    return {
      ...state,
      active: movedPiece,
      lockTimerMs: LOCK_DELAY_MS,
      lockResetCount: state.lockResetCount + 1,
    };
  }
  return { ...state, active: movedPiece };
}

function spawnNext(state: GameState): GameState {
  const [nextType, ...restQueue] = state.nextQueue;
  const { bag, queue } = ensureQueueSize(state.bag, restQueue, NEXT_QUEUE_SIZE);
  const active: ActivePiece = { type: nextType, rotation: 0, position: spawnPosition(nextType) };
  const blocked = !isValidPosition(state.board, getPieceCells(active));

  return {
    ...state,
    active: blocked ? null : active,
    nextQueue: queue,
    bag,
    canHold: true,
    lockTimerMs: null,
    lockResetCount: 0,
    dropAccumulatorMs: 0,
    phase: blocked ? "gameover" : "playing",
  };
}

function lockActivePiece(state: GameState): GameState {
  if (!state.active) return state;
  const merged = mergePieceIntoBoard(state.board, state.active);
  const fullRows = findFullRows(merged);

  if (fullRows.length === 0) {
    return spawnNext({
      ...state,
      board: merged,
      active: null,
      combo: -1,
    });
  }

  const nextCombo = state.combo + 1;
  const difficult = isDifficultClear(fullRows.length);
  const gainedLineScore = lineClearScore(fullRows.length, state.level, state.backToBack);
  const gainedComboScore = comboScore(nextCombo, state.level);
  const newScore = state.score + gainedLineScore + gainedComboScore;
  const newLevel = 1 + Math.floor(newScore / SCORE_PER_LEVEL);

  return {
    ...state,
    board: merged,
    active: null,
    score: newScore,
    level: newLevel,
    linesCleared: state.linesCleared + fullRows.length,
    combo: nextCombo,
    backToBack: difficult,
    clearingRows: fullRows,
    clearTimerMs: CLEAR_ANIM_MS,
    lockTimerMs: null,
    lockResetCount: 0,
    dropAccumulatorMs: 0,
  };
}

function finishClearAnimation(state: GameState): GameState {
  const board = clearRows(state.board, state.clearingRows);
  return spawnNext({ ...state, board, clearingRows: [], clearTimerMs: 0 });
}

function handleTick(state: GameState, deltaMs: number): GameState {
  if (state.phase !== "playing") return state;

  if (state.clearingRows.length > 0) {
    const remaining = state.clearTimerMs - deltaMs;
    return remaining <= 0 ? finishClearAnimation(state) : { ...state, clearTimerMs: remaining };
  }

  if (!state.active) return state;

  if (isResting(state, state.active)) {
    const remaining = (state.lockTimerMs ?? LOCK_DELAY_MS) - deltaMs;
    return remaining <= 0 ? lockActivePiece(state) : { ...state, lockTimerMs: remaining };
  }

  const gravityMs = gravityIntervalMs(state.level) / (state.isSoftDropping ? SOFT_DROP_MULTIPLIER : 1);
  const accumulated = state.dropAccumulatorMs + deltaMs;
  if (accumulated < gravityMs) {
    return { ...state, dropAccumulatorMs: accumulated, lockTimerMs: null };
  }

  const rowsToDrop = Math.floor(accumulated / gravityMs);
  let piece = state.active;
  let dropped = 0;
  for (let i = 0; i < rowsToDrop; i++) {
    const moved: ActivePiece = {
      ...piece,
      position: { row: piece.position.row + 1, col: piece.position.col },
    };
    if (!isValidPosition(state.board, getPieceCells(moved))) break;
    piece = moved;
    dropped += 1;
  }

  return {
    ...state,
    active: piece,
    score: state.score + (state.isSoftDropping ? softDropScore(dropped) : 0),
    dropAccumulatorMs: accumulated % gravityMs,
    lockTimerMs: isResting(state, piece) ? (state.lockTimerMs ?? LOCK_DELAY_MS) : null,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START_GAME":
    case "RESTART":
      return startNewGame();

    case "GO_TO_TITLE":
      return createInitialState();

    case "TICK":
      return handleTick(state, action.deltaMs);

    case "MOVE": {
      if (state.phase !== "playing" || !state.active || state.clearingRows.length > 0) return state;
      const moved: ActivePiece = {
        ...state.active,
        position: { row: state.active.position.row, col: state.active.position.col + action.dx },
      };
      if (!isValidPosition(state.board, getPieceCells(moved))) return state;
      return applyLockReset(state, moved);
    }

    case "ROTATE": {
      if (state.phase !== "playing" || !state.active || state.clearingRows.length > 0) return state;
      const rotated = tryRotate(state.board, state.active, action.direction);
      if (!rotated) return state;
      return applyLockReset(state, rotated);
    }

    case "SOFT_DROP_START":
      return state.phase === "playing" ? { ...state, isSoftDropping: true } : state;

    case "SOFT_DROP_END":
      return { ...state, isSoftDropping: false };

    case "HARD_DROP": {
      if (state.phase !== "playing" || !state.active || state.clearingRows.length > 0) return state;
      let piece = state.active;
      let dropped = 0;
      while (true) {
        const moved: ActivePiece = {
          ...piece,
          position: { row: piece.position.row + 1, col: piece.position.col },
        };
        if (!isValidPosition(state.board, getPieceCells(moved))) break;
        piece = moved;
        dropped += 1;
      }
      return lockActivePiece({
        ...state,
        active: piece,
        score: state.score + hardDropScore(dropped),
      });
    }

    case "HOLD": {
      if (state.phase !== "playing" || !state.active || !state.canHold || state.clearingRows.length > 0) {
        return state;
      }
      const currentType = state.active.type;

      if (state.holdType === null) {
        const spawned = spawnNext({ ...state, holdType: currentType, active: null });
        return { ...spawned, canHold: false };
      }

      const swapped: ActivePiece = {
        type: state.holdType,
        rotation: 0,
        position: spawnPosition(state.holdType),
      };
      if (!isValidPosition(state.board, getPieceCells(swapped))) {
        return { ...state, phase: "gameover" };
      }
      return {
        ...state,
        active: swapped,
        holdType: currentType,
        canHold: false,
        lockTimerMs: null,
        lockResetCount: 0,
        dropAccumulatorMs: 0,
      };
    }

    case "PAUSE":
      return state.phase === "playing" ? { ...state, phase: "paused" } : state;

    case "RESUME":
      return state.phase === "paused" ? { ...state, phase: "playing" } : state;

    case "SET_HIGH_SCORE_RESULT":
      return { ...state, isNewBest: action.isNewBest };

    default: {
      const exhaustiveCheck: never = action;
      return exhaustiveCheck;
    }
  }
}
