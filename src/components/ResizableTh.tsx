'use client';

// 一覧の列幅ドラッグ用の薄い糊。共通部品（smologi-ui の useColumnWidths / ColumnResizeGrip）を
// 表の <th> / <col> にそろえて配るだけで、見た目や保存の仕組みはここでは持たない。
import { useRef, type CSSProperties, type ReactNode, type RefObject, type ThHTMLAttributes } from 'react';
import { ColumnResizeGrip } from './ColumnResizeGrip';
import { measureColumnWidths, type UseColumnWidthsResult } from './useColumnWidths';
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

export function useResizableTable(cw: UseColumnWidthsResult, specs: readonly ColumnWidthSpec[]): ResizableTable {
  const ref = useRef<HTMLTableElement | null>(null);
  const customized = cw.isCustomized;
  return {
    cw,
    ref,
    customized,
    tableClass: customized ? ` ${FIXED_TABLE_CLASS}` : '',
    tableStyle: customized ? { minWidth: columnsMinWidth(cw, specs) } : undefined,
    colStyle: (key) => {
      if (!customized) return undefined;
      const w = cw.widthOf(key);
      return w ? { width: w } : undefined;
    },
    onGripDragStart: () => {
      if (!cw.isCustomized) cw.seedWidths(measureColumnWidths(ref.current));
    },
  };
}

/**
 * table-layout: fixed の表の最小幅（横スクロールに入る境目）。
 * 固定幅の列は今の幅、伸縮列は minWidth の合計。
 */
export function columnsMinWidth(cw: UseColumnWidthsResult, specs: readonly ColumnWidthSpec[]): number {
  return specs.reduce((sum, s) => sum + (cw.widthOf(s.key) ?? s.minWidth ?? 120), 0);
}

interface ResizableThProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'children'> {
  cw: UseColumnWidthsResult;
  table: ResizableTable;
  colKey: string;
  /** 読み上げ用の列名。children を省くと見出しの文字にもなる。 */
  label: string;
  minWidth?: number;
  children?: ReactNode;
}

export function ResizableTh({ cw, table, colKey, label, minWidth, className = '', children, ...rest }: ResizableThProps) {
  // sticky の見出しは既に位置指定済み（relative を足すと sticky が解けるので足さない）。
  const position = /\b(sticky|absolute|fixed)\b/.test(className) ? '' : 'relative';
  return (
    <th data-col-key={colKey} className={`${position} ${className}`.trim()} {...rest}>
      {children ?? label}
      <ColumnResizeGrip
        label={label}
        width={cw.widthOf(colKey)}
        minWidth={minWidth}
        onResize={(px) => cw.setWidth(colKey, px)}
        onReset={() => cw.resetColumn(colKey)}
        onDragStart={table.onGripDragStart}
      />
    </th>
  );
}

/** table-layout: fixed の表に付ける共通クラス（長い語で隣へはみ出さないようにする）。 */
export const FIXED_TABLE_CLASS = 'table-fixed [&_td]:[overflow-wrap:anywhere]';
