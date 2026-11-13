'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { LoadingBall } from './HandyPortalLoader';
import { HP_PARTS_CSS } from './loading-parts-css';

/** 読み込み中の文言（文字だけ出す所はこれにそろえる）。 */
export const LOADING_TEXT = '読み込み中…';

function PartsStyle() {
  return (
    <style href="hp-loading-parts" precedence="hp-ball-loader">
      {HP_PARTS_CSS}
    </style>
  );
}

/** 弾む玉 + 文（既定「読み込み中…」）。色は親の文字色に従う（className で上書きできる）。 */
export function InlineLoading({
  label = LOADING_TEXT,
  size = 'sm',
  className = '',
}: {
  label?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <span role="status" className={`hp-inline-loading ${className}`.trim()}>
      <PartsStyle />
      <LoadingBall size={size} />
      <span>{label}</span>
    </span>
  );
}

/**
 * ボタンの中身を包む。busy でないときは `children` だけを描く（DOM・幅・見た目は包む前と同じ）。
 * busy のときは `children` を `visibility: hidden` で残して幅を保ち、その上に玉（＋ `busyText`）を中央に重ねる。
 * `busyText` が普段の幅に収まらないときは玉だけにして、文は読み上げ用に残す。ボタン本体・`disabled` は呼び出し側のまま。
 */
export function BusyLabel({
  busy,
  busyText,
  children,
}: {
  busy: boolean;
  busyText?: ReactNode;
  children: ReactNode;
}) {
  if (!busy) return <>{children}</>;
  return <BusyOverlay busyText={busyText}>{children}</BusyOverlay>;
}

/**
 * 読み込み中の文を出してよい幅。wrapper の幅に、親（ボタン）の中の空きを足す。
 * 空きを使ってよいのは wrapper が親の中で左右均等（中央寄せ）のときだけ。左寄せ・右寄せ・他の子と並ぶときは wrapper の幅のまま。
 * `leftSpace` / `rightSpace` は wrapper から親の内側の端（border・padding の内側）までの距離。
 */
export function getBusyAvailableWidth(wrapWidth: number, leftSpace: number, rightSpace: number): number {
  const l = Math.max(0, leftSpace);
  const r = Math.max(0, rightSpace);
  const centered = Math.abs(l - r) <= 1.5;
  return wrapWidth + (centered ? 2 * Math.min(l, r) : 0);
}

function measureAvailableWidth(wrap: HTMLElement): number {
  const wrapRect = wrap.getBoundingClientRect();
  const parent = wrap.parentElement;
  if (!parent) return wrapRect.width;
  const cs = window.getComputedStyle(parent);
  const pr = parent.getBoundingClientRect();
  const innerLeft = pr.left + parent.clientLeft + (parseFloat(cs.paddingLeft) || 0);
  const innerRight = pr.left + parent.clientLeft + parent.clientWidth - (parseFloat(cs.paddingRight) || 0);
  if (parent.clientWidth === 0) return wrapRect.width;
  return getBusyAvailableWidth(wrapRect.width, wrapRect.left - innerLeft, innerRight - wrapRect.right);
}

function BusyOverlay({ busyText, children }: { busyText?: ReactNode; children: ReactNode }) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const runRef = useRef<HTMLSpanElement>(null);
  const hasText = busyText !== undefined && busyText !== null && busyText !== false;
  // 初回（SSR を含む）は玉＋文字で描き、レイアウト前に一度だけ測って収まらなければ玉だけにする。
  const [fits, setFits] = useState(true);
  useLayoutEffect(() => {
    if (!hasText) return;
    const wrap = wrapRef.current ? measureAvailableWidth(wrapRef.current) : 0;
    const run = runRef.current?.getBoundingClientRect().width ?? 0;
    if (run > wrap + 0.5) setFits(false);
  }, [hasText]);
  const showText = hasText && fits;
  return (
    <span className="hp-busy" ref={wrapRef}>
      <PartsStyle />
      <span className="hp-busy__hold" data-hold={hasText ? 'hidden' : 'clear'} aria-hidden={hasText ? true : undefined}>
        {children}
      </span>
      <span className="hp-busy__layer">
        <span className="hp-busy__run" ref={runRef}>
          <LoadingBall />
          {showText ? <span>{busyText}</span> : null}
        </span>
        {hasText && !showText ? <span className="hp-busy__sr">{busyText}</span> : null}
      </span>
    </span>
  );
}

/** 読み込みの失敗表示。`onRetry` があれば「もう一度読み込む」を出す。 */
export function LoadError({
  message = '読み込めませんでした',
  onRetry,
  className = '',
}: {
  message?: ReactNode;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div role="alert" className={`hp-load-error ${className}`.trim()}>
      <PartsStyle />
      <span>{message}</span>
      {onRetry ? (
        <button type="button" className="hp-load-error__retry" onClick={onRetry}>
          もう一度読み込む
        </button>
      ) : null}
    </div>
  );
}
