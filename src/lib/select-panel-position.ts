// SearchableSelect の候補パネルの置き場所と大きさ。
//
// パネルは body へ portal して position:fixed で置く。モーダルの左の列のような overflow の付いた
// 狭い入れ物の中でも切れず、幅も高さも画面に収まるぶんまで使える（2026-12-23 ユーザー要望）。

/** 画面の端とのあき。 */
const MARGIN = 8;
/** 入力欄とのすき間。 */
const GAP = 4;
/** 枠付き（default）のパネル。これより狭い欄でも会社名が途中で切れない幅、一度に約15件見える高さ。 */
const FIELD_MIN_WIDTH = 400;
const FIELD_MAX_HEIGHT = 560;
/** 下の空きがこれより狭く、上のほうが広いときは上へ開く。 */
const FLIP_BELOW = 240;
/** 枠なし（inline。トップバーのピル）のパネルの最小幅。 */
const INLINE_MIN_WIDTH = 320;
const MIN_HEIGHT = 120;

export type SelectPanelPosition = {
  left: number;
  width: number;
  maxHeight: number;
  /** 下へ開くときは top、上へ開くときは bottom だけが入る。 */
  top?: number;
  bottom?: number;
};

type TriggerRect = Pick<DOMRect, 'top' | 'bottom' | 'left' | 'width'>;

export function selectPanelPosition(
  rect: TriggerRect,
  viewport: { width: number; height: number },
  inline: boolean,
): SelectPanelPosition {
  const width = Math.min(
    Math.max(rect.width, inline ? INLINE_MIN_WIDTH : FIELD_MIN_WIDTH),
    Math.max(160, viewport.width - MARGIN * 2),
  );
  const left = Math.min(Math.max(MARGIN, rect.left), Math.max(MARGIN, viewport.width - width - MARGIN));
  const below = viewport.height - rect.bottom - GAP - MARGIN;
  const above = rect.top - GAP - MARGIN;

  if (!inline && below < FLIP_BELOW && above > below) {
    return {
      left,
      width,
      bottom: viewport.height - rect.top + GAP,
      maxHeight: Math.min(FIELD_MAX_HEIGHT, Math.max(MIN_HEIGHT, above)),
    };
  }
  const top = Math.max(MARGIN, Math.min(rect.bottom + GAP, viewport.height - MIN_HEIGHT));
  const room = Math.max(MIN_HEIGHT, viewport.height - top - MARGIN);
  return { left, width, top, maxHeight: inline ? room : Math.min(FIELD_MAX_HEIGHT, room) };
}

export function sameSelectPanelPosition(a: SelectPanelPosition | null, b: SelectPanelPosition): boolean {
  return a !== null && a.left === b.left && a.width === b.width && a.maxHeight === b.maxHeight
    && a.top === b.top && a.bottom === b.bottom;
}

/** 欄が乗っている面（モーダルなど）より必ず上に出すための z-index。祖先のいちばん大きい値 + 1。 */
export function selectPanelZIndex(trigger: HTMLElement | null, base = 80): number {
  let highest = base;
  for (let node = trigger; node; node = node.parentElement) {
    const z = Number.parseInt(window.getComputedStyle(node).zIndex, 10);
    if (z >= highest) highest = z + 1;
  }
  return highest;
}

/** portal した候補パネルの印。外側クリックで閉じるフックは、この中のクリックを「外側」と見なさない。 */
export const SELECT_PANEL_ATTR = 'data-sm-select-panel';

export function isInSelectPanel(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(`[${SELECT_PANEL_ATTR}]`) !== null;
}
