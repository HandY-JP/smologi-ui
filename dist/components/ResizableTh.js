"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { ColumnResizeGrip } from "./ColumnResizeGrip.js";
import { measureColumnWidths } from "./useColumnWidths.js";
function useResizableTable(cw, specs) {
  const ref = useRef(null);
  const customized = cw.isCustomized;
  return {
    cw,
    ref,
    customized,
    tableClass: customized ? ` ${FIXED_TABLE_CLASS}` : "",
    tableStyle: customized ? { minWidth: columnsMinWidth(cw, specs) } : void 0,
    colStyle: (key) => {
      if (!customized) return void 0;
      const w = cw.widthOf(key);
      return w ? { width: w } : void 0;
    },
    onGripDragStart: () => {
      if (!cw.isCustomized) cw.seedWidths(measureColumnWidths(ref.current));
    }
  };
}
function columnsMinWidth(cw, specs) {
  return specs.reduce((sum, s) => sum + (cw.widthOf(s.key) ?? s.minWidth ?? 120), 0);
}
function ResizableTh({ cw, table, colKey, label, minWidth, className = "", children, ...rest }) {
  const position = /\b(sticky|absolute|fixed)\b/.test(className) ? "" : "relative";
  return /* @__PURE__ */ jsxs("th", { "data-col-key": colKey, className: `${position} ${className}`.trim(), ...rest, children: [
    children ?? label,
    /* @__PURE__ */ jsx(
      ColumnResizeGrip,
      {
        label,
        width: cw.widthOf(colKey),
        minWidth,
        onResize: (px) => cw.setWidth(colKey, px),
        onReset: () => cw.resetColumn(colKey),
        onDragStart: table.onGripDragStart
      }
    )
  ] });
}
const FIXED_TABLE_CLASS = "table-fixed [&_td]:[overflow-wrap:anywhere]";
export {
  FIXED_TABLE_CLASS,
  ResizableTh,
  columnsMinWidth,
  useResizableTable
};
//# sourceMappingURL=ResizableTh.js.map