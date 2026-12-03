"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef } from "react";
import { FilterChipRow } from "./FilterChipRow.js";
function StageLabel({ stage }) {
  if (!stage.shortLabel) return /* @__PURE__ */ jsx(Fragment, { children: stage.label });
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "sm-tab-full", children: stage.label }),
    /* @__PURE__ */ jsx("span", { className: "sm-tab-short", "aria-hidden": "true", children: stage.shortLabel })
  ] });
}
function ProcessSegment({
  ariaLabel,
  leadLabel,
  stages,
  currentStage,
  onSelectStage,
  historyHref,
  historyLabel = "\u5C65\u6B74",
  onHistoryClick,
  historyActive,
  variant = "normal",
  dataTour,
  trailing,
  segmentTrailing,
  dense = false,
  separators = true,
  showCounts = false
}) {
  const stagePills = /* @__PURE__ */ jsxs(Fragment, { children: [
    leadLabel && /* @__PURE__ */ jsx("span", { className: "sb-glass-lead", children: leadLabel }),
    stages.map((s, i) => /* @__PURE__ */ jsxs("span", { className: "flex items-center", children: [
      i > 0 && separators && /* @__PURE__ */ jsx("span", { className: "sb-glass-chevron", "aria-hidden": true, children: "\u203A" }),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: () => onSelectStage(s.key),
          "aria-current": currentStage === s.key ? "step" : void 0,
          disabled: s.disabled,
          title: s.title,
          className: `sb-glass-stage${currentStage === s.key ? " on" : ""}${s.tone === "danger" ? " danger" : ""}${dense ? " dense" : ""}${s.disabled ? " is-disabled" : ""}`,
          children: [
            /* @__PURE__ */ jsx(StageLabel, { stage: s }),
            !dense && s.tone === "danger" && s.count != null && s.count > 0 && /* @__PURE__ */ jsx("b", { children: s.count > 999 ? "999+" : s.count })
          ]
        }
      )
    ] }, s.key))
  ] });
  const historyEntry = (look) => {
    if (!historyHref && !onHistoryClick) return null;
    const cls = look === "pill" ? `sb-glass-stage sb-glass-history${historyActive ? " on" : ""}${dense ? " dense" : ""}` : `sb-stage-tab sb-stage-history${historyActive ? " current" : ""}`;
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("span", { className: look === "pill" ? "sb-glass-div" : "sb-stage-div", "aria-hidden": true }),
      historyHref ? /* @__PURE__ */ jsx("a", { href: historyHref, onClick: onHistoryClick, "aria-current": historyActive ? "page" : void 0, className: cls, children: historyLabel }) : /* @__PURE__ */ jsx("button", { type: "button", onClick: onHistoryClick, "aria-current": historyActive ? "page" : void 0, className: cls, children: historyLabel })
    ] });
  };
  if (variant === "compact") {
    return /* @__PURE__ */ jsxs("div", { className: `sb-glass sb-glass-center${dense ? " dense" : ""}`, role: "group", "aria-label": ariaLabel, "data-tour": dataTour, children: [
      stagePills,
      segmentTrailing,
      historyEntry("pill")
    ] });
  }
  if (variant === "center") {
    return /* @__PURE__ */ jsxs("div", { className: "sb-tool-capsule sb-glass-center", role: "group", "aria-label": ariaLabel, "data-tour": dataTour, children: [
      stagePills,
      segmentTrailing,
      historyEntry("pill")
    ] });
  }
  const hasRowContent = !!trailing;
  const hasStagesHere = stages.length > 0;
  if (!hasRowContent && !hasStagesHere) return null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: `flex min-w-0 flex-1 items-center gap-3 overflow-hidden transition-[height] duration-150 ${hasRowContent ? "h-11" : "h-8"}`,
      "data-tour": dataTour,
      children: [
        hasStagesHere && /* @__PURE__ */ jsxs(StageTabsNav, { ariaLabel, currentKey: historyActive ? "__history__" : currentStage, children: [
          stages.map((s) => /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => onSelectStage(s.key),
              "aria-current": currentStage === s.key ? "step" : void 0,
              disabled: s.disabled,
              title: s.title,
              className: `sb-stage-tab${currentStage === s.key ? " current" : ""}${s.tone === "danger" ? " danger" : ""}${s.disabled ? " is-disabled" : ""}`,
              children: [
                /* @__PURE__ */ jsx(StageLabel, { stage: s }),
                (showCounts || s.tone === "danger") && s.count != null && s.count > 0 && /* @__PURE__ */ jsx("span", { className: "sb-stage-badge", children: s.count > 999 ? "999+" : s.count })
              ]
            },
            s.key
          )),
          segmentTrailing,
          historyEntry("tab")
        ] }),
        trailing
      ]
    }
  );
}
function StageTabsNav({ ariaLabel, currentKey, children }) {
  const navRef = useRef(null);
  useLayoutEffect(() => {
    const nav = navRef.current;
    const cur = nav?.querySelector(".sb-stage-tab.current");
    if (!nav || !cur) return;
    nav.scrollLeft = stageTabScrollLeft({
      scrollLeft: nav.scrollLeft,
      viewWidth: nav.clientWidth,
      tabLeft: cur.offsetLeft,
      tabWidth: cur.offsetWidth
    });
  }, [currentKey]);
  return /* @__PURE__ */ jsx("nav", { ref: navRef, "aria-label": ariaLabel, className: "sb-stage-tabs", children });
}
function stageTabScrollLeft(m) {
  const PAD = 12;
  if (m.viewWidth <= 0) return m.scrollLeft;
  if (m.tabLeft - PAD < m.scrollLeft) return Math.max(0, m.tabLeft - PAD);
  if (m.tabLeft + m.tabWidth + PAD > m.scrollLeft + m.viewWidth) return m.tabLeft + m.tabWidth + PAD - m.viewWidth;
  return m.scrollLeft;
}
export {
  FilterChipRow,
  ProcessSegment,
  stageTabScrollLeft
};
//# sourceMappingURL=ProcessSegment.js.map