"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
const DEFAULT_GUIDE_PRIORITY = 100;
const START_GUIDE_EVENT = "smologi:start-guide";
const guideRegistry = /* @__PURE__ */ new Map();
const registryListeners = /* @__PURE__ */ new Set();
function notifyRegistry() {
  registryListeners.forEach((l) => l());
}
function sortedRegistry() {
  return Array.from(guideRegistry.values()).sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));
}
function useAvailableGuides() {
  const [list, setList] = useState([]);
  useEffect(() => {
    const cb = () => setList(sortedRegistry().map(({ id, label }) => ({ id, label })));
    registryListeners.add(cb);
    cb();
    return () => {
      registryListeners.delete(cb);
    };
  }, []);
  return list;
}
function startGuide(id) {
  window.dispatchEvent(new CustomEvent(START_GUIDE_EVENT, { detail: { id } }));
}
const CARD_W = 340;
const GUIDE_FINISHED_EVENT = "smologi:guide-finished";
let openGuideId = null;
function useGuideSeen(storageKey) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!storageKey) {
      setSeen(false);
      return;
    }
    const check = () => {
      try {
        setSeen(!!window.localStorage.getItem(storageKey));
      } catch {
        setSeen(false);
      }
    };
    check();
    window.addEventListener(GUIDE_FINISHED_EVENT, check);
    return () => window.removeEventListener(GUIDE_FINISHED_EVENT, check);
  }, [storageKey]);
  return seen;
}
const TONE_CLASSES = {
  gray: {
    cardBg: "bg-white",
    stepCount: "text-[11px] leading-[16px] font-semibold tracking-wide text-blue-600",
    close: "text-gray-300 hover:text-gray-500 leading-none",
    stepTitle: "mt-0.5 text-[14px] leading-[22px] font-semibold text-gray-900",
    stepBody: "mt-1.5 text-[13px] leading-relaxed text-gray-600",
    dotOn: "bg-blue-600",
    dotOff: "bg-gray-200",
    back: "rounded-md px-2.5 py-1.5 text-[12px] leading-[18px] font-medium text-gray-500 hover:bg-gray-50",
    primarySm: "rounded-md bg-blue-600 px-3.5 py-1.5 text-[12px] leading-[18px] font-semibold text-white hover:bg-blue-700",
    introBadge: "inline-flex items-center rounded-full bg-blue-600 px-2 py-0.5 text-[11px] leading-[16px] font-semibold text-white",
    introTitle: "text-[15px] leading-[22px] font-semibold text-gray-900",
    introBody: "mt-2 text-[14px] leading-relaxed text-gray-600",
    skip: "rounded-md px-3 py-2 text-[14px] leading-[22px] font-medium text-gray-500 hover:bg-gray-50",
    start: "rounded-md bg-blue-600 px-4 py-2 text-[14px] leading-[22px] font-semibold text-white hover:bg-blue-700"
  },
  palette: {
    cardBg: "bg-surface",
    stepCount: "text-meta font-semibold tracking-wide text-accent-ink",
    close: "text-ink-faint hover:text-ink-muted leading-none",
    stepTitle: "mt-0.5 text-body font-semibold text-ink",
    stepBody: "mt-1.5 text-[13px] leading-relaxed text-ink-muted",
    dotOn: "bg-accent",
    dotOff: "bg-surface-muted",
    back: "rounded-md px-2.5 py-1.5 text-note font-medium text-ink-muted hover:bg-surface-subtle",
    primarySm: "rounded-md bg-accent px-3.5 py-1.5 text-note font-semibold text-on-accent hover:bg-accent/90",
    introBadge: "inline-flex items-center rounded-full bg-accent px-2 py-0.5 text-meta font-semibold text-on-accent",
    introTitle: "text-item font-semibold text-ink",
    introBody: "mt-2 text-[14px] leading-relaxed text-ink-muted",
    skip: "rounded-md px-3 py-2 text-body font-medium text-ink-muted hover:bg-surface-subtle",
    start: "sm-btn sm-btn-primary"
  }
};
function GuideTour({
  storageKey,
  introTitle,
  introBody,
  steps,
  active = true,
  id,
  label,
  priority = DEFAULT_GUIDE_PRIORITY,
  showIntroOnMount = true,
  startLabel = "\u30AC\u30A4\u30C9\u3092\u958B\u59CB",
  onStepChange,
  seenState,
  onFinish,
  narrator,
  tone = "gray"
}) {
  const [phase, setPhase] = useState("hidden");
  const [idx, setIdx] = useState(0);
  const [rect, setRect] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [withNarrator, setWithNarrator] = useState(false);
  const [regTick, setRegTick] = useState(0);
  const cardRef = useRef(null);
  const [cardH, setCardH] = useState(0);
  useLayoutEffect(() => {
    if (phase !== "steps") return;
    setCardH(cardRef.current?.offsetHeight ?? 0);
  }, [phase, idx, rect]);
  useEffect(() => {
    setMounted(true);
  }, []);
  const externalSeen = seenState !== void 0;
  const narratorFinalStep = narrator?.finalStep;
  const allSteps = useMemo(
    () => withNarrator && narratorFinalStep ? [...steps, narratorFinalStep] : steps,
    [steps, withNarrator, narratorFinalStep]
  );
  const presenceSelector = narrator?.presenceSelector;
  const open = useCallback((next) => {
    setWithNarrator(!!presenceSelector && typeof document !== "undefined" && document.querySelector(presenceSelector) !== null);
    setIdx(0);
    setPhase(next);
  }, [presenceSelector]);
  useEffect(() => {
    if (phase === "hidden" || !id) return;
    openGuideId = id;
    return () => {
      if (openGuideId === id) openGuideId = null;
    };
  }, [phase, id]);
  useEffect(() => {
    if (!externalSeen) return;
    const bump = () => setRegTick((n) => n + 1);
    registryListeners.add(bump);
    window.addEventListener(GUIDE_FINISHED_EVENT, bump);
    return () => {
      registryListeners.delete(bump);
      window.removeEventListener(GUIDE_FINISHED_EVENT, bump);
    };
  }, [externalSeen]);
  useEffect(() => {
    if (externalSeen || !storageKey) return;
    if (!active || !showIntroOnMount || typeof window === "undefined") return;
    try {
      if (!window.localStorage.getItem(storageKey)) open("intro");
    } catch {
    }
  }, [externalSeen, active, showIntroOnMount, storageKey, open]);
  useEffect(() => {
    if (!externalSeen || !id) return;
    if (!active || !showIntroOnMount || !seenState || !seenState.autoShow || phase !== "hidden") return;
    if (seenState.seen.includes(id)) return;
    const t = window.setTimeout(() => {
      if (openGuideId && openGuideId !== id) return;
      const head = sortedRegistry().find((g) => g.auto && !seenState.seen.includes(g.id));
      if (head?.id === id) open("intro");
    }, 0);
    return () => window.clearTimeout(t);
  }, [externalSeen, active, showIntroOnMount, seenState, id, phase, open, regTick]);
  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);
  const finish = useCallback(() => {
    setPhase("hidden");
    if (storageKey) {
      try {
        window.localStorage.setItem(storageKey, (/* @__PURE__ */ new Date()).toISOString());
      } catch {
      }
    }
    onFinishRef.current?.();
    try {
      window.dispatchEvent(new CustomEvent(GUIDE_FINISHED_EVENT, { detail: { id, storageKey } }));
    } catch {
    }
  }, [id, storageKey]);
  const onStepChangeRef = useRef(onStepChange);
  useEffect(() => {
    onStepChangeRef.current = onStepChange;
  }, [onStepChange]);
  const stepIndex = phase === "steps" ? idx : null;
  useEffect(() => {
    onStepChangeRef.current?.(stepIndex);
    return () => {
      if (stepIndex !== null) onStepChangeRef.current?.(null);
    };
  }, [stepIndex]);
  useEffect(() => {
    if (!id || !active) return;
    guideRegistry.set(id, { id, label: label ?? introTitle, priority, auto: showIntroOnMount });
    notifyRegistry();
    const onStart = (e) => {
      const detail = e.detail;
      if (detail?.id !== id) return;
      open("steps");
    };
    window.addEventListener(START_GUIDE_EVENT, onStart);
    return () => {
      guideRegistry.delete(id);
      notifyRegistry();
      window.removeEventListener(START_GUIDE_EVENT, onStart);
    };
  }, [id, label, introTitle, priority, showIntroOnMount, active, open]);
  useLayoutEffect(() => {
    if (phase !== "steps") return;
    const step2 = allSteps[idx];
    const el = step2?.target ? document.querySelector(step2.target) : null;
    if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
    const update = () => setRect(el ? el.getBoundingClientRect() : null);
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    const iv = window.setInterval(update, 250);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      window.clearInterval(iv);
    };
  }, [phase, idx, allSteps]);
  useEffect(() => {
    if (phase === "hidden") return;
    const onKey = (e) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, finish]);
  if (!mounted || phase === "hidden" || !active) return null;
  const c = TONE_CLASSES[tone];
  const cardPos = (() => {
    if (!rect) return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 10;
    const h = cardH || 220;
    const left = Math.min(Math.max(rect.left, 12), Math.max(12, vw - CARD_W - 12));
    let top;
    if (rect.bottom + margin + h <= vh - 12) top = rect.bottom + margin;
    else if (rect.top - margin - h >= 12) top = rect.top - margin - h;
    else top = Math.max(12, vh - h - 12);
    return { left, top };
  })();
  const step = allSteps[idx];
  const isLast = idx === allSteps.length - 1;
  const showNarrator = withNarrator && !!narrator;
  const isNarratorFinal = showNarrator && !!narratorFinalStep && isLast;
  const stepCount = /* @__PURE__ */ jsxs("div", { className: c.stepCount, children: [
    "\u30B9\u30C6\u30C3\u30D7 ",
    idx + 1,
    " / ",
    allSteps.length
  ] });
  const stepCard = phase === "steps" && step && /* @__PURE__ */ jsxs(
    "div",
    {
      ref: cardRef,
      className: `fixed z-[1102] w-[340px] max-w-[calc(100vw-24px)] rounded-lg ${c.cardBg} p-4 shadow-xl ring-1 ring-black/10 row-fade-in`,
      style: cardPos ?? { left: "50%", top: "50%", transform: "translate(-50%, -50%)" },
      role: "dialog",
      "aria-label": step.title,
      children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-2", children: [
          narrator ? /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5", children: [
            showNarrator && /* @__PURE__ */ jsx("img", { src: narrator.portraitSrc, alt: narrator.name, width: 24, height: 24, draggable: false, className: "h-6 w-6 rounded-full object-cover ring-1 ring-line" }),
            stepCount
          ] }) : stepCount,
          /* @__PURE__ */ jsx("button", { type: "button", onClick: finish, className: c.close, "aria-label": "\u30AC\u30A4\u30C9\u3092\u7D42\u4E86", title: "\u30AC\u30A4\u30C9\u3092\u7D42\u4E86\uFF08\u4EE5\u5F8C\u8868\u793A\u3057\u307E\u305B\u3093\uFF09", children: "\xD7" })
        ] }),
        /* @__PURE__ */ jsx("h3", { className: c.stepTitle, children: step.title }),
        /* @__PURE__ */ jsx("div", { className: c.stepBody, children: step.body }),
        /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-center justify-between", children: [
          /* @__PURE__ */ jsx("div", { className: "flex items-center gap-1", children: allSteps.map((_, i) => /* @__PURE__ */ jsx("span", { className: `h-1.5 w-1.5 rounded-full ${i === idx ? c.dotOn : c.dotOff}` }, i)) }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            idx > 0 && /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setIdx(idx - 1), className: c.back, children: "\u623B\u308B" }),
            isLast ? /* @__PURE__ */ jsx("button", { type: "button", onClick: finish, className: c.primarySm, children: "\u30AC\u30A4\u30C9\u3092\u7D42\u4E86" }) : /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setIdx(idx + 1), className: c.primarySm, children: "\u6B21\u3078" })
          ] })
        ] })
      ]
    }
  );
  return createPortal(
    /* @__PURE__ */ jsxs(Fragment, { children: [
      phase === "intro" && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-[1100] flex items-center justify-center bg-black/40 p-4", role: "dialog", "aria-modal": "true", "aria-label": introTitle, children: /* @__PURE__ */ jsxs("div", { className: `w-full max-w-md rounded-xl ${c.cardBg} p-6 shadow-2xl row-fade-in`, children: [
        showNarrator && narrator ? /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3", children: [
          /* @__PURE__ */ jsx("img", { src: narrator.portraitSrc, alt: narrator.name, width: 56, height: 56, draggable: false, className: "h-14 w-14 flex-shrink-0 rounded-full object-cover ring-1 ring-line" }),
          /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
            /* @__PURE__ */ jsx("h2", { className: c.introTitle, children: narrator.greeting ?? introTitle }),
            /* @__PURE__ */ jsx("div", { className: c.introBody, children: introBody })
          ] })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("span", { className: c.introBadge, children: "GUIDE" }),
            /* @__PURE__ */ jsx("h2", { className: c.introTitle, children: introTitle })
          ] }),
          /* @__PURE__ */ jsx("div", { className: c.introBody, children: introBody })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-5 flex items-center justify-end gap-2", children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: finish,
              className: c.skip,
              title: "\u4EE5\u5F8C\u3053\u306E\u6848\u5185\u306F\u8868\u793A\u3055\u308C\u307E\u305B\u3093",
              children: "\u4ECA\u306F\u898B\u306A\u3044"
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => {
                setIdx(0);
                setPhase("steps");
              },
              className: c.start,
              children: startLabel
            }
          )
        ] })
      ] }) }),
      phase === "steps" && /* @__PURE__ */ jsxs(Fragment, { children: [
        rect ? /* @__PURE__ */ jsx(
          "div",
          {
            className: "fixed z-[1101] rounded-md transition-all duration-200",
            style: {
              left: rect.left - 6,
              top: rect.top - 6,
              width: rect.width + 12,
              height: rect.height + 12,
              boxShadow: isNarratorFinal ? "0 0 0 9999px rgba(15, 23, 42, 0.5), 0 0 0 3px rgb(var(--accent)), 0 0 18px 6px rgb(var(--accent) / 0.55)" : "0 0 0 9999px rgba(15, 23, 42, 0.5)",
              pointerEvents: "none"
            },
            "aria-hidden": true
          }
        ) : /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-[1101] bg-slate-900/50", "aria-hidden": true }),
        /* @__PURE__ */ jsx("div", { className: "fixed inset-0 z-[1101]", onClick: () => isLast ? finish() : setIdx(idx + 1), "aria-hidden": true }),
        stepCard
      ] })
    ] }),
    document.body
  );
}
export {
  GuideTour,
  startGuide,
  useAvailableGuides,
  useGuideSeen
};
//# sourceMappingURL=GuideTour.js.map