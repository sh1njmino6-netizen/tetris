interface PauseOverlayProps {
  readonly onResume: () => void;
  readonly onRestart: () => void;
  readonly onGoToTitle: () => void;
}

export function PauseOverlay({ onResume, onRestart, onGoToTitle }: PauseOverlayProps) {
  return (
    <div className="overlay">
      <div className="overlay__card">
        <h2>일시정지</h2>
        <button type="button" onClick={onResume} autoFocus>
          계속하기
        </button>
        <button type="button" onClick={onRestart}>
          재시작
        </button>
        <button type="button" onClick={onGoToTitle}>
          메인으로
        </button>
      </div>
    </div>
  );
}
