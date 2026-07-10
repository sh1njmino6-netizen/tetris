import type { ActivePiece, Board, RotationDirection, RotationState } from "../types/tetris";
import { getPieceCells, isValidPosition } from "./board";
import { getKickOffsets } from "./tetrominoes";

function nextRotationState(rotation: RotationState, direction: RotationDirection): RotationState {
  const delta = direction === "CW" ? 1 : -1;
  return (((rotation + delta) % 4) + 4) % 4 as RotationState;
}

/** SRS 킥 테이블을 순서대로 시도해 성공한 첫 회전 결과를 반환한다. 모두 실패하면 null. */
export function tryRotate(
  board: Board,
  piece: ActivePiece,
  direction: RotationDirection,
): ActivePiece | null {
  const to = nextRotationState(piece.rotation, direction);
  const kicks = getKickOffsets(piece.type, piece.rotation, to);

  for (const [dCol, dRow] of kicks) {
    const candidate: ActivePiece = {
      type: piece.type,
      rotation: to,
      position: { row: piece.position.row + dRow, col: piece.position.col + dCol },
    };
    if (isValidPosition(board, getPieceCells(candidate))) {
      return candidate;
    }
  }
  return null;
}
