// WidgetGrid の見た目の差し替え口（クラス名・「外す」ボタン）と既定値。
export interface WidgetGridClassNames {
  /** タイルの枠（ガラス・角丸・影）。 */
  frame: string;
  /** 編集中のタイルに足すクラス（枠線の色など）。 */
  editing?: string;
  /** 「−」ボタン。 */
  minus?: string;
  /** サイズボタン。 */
  sizeButton?: string;
  /** 末尾の破線タイル。 */
  addTile?: string;
  /** ドラッグ中に指に付く代役。 */
  ghost?: string;
  /** 代役の影（ghost と別に持つ。同じ要素に shadow-* が 2 つ並ぶとどちらが効くか決まらないため）。 */
  ghostShadow?: string;
}

/** 「外す」ボタンを自前で描くとき（renderRemoveButton）に渡す値。stopDrag はボタンに広げる（押下をドラッグ開始に渡さない）。 */
export interface WidgetRemoveButtonArgs {
  label: string;
  onClick: () => void;
  className: string;
  stopDrag: typeof STOP_DRAG;
}

/** ボタン上の押下をドラッグ開始（Mouse/Touch/Pointer センサー）に渡さない。 */
export const STOP_DRAG = {
  onPointerDown: (e: { stopPropagation(): void }) => e.stopPropagation(),
  onMouseDown: (e: { stopPropagation(): void }) => e.stopPropagation(),
  onTouchStart: (e: { stopPropagation(): void }) => e.stopPropagation(),
};

export const DEFAULT_CLASSES: Required<WidgetGridClassNames> = {
  frame: 'rounded-[18px] border',
  editing: '',
  minus: 'bg-black/70 text-white',
  sizeButton: 'bg-black/10',
  addTile: 'border-2 border-dashed rounded-[18px]',
  ghost: 'rounded-[18px] border bg-black/10 backdrop-blur',
  ghostShadow: 'shadow-[0_24px_48px_rgba(0,0,0,0.28)]',
};
