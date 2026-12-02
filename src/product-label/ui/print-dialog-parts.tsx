'use client';
// ProductLabelPrintDialog の中の部品（内部用・index からは出さない）。
// 対象の行・⚙ のポップオーバーと設定の中身・右のシート図。ProductLabelPrintDialog.tsx が 300 行を
// 大きく超えていたので、そこから機械的に切り出した（中身は同じ）。
import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { LabelFace, type LabelFaces } from './LabelFaceImage';
import type { FaceOptions } from './ProductLabelFace';
import { useDismiss as defaultUseDismiss } from '../../components/Modal';
import { cellLabels, diagramPage, type PreviewTarget } from '../dialog-model';
import { MAX_OFFSET_MM, type ProductLabelPrintSettings } from '../settings';
import type { SheetCapabilities } from '../label-layout';
import { LABEL_EXTRA_OPTIONS, type LabelExtraKey } from '../text';
import type { SheetDef } from '../sheets';

export const field = 'rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-[14px] leading-[22px] text-ink focus:outline focus:outline-2 focus:outline-[var(--sb-accent-bg)]';
const ghostBtn = 'inline-flex h-9 items-center justify-center rounded-lg border border-line-strong bg-surface px-3 text-[14px] leading-[22px] font-semibold text-ink transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40';

export function TargetRows({
  target,
  targetIndex,
  multiple,
  selectedKey,
  onSelect,
}: {
  target: PreviewTarget;
  targetIndex: number;
  multiple: boolean;
  selectedKey: string | null;
  onSelect: (key: string) => void;
}) {
  const head = multiple ? (
    <p className="truncate border-b border-line bg-surface-subtle px-3 py-1 text-[12px] leading-[18px] font-medium text-ink-muted">{target.orderNumber || target.fileName}</p>
  ) : null;
  if (target.mode === 'generate' && target.items.length > 0) {
    return (
      <>
        {head}
        {target.items.map((item, i) => {
          const key = `${targetIndex}:${i}`;
          const on = key === selectedKey;
          return (
            <button
              key={`${item.fnSku}-${i}`}
              type="button"
              aria-pressed={on}
              onClick={() => onSelect(key)}
              className={`flex w-full items-center justify-between gap-3 border-b border-line px-3 py-2.5 text-left text-[14px] leading-[22px] last:border-b-0 ${on ? 'bg-accent-soft' : 'hover:bg-surface-subtle'}`}
            >
              <span className="min-w-0 truncate text-ink">{item.productName}</span>
              <span className="shrink-0 tabular-nums text-ink-muted">{item.quantity.toLocaleString()}枚</span>
            </button>
          );
        })}
      </>
    );
  }
  return (
    <>
      {head}
      <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-2.5 text-[14px] leading-[22px] last:border-b-0">
        <span className="min-w-0 truncate text-ink">{target.fileName}</span>
        <span className="shrink-0 tabular-nums text-ink-muted">—</span>
      </div>
    </>
  );
}

/** ⚙ ボタンと、画面端・親の枠からはみ出さないポップオーバー（body 直下に出す）。 */
export function GearPopover({
  open,
  onOpenChange,
  useDismiss,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  useDismiss: typeof defaultUseDismiss;
  children: ReactNode;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null);

  useDismiss(popRef, () => onOpenChange(false), { enabled: open, ignore: btnRef });

  const place = useCallback(() => {
    const btn = btnRef.current;
    const pop = popRef.current;
    if (!btn || !pop) return;
    const M = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(340, vw - M * 2);
    const r = btn.getBoundingClientRect();
    const left = Math.min(Math.max(M, r.right - width), vw - width - M);
    const h = pop.scrollHeight;
    const below = vh - r.bottom - M - 6;
    const above = r.top - M - 6;
    let top: number;
    let maxHeight: number;
    if (h <= below) { top = r.bottom + 6; maxHeight = below; }
    else if (h <= above) { top = r.top - 6 - h; maxHeight = above; }
    else if (below >= above) { top = r.bottom + 6; maxHeight = below; }
    else { top = M; maxHeight = above; }
    setPos({ top, left, width, maxHeight: Math.max(120, maxHeight) });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, place, children]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        title="印刷の詳細設定"
        onClick={() => onOpenChange(!open)}
        className={`h-[38px] w-10 shrink-0 rounded-lg border text-[18px] leading-[26px] text-ink ${open ? 'border-[var(--sb-accent-bg)] bg-accent-soft' : 'border-line-strong bg-surface hover:bg-surface-subtle'}`}
      >
        <span aria-hidden>⚙</span>
        <span className="sr-only">印刷の詳細設定</span>
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <div
          ref={popRef}
          role="dialog"
          aria-label="印刷の詳細設定"
          style={pos
            ? { position: 'fixed', top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight }
            : { position: 'fixed', top: 0, left: 0, width: 340, visibility: 'hidden' }}
          className="z-[90] max-w-[calc(100vw-16px)] overflow-y-auto rounded-xl border border-line bg-surface p-3.5 text-ink shadow-2xl"
        >
          {children}
        </div>,
        document.body,
      )}
    </>
  );
}

export function SettingsBody({
  settings,
  patch,
  hasExpiryItems,
  caps,
  limitNotice,
  onClearNotice,
  saveState,
  onSave,
}: {
  settings: ProductLabelPrintSettings;
  patch: (next: Partial<ProductLabelPrintSettings>) => void;
  hasExpiryItems: boolean;
  caps: SheetCapabilities;
  limitNotice: string | null;
  onClearNotice: () => void;
  saveState: 'idle' | 'saving' | 'saved';
  onSave: () => void;
}) {
  const offset = (key: 'offsetXmm' | 'offsetYmm', raw: string) => {
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    patch({ [key]: Math.min(MAX_OFFSET_MM, Math.max(-MAX_OFFSET_MM, Math.round(n * 2) / 2)) });
  };
  return (
    <div className="flex flex-col gap-3.5 text-[14px] leading-[22px]">
      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] leading-[18px] font-medium text-ink-muted">並び順</span>
        <div className="flex overflow-hidden rounded-lg border border-line-strong" role="group" aria-label="並び順">
          {([['row', '横（1→2→3）'], ['column', '縦（1↓2↓3）']] as const).map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={settings.order === v}
              onClick={() => patch({ order: v })}
              className={`flex-1 px-2 py-2 text-[12px] leading-[18px] ${settings.order === v ? 'bg-[var(--sb-accent-bg)] font-semibold text-on-accent' : 'bg-surface text-ink hover:bg-surface-subtle'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] leading-[18px] font-medium text-ink-muted">印字する項目</span>
        <label className={`flex items-center gap-2 ${!caps.image ? 'opacity-50' : ''}`}>
          <input type="checkbox" disabled={!caps.image} checked={settings.image && caps.image} onChange={(e) => { onClearNotice(); patch({ image: e.target.checked }); }} />
          商品画像
          {!caps.image && <em className="ml-auto text-[11px] leading-[16px] not-italic text-ink-muted">この用紙では選べません</em>}
        </label>
        <span className="mt-1 flex items-baseline gap-2 text-[12px] leading-[18px] font-medium text-ink-muted">
          追加項目
          <em className="text-[11px] leading-[16px] font-normal not-italic">{caps.maxExtras === 0 ? 'この用紙では選べません' : `この用紙では${caps.maxExtras}つまで`}</em>
        </span>
        {LABEL_EXTRA_OPTIONS.map((opt) => {
          const checked = settings.extra.includes(opt.key);
          const full = !checked && settings.extra.length >= caps.maxExtras;
          const disabled = full;
          return (
            <label key={opt.key} className={`flex items-center gap-2 ${disabled ? 'opacity-50' : ''}`}>
              <input
                type="checkbox"
                disabled={disabled}
                checked={checked}
                onChange={(e) => {
                  onClearNotice();
                  const next: LabelExtraKey[] = e.target.checked ? [...settings.extra, opt.key] : settings.extra.filter((k) => k !== opt.key);
                  patch({ extra: next });
                }}
              />
              {opt.label}
            </label>
          );
        })}
        <label className={`flex items-center gap-2 ${!hasExpiryItems ? 'opacity-50' : ''}`}>
          <input type="checkbox" checked={settings.expirySticker} onChange={(e) => patch({ expirySticker: e.target.checked })} />
          期限シールも印刷（期限管理の商品だけ）
        </label>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] leading-[18px] font-medium text-ink-muted">印刷位置の微調整（mm）</span>
        <div className="flex gap-3">
          <label className="flex items-center gap-1.5 text-[12px] leading-[18px]">上下
            <input type="number" step={0.5} min={-MAX_OFFSET_MM} max={MAX_OFFSET_MM} value={settings.offsetYmm} onChange={(e) => offset('offsetYmm', e.target.value)} className={`${field} w-20 py-1.5`} />
          </label>
          <label className="flex items-center gap-1.5 text-[12px] leading-[18px]">左右
            <input type="number" step={0.5} min={-MAX_OFFSET_MM} max={MAX_OFFSET_MM} value={settings.offsetXmm} onChange={(e) => offset('offsetXmm', e.target.value)} className={`${field} w-20 py-1.5`} />
          </label>
        </div>
      </div>

      <button type="button" onClick={onSave} disabled={saveState === 'saving'} className={ghostBtn}>
        {saveState === 'saving' ? '保存中…' : saveState === 'saved' ? '保存しました' : 'この設定をデフォルトにする'}
      </button>
    </div>
  );
}

export function SheetPage({
  sheet,
  settings,
  start,
  onPick,
  preview,
  countOpts,
  total,
  page,
  faces,
  faceOpts,
}: {
  sheet: SheetDef;
  settings: ProductLabelPrintSettings;
  start: number;
  onPick: (n: number) => void;
  preview: PreviewTarget[];
  countOpts: { expirySticker: boolean };
  total: number | null;
  page: number;
  faces: LabelFaces;
  faceOpts: FaceOptions;
}) {
  const count = total ?? 0;
  const labels = useMemo(
    () => cellLabels(preview, countOpts, (page + 1) * sheet.faces),
    [preview, countOpts, page, sheet.faces],
  );
  const hatch = 'repeating-linear-gradient(135deg, transparent 0 4px, rgb(128 128 128 / .38) 4px 5px)';
  const cells = diagramPage(sheet, settings.order, start, labels, count, page);
  const interactive = page === 0;
  return (
    <div className="relative h-full w-full border border-line bg-surface-subtle shadow-sm">
      {cells.map((c) => {
        const left = ((sheet.marginLeft + c.col * sheet.pitchX) / sheet.pageW) * 100;
        const top = ((sheet.marginTop + c.row * sheet.pitchY) / sheet.pageH) * 100;
        return (
          <button
            key={c.no}
            type="button"
            tabIndex={interactive ? 0 : -1}
            title={interactive ? `${c.no} 番から印刷` : undefined}
            aria-label={interactive ? `${c.no} 番から印刷` : `${c.no} 番`}
            onClick={interactive ? () => onPick(c.no) : undefined}
            className={`absolute flex flex-col items-center justify-center gap-px overflow-hidden border border-dashed border-line p-0 text-[11px] leading-[16px] text-[var(--label-ink)] ${interactive ? 'cursor-pointer' : 'cursor-default'} ${c.state === 'print' ? 'bg-[var(--label-paper)]' : 'bg-transparent'} ${interactive && c.no === start ? 'z-10 outline outline-2 -outline-offset-2 outline-[var(--sb-accent-bg)]' : ''}`}
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: `${(sheet.labelW / sheet.pageW) * 100}%`,
              height: `${(sheet.labelH / sheet.pageH) * 100}%`,
              backgroundImage: c.state === 'used' ? hatch : undefined,
            }}
          >
            <span className="absolute left-0.5 top-px z-[1] font-mono text-[11px] leading-none text-[var(--label-position-ink)]">{c.no}</span>
            {c.state === 'print' && (c.label
              ? <LabelFace label={c.label} faces={faces} options={faceOpts} placeholder="skeleton" />
              : <CellMark label={c.label} />)}
          </button>
        );
      })}
    </div>
  );
}

function CellMark({ label }: { label: { kind: string; fnSku?: string; name?: string; expiration?: string | null } | null }) {
  if (label?.kind === 'expiry') {
    return <span className="text-[11px] leading-tight text-[var(--label-ink-muted)]">期限<br />{label.expiration?.slice(0, 4)}年</span>;
  }
  return (
    <>
      <span className="h-[30%] w-[72%]" style={{ background: 'repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 2px, currentColor 2px 4px, transparent 4px 5px)' }} />
      {label?.fnSku && <span className="max-w-[92%] truncate font-mono text-[11px] leading-[16px] text-[var(--label-ink-muted)]">{label.fnSku}</span>}
    </>
  );
}
