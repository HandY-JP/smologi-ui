'use client';

/**
 * 行の右クリックメニューの 1 項目（見出し・区切り・操作・リンク）。
 *
 * 色はすべて変数で受ける（どのアプリ・テーマ・ダークでも同じ書き方で効く）。
 *   --sb-row-menu-*（styles.css の .sb-row-menu がダーク込みで配る）
 *   → --sb-popover-*（B2B などアプリのプリセット）→ palette の --surface / --ink …
 * ホバーは JS の「いま選んでいる項目」で塗る（キーボードとマウスで同じ見え方）。
 */

import type { CSSProperties } from 'react';
import type { RowMenuItem } from './items';

export const ROW_MENU_COLORS = {
  bg: 'var(--sb-row-menu-bg, var(--sb-popover-bg, rgb(var(--surface, 255 255 255))))',
  line: 'var(--sb-row-menu-line, var(--sb-popover-line, rgb(var(--line, 229 231 235))))',
  ink: 'var(--sb-row-menu-ink, var(--sb-popover-ink, rgb(var(--ink, 31 41 55))))',
  muted: 'var(--sb-row-menu-muted, var(--sb-popover-muted, rgb(var(--ink-muted, 107 114 128))))',
  faint: 'var(--sb-row-menu-faint, rgb(var(--ink-faint, 156 163 175)))',
  hover: 'var(--sb-row-menu-hover, var(--sb-popover-hover, rgb(var(--surface-subtle, 243 244 246))))',
  danger: 'var(--sb-row-menu-danger, rgb(var(--danger-ink, 185 28 28)))',
  dangerBg: 'var(--sb-row-menu-danger-bg, rgb(var(--danger-soft, 254 236 236)))',
  shadow: 'var(--sb-row-menu-shadow, 0 22px 50px -14px rgba(15, 23, 42, 0.35), 0 4px 12px -4px rgba(15, 23, 42, 0.12))',
} as const;

const ITEM_CLASS = 'grid w-full grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left text-[13px] leading-[20px] transition-colors focus:outline-none';

export function RowContextMenuRow({
  item,
  active,
  onHover,
  onActivate,
  onLinkClick,
  registerRef,
}: {
  item: RowMenuItem;
  active: boolean;
  onHover: () => void;
  onActivate: () => void;
  onLinkClick: () => void;
  registerRef: (element: HTMLElement | null) => void;
}) {
  if (item.kind === 'separator') {
    return <div role="separator" className="mx-1 my-[5px] border-t" style={{ borderColor: ROW_MENU_COLORS.line }} />;
  }
  if (item.kind === 'header') {
    return (
      <div
        role="presentation"
        className="truncate px-2.5 py-1.5 text-[11px] leading-[16px] font-semibold"
        style={{ color: ROW_MENU_COLORS.muted }}
      >
        {item.label}
      </div>
    );
  }

  const disabled = item.kind === 'action' && Boolean(item.disabled);
  const reason = item.kind === 'action' && disabled ? item.disabledReason : undefined;
  const danger = item.kind === 'action' && Boolean(item.danger) && !disabled;
  const style: CSSProperties = {
    color: disabled ? ROW_MENU_COLORS.faint : danger ? ROW_MENU_COLORS.danger : ROW_MENU_COLORS.ink,
    backgroundColor: active && !disabled ? (danger ? ROW_MENU_COLORS.dangerBg : ROW_MENU_COLORS.hover) : undefined,
    cursor: disabled ? 'not-allowed' : undefined,
  };
  const iconColor = disabled ? ROW_MENU_COLORS.faint : danger ? ROW_MENU_COLORS.danger : ROW_MENU_COLORS.muted;

  const body = (
    <>
      <span className="flex h-4 w-4 items-center justify-center" style={{ color: iconColor }} aria-hidden="true">
        {item.icon ?? null}
      </span>
      <span className="min-w-0">
        <span className={`block truncate ${item.emphasis ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
        {reason ? (
          <span className="block whitespace-normal text-[11px] leading-[15px] font-normal" style={{ color: ROW_MENU_COLORS.faint }}>
            {reason}
          </span>
        ) : null}
      </span>
      <span className="text-[11px] leading-[16px]" style={{ color: ROW_MENU_COLORS.faint }} aria-hidden="true">
        {item.kind === 'link' && item.newTab ? '↗' : null}
      </span>
    </>
  );

  const shared = {
    role: 'menuitem' as const,
    tabIndex: active ? 0 : -1,
    title: reason,
    'aria-disabled': disabled || undefined,
    className: ITEM_CLASS,
    style,
    onMouseEnter: onHover,
  };

  if (item.kind === 'link') {
    return (
      <a
        {...shared}
        ref={registerRef}
        href={item.href}
        target={item.newTab ? '_blank' : undefined}
        rel={item.newTab ? 'noopener noreferrer' : undefined}
        download={item.download ? '' : undefined}
        onClick={onLinkClick}
      >
        {body}
      </a>
    );
  }

  return (
    <button
      {...shared}
      ref={registerRef}
      type="button"
      onClick={() => { if (!disabled) onActivate(); }}
    >
      {body}
    </button>
  );
}
