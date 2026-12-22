'use client';

// アプリ連携の案内（v0.43.0）。Seller とスモロジの片方だけを使っている会社に「つなぐとできること」を見せる。
//   AppLinkUpsellCard … 設定・連携の画面に置くカード（図・できること 3 行・ボタン）
//   AppLinkHintLine   … その機能を使う画面の 1 行の案内（useAppLinkHintDismissed で「表示しない」を覚える）
//   AppLinkStartModal … 「始め方」の 3 ステップのポップアップ
//   AppLinkFlow       … Amazon・Seller・スモロジの間を何が流れるかの図（カードの中で使う）
// 文言・出す相手の判定・行き先はアプリ側が渡す。日常の画面なので値段は書かない。

import { useCallback, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { TEXT, WEIGHT } from '../lib/typography';
import { buttonClass } from './Button';
import { CheckIcon } from './Icons';
import { Modal } from './Modal';

/** いま使っているアプリ（図で塗りになる側）。 */
export type AppLinkSelf = 'seller' | 'smologi';

// ───────── 図 ─────────
// 並べ方は画面の幅ではなく図の置き場の幅で決める（サイドバーのある画面でも言葉が切れないように）。
// 580px 以上は横並び、それより狭いときは縦並び。

const NODE_BASE = 'flex shrink-0 flex-col justify-center rounded-lg border-2 px-1.5 py-2 text-center [@container_(min-width:580px)]:w-24';
const NODE_TONE = {
  plain: 'border-transparent bg-surface-muted text-ink',
  self: 'border-transparent bg-accent text-on-accent',
  other: 'border-dashed border-accent bg-surface text-accent-ink',
} as const;

function FlowNode({ name, note, tone }: { name: string; note?: string; tone: keyof typeof NODE_TONE }) {
  return (
    <div className={`${NODE_BASE} ${NODE_TONE[tone]}`} data-tone={tone}>
      <span className={`${TEXT.label} ${WEIGHT.strong}`}>{name}</span>
      {note && <span className={TEXT.meta}>{note}</span>}
    </div>
  );
}

const PIPE_ROW = 'flex items-center gap-1';
const PIPE_RULE = 'hidden h-px min-w-1 flex-1 bg-line-strong [@container_(min-width:580px)]:block';
const ARROW_WIDE = 'hidden shrink-0 text-ink-muted [@container_(min-width:580px)]:inline';
const ARROW_NARROW = 'shrink-0 text-ink-muted [@container_(min-width:580px)]:hidden';

/** 箱と箱の間。forward は右（縦並びでは下）へ、back は左（上）へ流れるもの。 */
function FlowPipe({ forward, back }: { forward: string; back: string }) {
  return (
    <div className={`flex min-w-0 flex-1 flex-wrap justify-center gap-x-5 gap-y-1 px-2 py-2 text-ink [@container_(min-width:580px)]:flex-col [@container_(min-width:580px)]:flex-nowrap [@container_(min-width:580px)]:py-0 ${TEXT.meta}`}>
      <div className={PIPE_ROW}>
        <span className={ARROW_NARROW}>▼</span>
        <span className={PIPE_RULE} />
        <span>{forward}</span>
        <span className={PIPE_RULE} />
        <span className={ARROW_WIDE}>▶</span>
      </div>
      <div className={PIPE_ROW}>
        <span className={ARROW_NARROW}>▲</span>
        <span className={ARROW_WIDE}>◀</span>
        <span className={PIPE_RULE} />
        <span>{back}</span>
        <span className={PIPE_RULE} />
      </div>
    </div>
  );
}

const FLOW_LABEL =
  'Amazon と Seller の間で在庫数と注文・返送が、Seller とスモロジの間で納品・返送の予定と在庫数・原価・送料が行き来します。';

export interface AppLinkFlowProps {
  /** いま使っているアプリ。塗りの箱になり、もう片方は点線の枠になる。 */
  self: AppLinkSelf;
  className?: string;
}

export function AppLinkFlow({ self, className = '' }: AppLinkFlowProps) {
  return (
    <div role="img" aria-label={FLOW_LABEL} className={`[container-type:inline-size] ${className}`}>
      <div className="flex flex-col items-stretch rounded-lg border border-accent/30 bg-surface p-3 [@container_(min-width:580px)]:flex-row">
        <FlowNode name="Amazon" tone="plain" />
        <FlowPipe forward="在庫数" back="注文・返送" />
        <FlowNode name="Seller" note="販売・利益" tone={self === 'seller' ? 'self' : 'other'} />
        <FlowPipe forward="納品・返送の予定" back="在庫数・原価・送料" />
        <FlowNode name="スモロジ" note="倉庫・在庫" tone={self === 'smologi' ? 'self' : 'other'} />
      </div>
    </div>
  );
}

// ───────── カード ─────────

const BADGE_CLASS = `inline-flex shrink-0 items-center whitespace-nowrap rounded bg-accent px-1.5 py-0.5 text-on-accent ${TEXT.meta} ${WEIGHT.strong}`;
const LINK_CLASS = `text-accent-ink underline underline-offset-2 ${TEXT.label} ${WEIGHT.strong}`;

/** 右の下線リンク。移動なら href、その場の操作なら onClick。 */
export type AppLinkSecondary = { label: string; href: string } | { label: string; onClick: () => void };

export interface AppLinkUpsellCardProps {
  /** 相手のアプリの名前（「スモロジ」「Seller」）。 */
  badge: string;
  title: string;
  self: AppLinkSelf;
  /** できること（✓ の行）。3 つを目安に。 */
  points: string[];
  primaryLabel: string;
  onPrimary: () => void;
  /** 省略すると出さない。 */
  secondary?: AppLinkSecondary;
  footnote?: ReactNode;
}

export function AppLinkUpsellCard({ badge, title, self, points, primaryLabel, onPrimary, secondary, footnote }: AppLinkUpsellCardProps) {
  return (
    <div className="max-w-2xl rounded-lg border border-accent/30 bg-accent-soft p-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className={BADGE_CLASS}>{badge}</span>
        <h3 className={`text-accent-ink ${TEXT.item} ${WEIGHT.strong}`}>{title}</h3>
      </div>
      <AppLinkFlow self={self} className="mt-3.5" />
      <ul className="mt-3.5 grid gap-1.5">
        {points.map((point) => (
          <li key={point} className={`flex items-start gap-2 text-accent-ink ${TEXT.body} ${WEIGHT.strong}`}>
            <span className="mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-accent text-on-accent">
              <CheckIcon className="h-3 w-3" strokeWidth={3} />
            </span>
            {point}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" onClick={onPrimary} className={buttonClass({ variant: 'primary' })}>{primaryLabel}</button>
        {secondary && ('href' in secondary
          ? <a href={secondary.href} className={LINK_CLASS}>{secondary.label}</a>
          : <button type="button" onClick={secondary.onClick} className={LINK_CLASS}>{secondary.label}</button>)}
      </div>
      {footnote != null && <div className={`mt-2 text-accent-ink ${TEXT.note}`}>{footnote}</div>}
    </div>
  );
}

// ───────── 1 行の案内 ─────────

export interface AppLinkHintLineProps {
  text: string;
  actionLabel: string;
  onAction: () => void;
  /** 既定「表示しない」。 */
  dismissLabel?: string;
  onDismiss: () => void;
}

export function AppLinkHintLine({ text, actionLabel, onAction, dismissLabel = '表示しない', onDismiss }: AppLinkHintLineProps) {
  return (
    <div className={`flex items-center gap-2 rounded-lg border border-accent/30 bg-accent-soft px-2.5 py-1 text-accent-ink ${TEXT.label}`}>
      <span className="min-w-0 flex-1">{text}</span>
      <button type="button" onClick={onAction} className={`shrink-0 whitespace-nowrap px-1 py-1 ${LINK_CLASS}`}>{actionLabel}</button>
      <button type="button" onClick={onDismiss} className={`shrink-0 whitespace-nowrap px-1 py-1 text-ink-muted hover:text-ink ${TEXT.note}`}>{dismissLabel}</button>
    </div>
  );
}

// 「表示しない」の記録。localStorage に書けない環境でも、開いている間は消えたままにするため手元にも持つ。
const HINT_KEY_PREFIX = 'app-link-hint:';
const dismissedInMemory = new Set<string>();
const hintListeners = new Set<() => void>();

function subscribeHint(listener: () => void): () => void {
  hintListeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    hintListeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function readHintDismissed(storageKey: string): boolean {
  if (dismissedInMemory.has(storageKey)) return true;
  try { return window.localStorage.getItem(storageKey) != null; } catch { return false; }
}

/**
 * 1 行の案内の「表示しない」を端末に覚える（localStorage の `app-link-hint:<key>`）。
 * サーバーでの描画と hydration の間は true（＝出さない）を返し、記録を読めてから出す（ちらつかせない）。
 */
export function useAppLinkHintDismissed(key: string): [dismissed: boolean, dismiss: () => void] {
  const storageKey = `${HINT_KEY_PREFIX}${key}`;
  const dismissed = useSyncExternalStore(subscribeHint, () => readHintDismissed(storageKey), () => true);
  const dismiss = useCallback(() => {
    dismissedInMemory.add(storageKey);
    try { window.localStorage.setItem(storageKey, '1'); } catch { /* 書けなくても、この画面を開いている間は出さない */ }
    hintListeners.forEach((listener) => listener());
  }, [storageKey]);
  return [dismissed, dismiss];
}

// ───────── 始め方のポップアップ ─────────

export interface AppLinkStep {
  title: string;
  description: string;
}

export interface AppLinkStartModalProps {
  open: boolean;
  onClose: () => void;
  badge: string;
  title: string;
  /** 見出しの下の 1 行。 */
  lead: string;
  steps: AppLinkStep[];
  primaryLabel: string;
  /** 別のタブで開く。 */
  primaryHref: string;
  /** 契約の手続きができる人か。false のときはボタンの代わりに cannotStartText を出す。既定 true。 */
  canStart?: boolean;
  /** 既定「管理者のアカウントから始められます」。 */
  cannotStartText?: string;
}

export function AppLinkStartModal({
  open, onClose, badge, title, lead, steps, primaryLabel, primaryHref,
  canStart = true, cannotStartText = '管理者のアカウントから始められます',
}: AppLinkStartModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={<span className="flex flex-wrap items-center gap-2"><span aria-hidden="true" className={BADGE_CLASS}>{badge}</span>{title}</span>}
      subtitle={lead}
      showLaterButton
      footerClassName="flex flex-wrap items-center justify-end gap-2"
      footer={canStart
        ? <a href={primaryHref} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: 'primary' })}>{primaryLabel}</a>
        : <p className={`order-first mr-auto text-ink-muted ${TEXT.label}`}>{cannotStartText}</p>}
    >
      <ol className="grid gap-2">
        {steps.map((step, index) => (
          <li key={step.title} className="flex items-start gap-2.5 rounded-lg border border-line px-3 py-2.5">
            <span className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-muted ${TEXT.note} ${WEIGHT.strong}`}>{index + 1}</span>
            <div className="min-w-0">
              <div className={`text-ink ${TEXT.body} ${WEIGHT.strong}`}>{step.title}</div>
              <div className={`text-ink-muted ${TEXT.note}`}>{step.description}</div>
            </div>
          </li>
        ))}
      </ol>
    </Modal>
  );
}
