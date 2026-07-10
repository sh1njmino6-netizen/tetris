import { useEffect, useReducer, useRef } from "react";
import { GameScreen } from "./components/GameScreen";
import { TitleScreen } from "./components/TitleScreen";
import { createInitialState, gameReducer } from "./game/gameReducer";
import { useGameLoop } from "./hooks/useGameLoop";
import { useHighScores } from "./hooks/useHighScores";
import { useKeyboardControls } from "./hooks/useKeyboardControls";
import { useVisibilityAutoPause } from "./hooks/useVisibilityAutoPause";

export function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const { bestScore, submitScore } = useHighScores();
  const hasSubmittedRef = useRef(false);

  useGameLoop(state.phase, dispatch);
  useKeyboardControls(state.phase, dispatch);
  useVisibilityAutoPause(state.phase, dispatch);

  useEffect(() => {
    if (state.phase !== "gameover") {
      hasSubmittedRef.current = false;
      return;
    }
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    const isNewBest = submitScore({
      score: state.score,
      level: state.level,
      lines: state.linesCleared,
      date: new Date().toISOString(),
    });
    dispatch({ type: "SET_HIGH_SCORE_RESULT", isNewBest });
  }, [state.phase, state.score, state.level, state.linesCleared, submitScore]);

  if (state.phase === "title") {
    return <TitleScreen bestScore={bestScore} onStart={() => dispatch({ type: "START_GAME" })} />;
  }

  return <GameScreen state={state} bestScore={bestScore} dispatch={dispatch} />;
}
