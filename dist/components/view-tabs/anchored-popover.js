"use client";
import { jsx } from "react/jsx-runtime";
import { useLayoutEffect, useState } from "react";
const POPOVER_CLASS = "sm-popover";
function useAnchorPosition(anchor, open, width) {
  const [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const rect = anchor.current?.getBoundingClientRect();
      if (!rect) return;
      setPos({ top: rect.bottom + 8, left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)) });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchor, open, width]);
  return open ? pos : null;
}
const POPOVER_HIDDEN_STYLE = { top: -9999, left: 0, opacity: 0 };
function SwitchKnob({ on }) {
  return /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: `sm-switch-knob${on ? " is-on" : ""}`, children: /* @__PURE__ */ jsx("span", { className: "sm-switch-thumb" }) });
}
export {
  POPOVER_CLASS,
  POPOVER_HIDDEN_STYLE,
  SwitchKnob,
  useAnchorPosition
};
//# sourceMappingURL=anchored-popover.js.map