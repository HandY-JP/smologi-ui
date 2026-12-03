'use client';
// 畳んだ浮いたバー（FloatingGlassDock）の下端を CSS 変数で配る（v0.30.0・監査 12/2 の重大の直し）。
//
// 各アプリは、畳んだ時の列見出し・日付の帯を「検索ピルの下端（56px）+ 8px = 64px」に貼り付けている
// （Seller FlatTableShell.tsx の定数 64、スモロジ useStickyHeaderTopPx.ts）。バーの下にタブの帯
// （stagesPlacement="below"）を出すと帯がその位置にかぶさるので、帯が出ている間だけ
// document.documentElement に --sb-dock-bottom（帯の下端の px）を書き、アプリは貼り付き位置を
// calc(var(--sb-dock-bottom) + 8px) に替える。帯が無い時は書かない（tabs.css の :root の既定 56px＝今までと同じ 64px）。
import { useLayoutEffect, type RefObject } from 'react';

export const DOCK_BOTTOM_VAR = '--sb-dock-bottom';
/** 帯が無い時の値（浮いたバーの層の上 12px + 検索ピル 44px）。tabs.css の :root と同じ。 */
export const DOCK_BOTTOM_DEFAULT_PX = 56;

/** 列見出しなどを貼り付ける位置（帯の下端 + gap px）。style={{ top: stickyTopBelowDock() }} などに使う。 */
export function stickyTopBelowDock(gapPx = 8): string {
  return `calc(var(${DOCK_BOTTOM_VAR}, ${DOCK_BOTTOM_DEFAULT_PX}px) + ${gapPx}px)`;
}

/** 帯（el）の下端を測って --sb-dock-bottom に書く。active が false になるか外れたら消す。 */
export function useDockBottomVar(ref: RefObject<HTMLElement | null>, active: boolean): void {
  useLayoutEffect(() => {
    if (typeof document === 'undefined') return;
    const rootStyle = document.documentElement.style;
    const el = ref.current;
    if (!active || !el) {
      rootStyle.removeProperty(DOCK_BOTTOM_VAR);
      return;
    }
    // 帯は出る時に translateY(-8px)→0 で動くので、getBoundingClientRect ではなく、動かない層（.sb-glass-layer・
    // position:fixed）の上端 + 層の中の位置（offsetTop・transform の影響を受けない）+ 高さで測る。
    const write = () => {
      const layer = el.offsetParent as HTMLElement | null;
      const layerTop = layer ? layer.getBoundingClientRect().top : 0;
      const bottom = Math.round(layerTop + el.offsetTop + el.offsetHeight);
      if (bottom > 0) rootStyle.setProperty(DOCK_BOTTOM_VAR, `${bottom}px`);
    };
    write();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(write);
    ro?.observe(el);
    window.addEventListener('resize', write);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', write);
      rootStyle.removeProperty(DOCK_BOTTOM_VAR);
    };
  }, [ref, active]);
}
