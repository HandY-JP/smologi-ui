"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
function scrollWordmarkProgress(top, height, viewportBottom) {
  return Math.max(0, Math.min(100, (viewportBottom - top) / (height + 120) * 100));
}
function findScroller(el, selector) {
  if (selector) return el.closest(selector);
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    const { overflowY } = window.getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") return node;
  }
  return null;
}
function ScrollWordmark({
  text = "Smologi",
  dot = true,
  scrollSelector,
  scrollRef,
  className,
  style
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--wp", "100%");
      return;
    }
    const scroller = scrollRef?.current ?? findScroller(el, scrollSelector);
    const target = scroller ?? window;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const viewportBottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
      el.style.setProperty("--wp", `${scrollWordmarkProgress(rect.top, rect.height, viewportBottom)}%`);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    target.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      target.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [scrollSelector, scrollRef]);
  const word = /* @__PURE__ */ jsxs(Fragment, { children: [
    text,
    dot && /* @__PURE__ */ jsx("b", { children: "." })
  ] });
  return /* @__PURE__ */ jsxs("div", { ref, "aria-hidden": "true", className: ["scroll-wordmark", className].filter(Boolean).join(" "), style, children: [
    /* @__PURE__ */ jsx("span", { className: "scroll-wordmark-outline", children: word }),
    /* @__PURE__ */ jsx("span", { className: "scroll-wordmark-fill", children: word })
  ] });
}
export {
  ScrollWordmark,
  scrollWordmarkProgress
};
//# sourceMappingURL=ScrollWordmark.js.map