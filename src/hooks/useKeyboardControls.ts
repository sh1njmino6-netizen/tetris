import { useEffect, useRef } from "react";
import { ARR_MS, DAS_MS } from "../game/constants";
import type { GameAction, GamePhase } from "../types/tetris";

type Dispatch = (action: GameAction) => void;

export function useKeyboardControls(phase: GamePhase, dispatch: Dispatch): void {
  const dasTimerRef = useRef<number | null>(null);
  const arrTimerRef = useRef<number | null>(null);
  const activeDirectionRef = useRef<-1 | 1 | null>(null);

  useEffect(() => {
    function clearMoveTimers(): void {
      if (dasTimerRef.current !== null) {
        window.clearTimeout(dasTimerRef.current);
        dasTimerRef.current = null;
      }
      if (arrTimerRef.current !== null) {
        window.clearInterval(arrTimerRef.current);
        arrTimerRef.current = null;
      }
      activeDirectionRef.current = null;
    }

    function startMove(dx: -1 | 1): void {
      if (activeDirectionRef.current === dx) return;
      clearMoveTimers();
      activeDirectionRef.current = dx;
      dispatch({ type: "MOVE", dx });
      dasTimerRef.current = window.setTimeout(() => {
        arrTimerRef.current = window.setInterval(() => {
          dispatch({ type: "MOVE", dx });
        }, ARR_MS);
      }, DAS_MS);
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (phase === "title") return;

      if (event.key === "Escape" || event.key === "p" || event.key === "P") {
        event.preventDefault();
        if (!event.repeat && (phase === "playing" || phase === "paused")) {
          dispatch({ type: phase === "paused" ? "RESUME" : "PAUSE" });
        }
        return;
      }

      if (phase !== "playing") return;

      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          startMove(-1);
          break;
        case "ArrowRight":
          event.preventDefault();
          startMove(1);
          break;
        case "ArrowDown":
          event.preventDefault();
          if (!event.repeat) dispatch({ type: "SOFT_DROP_START" });
          break;
        case "ArrowUp":
        case "x":
        case "X":
          event.preventDefault();
          if (!event.repeat) dispatch({ type: "ROTATE", direction: "CW" });
          break;
        case "z":
        case "Z":
          event.preventDefault();
          if (!event.repeat) dispatch({ type: "ROTATE", direction: "CCW" });
          break;
        case " ":
          event.preventDefault();
          if (!event.repeat) dispatch({ type: "HARD_DROP" });
          break;
        case "c":
        case "C":
          event.preventDefault();
          if (!event.repeat) dispatch({ type: "HOLD" });
          break;
        default:
          break;
      }
    }

    function handleKeyUp(event: KeyboardEvent): void {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const dx = event.key === "ArrowLeft" ? -1 : 1;
        if (activeDirectionRef.current === dx) clearMoveTimers();
      }
      if (event.key === "ArrowDown") {
        dispatch({ type: "SOFT_DROP_END" });
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      clearMoveTimers();
    };
  }, [phase, dispatch]);
}
