'use client';
// 画面を変えたときに「〇〇はここに移りました」と移動先を指す吹き出し。
//
// - 変更前から使っている人に、その画面を初めて開いたとき 1 回だけ出す（出した時点で「見た」と記録する）。
//   変更から days 日（既定 30 日）を過ぎたら、消し忘れても出ない。
// - 周りを暗くして対象だけ明るく見せる。「わかりました」・暗い所・Esc で消える。
//   明るい所（対象）はそのまま押せて、押しても消える。
// - 同時に出すのは 1 つだけ。
// - 見た記録とアカウント作成日はアプリが持つ（seenState。null の間＝まだ分からない間は出さない）。
// - 見直すときは requestChangeCallout(id)。次に対象が画面に出たとき、見た後・期限後でももう一度出す。
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { placeAnchoredCard, useAnchorRect } from './anchored-card';
import { Button } from './Button';
import { useEscapeDismiss } from './Modal';

export interface UiChange {
  /** 見た記録のキー。 */
  id: string;
  /** 1 行。「〇〇は、ここに移りました」。 */
  title: string;
  /** 2 行まで。いまの操作のしかた。 */
  body: ReactNode;
  /** 指す対象の CSS セレクタ（例: '[data-change="attachment-tabs"]'）。 */
  target: string;
  /** 本番に出した日時（ISO）。これより前に作られたアカウントにだけ出す。 */
  changedAt: string;
  /** 出しておく日数。既定 30。 */
  days?: number;
}

export interface ChangeCalloutSeenState {
  /** アカウントの作成日時（ISO）。分からなければ null（出さない）。 */
  createdAt: string | null | undefined;
  /** 見た変更の id。 */
  seen: readonly string[];
}

const DEFAULT_DAYS = 30;
const DAY_MS = 86_400_000;

/** 期限内（変更から days 日以内）か。 */
export function isRecentUiChange(change: Pick<UiChange, 'changedAt' | 'days'>, now: Date): boolean {
  const end = new Date(change.changedAt).getTime() + (change.days ?? DEFAULT_DAYS) * DAY_MS;
  return now.getTime() < end;
}

/** 自動で出すか: 期限内・変更前からのアカウント・まだ見ていない、の全部。 */
export function shouldShowChangeCallout(
  change: Pick<UiChange, 'id' | 'changedAt' | 'days'>,
  state: ChangeCalloutSeenState | null | undefined,
  now: Date,
): boolean {
  if (!state?.createdAt || !isRecentUiChange(change, now)) return false;
  const created = new Date(state.createdAt).getTime();
  if (!(created < new Date(change.changedAt).getTime())) return false;
  return !state.seen.includes(change.id);
}

const replayRequested = new Set<string>();
const replayListeners = new Set<() => void>();
let openId: string | null = null;

/** 「もう一度見る」。次に対象が画面に出たとき（出ていれば今）、もう一度出す。 */
export function requestChangeCallout(id: string): void {
  replayRequested.add(id);
  replayListeners.forEach((l) => l());
}

const CARD_W = 300;
const PAD = 4; // 明るく残す範囲を対象より広げる幅
const DIM = '0 0 0 2px #fff, 0 0 0 9999px rgba(15, 23, 42, 0.55)';

export function ChangeCallout({ change, seenState, onSeen, active = true }: {
  change: UiChange;
  seenState: ChangeCalloutSeenState | null;
  /** 出したときに 1 度だけ呼ばれる（見た記録用）。 */
  onSeen: (id: string) => void;
  active?: boolean;
}) {
  const { id, target } = change;
  const [now] = useState(() => new Date());
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false); // この表示の間に一度出したか（記録の反映を待たずに二度目を止める）
  const [tick, setTick] = useState(0);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [cardH, setCardH] = useState(0);

  useEffect(() => {
    const bump = () => setTick((n) => n + 1);
    replayListeners.add(bump);
    return () => { replayListeners.delete(bump); };
  }, []);

  const wanted = active && (open || replayRequested.has(id) || (!shown && shouldShowChangeCallout(change, seenState, now)));
  const rect = useAnchorRect(target, wanted, 'nearest');
  const ready = wanted && rect !== null;

  const onSeenRef = useRef(onSeen);
  useEffect(() => { onSeenRef.current = onSeen; }, [onSeen]);

  // 対象が見つかったら開く。開いている間に対象が消えたら閉じる。
  useEffect(() => {
    if (ready && !open && openId === null) {
      openId = id;
      replayRequested.delete(id);
      setOpen(true);
      setShown(true);
      onSeenRef.current(id);
    } else if (!ready && open) {
      setOpen(false);
    }
  }, [ready, open, id, tick]);
  useEffect(() => {
    if (!open) return;
    return () => {
      if (openId === id) openId = null;
      replayListeners.forEach((l) => l()); // 待っていた別の吹き出しに順番を渡す
    };
  }, [open, id]);

  const close = () => setOpen(false);
  useEscapeDismiss(open, close);

  // 対象を押したら、その操作を通したうえで消す。
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest(target)) setOpen(false);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [open, target]);

  useLayoutEffect(() => {
    if (open) setCardH(cardRef.current?.offsetHeight ?? 0);
  }, [open, rect, change]);

  if (!open || !rect) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(CARD_W, vw - 24);
  const pos = placeAnchoredCard(rect, { width, height: cardH || 140 }, { width: vw, height: vh }, 14);
  // 矢印は対象の中央。横に長い対象では左寄りを指す。
  const arrowLeft = Math.min(Math.max(rect.left + Math.min(rect.width / 2, 60) - pos.left - 6, 14), width - 26);
  const hole = { left: rect.left - PAD, top: rect.top - PAD, right: rect.right + PAD, bottom: rect.bottom + PAD };
  const holeH = hole.bottom - hole.top;
  // 対象のまわり 4 枚の見えない板。暗い所を押したら、下の画面には触れずに消すだけにする。
  const shields = [
    { left: 0, top: 0, right: 0, height: Math.max(0, hole.top) },
    { left: 0, top: hole.bottom, right: 0, bottom: 0 },
    { left: 0, top: hole.top, width: Math.max(0, hole.left), height: holeH },
    { left: hole.right, top: hole.top, right: 0, height: holeH },
  ];

  return createPortal(
    <div
      className="print:hidden"
      data-change-callout={id}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div
        aria-hidden
        className="pointer-events-none fixed z-[1101] rounded-[10px]"
        style={{ left: hole.left, top: hole.top, width: hole.right - hole.left, height: holeH, boxShadow: DIM }}
      />
      {shields.map((style, i) => (
        <div key={i} aria-hidden data-change-callout-shield="" className="fixed z-[1101]" style={style} onClick={close} />
      ))}
      <div
        ref={cardRef}
        role="dialog"
        aria-label={change.title}
        aria-live="polite"
        className="fixed z-[1102] rounded-xl bg-[rgb(var(--surface))] p-4 text-[rgb(var(--ink))] shadow-xl"
        style={{ left: pos.left, top: pos.top, width }}
      >
        {pos.side !== 'over' && (
          <span
            aria-hidden
            className="absolute h-3 w-3 rotate-45 bg-[rgb(var(--surface))]"
            style={{ left: arrowLeft, ...(pos.side === 'below' ? { top: -6 } : { bottom: -6 }) }}
          />
        )}
        <p className="text-[14px] font-semibold leading-[22px]">{change.title}</p>
        <div className="mt-1 text-[13px] leading-5 text-[rgb(var(--ink-muted))]">{change.body}</div>
        <div className="mt-2.5 flex justify-end">
          <Button variant="primary" size="sm" onClick={close}>わかりました</Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
