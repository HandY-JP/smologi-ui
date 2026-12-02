"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
const TOOL_TIP_MARGIN_PX = 8;
const TOOL_TIP_GAP_PX = 6;
function ToolTooltip({ text, triggerRef }) {
  const tipRef = useRef(null);
  const [position, setPosition] = useState(null);
  useLayoutEffect(() => {
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const half = (tipRef.current?.offsetWidth ?? 0) / 2;
      const center = rect.left + rect.width / 2;
      const left = Math.max(
        TOOL_TIP_MARGIN_PX + half,
        Math.min(center, window.innerWidth - TOOL_TIP_MARGIN_PX - half)
      );
      setPosition({ top: rect.bottom + TOOL_TIP_GAP_PX, left });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [triggerRef, text]);
  if (typeof document === "undefined") return null;
  return createPortal(
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: tipRef,
        role: "tooltip",
        className: "sb-tool-tooltip",
        style: position ? { top: position.top, left: position.left } : { top: -9999, left: -9999, opacity: 0 },
        children: text
      }
    ),
    document.body
  );
}
const TOOL_MENU_WIDTH_PX = 264;
const TOOL_MENU_MARGIN_PX = 8;
const TOOL_MENU_GAP_PX = 6;
function ToolMenu({ items, onClose, triggerRef }) {
  const menuRef = useRef(null);
  const [position, setPosition] = useState(null);
  useLayoutEffect(() => {
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const maxLeft = window.innerWidth - TOOL_MENU_WIDTH_PX - TOOL_MENU_MARGIN_PX;
      const left = Math.max(TOOL_MENU_MARGIN_PX, Math.min(rect.left, maxLeft));
      const top = rect.bottom + TOOL_MENU_GAP_PX;
      setPosition({ top, left });
    };
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [triggerRef]);
  useEffect(() => {
    const onMouseDown = (e) => {
      const target = e.target;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      onClose();
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, triggerRef]);
  if (typeof document === "undefined" || !position) return null;
  return createPortal(
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: menuRef,
        role: "menu",
        style: { top: position.top, left: position.left, width: TOOL_MENU_WIDTH_PX },
        className: "fixed z-[60] flex flex-col overflow-hidden rounded-xl border border-[rgb(var(--line))] bg-[rgb(var(--surface))] p-1 shadow-xl",
        children: items.map((mi, i) => /* @__PURE__ */ jsxs(Fragment, { children: [
          mi.separatorBefore && i > 0 && /* @__PURE__ */ jsx("span", { className: "my-1 block h-px bg-[rgb(var(--surface-subtle))]", "aria-hidden": true }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              role: "menuitem",
              disabled: mi.disabled,
              onClick: () => {
                mi.onClick();
                onClose();
              },
              className: "flex items-center rounded-lg px-3 py-2 text-left text-[14px] leading-[22px] text-[rgb(var(--ink))] transition-colors hover:bg-[rgb(var(--surface-subtle))] disabled:cursor-not-allowed disabled:text-[rgb(var(--ink-faint))] disabled:hover:bg-transparent",
              children: mi.label
            }
          )
        ] }, mi.key))
      }
    ),
    document.body
  );
}
const CheckIcon = /* @__PURE__ */ jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.4, "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "m5 13 4.5 4.5L19 7.5" }) });
const CaretDownIcon = /* @__PURE__ */ jsx("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, "aria-hidden": true, children: /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "m6 9 6 6 6-6" }) });
const SettingsGearIcon = /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, "aria-hidden": true, children: [
  /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" }),
  /* @__PURE__ */ jsx("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M15 12a3 3 0 11-6 0 3 3 0 016 0z" })
] });
export {
  CaretDownIcon,
  CheckIcon,
  SettingsGearIcon,
  ToolMenu,
  ToolTooltip
};
//# sourceMappingURL=top-tool-menu.js.map