"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LabelFace } from "./LabelFaceImage.js";
import { cellLabels, diagramPage } from "../dialog-model.js";
import { MAX_OFFSET_MM } from "../settings.js";
import { LABEL_EXTRA_OPTIONS } from "../text.js";
const field = "rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-[14px] leading-[22px] text-ink focus:outline focus:outline-2 focus:outline-[var(--sb-accent-bg)]";
const ghostBtn = "inline-flex h-9 items-center justify-center rounded-lg border border-line-strong bg-surface px-3 text-[14px] leading-[22px] font-semibold text-ink transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40";
function TargetRows({
  target,
  targetIndex,
  multiple,
  selectedKey,
  onSelect
}) {
  const head = multiple ? /* @__PURE__ */ jsx("p", { className: "truncate border-b border-line bg-surface-subtle px-3 py-1 text-[12px] leading-[18px] font-medium text-ink-muted", children: target.orderNumber || target.fileName }) : null;
  if (target.mode === "generate" && target.items.length > 0) {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      head,
      target.items.map((item, i) => {
        const key = `${targetIndex}:${i}`;
        const on = key === selectedKey;
        return /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            "aria-pressed": on,
            onClick: () => onSelect(key),
            className: `flex w-full items-center justify-between gap-3 border-b border-line px-3 py-2.5 text-left text-[14px] leading-[22px] last:border-b-0 ${on ? "bg-accent-soft" : "hover:bg-surface-subtle"}`,
            children: [
              /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-ink", children: item.productName }),
              /* @__PURE__ */ jsxs("span", { className: "shrink-0 tabular-nums text-ink-muted", children: [
                item.quantity.toLocaleString(),
                "\u679A"
              ] })
            ]
          },
          `${item.fnSku}-${i}`
        );
      })
    ] });
  }
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    head,
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between gap-3 border-b border-line px-3 py-2.5 text-[14px] leading-[22px] last:border-b-0", children: [
      /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate text-ink", children: target.fileName }),
      /* @__PURE__ */ jsx("span", { className: "shrink-0 tabular-nums text-ink-muted", children: "\u2014" })
    ] })
  ] });
}
function GearPopover({
  open,
  onOpenChange,
  useDismiss,
  children
}) {
  const btnRef = useRef(null);
  const popRef = useRef(null);
  const [pos, setPos] = useState(null);
  useDismiss(popRef, () => onOpenChange(false), { enabled: open, ignore: btnRef });
  const place = useCallback(() => {
    const btn = btnRef.current;
    const pop = popRef.current;
    if (!btn || !pop) return;
    const M = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(340, vw - M * 2);
    const r = btn.getBoundingClientRect();
    const left = Math.min(Math.max(M, r.right - width), vw - width - M);
    const h = pop.scrollHeight;
    const below = vh - r.bottom - M - 6;
    const above = r.top - M - 6;
    let top;
    let maxHeight;
    if (h <= below) {
      top = r.bottom + 6;
      maxHeight = below;
    } else if (h <= above) {
      top = r.top - 6 - h;
      maxHeight = above;
    } else if (below >= above) {
      top = r.bottom + 6;
      maxHeight = below;
    } else {
      top = M;
      maxHeight = above;
    }
    setPos({ top, left, width, maxHeight: Math.max(120, maxHeight) });
  }, []);
  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place, children]);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        ref: btnRef,
        type: "button",
        "aria-expanded": open,
        "aria-haspopup": "dialog",
        title: "\u5370\u5237\u306E\u8A73\u7D30\u8A2D\u5B9A",
        onClick: () => onOpenChange(!open),
        className: `h-[38px] w-10 shrink-0 rounded-lg border text-[18px] leading-[26px] text-ink ${open ? "border-[var(--sb-accent-bg)] bg-accent-soft" : "border-line-strong bg-surface hover:bg-surface-subtle"}`,
        children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: "\u2699" }),
          /* @__PURE__ */ jsx("span", { className: "sr-only", children: "\u5370\u5237\u306E\u8A73\u7D30\u8A2D\u5B9A" })
        ]
      }
    ),
    open && typeof document !== "undefined" && createPortal(
      /* @__PURE__ */ jsx(
        "div",
        {
          ref: popRef,
          role: "dialog",
          "aria-label": "\u5370\u5237\u306E\u8A73\u7D30\u8A2D\u5B9A",
          style: pos ? { position: "fixed", top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight } : { position: "fixed", top: 0, left: 0, width: 340, visibility: "hidden" },
          className: "z-[90] max-w-[calc(100vw-16px)] overflow-y-auto rounded-xl border border-line bg-surface p-3.5 text-ink shadow-2xl",
          children
        }
      ),
      document.body
    )
  ] });
}
function SettingsBody({
  settings,
  patch,
  hasExpiryItems,
  caps,
  limitNotice,
  onClearNotice,
  saveState,
  onSave
}) {
  const offset = (key, raw) => {
    const n = Number(raw);
    if (!Number.isFinite(n)) return;
    patch({ [key]: Math.min(MAX_OFFSET_MM, Math.max(-MAX_OFFSET_MM, Math.round(n * 2) / 2)) });
  };
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3.5 text-[14px] leading-[22px]", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { className: "text-[12px] leading-[18px] font-medium text-ink-muted", children: "\u4E26\u3073\u9806" }),
      /* @__PURE__ */ jsx("div", { className: "flex overflow-hidden rounded-lg border border-line-strong", role: "group", "aria-label": "\u4E26\u3073\u9806", children: [["row", "\u6A2A\uFF081\u21922\u21923\uFF09"], ["column", "\u7E26\uFF081\u21932\u21933\uFF09"]].map(([v, label]) => /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "aria-pressed": settings.order === v,
          onClick: () => patch({ order: v }),
          className: `flex-1 px-2 py-2 text-[12px] leading-[18px] ${settings.order === v ? "bg-[var(--sb-accent-bg)] font-semibold text-on-accent" : "bg-surface text-ink hover:bg-surface-subtle"}`,
          children: label
        },
        v
      )) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { className: "text-[12px] leading-[18px] font-medium text-ink-muted", children: "\u5370\u5B57\u3059\u308B\u9805\u76EE" }),
      /* @__PURE__ */ jsxs("label", { className: `flex items-center gap-2 ${!caps.image ? "opacity-50" : ""}`, children: [
        /* @__PURE__ */ jsx("input", { type: "checkbox", disabled: !caps.image, checked: settings.image && caps.image, onChange: (e) => {
          onClearNotice();
          patch({ image: e.target.checked });
        } }),
        "\u5546\u54C1\u753B\u50CF",
        !caps.image && /* @__PURE__ */ jsx("em", { className: "ml-auto text-[11px] leading-[16px] not-italic text-ink-muted", children: "\u3053\u306E\u7528\u7D19\u3067\u306F\u9078\u3079\u307E\u305B\u3093" })
      ] }),
      /* @__PURE__ */ jsxs("span", { className: "mt-1 flex items-baseline gap-2 text-[12px] leading-[18px] font-medium text-ink-muted", children: [
        "\u8FFD\u52A0\u9805\u76EE",
        /* @__PURE__ */ jsx("em", { className: "text-[11px] leading-[16px] font-normal not-italic", children: caps.maxExtras === 0 ? "\u3053\u306E\u7528\u7D19\u3067\u306F\u9078\u3079\u307E\u305B\u3093" : `\u3053\u306E\u7528\u7D19\u3067\u306F${caps.maxExtras}\u3064\u307E\u3067` })
      ] }),
      LABEL_EXTRA_OPTIONS.map((opt) => {
        const checked = settings.extra.includes(opt.key);
        const full = !checked && settings.extra.length >= caps.maxExtras;
        const disabled = full;
        return /* @__PURE__ */ jsxs("label", { className: `flex items-center gap-2 ${disabled ? "opacity-50" : ""}`, children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "checkbox",
              disabled,
              checked,
              onChange: (e) => {
                onClearNotice();
                const next = e.target.checked ? [...settings.extra, opt.key] : settings.extra.filter((k) => k !== opt.key);
                patch({ extra: next });
              }
            }
          ),
          opt.label
        ] }, opt.key);
      }),
      /* @__PURE__ */ jsxs("label", { className: `flex items-center gap-2 ${!hasExpiryItems ? "opacity-50" : ""}`, children: [
        /* @__PURE__ */ jsx("input", { type: "checkbox", checked: settings.expirySticker, onChange: (e) => patch({ expirySticker: e.target.checked }) }),
        "\u671F\u9650\u30B7\u30FC\u30EB\u3082\u5370\u5237\uFF08\u671F\u9650\u7BA1\u7406\u306E\u5546\u54C1\u3060\u3051\uFF09"
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { className: "text-[12px] leading-[18px] font-medium text-ink-muted", children: "\u5370\u5237\u4F4D\u7F6E\u306E\u5FAE\u8ABF\u6574\uFF08mm\uFF09" }),
      /* @__PURE__ */ jsxs("div", { className: "flex gap-3", children: [
        /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-1.5 text-[12px] leading-[18px]", children: [
          "\u4E0A\u4E0B",
          /* @__PURE__ */ jsx("input", { type: "number", step: 0.5, min: -MAX_OFFSET_MM, max: MAX_OFFSET_MM, value: settings.offsetYmm, onChange: (e) => offset("offsetYmm", e.target.value), className: `${field} w-20 py-1.5` })
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-1.5 text-[12px] leading-[18px]", children: [
          "\u5DE6\u53F3",
          /* @__PURE__ */ jsx("input", { type: "number", step: 0.5, min: -MAX_OFFSET_MM, max: MAX_OFFSET_MM, value: settings.offsetXmm, onChange: (e) => offset("offsetXmm", e.target.value), className: `${field} w-20 py-1.5` })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("button", { type: "button", onClick: onSave, disabled: saveState === "saving", className: ghostBtn, children: saveState === "saving" ? "\u4FDD\u5B58\u4E2D\u2026" : saveState === "saved" ? "\u4FDD\u5B58\u3057\u307E\u3057\u305F" : "\u3053\u306E\u8A2D\u5B9A\u3092\u30C7\u30D5\u30A9\u30EB\u30C8\u306B\u3059\u308B" })
  ] });
}
function SheetPage({
  sheet,
  settings,
  start,
  onPick,
  preview,
  countOpts,
  total,
  page,
  faces,
  faceOpts
}) {
  const count = total ?? 0;
  const labels = useMemo(
    () => cellLabels(preview, countOpts, (page + 1) * sheet.faces),
    [preview, countOpts, page, sheet.faces]
  );
  const hatch = "repeating-linear-gradient(135deg, transparent 0 4px, rgb(128 128 128 / .38) 4px 5px)";
  const cells = diagramPage(sheet, settings.order, start, labels, count, page);
  const interactive = page === 0;
  return /* @__PURE__ */ jsx("div", { className: "relative h-full w-full border border-line bg-surface-subtle shadow-sm", children: cells.map((c) => {
    const left = (sheet.marginLeft + c.col * sheet.pitchX) / sheet.pageW * 100;
    const top = (sheet.marginTop + c.row * sheet.pitchY) / sheet.pageH * 100;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        tabIndex: interactive ? 0 : -1,
        title: interactive ? `${c.no} \u756A\u304B\u3089\u5370\u5237` : void 0,
        "aria-label": interactive ? `${c.no} \u756A\u304B\u3089\u5370\u5237` : `${c.no} \u756A`,
        onClick: interactive ? () => onPick(c.no) : void 0,
        className: `absolute flex flex-col items-center justify-center gap-px overflow-hidden border border-dashed border-line p-0 text-[11px] leading-[16px] text-[var(--label-ink)] ${interactive ? "cursor-pointer" : "cursor-default"} ${c.state === "print" ? "bg-[var(--label-paper)]" : "bg-transparent"} ${interactive && c.no === start ? "z-10 outline outline-2 -outline-offset-2 outline-[var(--sb-accent-bg)]" : ""}`,
        style: {
          left: `${left}%`,
          top: `${top}%`,
          width: `${sheet.labelW / sheet.pageW * 100}%`,
          height: `${sheet.labelH / sheet.pageH * 100}%`,
          backgroundImage: c.state === "used" ? hatch : void 0
        },
        children: [
          /* @__PURE__ */ jsx("span", { className: "absolute left-0.5 top-px z-[1] font-mono text-[11px] leading-none text-[var(--label-position-ink)]", children: c.no }),
          c.state === "print" && (c.label ? /* @__PURE__ */ jsx(LabelFace, { label: c.label, faces, options: faceOpts, placeholder: "skeleton" }) : /* @__PURE__ */ jsx(CellMark, { label: c.label }))
        ]
      },
      c.no
    );
  }) });
}
function CellMark({ label }) {
  if (label?.kind === "expiry") {
    return /* @__PURE__ */ jsxs("span", { className: "text-[11px] leading-tight text-[var(--label-ink-muted)]", children: [
      "\u671F\u9650",
      /* @__PURE__ */ jsx("br", {}),
      label.expiration?.slice(0, 4),
      "\u5E74"
    ] });
  }
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "h-[30%] w-[72%]", style: { background: "repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 2px, currentColor 2px 4px, transparent 4px 5px)" } }),
    label?.fnSku && /* @__PURE__ */ jsx("span", { className: "max-w-[92%] truncate font-mono text-[11px] leading-[16px] text-[var(--label-ink-muted)]", children: label.fnSku })
  ] });
}
export {
  GearPopover,
  SettingsBody,
  SheetPage,
  TargetRows,
  field
};
//# sourceMappingURL=print-dialog-parts.js.map