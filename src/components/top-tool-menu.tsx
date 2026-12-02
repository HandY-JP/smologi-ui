'use client';
// TopToolCapsule の吹き出し・ドロップダウン・アイコン（内部用・index からは出さない）。
// TopToolCapsule.tsx が 300 行を大きく超えていたので、そこから機械的に切り出した（中身は同じ）。
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { TopToolMenuItem } from './TopToolCapsule';

const TOOL_TIP_MARGIN_PX = 8;
const TOOL_TIP_GAP_PX = 6;

/**
 * 道具バーのツールチップ（黒い吹き出し）。
 *
 * 2026-09-15 本番崩れ修正: 以前は CSS だけの absolute な吹き出しで、道具バーの祖先
 * （sticky なトップバー・第2行のグループチップ列）の重ね順に負けて裏に隠れていた。
 * ドロップダウン（ToolMenu）と同じく body へ createPortal し、position: fixed ＋ z-index 60
 * （浮遊カプセル 40・sticky 見出し 38 より上）でトリガーの実測位置から自前で配置する。
 * 画面端では左右 8px 以内に収める。
 */
export function ToolTooltip({ text, triggerRef }: { text: string; triggerRef: React.RefObject<HTMLElement | null> }) {
  const tipRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      // 幅は描画後の実測（初回は画面外に置いてあるが、幅は確定している）。
      const half = (tipRef.current?.offsetWidth ?? 0) / 2;
      const center = rect.left + rect.width / 2;
      const left = Math.max(
        TOOL_TIP_MARGIN_PX + half,
        Math.min(center, window.innerWidth - TOOL_TIP_MARGIN_PX - half),
      );
      setPosition({ top: rect.bottom + TOOL_TIP_GAP_PX, left });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [triggerRef, text]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={tipRef}
      role="tooltip"
      className="sb-tool-tooltip"
      style={position ? { top: position.top, left: position.left } : { top: -9999, left: -9999, opacity: 0 }}
    >
      {text}
    </div>,
    document.body,
  );
}

// 2026-10-05 オーナー決定: 「履歴CSV（標準）（N件）」など長い項目名が折り返さないよう 208→264 に広げた。
const TOOL_MENU_WIDTH_PX = 264; // w-66
const TOOL_MENU_MARGIN_PX = 8;
const TOOL_MENU_GAP_PX = 6; // トリガーとの隙間（mt-1.5 相当）

// 本番崩れ修正（2026-09-14・Opus 実物レビュー）: 通常時は道具バー自身が sticky なトップバーの
// 中（z-40）にあり、absolute 配置のメニューは「下段（第2行）のグループ/絞り込みチップ列」や
// 一覧の sticky 見出し等、祖先の重ね順次第でその下に潜って先頭項目が隠れることがあった
// （CSV▾／PDF▾／アクション▾、道具バーのドロップダウンすべてで共通の部品のため
// 一括りに直す）。body へ createPortal し、position: fixed でトリガーの実測位置から自前で
// 配置することで、祖先の stacking context / overflow に一切影響されないようにする。
export function ToolMenu({ items, onClose, triggerRef }: { items: TopToolMenuItem[]; onClose: () => void; triggerRef: React.RefObject<HTMLButtonElement | null> }) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const maxLeft = window.innerWidth - TOOL_MENU_WIDTH_PX - TOOL_MENU_MARGIN_PX;
      const left = Math.max(TOOL_MENU_MARGIN_PX, Math.min(rect.left, maxLeft));
      const top = rect.bottom + TOOL_MENU_GAP_PX;
      setPosition({ top, left });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [triggerRef]);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      // トリガーボタン自身の mousedown は除外する（Opus レビュー指摘: 除外しないと、開いている間に
      // トリガーを再クリックしたとき「mousedownで一旦閉じる→click(トグル)で開き直す」が起きて
      // 再クリックで閉じられなくなる）。トリガー自身のクリックは ToolButton 側の onClick（トグル）に任せる。
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, triggerRef]);

  if (typeof document === 'undefined' || !position) return null;

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      style={{ top: position.top, left: position.left, width: TOOL_MENU_WIDTH_PX }}
      className="fixed z-[60] flex flex-col overflow-hidden rounded-xl border border-[rgb(var(--line))] bg-[rgb(var(--surface))] p-1 shadow-xl"
    >
      {items.map((mi, i) => (
        <Fragment key={mi.key}>
          {mi.separatorBefore && i > 0 && <span className="my-1 block h-px bg-[rgb(var(--surface-subtle))]" aria-hidden />}
        <button
          type="button"
          role="menuitem"
          disabled={mi.disabled}
          onClick={() => { mi.onClick(); onClose(); }}
          className="flex items-center rounded-lg px-3 py-2 text-left text-[14px] leading-[22px] text-[rgb(var(--ink))] transition-colors hover:bg-[rgb(var(--surface-subtle))] disabled:cursor-not-allowed disabled:text-[rgb(var(--ink-faint))] disabled:hover:bg-transparent"
        >
          {mi.label}
        </button>
        </Fragment>
      ))}
    </div>,
    document.body,
  );
}

export const CheckIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4.5 4.5L19 7.5" />
  </svg>
);

export const CaretDownIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
  </svg>
);

/** 「関連する設定」行の歯車アイコン。道具本体のアイコンと見分けが付くよう、設定行だけこれを使う。 */
export const SettingsGearIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);
