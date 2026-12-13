import { type CSSProperties, type ReactNode, type RefObject, type ThHTMLAttributes } from 'react';
import { type UseColumnWidthsResult } from './useColumnWidths';
import type { ColumnWidthSpec } from '../lib/column-widths';
/**
 * 列幅をいじっていない間は origin/main と同じ table-layout: auto のまま描画する。
 * 初めて列をドラッグした瞬間に今の見た目の幅を測って全列へ固定(seed)し、以後は table-fixed にする。
 */
export interface ResizableTable {
    cw: UseColumnWidthsResult;
    ref: RefObject<HTMLTableElement | null>;
    /** 列幅を変えた後だけ true。<colgroup> を出す/出さないの判断にも使う。 */
    customized: boolean;
    /** <table className> の末尾に足す。未カスタマイズなら空。 */
    tableClass: string;
    /** <table style>。未カスタマイズなら undefined（origin/main の min-w クラスのまま）。 */
    tableStyle: CSSProperties | undefined;
    /** <col style>。未カスタマイズなら undefined。 */
    colStyle: (key: string) => CSSProperties | undefined;
    /** ColumnResizeGrip の onDragStart。初回ドラッグで今の幅を全列に固定する。 */
    onGripDragStart: () => void;
}
export declare function useResizableTable(cw: UseColumnWidthsResult, specs: readonly ColumnWidthSpec[]): ResizableTable;
/**
 * table-layout: fixed の表の最小幅（横スクロールに入る境目）。
 * 固定幅の列は今の幅、伸縮列は minWidth の合計。
 */
export declare function columnsMinWidth(cw: UseColumnWidthsResult, specs: readonly ColumnWidthSpec[]): number;
interface ResizableThProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'children'> {
    cw: UseColumnWidthsResult;
    table: ResizableTable;
    colKey: string;
    /** 読み上げ用の列名。children を省くと見出しの文字にもなる。 */
    label: string;
    minWidth?: number;
    children?: ReactNode;
}
export declare function ResizableTh({ cw, table, colKey, label, minWidth, className, children, ...rest }: ResizableThProps): import("react").JSX.Element;
/** table-layout: fixed の表に付ける共通クラス（長い語で隣へはみ出さないようにする）。 */
export declare const FIXED_TABLE_CLASS = "table-fixed [&_td]:[overflow-wrap:anywhere]";
export {};
//# sourceMappingURL=ResizableTh.d.ts.map