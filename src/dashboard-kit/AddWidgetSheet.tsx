'use client';
// 下から出るボトムシート（PC 幅は大きさ固定の中央のポップアップ）。外したウィジェットを選んで戻す。Esc・外側タップで閉じる。
// closeStyle='later'（12/2 案の UI）: × は置かず、どちらの形でも下に「あとで」。既定の 'x' は PC 幅の右上に ×、フッターは複数選択のときだけ。
// role="dialog" を持つので、編集モードの Esc（やめる）は走らない。
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { confirmedSelection, toggleSelected } from './selection';
import type { WidgetPreview } from './types';
import { WidgetPreviewArt } from './WidgetPreviewArt';
import { isConfirmDialogOpen } from '../components/ConfirmDialog';
import { TEXT } from '../lib/typography';

const DEFAULT_CHECK = (
  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden className="relative"><path d="M2.5 6.5l2.5 2.5 4.5-5.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

const WIDE_QUERY = '(min-width: 640px)';
function subscribeWide(cb: () => void) {
  const mq = window.matchMedia(WIDE_QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}
/** 画面幅 640px 以上なら true（開いている間のリサイズにも追従）。 */
function useIsWide(): boolean {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches, () => false);
}

export interface AddWidgetCandidate {
  id: string;
  title: string;
  description?: string;
  /** true なら選べない（Plus 未契約など）。 */
  disabled?: boolean;
  /** 追加済み。押せないが見本は見えたまま、チェックと「追加済み」を出す（disabled より優先）。 */
  added?: boolean;
  /** 小さな見本の種類（未指定は 'stats'）。 */
  preview?: WidgetPreview;
  /** 候補に付ける小さなバッジ（例: 「Plus」）。 */
  badge?: string;
  /** true なら「おすすめ」の小さなタグを付ける。 */
  recommended?: boolean;
}

export interface AddWidgetSheetProps {
  open: boolean;
  candidates: AddWidgetCandidate[];
  onPick: (id: string) => void;
  onClose: () => void;
  /** シート本体のクラス（ガラス・角丸・背景）。 */
  sheetClassName: string;
  /** PC 幅（640px 以上）の中央モーダル本体のクラス（角丸・背景・影）。既定は角丸・白背景・影。 */
  modalClassName?: string;
  /** 候補ボタンのクラス。 */
  candidateClassName: string;
  scrimClassName?: string;
  /**
   * true なら複数選択モード: 押すと選択が切り替わり（aria-pressed）、「追加する」でまとめて onPickMany を呼ぶ。
   * disabled の候補は選べない。省略（false）は従来どおり、押した 1 つを onPick で追加して閉じる前提。
   */
  multiple?: boolean;
  onPickMany?: (ids: string[]) => void;
  /** 見出し（既定: 複数選択は「ウィジェットを選ぶ」、1 つ追加は「ウィジェットを追加」）。 */
  title?: string;
  /** 見出しの下の説明（複数選択のときの既定あり）。 */
  hint?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** 複数選択のフッターのボタン（やめる）。 */
  footerButtonClassName?: string;
  /** 複数選択のフッターの主ボタン（追加する）。 */
  footerPrimaryClassName?: string;
  /** 複数選択のフッター（スクロール中も下に貼り付く）の背景。シートと同じ色を渡す（候補が透けないように）。 */
  footerClassName?: string;
  /** 選択中の候補に足すクラス。 */
  selectedClassName?: string;
  /** 閉じ方。'x'（既定）= PC 幅の右上に ×、フッターは複数選択のときだけ。'later' = × なし、どちらの形でも下に cancelLabel。 */
  closeStyle?: 'x' | 'later';
  /** 「追加済み」の前に出すチェック（既定は細い線のチェック。11px）。 */
  addedIcon?: ReactNode;
}

export function AddWidgetSheet({
  open,
  candidates,
  onPick,
  onClose,
  sheetClassName,
  modalClassName = 'rounded-2xl bg-white shadow-2xl',
  candidateClassName,
  scrimClassName = 'bg-black/35',
  multiple = false,
  onPickMany,
  title,
  hint,
  confirmLabel = '追加する',
  cancelLabel = 'やめる',
  footerButtonClassName = `rounded-full border border-current px-4 py-2 ${TEXT.body} font-medium`,
  footerPrimaryClassName = `rounded-full bg-current px-4 py-2 ${TEXT.body} font-medium`,
  selectedClassName = 'ring-2 ring-current',
  footerClassName = '',
  closeStyle = 'x',
  addedIcon = DEFAULT_CHECK,
}: AddWidgetSheetProps) {
  const isWide = useIsWide();
  const [selected, setSelected] = useState<string[]>([]);
  // 開くたびに選択を空に戻す。
  useEffect(() => {
    if (open) setSelected([]); // eslint-disable-line react-hooks/set-state-in-effect
  }, [open]);
  const confirm = () => {
    const ids = confirmedSelection(selected, candidates);
    if (ids.length === 0) return;
    onPickMany?.(ids);
  };

  const dialogRef = useRef<HTMLDivElement | null>(null);
  // 開いたらシートへ focus し、閉じたら開く前の要素（開いたボタン）へ戻す。
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    return () => {
      if (opener && opener.isConnected) opener.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      // 確認ダイアログ（useConfirm など）が前面にあるときのキーは確認側が受ける（Tab の閉じ込めも含む）。
      if (isConfirmDialogOpen()) return;
      if (e.key === 'Tab') {
        // Tab をシートの中に閉じ込める。
        const root = dialogRef.current;
        if (!root) return;
        const items = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'));
        if (items.length === 0) { e.preventDefault(); root.focus(); return; }
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === root || !root.contains(active))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (active === last || !root.contains(active))) { e.preventDefault(); first.focus(); }
        return;
      }
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;
  const heading = title ?? (multiple ? 'ウィジェットを選ぶ' : 'ウィジェットを追加');
  const allAdded = candidates.every((c) => c.added);

  const body: ReactNode = allAdded ? (
    <p className={`mb-3 ${TEXT.label} opacity-60`}>すべてのウィジェットを表示中です。</p>
  ) : null;
  const grid: ReactNode = candidates.length === 0 ? body : (
    <>
      {allAdded ? body : null}
      <div className={`grid gap-2.5 ${isWide ? 'grid-cols-3' : 'grid-cols-[repeat(auto-fill,minmax(150px,1fr))]'}`}>
        {candidates.map((c) => {
          const locked = c.disabled || c.added;
          const dim = !!c.disabled && !c.added;
          const isSel = multiple && !locked && selected.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              disabled={locked}
              aria-disabled={locked || undefined}
              aria-pressed={multiple && !locked ? isSel : undefined}
              onClick={() => {
                if (locked) return;
                if (multiple) setSelected((cur) => toggleSelected(cur, candidates, c.id));
                else onPick(c.id);
              }}
              className={`relative flex flex-col items-stretch justify-start text-left ${c.added ? 'cursor-default' : c.disabled ? 'cursor-not-allowed' : ''} ${isSel ? selectedClassName : ''} ${candidateClassName}`}
            >
              {/* 見本と文字。Plus ロックのときだけ薄くする（追加済みは薄くしない）。 */}
              <div className={dim ? 'opacity-50' : undefined}><WidgetPreviewArt kind={c.preview ?? 'stats'} /></div>
              <div className={dim ? 'opacity-50' : undefined}>
                <b className={`mb-1 flex items-start justify-between gap-2 ${TEXT.body}`}>
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1">
                    <span className="min-w-0 break-words">{locked || multiple ? '' : '＋ '}{c.title}</span>
                    {c.badge ? <span className={`rounded-full border border-current px-1.5 py-px ${TEXT.meta} font-semibold opacity-70`}>{c.badge}</span> : null}
                    {c.recommended && !c.disabled && !c.added ? <span className={`rounded-full border border-current px-1.5 py-px ${TEXT.meta} font-semibold opacity-70`}>おすすめ</span> : null}
                  </span>
                  {c.added ? (
                    <span className={`relative inline-flex shrink-0 items-center gap-1 overflow-hidden whitespace-nowrap rounded-full px-2 py-0.5 ${TEXT.meta} font-semibold`}>
                      <span aria-hidden className="absolute inset-0 bg-current opacity-10" />
                      {addedIcon}
                      追加済み
                    </span>
                  ) : null}
                </b>
                {c.description ? <small className={`${TEXT.note} opacity-60`}>{c.description}</small> : null}
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
  const hintEl = multiple ? (
    <p className={`mb-3 ${TEXT.label} opacity-60`}>{hint ?? '押して選び、「追加する」で並べます。あとから「編集」でいつでも変えられます。'}</p>
  ) : null;
  const confirmDisabled = confirmedSelection(selected, candidates).length === 0;
  const later = closeStyle === 'later';
  // 'later' は 1 つ選ぶ形でも閉じるボタンを置く（× が無いので、外を押す・Esc のほかに見える閉じ方を残す）。
  const footerButtons = later || multiple ? (
    <>
      <button type="button" onClick={onClose} className={footerButtonClassName}>{cancelLabel}</button>
      {multiple ? <button type="button" onClick={confirm} disabled={confirmDisabled} className={`${footerPrimaryClassName} disabled:opacity-50`}>{confirmLabel}</button> : null}
    </>
  ) : null;

  if (isWide) {
    return createPortal(
      <>
        <div className={`fixed inset-0 z-40 ${scrimClassName}`} onClick={onClose} aria-hidden />
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={heading}
          tabIndex={-1}
          className={`fixed left-1/2 top-1/2 z-[41] flex h-[min(640px,80vh)] w-[min(768px,calc(100%-32px))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden outline-none ${modalClassName}`}
        >
          <div className={`flex shrink-0 ${later ? 'items-start' : 'items-center'} justify-between gap-3 px-5 pb-2 pt-4`}>
            <div>
              <h4 className={`${TEXT.item} font-semibold`}>{heading}</h4>
            </div>
            {later ? null : (
              <button type="button" onClick={onClose} aria-label="閉じる" className="rounded-full p-1.5 opacity-60 hover:opacity-100">
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden><path d="M3.5 3.5l9 9m0-9l-9 9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </button>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-auto px-5 pb-4">
            {hintEl}
            {grid}
          </div>
          {footerButtons ? <div className={`flex shrink-0 justify-end gap-2 px-5 py-3 ${footerClassName}`}>{footerButtons}</div> : null}
        </div>
      </>,
      document.body,
    );
  }

  return createPortal(
    <>
      <div className={`fixed inset-0 z-40 ${scrimClassName}`} onClick={onClose} aria-hidden />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        tabIndex={-1}
        className={`fixed bottom-0 left-1/2 z-[41] max-h-[70vh] w-[min(560px,100%)] -translate-x-1/2 overflow-auto outline-none px-4 pb-[calc(20px+env(safe-area-inset-bottom,0px))] pt-2.5 ${sheetClassName}`}
      >
        <div className="mx-auto mb-2.5 mt-1 h-[5px] w-10 rounded-[3px] bg-current opacity-20" />
        <h4 className={`${multiple ? 'mb-1' : 'mb-2.5'} ${TEXT.item} font-semibold`}>{heading}</h4>
        {hintEl}
        {grid}
        {footerButtons ? <div className={`sticky bottom-0 -mx-4 mt-3.5 flex justify-end gap-2 px-4 py-2 ${footerClassName}`}>{footerButtons}</div> : null}
      </div>
    </>,
    document.body,
  );
}
