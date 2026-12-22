"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { Modal } from "../Modal.js";
import { Segment } from "../Segment.js";
import { TEXT } from "../../lib/typography.js";
const EXPIRY = { none: null, "90": 90, "365": 365 };
const LABEL = `mb-1 block ${TEXT.note} font-semibold text-ink-muted`;
const PANEL = "!w-[min(576px,100%)] !max-w-none !max-h-[85vh]";
function KeyCopyField({ value }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1500);
  };
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
    /* @__PURE__ */ jsx("div", { className: `min-w-[240px] flex-1 truncate rounded-[10px] bg-surface-muted px-3 py-[9px] font-mono ${TEXT.label} text-ink`, children: value }),
    /* @__PURE__ */ jsx("button", { type: "button", className: "sm-btn sm-btn-secondary sm-btn-sm", onClick: () => void copy(), "aria-live": "polite", children: copied ? "\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F" : "\u30B3\u30D4\u30FC" })
  ] });
}
function ApiKeyIssueDialog({ open, targets, canWrite, copy, onIssue, onClose }) {
  const [name, setName] = useState("");
  const [write, setWrite] = useState("read");
  const [picked, setPicked] = useState(() => targets.map((s) => s.id));
  const [expiry, setExpiry] = useState("none");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [key, setKey] = useState(null);
  const close = () => {
    if (busy) return;
    setName("");
    setWrite("read");
    setPicked(targets.map((s) => s.id));
    setExpiry("none");
    setError("");
    setKey(null);
    onClose();
  };
  const toggle = (id) => setPicked((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]);
  const submit = async () => {
    if (!name.trim()) return setError("\u540D\u524D\u3092\u5165\u308C\u3066\u304F\u3060\u3055\u3044\u3002");
    if (picked.length === 0) return setError(`${copy.target}\u30921\u3064\u4EE5\u4E0A\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002`);
    setBusy(true);
    setError("");
    const r = await onIssue({ name: name.trim(), write: write === "write", accountIds: picked, expiresInDays: EXPIRY[expiry] });
    setBusy(false);
    if ("error" in r) setError(r.error);
    else setKey(r.key);
  };
  if (key) {
    return /* @__PURE__ */ jsxs(
      Modal,
      {
        open,
        onClose: close,
        title: "API \u30AD\u30FC\u3092\u767A\u884C\u3057\u307E\u3057\u305F",
        dismissable: false,
        panelClassName: PANEL,
        footer: /* @__PURE__ */ jsx("button", { type: "button", className: "sm-btn sm-btn-primary", onClick: close, children: "\u4FDD\u5B58\u3057\u305F\u306E\u3067\u9589\u3058\u308B" }),
        children: [
          /* @__PURE__ */ jsx("p", { className: `m-0 mb-3 ${TEXT.body} text-warning-ink`, children: "\u3053\u306E\u30AD\u30FC\u306F\u4ECA\u3060\u3051\u8868\u793A\u3055\u308C\u307E\u3059\u3002\u9589\u3058\u308B\u3068\u4E8C\u5EA6\u3068\u8868\u793A\u3067\u304D\u307E\u305B\u3093\u3002\u5B89\u5168\u306A\u5834\u6240\u306B\u4FDD\u5B58\u3057\u3066\u304F\u3060\u3055\u3044\u3002" }),
          /* @__PURE__ */ jsx(KeyCopyField, { value: key }),
          /* @__PURE__ */ jsx("p", { className: `m-0 mt-3 ${TEXT.label} text-ink-muted`, children: "\u306A\u304F\u3057\u305F\u3068\u304D\u306F\u3001\u3053\u306E\u30AD\u30FC\u3092\u6B62\u3081\u3066\u65B0\u3057\u304F\u767A\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002" })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsx(
    Modal,
    {
      open,
      onClose: close,
      title: "API \u30AD\u30FC\u3092\u767A\u884C",
      dirty: name.trim() !== "",
      panelClassName: PANEL,
      onSubmit: (e) => {
        e.preventDefault();
        void submit();
      },
      footer: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("button", { type: "button", className: "sm-btn sm-btn-secondary", onClick: close, disabled: busy, children: "\u3042\u3068\u3067" }),
        /* @__PURE__ */ jsx("button", { type: "submit", className: "sm-btn sm-btn-primary", disabled: busy, children: busy ? "\u767A\u884C\u4E2D\u2026" : "\u767A\u884C\u3059\u308B" })
      ] }),
      children: /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
        /* @__PURE__ */ jsxs("label", { className: "block", children: [
          /* @__PURE__ */ jsx("span", { className: LABEL, children: "\u540D\u524D\uFF08\u3042\u3068\u3067\u898B\u5206\u3051\u308B\u305F\u3081\uFF09" }),
          /* @__PURE__ */ jsx("input", { className: "sm-field w-full", value: name, maxLength: 60, placeholder: copy.namePlaceholder ?? "\u4F8B: \u58F2\u4E0A\u306E\u96C6\u8A08\u30B7\u30FC\u30C8", onChange: (e) => setName(e.target.value) })
        ] }),
        copy.readOnly ? null : /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("span", { className: LABEL, children: "\u3067\u304D\u308B\u3053\u3068" }),
          /* @__PURE__ */ jsx(
            Segment,
            {
              ariaLabel: "\u3067\u304D\u308B\u3053\u3068",
              value: write,
              onChange: setWrite,
              options: [
                { value: "read", label: "\u8AAD\u3080\u3060\u3051" },
                { value: "write", label: copy.writeLabel ?? "\u8AAD\u3080\uFF0B\u5909\u66F4", disabled: !canWrite, title: canWrite ? void 0 : copy.writeDisabledHint }
              ]
            }
          ),
          write === "write" ? /* @__PURE__ */ jsx("p", { className: `m-0 mt-1.5 ${TEXT.note} text-ink-muted`, children: copy.writeNote }) : null,
          write === "read" && copy.readNote ? /* @__PURE__ */ jsx("p", { className: `m-0 mt-1.5 ${TEXT.note} text-ink-muted`, children: copy.readNote }) : null
        ] }),
        targets.length > 1 ? /* @__PURE__ */ jsxs("fieldset", { className: "m-0 border-0 p-0", children: [
          /* @__PURE__ */ jsx("legend", { className: LABEL, children: copy.target }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-x-4 gap-y-1.5", children: targets.map((s) => /* @__PURE__ */ jsxs("label", { className: `inline-flex items-center gap-1.5 ${TEXT.body} text-ink`, children: [
            /* @__PURE__ */ jsx("input", { type: "checkbox", checked: picked.includes(s.id), onChange: () => toggle(s.id) }),
            s.name
          ] }, s.id)) })
        ] }) : null,
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("span", { className: LABEL, children: "\u671F\u9650" }),
          /* @__PURE__ */ jsx(
            Segment,
            {
              ariaLabel: "\u671F\u9650",
              value: expiry,
              onChange: setExpiry,
              options: [{ value: "none", label: "\u306A\u3057" }, { value: "90", label: "90\u65E5" }, { value: "365", label: "1\u5E74" }]
            }
          )
        ] }),
        copy.issueNote ? /* @__PURE__ */ jsx("p", { className: `m-0 rounded-[10px] bg-surface-subtle px-3 py-2 ${TEXT.note} text-ink-muted`, children: copy.issueNote }) : null,
        error ? /* @__PURE__ */ jsx("p", { className: `m-0 ${TEXT.note} text-danger-ink`, role: "alert", children: error }) : null
      ] })
    }
  );
}
export {
  ApiKeyIssueDialog
};
//# sourceMappingURL=ApiKeyIssueDialog.js.map