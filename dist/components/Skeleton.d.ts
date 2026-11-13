import type { CSSProperties } from 'react';
export type SkeletonTone = 'muted' | 'subtle' | 'surface' | 'accent';
/**
 * 灰色の箱 1 つ（ゆっくり薄くなる明滅 2.8s。reduced-motion では止まる）。寸法は className で渡す。
 * 画面専用の作り込んだ骨組みは、形は残して箱だけこれにする。
 */
export declare function SkeletonBox({ className, tone, style, }: {
    className?: string;
    tone?: SkeletonTone;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** 既存の名前。SkeletonBox と同じもの（色と明滅がそろった）。 */
export declare function Skeleton({ className, tone }: {
    className?: string;
    tone?: SkeletonTone;
}): import("react").JSX.Element;
/** 行・表の骨組み。`columns` は列数、または各列の幅（'40%' / '6rem' など）。`thumb` で先頭に小さな画像の枠。 */
export declare function ListSkeleton({ rows, columns, showHeader, thumb, className, }: {
    rows?: number;
    columns?: number | string[];
    showHeader?: boolean;
    thumb?: boolean;
    className?: string;
}): import("react").JSX.Element;
/** カードの骨組み。 */
export declare function CardSkeleton({ lines, className }: {
    lines?: number;
    className?: string;
}): import("react").JSX.Element;
//# sourceMappingURL=Skeleton.d.ts.map