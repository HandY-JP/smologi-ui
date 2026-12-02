'use client';
// ColumnHeaderMenu の「⋮」で開くメニュー本体（内部用・index からは出さない）。
// ColumnHeaderMenu.tsx が 300 行を大きく超えていたので、そこから機械的に切り出した（中身は同じ）。
import {
  useEffect,
  useLayoutEffect,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  anyColumnFilterActive,
  availableColumnSortDirs,
  clearColumnFilter,
  type ColumnFilterSpec,
  type ColumnHeaderMoveSpec,
  type ColumnHeaderPreset,
  type ColumnHeaderSortSpec,
  type ColumnHeaderVariantSpec,
} from '../lib/column-header';
import {
  ColumnFilterSection,
  MENU_ITEM_CLASS,
  MENU_SECTION_CLASS,
  MENU_SEPARATOR_CLASS,
  MenuCheck,
} from './column-header-menu-parts';

/**
 * メニュー本体。列見出しは overflow-hidden の箱（横スクロール同期）の中にあることが多いので、
 * 必ず body へ portal して fixed で置く（そのまま出すと切り取られる）。
 */
export function ColumnHeaderMenuPanel({
  id,
  anchorRef,
  labelText,
  sort,
  sortUnavailableReason,
  presets,
  variant,
  filters,
  move,
  onHide,
  onOpenDisplaySettings,
  onResetWidth,
  onClose,
}: {
  id: string;
  anchorRef: { current: HTMLElement | null };
  labelText: string;
  sort?: ColumnHeaderSortSpec;
  sortUnavailableReason?: string;
  presets?: readonly ColumnHeaderPreset[];
  variant?: ColumnHeaderVariantSpec;
  filters?: readonly ColumnFilterSpec[];
  move?: ColumnHeaderMoveSpec;
  onHide?: () => void;
  onOpenDisplaySettings?: () => void;
  onResetWidth?: () => void;
  onClose: () => void;
}) {
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number; maxHeight: number } | null>(null);
  const hasFilters = Boolean(filters && filters.length > 0);

  // 実寸を測って画面内へ収める（右端の列でも画面外へ出さない）。
  useLayoutEffect(() => {
    const MARGIN = 8;
    const update = () => {
      const rect = anchorRef.current?.getBoundingClientRect();
      if (!rect) return;
      const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      const viewportHeight = document.documentElement.clientHeight || window.innerHeight;
      const top = Math.max(MARGIN, Math.min(rect.bottom + 4, viewportHeight - 120));
      const maxHeight = Math.max(120, viewportHeight - top - MARGIN);
      const width = panel?.offsetWidth ?? 0;
      const preferred = width > 0 ? rect.right - width : rect.left;
      const left = width > 0
        ? Math.min(Math.max(MARGIN, preferred), Math.max(MARGIN, viewportWidth - width - MARGIN))
        : Math.max(MARGIN, preferred);
      setPosition((prev) =>
        prev && prev.top === top && prev.left === left && prev.maxHeight === maxHeight
          ? prev
          : { top, left, maxHeight });
    };
    update();
    window.addEventListener('resize', update);
    // 表の横スクロール・本文スクロールで置いていかれないよう capture で拾う。
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [anchorRef, panel]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (panel?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [anchorRef, onClose, panel]);

  // 開いたら先頭の項目へフォーカスを移す（キーボードだけでも操作できるように）。
  useEffect(() => {
    if (!panel) return;
    panel.querySelector<HTMLElement>('button:not(:disabled), input:not(:disabled)')?.focus({ preventScroll: true });
  }, [panel]);

  const onPanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    // 入力欄の中の上下キー（数値の増減・日付）は奪わない。
    if ((event.target as HTMLElement).tagName === 'INPUT') return;
    event.preventDefault();
    const items = Array.from(panel?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
    if (items.length === 0) return;
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === 'ArrowDown'
      ? (current + 1 + items.length) % items.length
      : (current - 1 + items.length) % items.length;
    items[next]?.focus({ preventScroll: true });
  };

  const run = (action: () => void) => () => {
    action();
    onClose();
  };

  if (typeof document === 'undefined') return null;

  const sortDirs = sort ? availableColumnSortDirs(sort) : [];
  const anyFilterActive = anyColumnFilterActive(filters);
  let sectionCount = 0;
  const separator = () => (sectionCount++ > 0 ? <div role="separator" className={MENU_SEPARATOR_CLASS} /> : null);

  return createPortal(
    <div
      id={id}
      ref={setPanel}
      // 入力欄を持つときは dialog（menu の中に textbox は置けない）。
      role={hasFilters ? 'dialog' : 'menu'}
      aria-label={`${labelText}列のメニュー`}
      onKeyDown={onPanelKeyDown}
      // themed-popover-panel: ダークで面色を一段上げる（CellPopover と同じ流儀）。
      className="themed-popover-panel fixed z-[90] min-w-[13rem] max-w-[20rem] overflow-y-auto overscroll-contain rounded-lg border border-gray-200 bg-white py-1 shadow-xl"
      style={{
        top: position?.top ?? -9999,
        left: position?.left ?? -9999,
        maxHeight: position?.maxHeight,
        opacity: position ? undefined : 0,
      }}
    >
      {presets && presets.length > 0 && (
        <>
          {separator()}
          <div className={MENU_SECTION_CLASS}>一覧全体の並び</div>
          {presets.map((preset) => (
            <button key={preset.key} type="button" role="menuitemradio" aria-checked={preset.active} className={MENU_ITEM_CLASS} onClick={run(preset.onSelect)}>
              <MenuCheck checked={preset.active} />
              <span className="truncate">{preset.label}</span>
            </button>
          ))}
        </>
      )}

      {sort && (
        <>
          {separator()}
          <div className={MENU_SECTION_CLASS}>この列で並び替え</div>
          {sortDirs.map((dir) => (
            <button key={dir} type="button" role="menuitemradio" aria-checked={sort.dir === dir} className={MENU_ITEM_CLASS} onClick={run(() => sort.onSort(dir))}>
              <MenuCheck checked={sort.dir === dir} />
              <span className="truncate">{sort.labels[dir]}</span>
            </button>
          ))}
          <button type="button" role="menuitem" className={MENU_ITEM_CLASS} disabled={!sort.dir} onClick={run(sort.onClear)}>
            <MenuCheck checked={false} />
            <span className="truncate">この列の並び替えをやめる</span>
          </button>
        </>
      )}

      {!sort && sortUnavailableReason && (
        <>
          {separator()}
          <div className={MENU_SECTION_CLASS}>この列で並び替え</div>
          <p className="px-3 pb-1 text-[12px] leading-5 text-gray-400">{sortUnavailableReason}</p>
        </>
      )}

      {hasFilters && (
        <>
          {separator()}
          {(filters ?? []).map((filter, index) => (
            <ColumnFilterSection
              key={`${filter.kind}:${filter.label ?? index}`}
              filter={filter}
              heading={filter.label ?? 'この列で絞り込み'}
              onClose={onClose}
            />
          ))}
          {anyFilterActive && (
            <button
              type="button"
              role="menuitem"
              className={MENU_ITEM_CLASS}
              onClick={run(() => (filters ?? []).forEach(clearColumnFilter))}
            >
              <MenuCheck checked={false} />
              <span className="truncate">この列の絞り込みを解除</span>
            </button>
          )}
        </>
      )}

      {variant && variant.options.length > 0 && (
        <>
          {separator()}
          <div className={MENU_SECTION_CLASS}>{variant.label}</div>
          {variant.options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="menuitemradio"
              aria-checked={variant.value === option.value}
              className={MENU_ITEM_CLASS}
              title={option.hint}
              onClick={run(() => variant.onChange(option.value))}
            >
              <MenuCheck checked={variant.value === option.value} />
              <span className="truncate">{option.label}</span>
            </button>
          ))}
        </>
      )}

      {move && (
        <>
          {separator()}
          <button type="button" role="menuitem" className={MENU_ITEM_CLASS} disabled={!move.onMoveLeft} onClick={move.onMoveLeft ? run(move.onMoveLeft) : undefined}>
            <span className="w-3 shrink-0 text-center text-[11px] leading-[16px] text-gray-400" aria-hidden>←</span>
            <span className="truncate">左へ移動</span>
          </button>
          <button type="button" role="menuitem" className={MENU_ITEM_CLASS} disabled={!move.onMoveRight} onClick={move.onMoveRight ? run(move.onMoveRight) : undefined}>
            <span className="w-3 shrink-0 text-center text-[11px] leading-[16px] text-gray-400" aria-hidden>→</span>
            <span className="truncate">右へ移動</span>
          </button>
        </>
      )}

      {(onHide || onOpenDisplaySettings || onResetWidth) && (
        <>
          {separator()}
          {onHide && (
            <button type="button" role="menuitem" className={MENU_ITEM_CLASS} onClick={run(onHide)}>
              <MenuCheck checked={false} />
              <span className="truncate">この列を隠す</span>
            </button>
          )}
          {onOpenDisplaySettings && (
            <button type="button" role="menuitem" className={MENU_ITEM_CLASS} onClick={run(onOpenDisplaySettings)}>
              <MenuCheck checked={false} />
              <span className="truncate">表示設定…</span>
            </button>
          )}
          {onResetWidth && (
            <button type="button" role="menuitem" className={MENU_ITEM_CLASS} onClick={run(onResetWidth)}>
              <MenuCheck checked={false} />
              <span className="truncate">列幅を元に戻す</span>
            </button>
          )}
        </>
      )}
    </div>,
    document.body,
  );
}
