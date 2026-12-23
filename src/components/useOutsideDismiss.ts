'use client';
// 「外側を押したら閉じる・Escape で閉じる」を毎回 useEffect で手書きしていたものの 1 本化。
//
// 元はスモロジの components/layout/anchoredPopover.tsx の useDismiss(open, close, refs)。動きはそれと同じ:
//   - open が true の間だけ document にリスナーを付ける（bubble フェーズ・オプションなし）
//   - 押した場所が refs のどれかの内側なら何もしない。外側なら close()（ref が空＝内側ではない、として閉じる）
//   - keydown の key が 'Escape' なら close()（stopPropagation・preventDefault はしない）
//
// 各アプリの手書きの写しを数えて、よくある 3 つの違いだけをオプションにした（既定は上の元の動き）:
//   - events: 押したとみなすイベント。既定 ['mousedown']。['pointerdown'] や ['mousedown', 'touchstart'] の写しもある
//   - escape: false で Escape では閉じない（外側を押したときだけ閉じる写し）
//   - whenFirstRefEmpty: 'ignore' で「1 つ目の ref がまだ空なら何もしない」
//     （`if (ref.current && !ref.current.contains(target))` の形の写し）
//
// 共通パーツの useDismiss（Modal.tsx。capture で拾い、Escape はモーダルと同じスタックに積んで止める）とは
// 別物。名前が重なるのでこちらは useOutsideDismiss とした。モーダルの中のポップオーバーは useDismiss を使う。
import { useEffect, type RefObject } from 'react';
import { isInSelectPanel } from '../lib/select-panel-position';

export type OutsideDismissEvent = 'mousedown' | 'pointerdown' | 'touchstart';

export interface OutsideDismissOptions {
  /** 外側を押したとみなすイベント（document に bubble で付ける）。既定 ['mousedown']。 */
  events?: readonly OutsideDismissEvent[];
  /** Escape（document の keydown・bubble）で閉じるか。既定 true。 */
  escape?: boolean;
  /**
   * 1 つ目の ref がまだ空（null）のときに外側を押したらどうするか。
   * 'close'（既定）= 閉じる（`!ref.current?.contains(target)` の形）。
   * 'ignore' = 何もしない（`ref.current && !ref.current.contains(target)` の形）。
   */
  whenFirstRefEmpty?: 'close' | 'ignore';
}

const DEFAULT_EVENTS: readonly OutsideDismissEvent[] = ['mousedown'];

type ElementRef = RefObject<HTMLElement | null>;

/**
 * open の間、refs の外側を押すか Escape を押したら close を呼ぶ。
 * refs は「内側」とみなす要素（トリガーのボタン・portal したパネルなど）。呼び出し側の useRef（安定した参照）を渡す。
 */
export function useOutsideDismiss(
  open: boolean,
  close: () => void,
  refs: ElementRef | readonly ElementRef[],
  { events = DEFAULT_EVENTS, escape = true, whenFirstRefEmpty = 'close' }: OutsideDismissOptions = {},
): void {
  const eventsKey = events.join(',');
  useEffect(() => {
    if (!open) return;
    const list: readonly ElementRef[] = isRefList(refs) ? refs : [refs];
    const types = eventsKey ? (eventsKey.split(',') as OutsideDismissEvent[]) : [];
    const onPress = (event: Event) => {
      const target = event.target as Node;
      if (whenFirstRefEmpty === 'ignore' && !list[0]?.current) return;
      if (list.some((r) => r.current?.contains(target))) return;
      if (isInSelectPanel(target)) return;
      close();
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    for (const type of types) document.addEventListener(type, onPress);
    if (escape) document.addEventListener('keydown', onKeyDown);
    return () => {
      for (const type of types) document.removeEventListener(type, onPress);
      if (escape) document.removeEventListener('keydown', onKeyDown);
    };
    // refs は呼び出し側の useRef（安定参照）。元の anchoredPopover と同じく依存に入れない。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, close, eventsKey, escape, whenFirstRefEmpty]);
}

function isRefList(refs: ElementRef | readonly ElementRef[]): refs is readonly ElementRef[] {
  return Array.isArray(refs);
}
