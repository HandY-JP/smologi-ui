import { type ReactNode } from 'react';
export type LoaderVariant = 'page' | 'screen' | 'inline';
export type LoaderSize = 'sm' | 'md' | 'lg';
export declare function DualRingLoader({ size, className, label, }: {
    size?: LoaderSize;
    className?: string;
    label?: string;
}): import("react").JSX.Element;
/**
 * リング + "loading..." の跳ねる文字。
 * `mark` を渡すとリングの代わりにそのノード（アプリ独自のブランドマークなど）を出す。
 */
export declare function LoadingIndicator({ size, className, label, mark, }: {
    size?: LoaderSize;
    className?: string;
    label?: string;
    mark?: ReactNode;
}): import("react").JSX.Element;
/**
 * 小さく弾む玉（色は currentColor）。ボタンの中・行の中・一部更新に置く。
 * size: 'sm'（既定・今の輪と同じくらい）/ 'md'（一回り大きい）/ 'lg'（全面の覆い・カードの中央用）。
 */
export declare function LoadingBall({ className, size }: {
    className?: string;
    size?: 'sm' | 'md' | 'lg';
}): import("react").JSX.Element;
/**
 * アプリ共通の読み込み表示（線の上を玉が転がる）。進み具合は疑似進捗（最初の2.4秒で60%、その後ゆっくり90%まで）。
 * CSS は部品自身が持つ（`hp-ball-*`、React 19 の `<style href precedence>`）ので、styles.css は要らない。
 *
 * variant: `page`（中央・線＋玉＋文）/ `screen`（全面）/ `inline`（親の幅いっぱいの細い線と小さい玉だけ）。
 * 0.3 秒より短い待ちは何も出さない（場所は先に確保）。`prefers-reduced-motion` では玉を出さず線だけ伸びる。
 */
export declare function HandyPortalLoader({ label, variant, actualProgress, onRetry, error, done, }: {
    /** 読み上げ用（画面には出さない）。 */
    label?: string;
    variant?: LoaderVariant;
    /** 互換のために受け取るだけで使わない（以前はリングの代わりに出すマーク）。 */
    mark?: ReactNode;
    /** 実処理側で取得できる完了率 (0〜100)。60〜100% の位置に反映する。 */
    actualProgress?: number;
    /** 渡したときだけ、30秒超で「やり直す」、失敗で「もう一度読み込む」を出す。 */
    onRetry?: () => void;
    /** true または文言。玉を止めて灰色にし、失敗の文を出す。 */
    error?: boolean | string;
    /** true で 0.3 秒かけて消える。 */
    done?: boolean;
}): import("react").JSX.Element;
//# sourceMappingURL=HandyPortalLoader.d.ts.map