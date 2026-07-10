interface TitleScreenProps {
  readonly bestScore: number;
  readonly onStart: () => void;
}

export function TitleScreen({ bestScore, onStart }: TitleScreenProps) {
  return (
    <div className="title-screen">
      <h1 className="title-screen__title">WEB TETRIS</h1>
      <p className="title-screen__best">최고 기록: {bestScore.toLocaleString()}</p>
      <button type="button" className="title-screen__start" onClick={onStart} autoFocus>
        시작하기
      </button>
      <div className="title-screen__help">
        <p>← → 이동 · ↑ / X 시계방향 회전 · Z 반시계방향 회전</p>
        <p>↓ 소프트 드롭 · Space 하드 드롭 · C 홀드 · Esc / P 일시정지</p>
      </div>
    </div>
  );
}
