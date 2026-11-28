'use client';
// ボタンの下に出す小さなポップ（ビュー段の「＋」「⋯」。スモロジの入荷の日付・期間タブでも使っていたもの）。
// 行の overflow に切られないよう呼び出し側で body へ portal し、位置はここで fixed に決める。
// 外側クリック・Esc で閉じるのは Modal の useDismiss（Esc はモーダルと同じスタック）を使う。
// 出自: smologi src/components/layout/anchoredPopover.tsx（POPOVER_CLASS は Tailwind から .sm-popover へ）。
import { useLayoutEffect, useState, type RefObject } from 'react';

/** ポップの面（fixed・角 12・罫線・影）。styles/tabs.css の .sm-popover。 */
export const POPOVER_CLASS = 'sm-popover';

/** ボタンの下に fixed で置く位置（左端は画面からはみ出さないよう詰める）。閉じているときは null。 */
export function useAnchorPosition(anchor: RefObject<HTMLElement | null>, open: boolean, width: number) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const rect = anchor.current?.getBoundingClientRect();
      if (!rect) return;
      setPos({ top: rect.bottom + 8, left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)) });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [anchor, open, width]);
  return open ? pos : null;
}

/** 位置が決まるまでは画面外に置く（一瞬左上に出ないように）。 */
export const POPOVER_HIDDEN_STYLE = { top: -9999, left: 0, opacity: 0 } as const;

/** role="switch" のボタンの右端に置くつまみ（見た目だけ。状態は親の aria-checked が持つ）。 */
export function SwitchKnob({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`sm-switch-knob${on ? ' is-on' : ''}`}>
      <span className="sm-switch-thumb" />
    </span>
  );
}
