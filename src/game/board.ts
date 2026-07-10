import type { ActivePiece, Board, CellValue, Position, TetrominoType } from "../types/tetris";
import { BOARD_BUFFER_ROWS, BOARD_COLS, BOARD_ROWS } from "./constants";
import { getShapeCells } from "./tetrominoes";

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () => Array<CellValue>(BOARD_COLS).fill(null));
}

/** 피스가 스폰 즉시 화면(보이는 영역) 상단에 온전히 나타나도록, 셰이프의 최상단 행을 버퍼 경계에 맞춘다. */
export function spawnPosition(type: TetrominoType): Position {
  const shape = getShapeCells(type, 0);
  const minRow = Math.min(...shape.map((c) => c.row));
  return { row: BOARD_BUFFER_ROWS - minRow, col: 3 };
}

export function getPieceCells(piece: ActivePiece): Position[] {
  const shape = getShapeCells(piece.type, piece.rotation);
  return shape.map((c) => ({
    row: piece.position.row + c.row,
    col: piece.position.col + c.col,
  }));
}

export function isValidPosition(board: Board, absoluteCells: readonly Position[]): boolean {
  return absoluteCells.every(({ row, col }) => {
    if (col < 0 || col >= BOARD_COLS) return false;
    if (row < 0 || row >= BOARD_ROWS) return false;
    return board[row][col] === null;
  });
}

export function mergePieceIntoBoard(board: Board, piece: ActivePiece): Board {
  const next = board.map((row) => [...row]);
  for (const { row, col } of getPieceCells(piece)) {
    if (row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS) {
      next[row][col] = piece.type;
    }
  }
  return next;
}

export function getGhostPosition(board: Board, piece: ActivePiece): Position {
  let position = piece.position;
  while (true) {
    const next: Position = { row: position.row + 1, col: position.col };
    const candidate: ActivePiece = { ...piece, position: next };
    if (!isValidPosition(board, getPieceCells(candidate))) break;
    position = next;
  }
  return position;
}

export function findFullRows(board: Board): number[] {
  const fullRows: number[] = [];
  for (let row = 0; row < board.length; row++) {
    if (board[row].every((cell) => cell !== null)) fullRows.push(row);
  }
  return fullRows;
}

export function clearRows(board: Board, rows: readonly number[]): Board {
  if (rows.length === 0) return board;
  const rowSet = new Set(rows);
  const remaining = board.filter((_, idx) => !rowSet.has(idx));
  const emptyRow = (): CellValue[] => Array<CellValue>(BOARD_COLS).fill(null);
  const newRows: CellValue[][] = Array.from({ length: rows.length }, emptyRow);
  return [...newRows, ...remaining];
}
