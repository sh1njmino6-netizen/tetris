import { useEffect, useRef } from "react";
import { getGhostPosition, getPieceCells } from "../game/board";
import {
  BOARD_BUFFER_ROWS,
  BOARD_COLS,
  BOARD_VISIBLE_ROWS,
  CELL_SIZE,
  TETROMINO_COLORS,
} from "../game/constants";
import type { ActivePiece, Board } from "../types/tetris";

interface PlayfieldCanvasProps {
  readonly board: Board;
  readonly active: ActivePiece | null;
  readonly clearingRows: readonly number[];
}

const CANVAS_WIDTH = BOARD_COLS * CELL_SIZE;
const CANVAS_HEIGHT = BOARD_VISIBLE_ROWS * CELL_SIZE;
const BACKGROUND_COLOR = "#0c0f14";
const GRID_COLOR = "rgba(255, 255, 255, 0.08)";
const GHOST_ALPHA = 0.25;

function drawCell(ctx: CanvasRenderingContext2D, row: number, col: number, color: string): void {
  const visibleRow = row - BOARD_BUFFER_ROWS;
  if (visibleRow < 0) return;
  ctx.fillStyle = color;
  ctx.fillRect(col * CELL_SIZE + 1, visibleRow * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
}

export function PlayfieldCanvas({ board, active, clearingRows }: PlayfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d") ?? null;
    if (!ctx) return;

    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 1;
    for (let col = 0; col <= BOARD_COLS; col++) {
      ctx.beginPath();
      ctx.moveTo(col * CELL_SIZE, 0);
      ctx.lineTo(col * CELL_SIZE, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let row = 0; row <= BOARD_VISIBLE_ROWS; row++) {
      ctx.beginPath();
      ctx.moveTo(0, row * CELL_SIZE);
      ctx.lineTo(CANVAS_WIDTH, row * CELL_SIZE);
      ctx.stroke();
    }

    const clearingSet = new Set(clearingRows);
    for (let row = 0; row < board.length; row++) {
      for (let col = 0; col < BOARD_COLS; col++) {
        const cell = board[row][col];
        if (!cell) continue;
        drawCell(ctx, row, col, clearingSet.has(row) ? "#ffffff" : TETROMINO_COLORS[cell]);
      }
    }

    if (active) {
      const ghostPosition = getGhostPosition(board, active);
      ctx.globalAlpha = GHOST_ALPHA;
      for (const { row, col } of getPieceCells({ ...active, position: ghostPosition })) {
        drawCell(ctx, row, col, TETROMINO_COLORS[active.type]);
      }
      ctx.globalAlpha = 1;

      for (const { row, col } of getPieceCells(active)) {
        drawCell(ctx, row, col, TETROMINO_COLORS[active.type]);
      }
    }
  }, [board, active, clearingRows]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="playfield-canvas"
    />
  );
}
