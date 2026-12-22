'use client';
// 画面の要素を指すカード（GuideTour のステップ・ChangeCallout の吹き出し）の位置決め。
import { useLayoutEffect, useRef, useState } from 'react';

export interface AnchorRect { left: number; top: number; width: number; height: number; right: number; bottom: number }

const EDGE = 12; // 画面の端から空ける幅(px)

/**
 * カードを対象の下→上の順で、収まる側に置く。どちらにも収まらない大きな対象では画面の下端に寄せて重ねる
 * （カードが画面の外に切れないことを優先）。
 */
export function placeAnchoredCard(
  rect: AnchorRect,
  card: { width: number; height: number },
  viewport: { width: number; height: number },
  gap = 10,
): { left: number; top: number; side: 'below' | 'above' | 'over' } {
  const left = Math.min(Math.max(rect.left, EDGE), Math.max(EDGE, viewport.width - card.width - EDGE));
  if (rect.bottom + gap + card.height <= viewport.height - EDGE) return { left, top: rect.bottom + gap, side: 'below' };
  if (rect.top - gap - card.height >= EDGE) return { left, top: rect.top - gap - card.height, side: 'above' };
  return { left, top: Math.max(EDGE, viewport.height - card.height - EDGE), side: 'over' };
}

/** セレクタに当たる要素のうち、画面に描かれている（大きさのある）最初のもの。 */
export function findVisibleTarget(selector: string): Element | null {
  for (const el of document.querySelectorAll(selector)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

/**
 * 対象の位置を追いかける（スクロール・リサイズ・遅れて出る要素・レイアウトの変化）。
 * 見つかったときに 1 度だけ画面内へ送る（scroll）。対象が無い間は null。
 */
export function useAnchorRect(selector: string | undefined, enabled: boolean, scroll: ScrollLogicalPosition): DOMRect | null {
  const [rect, setRect] = useState<DOMRect | null>(null);
  const scrolled = useRef<Element | null>(null);
  useLayoutEffect(() => {
    scrolled.current = null;
    if (!enabled || !selector) { setRect(null); return; }
    const update = () => {
      const el = findVisibleTarget(selector);
      if (el && scrolled.current !== el) {
        scrolled.current = el;
        el.scrollIntoView?.({ block: scroll, behavior: 'smooth' });
      }
      const next = el ? el.getBoundingClientRect() : null;
      setRect((prev) => (prev && next && prev.left === next.left && prev.top === next.top
        && prev.width === next.width && prev.height === next.height ? prev : next));
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const iv = window.setInterval(update, 250);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      window.clearInterval(iv);
    };
  }, [selector, enabled, scroll]);
  return rect;
}
