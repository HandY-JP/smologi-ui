'use client';

import type { ReactNode } from 'react';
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
  size?: 'sm' | 'md';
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
 * ボタンの中身を包む。通常の中身と読み込み中の中身を同じ grid セルに重ね、出ていない方を `visibility: hidden`
 * にするので、busy が変わってもボタンの幅・高さは動かない。ボタン本体・`disabled` は呼び出し側のまま。
 * `busyText` が無ければ玉だけ。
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
  return (
    <span className="hp-busy">
      <PartsStyle />
      <span data-hidden={busy}>{children}</span>
      <span data-hidden={!busy} aria-hidden={!busy}>
        <LoadingBall />
        {busyText}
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
