'use client';
// TopToolCapsule の「▾」で開く道具の一覧パネル（内部用・index からは出さない）。
// TopToolCapsule.tsx が 300 行を大きく超えていたので、そこから機械的に切り出した（中身は同じ）。
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { TopToolItem, TopToolMenuItem, TopToolSettingsLink } from './TopToolCapsule';
import { CaretDownIcon, SettingsGearIcon } from './top-tool-menu';

// ── 道具の一覧パネル（2026-09-22 ユーザー決定「案A」） ──────────────────────────
// 帯（42px のカプセル）はアイコンだけなので、初めて見た人には何のボタンか分からない。
// 帯の右端に小さな「▾」ハンドルを足し、押すと**帯に出ていない道具**が縦一覧で開く
// （2026-11-12 までは全ツールを出していたが、帯と重なるのでやめた。帯の道具は名前をツールチップで出す）。
// 各行は「アイコン ＋ 名前 ＋ 一言説明」。menuItems を持つ道具（CSV▾ など）は行の右端の「›」で
// その場にインライン展開する（同時に開くのは1つ）。
// 配置の作り方は ToolMenu と同じ（body へ createPortal＋position:fixed）。祖先の
// stacking context / overflow に潰されないようにするためで、理由は ToolMenu のコメント参照。

const TOOL_LIST_WIDTH_PX = 312;
const TOOL_LIST_MARGIN_PX = 8;
const TOOL_LIST_GAP_PX = 6;

/** 一覧パネルの1行（item 行と、展開したサブ項目の行）。キーボード移動のために平らに並べる。 */
type ToolListRow =
  | { kind: 'item'; key: string; item: TopToolItem; separator: boolean }
  | { kind: 'sub'; key: string; parent: TopToolItem; sub: TopToolMenuItem };

function buildToolListRows(items: TopToolItem[], expandedKey: string | null): ToolListRow[] {
  const rows: ToolListRow[] = [];
  items.forEach((item, i) => {
    rows.push({ kind: 'item', key: item.key, item, separator: !!item.separatorBefore && i > 0 });
    if (expandedKey !== item.key) return;
    for (const sub of item.menuItems ?? []) {
      rows.push({ kind: 'sub', key: `${item.key}/${sub.key}`, parent: item, sub });
    }
  });
  return rows;
}

/** 行の右端に出す状態（帯のバッジと同じ情報を、一覧では言葉で出す）。 */
function ToolListRowStatus({ item }: { item: TopToolItem }) {
  if (item.status === 'progress') {
    return <span className="flex-shrink-0 text-[11px] leading-[16px] font-medium text-[rgb(var(--ink-muted))]">処理中</span>;
  }
  if (item.status === 'done') {
    return (
      <span className="flex-shrink-0 rounded-full bg-[rgb(var(--accent-soft))] px-2 py-0.5 text-[11px] leading-[16px] font-semibold text-[rgb(var(--accent-ink))]">
        {item.doneCount != null ? `${item.doneCount.toLocaleString()}件 できあがり` : 'できあがり'}
      </span>
    );
  }
  if (item.status === 'failed') {
    return (
      <span className="flex-shrink-0 text-[11px] leading-[16px] font-medium text-[rgb(var(--danger-ink))]">
        {item.statusMessage ?? '失敗しました'}
      </span>
    );
  }
  return null;
}

export function ToolListPanel({
  items,
  settingsLinks,
  onClose,
  triggerRef,
}: {
  items: TopToolItem[];
  /** 末尾の「関連する設定」グループ。無ければ何も出さない。 */
  settingsLinks?: TopToolSettingsLink[];
  onClose: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const rows = buildToolListRows(items, expandedKey);
  // 行の並びはサブ項目の展開・折りたたみで変わるので、ref の配列を持たずに、必要なときに
  // パネルの中の行ボタンを DOM から拾う（行番号と ref がずれる事故を作らない）。
  const rowButtons = () =>
    Array.from(panelRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
  const focusRow = (index: number) => {
    const buttons = rowButtons();
    if (buttons.length === 0) return;
    buttons[((index % buttons.length) + buttons.length) % buttons.length]?.focus();
  };

  useLayoutEffect(() => {
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      // ハンドル直下・左寄せ。右端からはみ出すときだけ左へ寄せ戻す（ToolMenu と同じ）。
      const maxLeft = window.innerWidth - TOOL_LIST_WIDTH_PX - TOOL_LIST_MARGIN_PX;
      const left = Math.max(TOOL_LIST_MARGIN_PX, Math.min(rect.left, maxLeft));
      setPosition({ top: rect.bottom + TOOL_LIST_GAP_PX, left });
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
      // ハンドル自身の mousedown は除外する（除外しないと再クリックで閉じられない。
      // 理由は ToolMenu の同じ箇所のコメント参照）。
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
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

  // 開いたら先頭行へフォーカス（閉じたときにハンドルへ戻すのは呼び出し側）。
  const positioned = position != null;
  useEffect(() => {
    if (!positioned) return;
    panelRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
  }, [positioned]);

  if (typeof document === 'undefined' || !position) return null;

  return createPortal(
    <div
      ref={panelRef}
      role="menu"
      aria-label="道具の一覧"
      style={{ top: position.top, left: position.left, width: TOOL_LIST_WIDTH_PX }}
      className="fixed z-[60] flex max-h-[min(70vh,560px)] flex-col overflow-y-auto rounded-xl border border-[rgb(var(--line))] bg-[rgb(var(--surface))] p-1.5 shadow-xl"
      onKeyDown={(e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
        e.preventDefault();
        const buttons = rowButtons();
        const index = buttons.indexOf(e.target as HTMLButtonElement);
        if (e.key === 'ArrowDown') focusRow(index < 0 ? 0 : index + 1);
        else if (e.key === 'ArrowUp') focusRow(index < 0 ? -1 : index - 1);
        else if (e.key === 'Home') focusRow(0);
        else focusRow(buttons.length - 1);
      }}
    >
      {rows.map((row) => {
        if (row.kind === 'sub') {
          const { parent, sub } = row;
          return (
            <Fragment key={row.key}>
            {sub.separatorBefore && <span className="my-1 block h-px bg-[rgb(var(--surface-subtle))]" aria-hidden />}
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              aria-disabled={sub.disabled || undefined}
              onClick={() => { if (sub.disabled) return; sub.onClick(); onClose(); }}
              className={`flex w-full items-center gap-2.5 rounded-lg py-1.5 pl-9 pr-2.5 text-left transition-colors ${
                sub.disabled ? 'cursor-not-allowed opacity-40' : 'hover:bg-[rgb(var(--surface-subtle))] focus:bg-[rgb(var(--surface-subtle))] focus:outline-none'
              }`}
            >
              <span className="flex h-4 w-4 flex-shrink-0 items-center justify-center text-[rgb(var(--ink-faint))] [&_svg]:h-4 [&_svg]:w-4" aria-hidden>
                {parent.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] leading-[20px] font-medium text-[rgb(var(--ink))]">{sub.label}</span>
                {sub.description && (
                  <span className="mt-0.5 block text-[11px] leading-snug text-[rgb(var(--ink-muted))]">{sub.description}</span>
                )}
              </span>
            </button>
            </Fragment>
          );
        }

        const { item } = row;
        const hasMenu = !!item.menuItems && item.menuItems.length > 0;
        const expanded = expandedKey === item.key;
        // 進行中は帯と同じく押せない（二重起動の防止）。
        const inert = !!item.disabled || item.status === 'progress';
        // 説明の位置には、使えないときは「使えない理由」を出す（帯の吹き出しと同じ文言）。
        const sub = inert && item.disabled && item.disabledReason ? item.disabledReason : item.description;
        return (
          <Fragment key={row.key}>
            {row.separator && <span className="my-1 block h-px bg-[rgb(var(--surface-subtle))]" aria-hidden />}
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              aria-disabled={inert || undefined}
              aria-expanded={hasMenu ? expanded : undefined}
              onClick={() => {
                if (inert) return;
                if (hasMenu) { setExpandedKey((cur) => (cur === item.key ? null : item.key)); return; }
                item.onClick?.();
                onClose();
              }}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors ${
                inert ? 'cursor-not-allowed opacity-45' : 'hover:bg-[rgb(var(--surface-subtle))] focus:bg-[rgb(var(--surface-subtle))] focus:outline-none'
              }`}
            >
              <span
                className={`flex h-5 w-5 flex-shrink-0 items-center justify-center [&_svg]:h-5 [&_svg]:w-5 ${
                  item.primary ? 'text-[rgb(var(--accent-ink))]' : item.active ? 'text-[rgb(var(--warning-ink))]' : 'text-[rgb(var(--ink-muted))]'
                }`}
                aria-hidden
              >
                {item.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] leading-[22px] font-semibold text-[rgb(var(--ink))]">{item.label}</span>
                {sub && <span className="mt-0.5 block text-[12px] leading-snug text-[rgb(var(--ink-muted))]">{sub}</span>}
              </span>
              <ToolListRowStatus item={item} />
              {hasMenu && (
                <span
                  className={`flex-shrink-0 text-[rgb(var(--ink-muted))] transition-transform [&_svg]:h-4 [&_svg]:w-4 ${expanded ? 'rotate-180' : '-rotate-90'}`}
                  aria-hidden
                >
                  {CaretDownIcon}
                </span>
              )}
            </button>
          </Fragment>
        );
      })}
      {settingsLinks && settingsLinks.length > 0 && (
        <>
          <span className="my-1 block h-px bg-[rgb(var(--surface-subtle))]" aria-hidden />
          <div className="px-2.5 pb-1 pt-1.5 text-[11px] leading-[16px] font-semibold uppercase tracking-wide text-[rgb(var(--ink-muted))]">
            関連する設定
          </div>
          {settingsLinks.map((link) => (
            <button
              key={link.label}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                if (link.onClick) link.onClick();
                // パッケージは next に依存しない(peer に無い)ので href は素の遷移。ソフト遷移が
                // 欲しい画面は onClick に router.push を渡す(本体アプリ側の複製は useRouter を使う)。
                else if (link.href) window.location.assign(link.href);
                onClose();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[rgb(var(--surface-subtle))] focus:bg-[rgb(var(--surface-subtle))] focus:outline-none"
            >
              <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center text-[rgb(var(--ink-muted))] [&_svg]:h-5 [&_svg]:w-5" aria-hidden>
                {SettingsGearIcon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] leading-[22px] font-semibold text-[rgb(var(--ink))]">{link.label}</span>
                {link.description && (
                  <span className="mt-0.5 block text-[12px] leading-snug text-[rgb(var(--ink-muted))]">{link.description}</span>
                )}
              </span>
            </button>
          ))}
        </>
      )}
    </div>,
    document.body,
  );
}
