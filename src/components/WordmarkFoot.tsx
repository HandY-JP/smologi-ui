/**
 * 画面の一番下の台（v0.40.0）。大きな文字（ScrollWordmark）と、その下の小さな行（caption / captionEnd / children）を載せる。
 *
 * - tone="dark": 黒い台（上の角だけ丸い）。色は CSS 変数 `--wordmark-foot-bg`（"r g b"）。無ければ温かい黒。
 *   台の中だけ意味名トークン（--ink 系）を黒地用の値に差し替えるので、children の `text-ink-faint` などもそのまま読める。
 * - tone="canvas": 地の色のまま（台を敷かない）。
 * - 左右・下に本文の余白ぶんはみ出して端まで届かせる。はみ出す幅は bleedX / bleedBottom（CSS の長さ）か、
 *   CSS 変数 `--wordmark-foot-x` / `--wordmark-foot-bottom`。既定は左右 1rem・下 0。
 *
 * フックを持たないのでサーバーでも描ける（中の ScrollWordmark だけがクライアント）。
 */
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { ScrollWordmark } from './ScrollWordmark';

export type WordmarkFootTone = 'dark' | 'canvas';

export interface WordmarkFootProps {
  /** 台の色。既定 'dark'（黒い台）。 */
  tone?: WordmarkFootTone;
  /** 大きな文字（既定「Smologi」）。 */
  text?: string;
  /** 末尾の青い点（既定 true）。 */
  dot?: boolean;
  /** スクロール枠（祖先）のセレクタ。ScrollWordmark へそのまま渡す。 */
  scrollSelector?: string;
  /** スクロール枠の要素の ref。ScrollWordmark へそのまま渡す。 */
  scrollRef?: RefObject<HTMLElement | null>;
  /** 左右にはみ出す幅（既定 1rem＝本文の px-4）。 */
  bleedX?: string;
  /** 下にはみ出す長さ（既定 0。モバイルは下タブの分 `var(--tabbar-space)`）。 */
  bleedBottom?: string;
  /** 文字の下の小さな行の左（製品名など。例「Smologi Seller」）。 */
  caption?: ReactNode;
  /** 文字の下の小さな行の右（更新時刻など）。 */
  captionEnd?: ReactNode;
  /** 小さな行の代わりに自由に置く中身（caption と併用すると caption の行の後ろに出る）。 */
  children?: ReactNode;
  /** 台（footer）に足すクラス。書体の変数クラス（`--wordmark-font` を置くもの）はここでよい。 */
  className?: string;
  /** 大きな文字の要素に足すクラス。 */
  wordmarkClassName?: string;
  style?: CSSProperties;
}

export function WordmarkFoot({
  tone = 'dark',
  text,
  dot,
  scrollSelector,
  scrollRef,
  bleedX,
  bleedBottom,
  caption,
  captionEnd,
  children,
  className,
  wordmarkClassName,
  style,
}: WordmarkFootProps) {
  const vars = {
    ...(bleedX ? { '--wordmark-foot-x': bleedX } : {}),
    ...(bleedBottom ? { '--wordmark-foot-bottom': bleedBottom } : {}),
    ...style,
  } as CSSProperties;
  const hasCaption = caption != null || captionEnd != null;
  return (
    <footer className={['wordmark-foot', `wordmark-foot-${tone}`, className].filter(Boolean).join(' ')} style={vars}>
      <ScrollWordmark
        text={text}
        dot={dot}
        scrollSelector={scrollSelector}
        scrollRef={scrollRef}
        className={wordmarkClassName}
      />
      {hasCaption && (
        <div className="wordmark-foot-caption">
          <span>{caption}</span>
          {captionEnd != null && <span className="wordmark-foot-caption-end">{captionEnd}</span>}
        </div>
      )}
      {children}
    </footer>
  );
}
