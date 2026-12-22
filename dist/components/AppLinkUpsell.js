"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { useCallback, useSyncExternalStore } from "react";
import { TEXT, WEIGHT } from "../lib/typography.js";
import { buttonClass } from "./Button.js";
import { CheckIcon } from "./Icons.js";
import { Modal } from "./Modal.js";
const NODE_BASE = "flex shrink-0 flex-col justify-center rounded-lg border-2 px-1.5 py-2 text-center [@container_(min-width:580px)]:w-24";
const NODE_TONE = {
  plain: "border-transparent bg-surface-muted text-ink",
  self: "border-transparent bg-accent text-on-accent",
  other: "border-dashed border-accent bg-surface text-accent-ink"
};
function FlowNode({ name, note, tone }) {
  return /* @__PURE__ */ jsxs("div", { className: `${NODE_BASE} ${NODE_TONE[tone]}`, "data-tone": tone, children: [
    /* @__PURE__ */ jsx("span", { className: `${TEXT.label} ${WEIGHT.strong}`, children: name }),
    note && /* @__PURE__ */ jsx("span", { className: TEXT.meta, children: note })
  ] });
}
const PIPE_ROW = "flex items-center gap-1";
const PIPE_RULE = "hidden h-px min-w-1 flex-1 bg-line-strong [@container_(min-width:580px)]:block";
const ARROW_WIDE = "hidden shrink-0 text-ink-muted [@container_(min-width:580px)]:inline";
const ARROW_NARROW = "shrink-0 text-ink-muted [@container_(min-width:580px)]:hidden";
function FlowPipe({ forward, back }) {
  return /* @__PURE__ */ jsxs("div", { className: `flex min-w-0 flex-1 flex-wrap justify-center gap-x-5 gap-y-1 px-2 py-2 text-ink [@container_(min-width:580px)]:flex-col [@container_(min-width:580px)]:flex-nowrap [@container_(min-width:580px)]:py-0 ${TEXT.meta}`, children: [
    /* @__PURE__ */ jsxs("div", { className: PIPE_ROW, children: [
      /* @__PURE__ */ jsx("span", { className: ARROW_NARROW, children: "\u25BC" }),
      /* @__PURE__ */ jsx("span", { className: PIPE_RULE }),
      /* @__PURE__ */ jsx("span", { children: forward }),
      /* @__PURE__ */ jsx("span", { className: PIPE_RULE }),
      /* @__PURE__ */ jsx("span", { className: ARROW_WIDE, children: "\u25B6" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: PIPE_ROW, children: [
      /* @__PURE__ */ jsx("span", { className: ARROW_NARROW, children: "\u25B2" }),
      /* @__PURE__ */ jsx("span", { className: ARROW_WIDE, children: "\u25C0" }),
      /* @__PURE__ */ jsx("span", { className: PIPE_RULE }),
      /* @__PURE__ */ jsx("span", { children: back }),
      /* @__PURE__ */ jsx("span", { className: PIPE_RULE })
    ] })
  ] });
}
const FLOW_LABEL = "Amazon \u3068 Seller \u306E\u9593\u3067\u5728\u5EAB\u6570\u3068\u6CE8\u6587\u30FB\u8FD4\u9001\u304C\u3001Seller \u3068\u30B9\u30E2\u30ED\u30B8\u306E\u9593\u3067\u7D0D\u54C1\u30FB\u8FD4\u9001\u306E\u4E88\u5B9A\u3068\u5728\u5EAB\u6570\u30FB\u539F\u4FA1\u30FB\u9001\u6599\u304C\u884C\u304D\u6765\u3057\u307E\u3059\u3002";
function AppLinkFlow({ self, className = "" }) {
  return /* @__PURE__ */ jsx("div", { role: "img", "aria-label": FLOW_LABEL, className: `[container-type:inline-size] ${className}`, children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-stretch rounded-lg border border-accent/30 bg-surface p-3 [@container_(min-width:580px)]:flex-row", children: [
    /* @__PURE__ */ jsx(FlowNode, { name: "Amazon", tone: "plain" }),
    /* @__PURE__ */ jsx(FlowPipe, { forward: "\u5728\u5EAB\u6570", back: "\u6CE8\u6587\u30FB\u8FD4\u9001" }),
    /* @__PURE__ */ jsx(FlowNode, { name: "Seller", note: "\u8CA9\u58F2\u30FB\u5229\u76CA", tone: self === "seller" ? "self" : "other" }),
    /* @__PURE__ */ jsx(FlowPipe, { forward: "\u7D0D\u54C1\u30FB\u8FD4\u9001\u306E\u4E88\u5B9A", back: "\u5728\u5EAB\u6570\u30FB\u539F\u4FA1\u30FB\u9001\u6599" }),
    /* @__PURE__ */ jsx(FlowNode, { name: "\u30B9\u30E2\u30ED\u30B8", note: "\u5009\u5EAB\u30FB\u5728\u5EAB", tone: self === "smologi" ? "self" : "other" })
  ] }) });
}
const BADGE_CLASS = `inline-flex shrink-0 items-center whitespace-nowrap rounded bg-accent px-1.5 py-0.5 text-on-accent ${TEXT.meta} ${WEIGHT.strong}`;
const LINK_CLASS = `text-accent-ink underline underline-offset-2 ${TEXT.label} ${WEIGHT.strong}`;
function AppLinkUpsellCard({ badge, title, self, points, primaryLabel, onPrimary, secondary, footnote }) {
  return /* @__PURE__ */ jsxs("div", { className: "max-w-2xl rounded-lg border border-accent/30 bg-accent-soft p-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: BADGE_CLASS, children: badge }),
      /* @__PURE__ */ jsx("h3", { className: `text-accent-ink ${TEXT.item} ${WEIGHT.strong}`, children: title })
    ] }),
    /* @__PURE__ */ jsx(AppLinkFlow, { self, className: "mt-3.5" }),
    /* @__PURE__ */ jsx("ul", { className: "mt-3.5 grid gap-1.5", children: points.map((point) => /* @__PURE__ */ jsxs("li", { className: `flex items-start gap-2 text-accent-ink ${TEXT.body} ${WEIGHT.strong}`, children: [
      /* @__PURE__ */ jsx("span", { className: "mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-accent text-on-accent", children: /* @__PURE__ */ jsx(CheckIcon, { className: "h-3 w-3", strokeWidth: 3 }) }),
      point
    ] }, point)) }),
    /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-wrap items-center gap-x-4 gap-y-2", children: [
      /* @__PURE__ */ jsx("button", { type: "button", onClick: onPrimary, className: buttonClass({ variant: "primary" }), children: primaryLabel }),
      secondary && ("href" in secondary ? /* @__PURE__ */ jsx("a", { href: secondary.href, className: LINK_CLASS, children: secondary.label }) : /* @__PURE__ */ jsx("button", { type: "button", onClick: secondary.onClick, className: LINK_CLASS, children: secondary.label }))
    ] }),
    footnote != null && /* @__PURE__ */ jsx("div", { className: `mt-2 text-accent-ink ${TEXT.note}`, children: footnote })
  ] });
}
function AppLinkHintLine({ text, actionLabel, onAction, dismissLabel = "\u8868\u793A\u3057\u306A\u3044", onDismiss }) {
  return /* @__PURE__ */ jsxs("div", { className: `flex items-center gap-2 rounded-lg border border-accent/30 bg-accent-soft px-2.5 py-1 text-accent-ink ${TEXT.label}`, children: [
    /* @__PURE__ */ jsx("span", { className: "min-w-0 flex-1", children: text }),
    /* @__PURE__ */ jsx("button", { type: "button", onClick: onAction, className: `shrink-0 whitespace-nowrap px-1 py-1 ${LINK_CLASS}`, children: actionLabel }),
    /* @__PURE__ */ jsx("button", { type: "button", onClick: onDismiss, className: `shrink-0 whitespace-nowrap px-1 py-1 text-ink-muted hover:text-ink ${TEXT.note}`, children: dismissLabel })
  ] });
}
const HINT_KEY_PREFIX = "app-link-hint:";
const dismissedInMemory = /* @__PURE__ */ new Set();
const hintListeners = /* @__PURE__ */ new Set();
function subscribeHint(listener) {
  hintListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    hintListeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
function readHintDismissed(storageKey) {
  if (dismissedInMemory.has(storageKey)) return true;
  try {
    return window.localStorage.getItem(storageKey) != null;
  } catch {
    return false;
  }
}
function useAppLinkHintDismissed(key) {
  const storageKey = `${HINT_KEY_PREFIX}${key}`;
  const dismissed = useSyncExternalStore(subscribeHint, () => readHintDismissed(storageKey), () => true);
  const dismiss = useCallback(() => {
    dismissedInMemory.add(storageKey);
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch {
    }
    hintListeners.forEach((listener) => listener());
  }, [storageKey]);
  return [dismissed, dismiss];
}
function AppLinkStartModal({
  open,
  onClose,
  badge,
  title,
  lead,
  steps,
  primaryLabel,
  primaryHref,
  canStart = true,
  cannotStartText = "\u7BA1\u7406\u8005\u306E\u30A2\u30AB\u30A6\u30F3\u30C8\u304B\u3089\u59CB\u3081\u3089\u308C\u307E\u3059"
}) {
  return /* @__PURE__ */ jsx(
    Modal,
    {
      open,
      onClose,
      size: "lg",
      title: /* @__PURE__ */ jsxs("span", { className: "flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: BADGE_CLASS, children: badge }),
        title
      ] }),
      subtitle: lead,
      showLaterButton: true,
      footerClassName: "flex flex-wrap items-center justify-end gap-2",
      footer: canStart ? /* @__PURE__ */ jsx("a", { href: primaryHref, target: "_blank", rel: "noopener noreferrer", className: buttonClass({ variant: "primary" }), children: primaryLabel }) : /* @__PURE__ */ jsx("p", { className: `order-first mr-auto text-ink-muted ${TEXT.label}`, children: cannotStartText }),
      children: /* @__PURE__ */ jsx("ol", { className: "grid gap-2", children: steps.map((step, index) => /* @__PURE__ */ jsxs("li", { className: "flex items-start gap-2.5 rounded-lg border border-line px-3 py-2.5", children: [
        /* @__PURE__ */ jsx("span", { className: `inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-ink-muted ${TEXT.note} ${WEIGHT.strong}`, children: index + 1 }),
        /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsx("div", { className: `text-ink ${TEXT.body} ${WEIGHT.strong}`, children: step.title }),
          /* @__PURE__ */ jsx("div", { className: `text-ink-muted ${TEXT.note}`, children: step.description })
        ] })
      ] }, step.title)) })
    }
  );
}
export {
  AppLinkFlow,
  AppLinkHintLine,
  AppLinkStartModal,
  AppLinkUpsellCard,
  useAppLinkHintDismissed
};
//# sourceMappingURL=AppLinkUpsell.js.map