"use client";
import { jsx } from "react/jsx-runtime";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { createPortal } from "react-dom";
import { useConfirmOnce } from "../ConfirmProvider.js";
import { hasActiveTextSelection, isNativeContextMenuTarget, supportsFinePointer } from "./guards.js";
import {
  buildRowMenuItems,
  computeRowMenuPlacement,
  edgeRowMenuIndex,
  isRowMenuSelectable,
  nextRowMenuIndex
} from "./items.js";
import { ROW_MENU_COLORS, RowContextMenuRow } from "./RowContextMenuRow.js";
import { useRowMenuDismiss } from "./useRowMenuDismiss.js";
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
function useRowContextMenu(build, options = {}) {
  const buildRef = useRef(build);
  const optionsRef = useRef(options);
  useEffect(() => {
    buildRef.current = build;
    optionsRef.current = options;
  });
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [state, setState] = useState(null);
  const [placement, setPlacement] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const menuRef = useRef(null);
  const itemRefs = useRef([]);
  const returnFocusRef = useRef(null);
  const seqRef = useRef(0);
  const close = useCallback(() => {
    setState(null);
    setPlacement(null);
    setActiveIndex(-1);
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    if (target?.isConnected) target.focus({ preventScroll: true });
  }, []);
  const openAt = useCallback((row, x, y, viaKeyboard) => {
    if (optionsRef.current.disabled) return false;
    const items = buildRowMenuItems(buildRef.current({ row, viaKeyboard }));
    if (items.length === 0) return false;
    const active = typeof document === "undefined" ? null : document.activeElement;
    if (!menuRef.current?.contains(active)) {
      returnFocusRef.current = active instanceof HTMLElement ? active : null;
    }
    seqRef.current += 1;
    itemRefs.current = [];
    setState({ items, anchorX: x, anchorY: y, viaKeyboard, seq: seqRef.current });
    setPlacement(null);
    setActiveIndex(viaKeyboard ? edgeRowMenuIndex(items, "first") : -1);
    return true;
  }, []);
  const getRowProps = useCallback((row) => ({
    onContextMenu: (event) => {
      const opts = optionsRef.current;
      if (opts.disabled) return;
      if (!supportsFinePointer()) return;
      if (isNativeContextMenuTarget(event.target, { allowOnLinks: opts.allowOnLinks })) return;
      if (hasActiveTextSelection()) return;
      if (openAt(row, event.clientX, event.clientY, false)) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    onKeyDown: (event) => {
      const opts = optionsRef.current;
      if (opts.disabled) return;
      const viaMenuKey = event.key === "ContextMenu" || event.shiftKey && event.key === "F10";
      if (!viaMenuKey) return;
      if (isNativeContextMenuTarget(event.target, { allowOnLinks: opts.allowOnLinks })) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (openAt(row, Math.round(rect.left) + 24, Math.round(rect.top) + 24, true)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }), [openAt]);
  useIsomorphicLayoutEffect(() => {
    if (!state) return;
    const element = menuRef.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    setPlacement(computeRowMenuPlacement({
      anchorX: state.anchorX,
      anchorY: state.anchorY,
      menuWidth: rect.width,
      menuHeight: rect.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight
    }));
  }, [state]);
  useEffect(() => {
    if (!state) return;
    if (activeIndex >= 0) itemRefs.current[activeIndex]?.focus({ preventScroll: true });
    else menuRef.current?.focus({ preventScroll: true });
  }, [state, activeIndex]);
  useRowMenuDismiss(state !== null, menuRef, close, state?.seq);
  const confirm = useConfirmOnce();
  const activate = useCallback(async (item) => {
    if (item.kind !== "action" || item.disabled) return;
    if (item.confirm && !await confirm(item.confirm)) return;
    close();
    item.onSelect();
  }, [close, confirm]);
  const onMenuKeyDown = useCallback((event) => {
    const items = state?.items;
    if (!items) return;
    const stop = () => {
      event.preventDefault();
      event.stopPropagation();
    };
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      stop();
      setActiveIndex((prev) => nextRowMenuIndex(items, prev, event.key === "ArrowDown" ? 1 : -1));
      return;
    }
    if (event.key === "Home" || event.key === "End") {
      stop();
      setActiveIndex(edgeRowMenuIndex(items, event.key === "Home" ? "first" : "last"));
      return;
    }
    if (event.key === "Tab") {
      stop();
      close();
      return;
    }
    if (event.key !== "Enter" && event.key !== " ") return;
    const item = activeIndex >= 0 ? items[activeIndex] : void 0;
    if (!item) return;
    if (item.kind === "link") {
      if (event.key === "Enter") {
        close();
        return;
      }
      stop();
      itemRefs.current[activeIndex]?.click();
      return;
    }
    stop();
    void activate(item);
  }, [activate, activeIndex, close, state]);
  const menu = mounted && state ? createPortal(
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: menuRef,
        role: "menu",
        "aria-label": options.ariaLabel ?? "\u884C\u306E\u64CD\u4F5C",
        tabIndex: -1,
        className: "sb-row-menu fixed z-[95] w-max min-w-[16rem] max-w-[22rem] overflow-y-auto overflow-x-hidden rounded-xl border p-1.5 focus:outline-none",
        style: {
          left: placement?.left ?? state.anchorX,
          top: placement?.top ?? state.anchorY,
          maxHeight: placement?.maxHeight,
          backgroundColor: ROW_MENU_COLORS.bg,
          borderColor: ROW_MENU_COLORS.line,
          color: ROW_MENU_COLORS.ink,
          boxShadow: ROW_MENU_COLORS.shadow,
          // 実寸を測るまでは見せない。visibility:hidden だとフォーカスできないので opacity で隠す。
          opacity: placement ? void 0 : 0,
          pointerEvents: placement ? void 0 : "none"
        },
        onContextMenu: (event) => event.preventDefault(),
        onKeyDown: onMenuKeyDown,
        children: state.items.map((item, index) => /* @__PURE__ */ jsx(
          RowContextMenuRow,
          {
            item,
            active: index === activeIndex,
            onHover: () => {
              if (isRowMenuSelectable(item)) setActiveIndex(index);
            },
            onActivate: () => {
              void activate(item);
            },
            onLinkClick: close,
            registerRef: (element) => {
              itemRefs.current[index] = element;
            }
          },
          `${item.kind}-${index}`
        ))
      },
      state.seq
    ),
    document.body
  ) : null;
  const openMenuAt = useCallback((row, x, y, viaKeyboard = true) => {
    openAt(row, x, y, viaKeyboard);
  }, [openAt]);
  return { getRowProps, menu, open: state !== null, close, openMenuAt };
}
export {
  useRowContextMenu
};
//# sourceMappingURL=useRowContextMenu.js.map