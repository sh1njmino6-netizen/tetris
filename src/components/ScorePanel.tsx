interface ScorePanelProps {
  readonly score: number;
  readonly level: number;
  readonly lines: number;
}

export function ScorePanel({ score, level, lines }: ScorePanelProps) {
  return (
    <div className="score-panel">
      <div className="score-panel__row">
        <span className="score-panel__label">SCORE</span>
        <span className="score-panel__value">{score.toLocaleString()}</span>
      </div>
      <div className="score-panel__row">
        <span className="score-panel__label">LEVEL</span>
        <span className="score-panel__value">{level}</span>
      </div>
      <div className="score-panel__row">
        <span className="score-panel__label">LINES</span>
        <span className="score-panel__value">{lines}</span>
      </div>
    </div>
  );
}
