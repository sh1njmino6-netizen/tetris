import { useEffect } from "react";
import type { GameAction, GamePhase } from "../types/tetris";

export function useVisibilityAutoPause(phase: GamePhase, dispatch: (action: GameAction) => void): void {
  useEffect(() => {
    function handleVisibilityChange(): void {
      if (document.hidden && phase === "playing") {
        dispatch({ type: "PAUSE" });
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [phase, dispatch]);
}
