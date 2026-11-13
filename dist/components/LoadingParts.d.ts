import { type ReactNode } from 'react';
/** 読み込み中の文言（文字だけ出す所はこれにそろえる）。 */
export declare const LOADING_TEXT = "\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026";
/** 弾む玉 + 文（既定「読み込み中…」）。色は親の文字色に従う（className で上書きできる）。 */
export declare function InlineLoading({ label, size, className, }: {
    label?: ReactNode;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}): import("react").JSX.Element;
/**
 * ボタンの中身を包む。busy でないときは `children` だけを描く（DOM・幅・見た目は包む前と同じ）。
 * busy のときは `children` を `visibility: hidden` で残して幅を保ち、その上に玉（＋ `busyText`）を中央に重ねる。
 * `busyText` が普段の幅に収まらないときは玉だけにして、文は読み上げ用に残す。ボタン本体・`disabled` は呼び出し側のまま。
 */
export declare function BusyLabel({ busy, busyText, children, }: {
    busy: boolean;
    busyText?: ReactNode;
    children: ReactNode;
}): import("react").JSX.Element;
/**
 * 読み込み中の文を出してよい幅。wrapper の幅に、親（ボタン）の中の空きを足す。
 * 空きを使ってよいのは wrapper が親の中で左右均等（中央寄せ）のときだけ。左寄せ・右寄せ・他の子と並ぶときは wrapper の幅のまま。
 * `leftSpace` / `rightSpace` は wrapper から親の内側の端（border・padding の内側）までの距離。
 */
export declare function getBusyAvailableWidth(wrapWidth: number, leftSpace: number, rightSpace: number): number;
/** 読み込みの失敗表示。`onRetry` があれば「もう一度読み込む」を出す。 */
export declare function LoadError({ message, onRetry, className, }: {
    message?: ReactNode;
    onRetry?: () => void;
    className?: string;
}): import("react").JSX.Element;
//# sourceMappingURL=LoadingParts.d.ts.map