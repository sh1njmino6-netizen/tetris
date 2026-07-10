export type TetrominoType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export type CellValue = TetrominoType | null;

export type Board = readonly CellValue[][];

export type RotationState = 0 | 1 | 2 | 3;

export type RotationDirection = "CW" | "CCW";

export interface Position {
  readonly row: number;
  readonly col: number;
}

export interface ActivePiece {
  readonly type: TetrominoType;
  readonly rotation: RotationState;
  readonly position: Position;
}

export type GamePhase = "title" | "playing" | "paused" | "gameover";

export interface HighScoreEntry {
  readonly score: number;
  readonly level: number;
  readonly lines: number;
  readonly date: string;
}

export interface GameState {
  readonly phase: GamePhase;
  readonly board: Board;
  readonly active: ActivePiece | null;
  readonly holdType: TetrominoType | null;
  readonly canHold: boolean;
  readonly nextQueue: readonly TetrominoType[];
  readonly bag: readonly TetrominoType[];
  readonly score: number;
  readonly level: number;
  readonly linesCleared: number;
  readonly combo: number;
  readonly backToBack: boolean;
  readonly isSoftDropping: boolean;
  readonly dropAccumulatorMs: number;
  readonly lockTimerMs: number | null;
  readonly lockResetCount: number;
  readonly clearingRows: readonly number[];
  readonly clearTimerMs: number;
  readonly isNewBest: boolean;
}

export type GameAction =
  | { readonly type: "START_GAME" }
  | { readonly type: "RESTART" }
  | { readonly type: "GO_TO_TITLE" }
  | { readonly type: "TICK"; readonly deltaMs: number }
  | { readonly type: "MOVE"; readonly dx: -1 | 1 }
  | { readonly type: "ROTATE"; readonly direction: RotationDirection }
  | { readonly type: "SOFT_DROP_START" }
  | { readonly type: "SOFT_DROP_END" }
  | { readonly type: "HARD_DROP" }
  | { readonly type: "HOLD" }
  | { readonly type: "PAUSE" }
  | { readonly type: "RESUME" }
  | { readonly type: "SET_HIGH_SCORE_RESULT"; readonly isNewBest: boolean };
