import type { GameAction, GameState } from "../types/tetris";
import { GameOverScreen } from "./GameOverScreen";
import { HoldBox } from "./HoldBox";
import { NextQueue } from "./NextQueue";
import { PauseOverlay } from "./PauseOverlay";
import { PlayfieldCanvas } from "./PlayfieldCanvas";
import { ScorePanel } from "./ScorePanel";

interface GameScreenProps {
  readonly state: GameState;
  readonly bestScore: number;
  readonly dispatch: (action: GameAction) => void;
}

export function GameScreen({ state, bestScore, dispatch }: GameScreenProps) {
  return (
    <div className="game-screen">
      <div className="game-screen__side">
        <HoldBox holdType={state.holdType} />
        <ScorePanel score={state.score} level={state.level} lines={state.linesCleared} />
      </div>

      <div className="game-screen__field">
        <PlayfieldCanvas board={state.board} active={state.active} clearingRows={state.clearingRows} />

        {state.phase === "paused" && (
          <PauseOverlay
            onResume={() => dispatch({ type: "RESUME" })}
            onRestart={() => dispatch({ type: "RESTART" })}
            onGoToTitle={() => dispatch({ type: "GO_TO_TITLE" })}
          />
        )}

        {state.phase === "gameover" && (
          <GameOverScreen
            score={state.score}
            level={state.level}
            lines={state.linesCleared}
            isNewBest={state.isNewBest}
            bestScore={bestScore}
            onRestart={() => dispatch({ type: "RESTART" })}
            onGoToTitle={() => dispatch({ type: "GO_TO_TITLE" })}
          />
        )}
      </div>

      <div className="game-screen__side">
        <NextQueue pieces={state.nextQueue} />
      </div>
    </div>
  );
}
