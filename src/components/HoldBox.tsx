import type { TetrominoType } from "../types/tetris";
import { MiniPiece } from "./MiniPiece";

interface HoldBoxProps {
  readonly holdType: TetrominoType | null;
}

export function HoldBox({ holdType }: HoldBoxProps) {
  return (
    <div className="side-box">
      <span className="side-box__title">HOLD</span>
      <MiniPiece type={holdType} />
    </div>
  );
}
