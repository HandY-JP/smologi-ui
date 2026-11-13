'use client';

import type { CSSProperties } from 'react';
import { HP_BONE_CSS } from './skeleton-css';

export type SkeletonTone = 'muted' | 'subtle' | 'surface' | 'accent';

// 既存の Skeleton が付けていた背景クラス（Tailwind を持つアプリの上書き・既存テストとの互換のため残す）。
const TONE_CLASS: Record<SkeletonTone, string> = {
  muted: 'bg-[rgb(var(--surface-muted))]',
  subtle: 'bg-[rgb(var(--surface-subtle))]',
  surface: 'bg-[rgb(var(--surface))]',
  accent: 'bg-[var(--accent-subtle)]',
};

function BoneStyle() {
  return (
    <style href="hp-bone" precedence="hp-ball-loader">
      {HP_BONE_CSS}
    </style>
  );
}

/**
 * 灰色の箱 1 つ（ゆっくり薄くなる明滅 2.8s。reduced-motion では止まる）。寸法は className で渡す。
 * 画面専用の作り込んだ骨組みは、形は残して箱だけこれにする。
 */
export function SkeletonBox({
  className = '',
  tone = 'muted',
  style,
}: {
  className?: string;
  tone?: SkeletonTone;
  style?: CSSProperties;
}) {
  return (
    <>
      <BoneStyle />
      <div className={`hp-bone ${className}`.trim()} data-tone={tone} style={style} aria-hidden="true" />
    </>
  );
}

/** 既存の名前。SkeletonBox と同じもの（色と明滅がそろった）。 */
export function Skeleton({ className = '', tone = 'muted' }: { className?: string; tone?: SkeletonTone }) {
  return <SkeletonBox className={`${TONE_CLASS[tone]} ${className}`.trim()} tone={tone} />;
}

const BAR_WIDTHS = ['88%', '62%', '76%', '50%', '70%'];

/** 行・表の骨組み。`columns` は列数、または各列の幅（'40%' / '6rem' など）。`thumb` で先頭に小さな画像の枠。 */
export function ListSkeleton({
  rows = 5,
  columns = 3,
  showHeader = false,
  thumb = false,
  className = '',
}: {
  rows?: number;
  columns?: number | string[];
  showHeader?: boolean;
  thumb?: boolean;
  className?: string;
}) {
  const tracks = typeof columns === 'number' ? Array.from({ length: Math.max(1, columns) }, () => 'minmax(0, 1fr)') : columns;
  const template = `${thumb ? '22px ' : ''}${tracks.map((w) => (w.includes('(') ? w : `minmax(0, ${w})`)).join(' ')}`;
  const rowStyle: CSSProperties = { gridTemplateColumns: template };
  return (
    <div className={`hp-bone-list ${className}`.trim()} role="presentation" aria-hidden="true">
      <BoneStyle />
      {showHeader ? <div className="hp-bone-head" /> : null}
      {Array.from({ length: Math.max(0, rows) }).map((_, r) => (
        <div key={r} className="hp-bone-row" style={rowStyle}>
          {thumb ? <span className="hp-bone" data-thumb="" /> : null}
          {tracks.map((_t, c) => (
            <span key={c} className="hp-bone" style={{ width: BAR_WIDTHS[(r + c) % BAR_WIDTHS.length] }} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** カードの骨組み。 */
export function CardSkeleton({ lines = 3, className = '' }: { lines?: number; className?: string }) {
  const widths = ['78%', '56%', '66%'];
  return (
    <div className={`hp-bone-card ${className}`.trim()} aria-hidden="true">
      <BoneStyle />
      {Array.from({ length: Math.max(1, lines) }).map((_, i) => (
        <span key={i} className="hp-bone" style={{ width: widths[i % widths.length] }} />
      ))}
    </div>
  );
}
