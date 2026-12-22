import { type ReactNode, type RefObject } from 'react';
export type ModalLayer = 'base' | 'over';
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
/** Escape だけを拾う（最前面のとき）。外側クリックも要るなら useDismiss。 */
export declare function useEscapeDismiss(enabled: boolean, onDismiss: () => void): void;
/**
 * 外側クリック（mousedown）と Escape で閉じる共通フック。
 * ポップオーバー・ドロップダウンなど、モーダルシェルを使わない要素向け。
 * ref には「内側」とみなす要素を渡す（トリガーボタンも内側にしたい場合は ignore に渡す）。
 *
 * - Escape はモーダルと同じスタックに積む＝モーダルの中のポップオーバーで Escape を押すと
 *   ポップオーバーだけが閉じる（下のモーダルまで一緒に閉じない）。
 * - mousedown は capture フェーズで拾う。モーダルのパネルは onMouseDown で伝播を止めている
 *   （背景クリック判定のため）ので、bubble で待つと中身の操作を取りこぼす環境がある。
 */
export declare function useDismiss(ref: RefObject<HTMLElement | null>, onDismiss: () => void, { enabled, ignore }?: {
    enabled?: boolean;
    ignore?: RefObject<HTMLElement | null>;
}): void;
export interface ModalProps {
    open: boolean;
    onClose: () => void;
    /** ヘッダーの見出し。省略するとヘッダー自体を出さない（確認ダイアログなど中身で見出しを作る場合）。 */
    title?: ReactNode;
    /** 見出しの下に添える小さな説明（商品名・仕入先名など）。 */
    subtitle?: ReactNode;
    /**
     * ヘッダーの右（× の手前）へ並べる操作。
     * 作業モーダルで「この作業の対象」を選ばせる小さなセレクタ（入荷作成のお客様など）を、
     * 本文の先頭ではなくヘッダーに置きたいときに使う。title がある場合だけ出る。
     */
    headerRight?: ReactNode;
    /** タイトルのすぐ右（同じ行）に並べる補足（枚数の要約など）。title がある場合だけ出る。 */
    headerAside?: ReactNode;
    /** title を出さないときのアクセシブル名。 */
    ariaLabel?: string;
    /** 重ね順。既定は base（z-[70]）。ドロワーの上に出すものだけ over（z-[90]）。 */
    layer?: ModalLayer;
    size?: ModalSize;
    /** Escape と背景クリックで閉じられるか。フォーム系は false にして誤操作の取りこぼしを防ぐ。 */
    dismissable?: boolean;
    /**
     * 背景クリックで閉じるか。既定は true（2026-09-23 ユーザー決定:
     * 「ポップアップの外を押したら閉じる」を共通部品の既定にする）。
     * dismissable が false のときは、この値に関わらず閉じない。
     * 入力途中の誤爆だけを防ぎたい（Escape と × は残す）フォームモーダル向けに false を渡す。
     */
    closeOnBackdrop?: boolean;
    /**
     * 入力途中かどうか。true のときは背景クリック・Escape で即座には閉じず、
     * フッター上に「入力内容が失われます。閉じますか」の確認バーを出す
     * （ConfirmDialog の入れ子は使わない）。既定 false＝従来どおり即閉じる。
     * 下書きが自動保存されるフォーム（localStorage 等）では渡さないこと。
     */
    dirty?: boolean;
    /**
     * ヘッダーを薄く（最小 44px・上下余白を詰める）する。既定 false＝従来の余白（py-4）。
     * 本文の表示領域を広げたい作業モーダル向け（スモロジ本体の既定の見た目）。
     */
    compactHeader?: boolean;
    /**
     * パネルの高さ上限。既定は max-h-[85vh]。
     * 縦の短いノートPCで本文を目一杯使いたいモーダルだけ dvh 指定に差し替える。
     */
    panelMaxHeightClassName?: string;
    /**
     * ヘッダーの × を出すか。既定 false（2026-12-02 ユーザー決定: ポップアップは × を出さず「あとで」で閉じる）。
     * v0.28 までは「閉じられるなら出す」が既定だった。× がどうしても要る例外だけ true を渡す（title がある場合だけ出る）。
     */
    showCloseButton?: boolean;
    /** 閉じるボタンの文言。既定「あとで」（ConfirmProvider の取り消しと同じ言葉）。 */
    closeLabel?: ReactNode;
    /**
     * フッターに閉じるボタン（closeLabel＝「あとで」）を出すか。
     * 既定は「title があり・footer を渡しておらず・showCloseButton を指定しておらず・閉じられる（dismissable）」とき true
     * ＝ v0.28 まで × だけで閉じていたモーダルに、× の代わりに「あとで」が出る
     * （showCloseButton={false} を明示していたモーダルは自前の閉じ方を持っているので、見た目は変わらない）。
     * footer を渡すモーダルには足さない（呼び出し側のフッターの「キャンセル」「閉じる」を「あとで」にする）。
     * 外タップで閉じる小さな選択ポップアップなど、ボタンが要らないときは false。
     * 押したときは背景クリック・Escape と同じ扱い（dirty なら確認バーを挟む）。
     * 「あとで」は dismissable が false の間は押せない（段は残す＝高さが跳ねない）。開いたときから
     * dismissable が false のモーダルには自動では出さない（true を明示すれば出るが、押せないまま）。
     */
    showLaterButton?: boolean;
    role?: 'dialog' | 'alertdialog';
    /** 本文の余白などを差し替えたいとき。既定は px-5 py-4。 */
    bodyClassName?: string;
    overlayClassName?: string;
    panelClassName?: string;
    /** 下部に固定するボタン列。渡すと区切り線付きのフッターになる。 */
    footer?: ReactNode;
    /**
     * フッターの並べ方。既定は 'flex justify-end gap-2'（ボタンを右寄せ）。
     * 左に補足・右にボタン、のように中身で幅いっぱいに組むときは 'block' を渡す。
     */
    footerClassName?: string;
    /**
     * 狭い画面（sm 未満）で画面の下端に寄せて出す（ボトムシート風）。sm 以上は従来どおり中央。既定 false。
     */
    mobileSheet?: boolean;
    /** 渡すとパネルが <form> になる（Enter 送信を効かせたいフォームモーダル向け）。 */
    onSubmit?: (event: React.FormEvent) => void;
    children?: ReactNode;
}
export declare function Modal({ open, onClose, title, subtitle, headerRight, headerAside, ariaLabel, layer, size, dismissable, closeOnBackdrop, dirty, compactHeader, panelMaxHeightClassName, showCloseButton, closeLabel, showLaterButton, role, bodyClassName, overlayClassName, panelClassName, footer, footerClassName, mobileSheet, onSubmit, children, }: ModalProps): import("react").JSX.Element | null;
//# sourceMappingURL=Modal.d.ts.map