import { TETROMINO_COLORS } from "../game/constants";
import { getShapeCells } from "../game/tetrominoes";
import type { TetrominoType } from "../types/tetris";

interface MiniPieceProps {
  readonly type: TetrominoType | null;
}

const GRID_SIZE = 4;

export function MiniPiece({ type }: MiniPieceProps) {
  const occupied = new Set<string>();
  if (type) {
    for (const cell of getShapeCells(type, 0)) {
      occupied.add(`${cell.row}-${cell.col}`);
    }
  }

  return (
    <div className="mini-piece">
      {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
        const row = Math.floor(index / GRID_SIZE);
        const col = index % GRID_SIZE;
        const isFilled = type !== null && occupied.has(`${row}-${col}`);
        return (
          <div
            key={index}
            className="mini-piece__cell"
            style={{ backgroundColor: isFilled ? TETROMINO_COLORS[type] : "transparent" }}
          />
        );
      })}
    </div>
  );
}
