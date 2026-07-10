import { useEffect, useRef } from "react";
import type { GameAction, GamePhase } from "../types/tetris";

export function useGameLoop(phase: GamePhase, dispatch: (action: GameAction) => void): void {
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== "playing") {
      lastTimeRef.current = null;
      return;
    }

    let frameId: number;

    const loop = (time: number): void => {
      if (lastTimeRef.current !== null) {
        dispatch({ type: "TICK", deltaMs: time - lastTimeRef.current });
      }
      lastTimeRef.current = time;
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frameId);
      lastTimeRef.current = null;
    };
  }, [phase, dispatch]);
}
