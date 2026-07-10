import type { TetrominoType } from "../types/tetris";
import { MiniPiece } from "./MiniPiece";

interface NextQueueProps {
  readonly pieces: readonly TetrominoType[];
}

export function NextQueue({ pieces }: NextQueueProps) {
  return (
    <div className="side-box">
      <span className="side-box__title">NEXT</span>
      <div className="next-queue__list">
        {pieces.map((type, index) => (
          <MiniPiece key={`${type}-${index}`} type={type} />
        ))}
      </div>
    </div>
  );
}
