import type { Position, RotationState, TetrominoType } from "../types/tetris";

type ShapeCells = readonly Position[];
type ShapesByRotation = readonly [ShapeCells, ShapeCells, ShapeCells, ShapeCells];

function cells(...pairs: ReadonlyArray<readonly [number, number]>): ShapeCells {
  return pairs.map(([row, col]) => ({ row, col }));
}

// 각 회전 상태(0=spawn, 1=R, 2=180, 3=L)에서 피스가 차지하는 4x4 박스 내 셀 좌표.
// Tetris Guideline SRS 표준 배치를 따른다.
const SHAPES: Record<TetrominoType, ShapesByRotation> = {
  I: [
    cells([1, 0], [1, 1], [1, 2], [1, 3]),
    cells([0, 2], [1, 2], [2, 2], [3, 2]),
    cells([2, 0], [2, 1], [2, 2], [2, 3]),
    cells([0, 1], [1, 1], [2, 1], [3, 1]),
  ],
  O: [
    cells([0, 1], [0, 2], [1, 1], [1, 2]),
    cells([0, 1], [0, 2], [1, 1], [1, 2]),
    cells([0, 1], [0, 2], [1, 1], [1, 2]),
    cells([0, 1], [0, 2], [1, 1], [1, 2]),
  ],
  T: [
    cells([0, 1], [1, 0], [1, 1], [1, 2]),
    cells([0, 1], [1, 1], [1, 2], [2, 1]),
    cells([1, 0], [1, 1], [1, 2], [2, 1]),
    cells([0, 1], [1, 0], [1, 1], [2, 1]),
  ],
  S: [
    cells([0, 1], [0, 2], [1, 0], [1, 1]),
    cells([0, 1], [1, 1], [1, 2], [2, 2]),
    cells([1, 1], [1, 2], [2, 0], [2, 1]),
    cells([0, 0], [1, 0], [1, 1], [2, 1]),
  ],
  Z: [
    cells([0, 0], [0, 1], [1, 1], [1, 2]),
    cells([0, 2], [1, 1], [1, 2], [2, 1]),
    cells([1, 0], [1, 1], [2, 1], [2, 2]),
    cells([0, 1], [1, 0], [1, 1], [2, 0]),
  ],
  J: [
    cells([0, 0], [1, 0], [1, 1], [1, 2]),
    cells([0, 1], [0, 2], [1, 1], [2, 1]),
    cells([1, 0], [1, 1], [1, 2], [2, 2]),
    cells([0, 1], [1, 1], [2, 0], [2, 1]),
  ],
  L: [
    cells([0, 2], [1, 0], [1, 1], [1, 2]),
    cells([0, 1], [1, 1], [2, 1], [2, 2]),
    cells([1, 0], [1, 1], [1, 2], [2, 0]),
    cells([0, 0], [0, 1], [1, 1], [2, 1]),
  ],
};

export function getShapeCells(type: TetrominoType, rotation: RotationState): ShapeCells {
  return SHAPES[type][rotation];
}

type KickOffset = readonly [number, number];
type KickKey = `${RotationState}->${RotationState}`;

// 실제 회전은 인접 상태 간(0<->1<->2<->3<->0)에만 일어나므로 8개 전이만 정의하면 충분하다.
function kickTable(entries: Partial<Record<KickKey, readonly KickOffset[]>>) {
  return entries;
}

// (colDelta, rowDelta) 오프셋. 가이드라인 문서의 (x,y) 표기(위쪽이 +y)를
// row가 아래로 증가하는 보드 좌표계로 변환(rowDelta = -y)한 값이다.
const JLSTZ_KICKS = kickTable({
  "0->1": [
    [0, 0],
    [-1, 0],
    [-1, -1],
    [0, 2],
    [-1, 2],
  ],
  "1->0": [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, -2],
    [1, -2],
  ],
  "1->2": [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, -2],
    [1, -2],
  ],
  "2->1": [
    [0, 0],
    [-1, 0],
    [-1, -1],
    [0, 2],
    [-1, 2],
  ],
  "2->3": [
    [0, 0],
    [1, 0],
    [1, -1],
    [0, 2],
    [1, 2],
  ],
  "3->2": [
    [0, 0],
    [-1, 0],
    [-1, 1],
    [0, -2],
    [-1, -2],
  ],
  "3->0": [
    [0, 0],
    [-1, 0],
    [-1, 1],
    [0, -2],
    [-1, -2],
  ],
  "0->3": [
    [0, 0],
    [1, 0],
    [1, -1],
    [0, 2],
    [1, 2],
  ],
});

const I_KICKS = kickTable({
  "0->1": [
    [0, 0],
    [-2, 0],
    [1, 0],
    [-2, 1],
    [1, -2],
  ],
  "1->0": [
    [0, 0],
    [2, 0],
    [-1, 0],
    [2, -1],
    [-1, 2],
  ],
  "1->2": [
    [0, 0],
    [-1, 0],
    [2, 0],
    [-1, -2],
    [2, 1],
  ],
  "2->1": [
    [0, 0],
    [1, 0],
    [-2, 0],
    [1, 2],
    [-2, -1],
  ],
  "2->3": [
    [0, 0],
    [2, 0],
    [-1, 0],
    [2, -1],
    [-1, 2],
  ],
  "3->2": [
    [0, 0],
    [-2, 0],
    [1, 0],
    [-2, 1],
    [1, -2],
  ],
  "3->0": [
    [0, 0],
    [1, 0],
    [-2, 0],
    [1, 2],
    [-2, -1],
  ],
  "0->3": [
    [0, 0],
    [-1, 0],
    [2, 0],
    [-1, -2],
    [2, 1],
  ],
});

const NO_KICK: readonly KickOffset[] = [[0, 0]];

export function getKickOffsets(
  type: TetrominoType,
  from: RotationState,
  to: RotationState,
): readonly KickOffset[] {
  if (type === "O") return NO_KICK;
  const key: KickKey = `${from}->${to}`;
  const table = type === "I" ? I_KICKS : JLSTZ_KICKS;
  return table[key] ?? NO_KICK;
}

export const ALL_TETROMINO_TYPES: readonly TetrominoType[] = ["I", "O", "T", "S", "Z", "J", "L"];
