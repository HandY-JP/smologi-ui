'use client';
// 商品ラベル（FBA）の印刷ダイアログ。Smologi（倉庫の管理画面）と Seller（納品プランのラベル工程）で共通。
// 大きさは固定（状態・商品数・枚数で変えない）。
//
// ふだんは「ラベル用紙」と「印刷を始める位置」だけを見る。並び順・印字項目・微調整は ⚙ の中。
// 右のシート図のマスを押すと、そこから印刷を始める。斜線のマスは使用済みとして空ける。
// 中身の取得・PDF 作成・既定の保存・印刷の実行はアプリごとに違うので adapter で受ける（ProductLabelDialogAdapter）。
// 計算部分は ../dialog-model.ts。
import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { HandyPortalLoader } from '../../components/HandyPortalLoader';
import { LabelFace, useLabelFaces } from './LabelFaceImage';
import { InlineActionSpinner } from './parts';
import { ProductLabelDefaultModal, type LabelModalProps } from './default-modal';
import type { FaceSource } from './face-render';
import { useDismiss as defaultUseDismiss } from '../../components/Modal';
import {
  cellLabels,
  type CellLabel,
  hasExtraOmitted,
  totalCount,
  type PreviewTarget,
} from '../dialog-model';
import {
  DEFAULT_PRODUCT_LABEL_SETTINGS,
  trimExtras,
  withSheet,
  type ProductLabelPrintSettings,
} from '../settings';
import { sheetCapabilities } from '../label-layout';
import { labelExtraName } from '../text';
import {
  clampStart,
  getSheet,
  groupedSheets,
  summarizeLabels,
  type SheetDef,
} from '../sheets';
import { field, GearPopover, SettingsBody, SheetPage, TargetRows } from './print-dialog-parts';

/** 開いた時点で分かっている設定と対象の中身。 */
export interface LabelContext {
  settings: ProductLabelPrintSettings;
  preview: PreviewTarget[];
}

/** 隠し iframe からの印刷を試した結果。失敗したときは、新しいタブで開いたかどうかで案内文を変える。 */
export type LabelPrintOutcome = { ok: true } | { ok: false; message: (openedInNewTab: boolean) => string };

/** アプリが用意するもの。同じ対象には同じ adapter（identity）を渡す（変わると取り直す）。 */
export interface ProductLabelDialogAdapter {
  /** 取得済みの設定と中身があれば同期で返す（あれば取り直さずにすぐ開く）。 */
  peekContext?: () => LabelContext | null;
  /** 既定の設定と、対象の中身を取る。失敗は例外（メッセージは利用者向けの日本語）。 */
  loadContext: () => Promise<LabelContext>;
  /** PDF を作る（start は 1 始まり。ロール紙は 1）。失敗は例外（メッセージは利用者向けの日本語）。 */
  createPdf: (input: { settings: ProductLabelPrintSettings; start: number }) => Promise<Blob>;
  /** 今の設定を既定として保存する。失敗は例外（メッセージは利用者向けの日本語）。 */
  saveDefault: (settings: ProductLabelPrintSettings) => Promise<void>;
  /** 見本（印刷と同じ PDF を画像にしたもの）の取り方。 */
  faces: FaceSource;
  /** PDF の印刷。 */
  printer: {
    /** 隠し iframe で印刷せず、最初から新しいタブで開くべきブラウザか。 */
    prefersPdfTab: () => boolean;
    print: (blob: Blob, opts: { pageCount?: number }) => Promise<LabelPrintOutcome>;
  };
}

/** 画面の文言のうち、アプリごとに言い方が変わるもの。 */
export interface ProductLabelDialogCopy {
  /** 開いたあとに作り直せない対象が見つかったときの案内（印刷は止める）。 */
  ungeneratable?: string;
}

const DEFAULT_COPY: Required<ProductLabelDialogCopy> = {
  ungeneratable: 'この内容では商品ラベルを作り直せません。今は画面を閉じ、Amazon のラベルをそのまま印刷してください。',
};

/** モーダルの差し替え（アプリが自前の Modal を使っているとき）。既定は共通パッケージの Modal。 */
export interface ProductLabelDialogModal {
  Modal: ComponentType<LabelModalProps>;
  useDismiss: typeof defaultUseDismiss;
}

const DEFAULT_MODAL: ProductLabelDialogModal = { Modal: ProductLabelDefaultModal, useDismiss: defaultUseDismiss };

/** これを超える枚数は PDF 作成に時間がかかる旨を出す。 */
const HEAVY_LABEL_COUNT = 1000;

export function ProductLabelPrintDialog({
  adapter,
  initialSheet,
  onClose,
  modal = DEFAULT_MODAL,
  copy,
}: {
  adapter: ProductLabelDialogAdapter;
  /** この印刷だけに選んだ用紙。あれば保存済みの既定の代わりに最初に選ぶ（既定は保存しない）。 */
  initialSheet?: string;
  onClose: () => void;
  modal?: ProductLabelDialogModal;
  copy?: ProductLabelDialogCopy;
}) {
  const { Modal, useDismiss } = modal;
  const text = { ...DEFAULT_COPY, ...copy };
  const applyInitial = useCallback(
    (base: ProductLabelPrintSettings) => (initialSheet ? withSheet(base, initialSheet) : base),
    [initialSheet],
  );
  // 商品ラベル欄が先に取ってある設定と中身があればそれで即座に開く。無ければ取りに行く。
  const [settings, setSettings] = useState<ProductLabelPrintSettings>(() => applyInitial(adapter.peekContext?.()?.settings ?? DEFAULT_PRODUCT_LABEL_SETTINGS));
  const [preview, setPreview] = useState<PreviewTarget[] | null>(() => adapter.peekContext?.()?.preview ?? null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [start, setStart] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [popOpen, setPopOpen] = useState(false);
  const [view, setView] = useState<'sheet' | 'label'>('sheet');
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<string | null>(null);

  // 既定の設定と、対象の中身（商品・枚数・自前生成できるか）を取る（取得済みなら即座に返る）。
  useEffect(() => {
    let cancelled = false;
    adapter.loadContext()
      .then((ctx) => {
        if (cancelled) return;
        setSettings(applyInitial(ctx.settings));
        setPreview(ctx.preview);
      })
      .catch((e) => {
        if (!cancelled) setLoadError(e instanceof Error && e.message ? e.message : '印刷する内容を読み込めませんでした。');
      });
    return () => { cancelled = true; };
    // adapter は対象ごとに同じものを渡す（applyInitial は初回の用紙だけの話なので取り直しの条件にしない）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adapter]);

  const sheet: SheetDef = getSheet(settings.sheet) ?? getSheet(DEFAULT_PRODUCT_LABEL_SETTINGS.sheet)!;
  const caps = useMemo(() => sheetCapabilities(sheet), [sheet]);
  const isRoll = sheet.kind === 'roll';
  const anyGenerate = (preview ?? []).some((t) => t.mode === 'generate');
  // 開けるのは全部生成できる出荷だけ（カードが判定する）。画面を開いたまま内容が変わった等で生成できない対象があれば、印刷させない。
  const hasUngeneratable = preview !== null && preview.some((t) => t.mode !== 'generate');

  const countOpts = useMemo(
    () => ({ expirySticker: settings.expirySticker && anyGenerate }),
    [settings.expirySticker, anyGenerate],
  );
  const total = useMemo(() => (preview ? totalCount(preview, countOpts) : null), [preview, countOpts]);
  const effectiveStart = clampStart(sheet, start);
  const summary = total !== null ? summarizeLabels(sheet, effectiveStart, total) : null;
  const faces = useLabelFaces(preview, settings, adapter.faces);

  const patch = useCallback((next: Partial<ProductLabelPrintSettings>) => {
    setSettings((s) => ({ ...s, ...next }));
    setSaveState('idle');
  }, []);

  // 用紙を変えたとき、その用紙で選べない追加項目・画像を外す（後から選んだものから）。外したことは 1 度だけ知らせる。
  const changeSheet = (id: string) => {
    const next = getSheet(id);
    if (!next) return;
    const caps = sheetCapabilities(next);
    const { kept, removed } = trimExtras(settings.extra, caps.maxExtras);
    const dropImage = settings.image && !caps.image;
    patch({ sheet: id, extra: kept, image: settings.image && caps.image });
    setStart(1);
    const dropped = [...removed.map(labelExtraName), ...(dropImage ? ['商品画像'] : [])];
    if (dropped.length === 0) setLimitNotice(null);
    else if (caps.maxExtras === 0) setLimitNotice(`この用紙では追加項目や画像を選べないため、${dropped.join('・')}を外しました`);
    else setLimitNotice(`この用紙では${caps.maxExtras}つまでのため、${dropped.join('・')}を外しました`);
  };

  const hasExpiryItems = (preview ?? []).some((t) => t.mode === 'generate' && t.items.some((i) => i.expiration));

  /**
   * mode 'print': 隠し iframe で印刷（Safari・PDF ビューア無効のブラウザは最初から新しいタブで開く）。
   * mode 'tab': 新しいタブで PDF を開くだけ。
   * 新しいタブはクリックの中で空タブを先に開き、PDF ができたら URL を入れる（ポップアップブロック回避）。
   */
  const doPrint = async (mode: 'print' | 'tab' = 'print') => {
    if (busy || !preview) return;
    const toTab = mode === 'tab' || adapter.printer.prefersPdfTab();
    const tabWindow = toTab ? window.open('', '_blank') : null;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const blob = await adapter.createPdf({ settings, start: isRoll ? 1 : effectiveStart });
      if (toTab) {
        const url = URL.createObjectURL(blob);
        if (tabWindow && !tabWindow.closed) {
          tabWindow.location.href = url;
          setTimeout(() => URL.revokeObjectURL(url), 10 * 60_000);
          setNotice('PDF を新しいタブで開きました。開いたタブから印刷してください。');
        } else {
          URL.revokeObjectURL(url);
          setNotice('新しいタブを開けませんでした。ブラウザのポップアップを許可してもう一度お試しください。');
        }
        return;
      }
      const printed = await adapter.printer.print(blob, { pageCount: summary?.pages });
      if (!printed.ok) {
        const url = URL.createObjectURL(blob);
        const opened = window.open(url, '_blank');
        if (opened) setTimeout(() => URL.revokeObjectURL(url), 60_000);
        else URL.revokeObjectURL(url);
        setNotice(printed.message(Boolean(opened)));
      }
    } catch (e) {
      tabWindow?.close();
      setError(e instanceof Error ? e.message : 'ラベルの PDF を作れませんでした。');
    } finally {
      setBusy(false);
    }
  };

  const saveDefault = async () => {
    setSaveState('saving');
    setError(null);
    try {
      await adapter.saveDefault(settings);
      setSaveState('saved');
    } catch (e) {
      setSaveState('idle');
      setError(e instanceof Error ? e.message : '既定を保存できませんでした。');
    }
  };

  const ratio = sheet.pageW / sheet.pageH;
  const pages = summary?.pages ?? 1;
  const pageIdx = Math.min(page, Math.max(pages - 1, 0));
  const viewMode: 'sheet' | 'label' = isRoll ? 'label' : view;
  const canPrint = !(busy || hasUngeneratable || (summary !== null && summary.labels === 0));
  const faceOpts = useMemo(
    () => ({ sheetId: sheet.id, labelW: sheet.labelW, labelH: sheet.labelH, image: settings.image, extra: settings.extra }),
    [sheet.id, sheet.labelW, sheet.labelH, settings.image, settings.extra],
  );
  const selectedLabel = useMemo((): CellLabel | null => {
    if (!preview) return null;
    const first = preview.flatMap((t, ti) => (t.mode === 'generate' ? t.items.map((_, ii) => `${ti}:${ii}`) : []))[0];
    const key = sel ?? first;
    if (!key) return null;
    const [ti, ii] = key.split(':').map(Number);
    const t = preview[ti];
    const item = t?.items[ii];
    if (!t || !item) return null;
    const one = cellLabels([{ ...t, items: [{ ...item, quantity: 1 }] }], { expirySticker: false }, 1)[0];
    return one ? { ...one, faceRef: { targetIndex: ti, itemIndex: ii } } : null;
  }, [preview, sel]);
  const selectedKey = sel ?? (preview ?? []).flatMap((t, ti) => (t.mode === 'generate' ? t.items.map((_, ii) => `${ti}:${ii}`) : []))[0] ?? null;

  const summaryText = summary
    ? (isRoll
      ? `ラベル ${summary.labels.toLocaleString()} 枚（ロール紙）`
      : `ラベル ${summary.labels.toLocaleString()} 枚 ・ 用紙 ${summary.pages.toLocaleString()} 枚 ・ 余り ${summary.leftover} 面`)
    : null;

  const segBtn = (active: boolean) => `h-8 rounded-full px-3.5 text-[14px] leading-[22px] font-semibold transition-colors ${active ? 'bg-[var(--sb-accent-bg)] text-on-accent' : 'text-ink-muted hover:text-ink'}`;

  return (
    <Modal
      compactHeader
      open
      onClose={onClose}
      title="商品ラベルを印刷"
      headerAside={preview ? summaryText : null}
      headerRight={preview && !isRoll ? (
        <div className="flex items-center gap-0.5 rounded-full border border-line-strong bg-surface p-0.5" role="group" aria-label="表示の切り替え">
          <button type="button" aria-pressed={viewMode === 'sheet'} onClick={() => setView('sheet')} className={segBtn(viewMode === 'sheet')}>用紙全体</button>
          <button type="button" aria-pressed={viewMode === 'label'} onClick={() => setView('label')} className={segBtn(viewMode === 'label')}>ラベル</button>
        </div>
      ) : null}
      showCloseButton={false}
      size="4xl"
      ariaLabel="商品ラベルを印刷"
      panelClassName="!max-w-[1180px] md:h-[min(800px,90dvh)]"
      panelMaxHeightClassName="max-h-[90dvh]"
      bodyClassName="p-0"
    >
      {loadError ? (
        <p className="m-5 rounded-md border border-danger-ink/15 bg-danger-soft px-3 py-2 text-[14px] leading-[22px] text-danger-ink">{loadError}</p>
      ) : !preview ? (
        <div className="py-16"><HandyPortalLoader variant="inline" /></div>
      ) : (
        <div className="grid md:h-full md:min-h-0 md:grid-cols-[380px_1fr]">
          <div className="flex min-w-0 flex-col gap-4 border-b border-line p-5 md:min-h-0 md:border-b-0 md:border-r">
            <div className="flex shrink-0 flex-col gap-1.5">
              <label htmlFor="pl-sheet" className="text-[14px] leading-[22px] text-ink-muted">ラベル用紙</label>
              <div className="flex gap-2">
                <select
                  id="pl-sheet"
                  className={`${field} min-w-0 flex-1`}
                  value={settings.sheet}
                  onChange={(e) => changeSheet(e.target.value)}
                >
                  {groupedSheets().map((g) => (
                    <optgroup key={g.group} label={g.label}>
                      {g.sheets.map((s) => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <GearPopover open={popOpen} onOpenChange={setPopOpen} useDismiss={useDismiss}>
                  <SettingsBody
                    settings={settings}
                    patch={patch}
                    caps={caps}
                    limitNotice={limitNotice}
                    onClearNotice={() => setLimitNotice(null)}
                    hasExpiryItems={hasExpiryItems}
                    saveState={saveState}
                    onSave={() => { void saveDefault(); }}
                  />
                </GearPopover>
              </div>
              {hasExtraOmitted(preview ?? [], sheet, { image: settings.image, extra: settings.extra }) && (
                <p className="text-[12px] leading-[18px] text-warning-ink">この用紙では追加項目が入りきらない商品があります（その商品は入らない項目を省略して印刷します）。</p>
              )}
              {limitNotice && <p className="text-[12px] leading-[18px] text-warning-ink">{limitNotice}</p>}
            </div>

            {!isRoll && (
              <div className="flex shrink-0 flex-col gap-1.5">
                <label htmlFor="pl-start" className="text-[14px] leading-[22px] text-ink-muted">印刷を始める位置</label>
                <div className="flex items-stretch">
                  <button type="button" aria-label="1つ前" onClick={() => setStart(clampStart(sheet, effectiveStart - 1))} className="h-11 w-11 rounded-l-lg border border-line-strong bg-surface text-[18px] leading-[26px] text-ink hover:bg-surface-subtle">−</button>
                  <input
                    id="pl-start"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={sheet.faces}
                    value={effectiveStart}
                    onChange={(e) => setStart(clampStart(sheet, Number(e.target.value)))}
                    className="h-11 w-20 border-y border-line-strong bg-surface px-2 text-center text-[15px] leading-[22px] tabular-nums text-ink focus:outline focus:outline-2 focus:outline-[var(--sb-accent-bg)]"
                  />
                  <button type="button" aria-label="1つ後" onClick={() => setStart(clampStart(sheet, effectiveStart + 1))} className="h-11 w-11 rounded-r-lg border border-line-strong bg-surface text-[18px] leading-[26px] text-ink hover:bg-surface-subtle">＋</button>
                  <span className="ml-3 self-center text-[14px] leading-[22px] text-ink-muted">/ {sheet.faces}</span>
                </div>
              </div>
            )}

            <div className="flex min-h-0 flex-col gap-1.5">
              <span className="shrink-0 text-[14px] leading-[22px] text-ink-muted">商品（{preview.reduce((n, t) => n + (t.mode === 'generate' ? t.items.length : 1), 0)}品目）</span>
              <div className="max-h-48 min-h-0 overflow-y-auto overscroll-contain rounded-lg border border-line md:max-h-none">
                {preview.map((t, ti) => (
                  <TargetRows
                    key={`${t.shipmentId}\n${t.attachmentUrl}`}
                    target={t}
                    targetIndex={ti}
                    multiple={preview.length > 1}
                    selectedKey={selectedKey}
                    onSelect={(key) => { setSel(key); setView('label'); }}
                  />
                ))}
              </div>
            </div>

            {error && <p className="shrink-0 rounded-md border border-danger-ink/15 bg-danger-soft px-3 py-2 text-[12px] leading-[18px] text-danger-ink">{error}</p>}
            {hasUngeneratable && (
              <p className="shrink-0 rounded-md border border-warning-ink/15 bg-warning-soft px-3 py-2 text-[12px] leading-[18px] text-warning-ink">
                {text.ungeneratable}
              </p>
            )}
            {notice && <p className="shrink-0 rounded-md border border-warning-ink/15 bg-warning-soft px-3 py-2 text-[12px] leading-[18px] text-warning-ink">{notice}</p>}
            {summary === null && <p className="shrink-0 text-[14px] leading-[22px] text-ink-muted">枚数を数えられませんでした。</p>}

            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={onClose} className="inline-flex h-11 items-center justify-center rounded-full border border-line-strong bg-surface px-5 text-[15px] leading-[22px] font-semibold text-ink transition-colors hover:bg-surface-subtle">
                あとで
              </button>
              <button
                type="button"
                onClick={() => { void doPrint(); }}
                disabled={!canPrint}
                className="inline-flex h-11 min-w-0 flex-1 items-center justify-center rounded-full bg-[var(--sb-accent-bg)] px-4 text-[15px] leading-[22px] font-semibold text-on-accent shadow-sm transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? <><InlineActionSpinner className="mr-2" />PDF を作成中…</> : isRoll ? '印刷' : 'この位置で印刷'}
              </button>
            </div>
            <div className="flex shrink-0 flex-col gap-1">
              {summary !== null && summary.labels > HEAVY_LABEL_COUNT && (
                <p className="text-[12px] leading-[18px] text-ink-muted">枚数が多いため時間がかかります。</p>
              )}
              <p className="text-[12px] leading-[18px] text-ink-muted">
                {isRoll
                  ? `プリンターの用紙サイズを ${sheet.pageW}×${sheet.pageH}mm に合わせ、倍率は 100% にしてください。`
                  : '印刷画面で倍率は 100%（実際のサイズ）にしてください。'}
                {' '}
                <button
                  type="button"
                  onClick={() => { void doPrint('tab'); }}
                  disabled={!canPrint}
                  className="underline hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                >
                  新しいタブで PDF を開く
                </button>
              </p>
            </div>
          </div>

          <div className={`relative flex min-w-0 flex-col p-5 md:min-h-0 ${viewMode === 'sheet' && pages > 1 ? 'pb-14' : ''}`}>
            {viewMode === 'sheet' ? (
              <>
                <div className="h-[460px] min-h-0 [container-type:size] md:h-auto md:flex-1">
                  <div className="mx-auto" style={{ width: `min(100cqw, calc(100cqh * ${ratio}))`, aspectRatio: `${sheet.pageW}/${sheet.pageH}` }}>
                    <SheetPage
                      sheet={sheet}
                      settings={settings}
                      start={effectiveStart}
                      onPick={setStart}
                      preview={preview}
                      countOpts={countOpts}
                      total={total}
                      page={pageIdx}
                      faces={faces}
                      faceOpts={faceOpts}
                    />
                  </div>
                </div>
                {pages > 1 && (
                  <div className="pointer-events-none absolute bottom-6 right-6">
                    <div className="app-sticky-glass pointer-events-auto flex items-center gap-1 rounded-full border px-2 py-1 text-[14px] leading-[22px]">
                      <button type="button" aria-label="前の用紙" disabled={pageIdx === 0} onClick={() => setPage(pageIdx - 1)} className="h-8 w-8 rounded-full text-[18px] leading-[26px] text-ink hover:bg-surface-subtle disabled:opacity-35">‹</button>
                      <b className="min-w-[5.5rem] text-center tabular-nums text-ink">{pageIdx + 1} / {pages} 枚目</b>
                      <button type="button" aria-label="次の用紙" disabled={pageIdx >= pages - 1} onClick={() => setPage(pageIdx + 1)} className="h-8 w-8 rounded-full text-[18px] leading-[26px] text-ink hover:bg-surface-subtle disabled:opacity-35">›</button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="h-[460px] min-h-0 [container-type:size] md:h-auto md:flex-1">
                {selectedLabel ? (
                  <div
                    className="mx-auto flex items-center justify-center overflow-hidden rounded-md border border-line bg-[var(--label-paper)] text-[var(--label-ink)] shadow-sm"
                    style={{ width: `min(100cqw, calc(100cqh * ${sheet.labelW / sheet.labelH}))`, aspectRatio: `${sheet.labelW}/${sheet.labelH}`, marginTop: 'max(0px, calc((100cqh - 100cqw * ' + sheet.labelH / sheet.labelW + ') / 2))' }}
                  >
                    <LabelFace label={selectedLabel} faces={faces} options={faceOpts} placeholder="skeleton" />
                  </div>
                ) : (
                  <p className="text-[14px] leading-[22px] text-ink-muted">見本を表示できる商品がありません。</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
