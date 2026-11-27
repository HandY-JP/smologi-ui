export interface SegmentOption<T extends string = string> {
    value: T;
    label: string;
    /** ツールチップ。disabled のときは「なぜ押せないか」を書く。 */
    title?: string;
    disabled?: boolean;
    /** 小さく添える件数。null / undefined で出さない。 */
    badge?: number | null;
}
export interface SegmentProps<T extends string = string> {
    ariaLabel: string;
    value: T;
    options: readonly SegmentOption<T>[];
    onChange: (value: T) => void;
    /** sm＝高さ 28・12px / md＝32・14px（既定）/ lg＝44・15px（スマホで指で押す切替）。 */
    size?: 'sm' | 'md' | 'lg';
    /** 横幅いっぱいに等幅で並べる（スマホのシートの切替）。 */
    fullWidth?: boolean;
    /** soft（既定）＝選んだものが白く浮く / solid＝選んだものをアクセント色で塗る。 */
    tone?: 'soft' | 'solid';
    /** タブではなく絞り込みの切替として扱う（role="group"＋aria-pressed）。 */
    asGroup?: boolean;
    /** 全部を押せなくする。 */
    disabled?: boolean;
    /** 外枠（トラック）に足すクラス（余白・幅）。 */
    className?: string;
    id?: string;
}
/** 外枠のクラス（テスト・クラスだけで組みたい画面用）。 */
export declare function segmentClass({ size, tone, fullWidth, className, }?: Pick<SegmentProps, 'size' | 'tone' | 'fullWidth' | 'className'>): string;
export declare function Segment<T extends string>({ ariaLabel, value, options, onChange, size, fullWidth, tone, asGroup, disabled, className, id, }: SegmentProps<T>): import("react").JSX.Element;
//# sourceMappingURL=Segment.d.ts.map