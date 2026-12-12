export interface MiniSpinnerProps {
    /** 大きさのクラス。既定 'h-3.5 w-3.5'。 */
    size?: string;
    /** 色のクラス（輪の地の色と回る部分の色）。既定 'border-line-strong border-t-ink-muted'。 */
    tone?: string;
    /** 線の太さのクラス。既定 'border-2'。 */
    thickness?: string;
    /** 並び方のクラス。既定 'inline-block shrink-0'（ブロックにするなら 'block'、外すなら ''）。 */
    layout?: string;
    /** 余白・速さなどの追加クラス（例 'mt-1'・'motion-reduce:animate-none'・'opacity-70'）。 */
    className?: string;
    /** 渡すと role="status" と aria-label を付ける。無いときは aria-hidden。 */
    label?: string;
}
export declare function MiniSpinner({ size, tone, thickness, layout, className, label, }: MiniSpinnerProps): import("react").JSX.Element;
/** 薄い円＋濃い弧の svg のくるくる。大きさ・色は className（既定 h-3.5 w-3.5、色は currentColor）。 */
export declare function ArcSpinner({ className }: {
    className?: string;
}): import("react").JSX.Element;
//# sourceMappingURL=MiniSpinner.d.ts.map