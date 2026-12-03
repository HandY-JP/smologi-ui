import { type TabBadge, type TabLabelFields, type TabPassthrough } from './tab-parts';
export type SegmentOption<T extends string = string> = TabLabelFields & TabPassthrough & {
    value: T;
    /** ツールチップ。disabled のときは「なぜ押せないか」を書く。 */
    title?: string;
    disabled?: boolean;
    /**
     * 小さく添える件数（数）か文字の札（{ text: '…' }・{ text: '新', tone: 'danger' }）。null / undefined で出さない。
     * 赤い件数は { count: 3, tone: 'danger' }（渡した時だけ赤。数だけなら今までどおり灰色）。
     */
    badge?: TabBadge;
};
export interface SegmentProps<T extends string = string> {
    ariaLabel: string;
    value: T;
    options: readonly SegmentOption<T>[];
    onChange: (value: T) => void;
    /** sm＝高さ 28・12px / md＝32・14px（既定）/ lg＝44・15px（スマホで指で押す切替）。 */
    size?: 'sm' | 'md' | 'lg';
    /** 横幅いっぱいに等幅で並べる（スマホのシートの切替）。入りきらない時は切らずに横に送れる。 */
    fullWidth?: boolean;
    /** soft（既定）＝選んだものが白く浮く / solid＝選んだものをアクセント色で塗る。 */
    tone?: 'soft' | 'solid';
    /** タブではなく絞り込みの切替として扱う（role="group"＋aria-pressed）。 */
    asGroup?: boolean;
    /** 全部を押せなくする。 */
    disabled?: boolean;
    /** 選んでいるものをもう一度押したとき（絞り込みを外す・メニューを開く）。 */
    onReselect?: (value: T) => void;
    /** 件数の上限（超えたら「999+」）。既定 999。 */
    badgeMax?: number;
    /** 余白と間を詰める（スマホ幅で件数つきの 4 択を収める）。 */
    dense?: boolean;
    /** solid の選んだものの塗り。accent（既定）/ ink（本文の色で塗り、文字は面の色）。 */
    selectedTone?: 'accent' | 'ink';
    /** 外枠（トラック）に足すクラス（余白・幅）。 */
    className?: string;
    id?: string;
}
/** 外枠のクラス（テスト・クラスだけで組みたい画面用）。 */
export declare function segmentClass({ size, tone, fullWidth, dense, selectedTone, className, }?: Pick<SegmentProps, 'size' | 'tone' | 'fullWidth' | 'dense' | 'selectedTone' | 'className'>): string;
export declare function Segment<T extends string>({ ariaLabel, value, options, onChange, size, fullWidth, tone, asGroup, disabled, className, id, onReselect, badgeMax, dense, selectedTone, }: SegmentProps<T>): import("react").JSX.Element;
//# sourceMappingURL=Segment.d.ts.map