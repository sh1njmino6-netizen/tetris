interface GameOverScreenProps {
  readonly score: number;
  readonly level: number;
  readonly lines: number;
  readonly isNewBest: boolean;
  readonly bestScore: number;
  readonly onRestart: () => void;
  readonly onGoToTitle: () => void;
}

export function GameOverScreen({
  score,
  level,
  lines,
  isNewBest,
  bestScore,
  onRestart,
  onGoToTitle,
}: GameOverScreenProps) {
  return (
    <div className="overlay">
      <div className="overlay__card">
        <h2>GAME OVER</h2>
        {isNewBest && <p className="overlay__badge">NEW BEST!</p>}
        <p className="overlay__score">{score.toLocaleString()}</p>
        <p className="overlay__meta">
          LEVEL {level} · LINES {lines}
        </p>
        <p className="overlay__best">최고 기록 {bestScore.toLocaleString()}</p>
        <button type="button" onClick={onRestart} autoFocus>
          다시하기
        </button>
        <button type="button" onClick={onGoToTitle}>
          메인으로
        </button>
      </div>
    </div>
  );
}
