export interface FilterChipItem {
    id: string;
    /** 項目名（「入荷予定日」「検索語」など）。値だけでは何の条件か分からないので前に出す。 */
    field?: string;
    label: string;
    onRemove?: () => void;
}
/**
 * 第2行の絞り込みチップ列。入り切る分だけ表示し、あふれたら「＋n」に畳む（折り返さない）。
 *
 * Opus レビュー指摘: 折り返し（flex-wrap）のままだと、親（ProcessSegment の normal 行）が
 * overflow-hidden・固定高さ（h-8/h-11）なので、2行目にあふれたチップが見切れて消えてしまう。
 * nowrap にして、入り切らない分は「計測専用の非表示コンテナで実寸を測り、
 * 表示側は配列を絞り込む」方式（hidden 属性は使わない＝一度隠れても幅を見失わない）で
 * 「＋n」に畳む。
 */
export declare function FilterChipRow({ chips }: {
    chips: FilterChipItem[];
}): import("react").JSX.Element | null;
//# sourceMappingURL=FilterChipRow.d.ts.map