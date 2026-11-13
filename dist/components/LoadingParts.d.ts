import type { ReactNode } from 'react';
/** 読み込み中の文言（文字だけ出す所はこれにそろえる）。 */
export declare const LOADING_TEXT = "\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026";
/** 弾む玉 + 文（既定「読み込み中…」）。色は親の文字色に従う（className で上書きできる）。 */
export declare function InlineLoading({ label, size, className, }: {
    label?: ReactNode;
    size?: 'sm' | 'md';
    className?: string;
}): import("react").JSX.Element;
/**
 * ボタンの中身を包む。通常の中身と読み込み中の中身を同じ grid セルに重ね、出ていない方を `visibility: hidden`
 * にするので、busy が変わってもボタンの幅・高さは動かない。ボタン本体・`disabled` は呼び出し側のまま。
 * `busyText` が無ければ玉だけ。
 */
export declare function BusyLabel({ busy, busyText, children, }: {
    busy: boolean;
    busyText?: ReactNode;
    children: ReactNode;
}): import("react").JSX.Element;
/** 読み込みの失敗表示。`onRetry` があれば「もう一度読み込む」を出す。 */
export declare function LoadError({ message, onRetry, className, }: {
    message?: ReactNode;
    onRetry?: () => void;
    className?: string;
}): import("react").JSX.Element;
//# sourceMappingURL=LoadingParts.d.ts.map