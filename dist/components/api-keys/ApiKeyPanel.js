"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { ConfirmDialog } from "../ConfirmDialog.js";
import { RowMenuIcon } from "../row-context-menu/icons.js";
import { useToast } from "../Toast.js";
import { TEXT } from "../../lib/typography.js";
import { ApiKeyIssueDialog } from "./ApiKeyIssueDialog.js";
import { API_KEY_BASE_PATH, apiKeyCurlExample, apiKeyTargetsLabel, formatApiKeyCount, formatApiKeyLastUsed } from "./format.js";
const TH = `px-2 py-1.5 text-left ${TEXT.note} font-semibold text-ink-muted whitespace-nowrap border-b border-line`;
const TD = "px-2 py-[11px] align-middle border-b border-line group-last:border-b-0";
const CONFIRM_PANEL = "!w-[min(448px,100%)] !max-w-none";
function Card({ title, lead, children }) {
  return /* @__PURE__ */ jsxs("section", { className: "rounded-2xl border border-line bg-surface p-5", children: [
    /* @__PURE__ */ jsx("h2", { className: `m-0 ${TEXT.item} font-semibold text-ink`, children: title }),
    /* @__PURE__ */ jsx("p", { className: `m-0 mt-1 ${TEXT.label} text-ink-muted`, children: lead }),
    children
  ] });
}
const DEFAULT_WRITE_LABEL = "\u8AAD\u3080\uFF0B\u5909\u66F4";
function AbilityTag({ write, writeLabel }) {
  const tone = write ? "bg-success-soft text-success-ink" : "bg-surface-muted text-ink-muted";
  return /* @__PURE__ */ jsx("span", { className: `inline-block whitespace-nowrap rounded-full px-2.5 py-px ${TEXT.note} font-semibold ${tone}`, children: write ? writeLabel : "\u8AAD\u3080\u3060\u3051" });
}
function ApiKeyPanel({ data, copy, onIssue, onRevoke }) {
  const toast = useToast();
  const [issuing, setIssuing] = useState(false);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const keys = data.keys.filter((k) => k.state !== "revoked");
  const activeCount = keys.filter((k) => k.state === "active").length;
  const showTargets = data.stores.length > 1;
  const now = /* @__PURE__ */ new Date();
  const full = activeCount >= data.maxActive;
  const basePath = copy.apiBasePath ?? API_KEY_BASE_PATH;
  const stop = async () => {
    if (!target) return;
    setBusy(true);
    const error = await onRevoke(target.id);
    setBusy(false);
    if (error) toast.showError(error);
    else setTarget(null);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      Card,
      {
        title: "API \u30AD\u30FC",
        lead: copy.keysLead ?? "\u81EA\u793E\u306E\u30B7\u30B9\u30C6\u30E0\u3084\u30B9\u30D7\u30EC\u30C3\u30C9\u30B7\u30FC\u30C8\u304B\u3089\u3001AI\u63A5\u7D9A\u3068\u540C\u3058\u30C7\u30FC\u30BF\u3092\u8AAD\u3081\u308B\u3088\u3046\u306B\u3057\u307E\u3059\u3002\u30AD\u30FC\u3092\u6301\u3064\u76F8\u624B\u306F\u3053\u306E\u4F1A\u793E\u306E\u30C7\u30FC\u30BF\u3092\u8AAD\u3081\u308B\u306E\u3067\u3001\u53D6\u308A\u6271\u3044\u306B\u6CE8\u610F\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
        children: [
          data.canManage ? /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              className: "sm-btn sm-btn-primary sm-btn-sm mt-3",
              disabled: Boolean(data.blocked) || full || data.stores.length === 0,
              title: data.blocked?.message ?? (full ? `\u6709\u52B9\u306A\u30AD\u30FC\u306F ${data.maxActive} \u672C\u307E\u3067\u3067\u3059` : void 0),
              onClick: () => setIssuing(true),
              children: "\u30AD\u30FC\u3092\u767A\u884C"
            }
          ) : /* @__PURE__ */ jsx("p", { className: `m-0 mt-2 ${TEXT.note} text-ink-muted`, children: "\u30AD\u30FC\u306E\u767A\u884C\u3068\u505C\u6B62\u306F\u30AA\u30FC\u30CA\u30FC\u304C\u884C\u3044\u307E\u3059\u3002" }),
          data.blocked && data.canManage ? /* @__PURE__ */ jsx("p", { className: `m-0 mt-2 ${TEXT.note} text-ink-muted`, children: data.blocked.message }) : null,
          keys.length === 0 ? /* @__PURE__ */ jsx("p", { className: `m-0 py-[26px] text-center ${TEXT.body} text-ink-muted`, children: "\u307E\u3060 API \u30AD\u30FC\u306F\u3042\u308A\u307E\u305B\u3093\u3002\u300C\u30AD\u30FC\u3092\u767A\u884C\u300D\u304B\u3089\u4F5C\u308C\u307E\u3059\u3002" }) : /* @__PURE__ */ jsx("div", { className: "mt-3.5 overflow-x-auto", children: /* @__PURE__ */ jsxs("table", { className: `w-full border-collapse ${TEXT.body} text-ink`, children: [
            /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
              /* @__PURE__ */ jsx("th", { className: TH, children: "\u540D\u524D" }),
              /* @__PURE__ */ jsx("th", { className: TH, children: "\u3067\u304D\u308B\u3053\u3068" }),
              showTargets ? /* @__PURE__ */ jsx("th", { className: `${TH} hidden md:table-cell`, children: copy.target }) : null,
              /* @__PURE__ */ jsx("th", { className: `${TH} hidden md:table-cell`, children: "\u767A\u884C\u3057\u305F\u4EBA" }),
              /* @__PURE__ */ jsx("th", { className: `${TH} hidden sm:table-cell`, children: "\u6700\u5F8C\u306B\u4F7F\u3063\u305F\u65E5" }),
              /* @__PURE__ */ jsx("th", { className: `${TH} hidden !text-right sm:table-cell`, children: "\u4ECA\u65E5\u306E\u56DE\u6570" }),
              /* @__PURE__ */ jsx("th", { className: TH, children: /* @__PURE__ */ jsx("span", { className: "sr-only", children: "\u6B62\u3081\u308B" }) })
            ] }) }),
            /* @__PURE__ */ jsx("tbody", { children: keys.map((k) => /* @__PURE__ */ jsxs("tr", { className: "group", children: [
              /* @__PURE__ */ jsxs("td", { className: TD, children: [
                /* @__PURE__ */ jsx("span", { className: "font-semibold", children: k.name }),
                /* @__PURE__ */ jsxs("span", { className: `block font-mono ${TEXT.note} text-ink-muted`, children: [
                  k.keyPrefix,
                  "\u2026",
                  k.state === "expired" ? "\uFF08\u671F\u9650\u5207\u308C\uFF09" : ""
                ] }),
                /* @__PURE__ */ jsxs("span", { className: `block ${TEXT.note} text-ink-muted sm:hidden`, children: [
                  "\u6700\u5F8C\u306B\u4F7F\u3063\u305F\u65E5 ",
                  formatApiKeyLastUsed(k.lastUsedAt, now),
                  "\u30FB\u4ECA\u65E5 ",
                  formatApiKeyCount(k.todayCount),
                  " \u56DE"
                ] })
              ] }),
              /* @__PURE__ */ jsx("td", { className: TD, children: /* @__PURE__ */ jsx(AbilityTag, { write: k.write, writeLabel: copy.writeLabel ?? DEFAULT_WRITE_LABEL }) }),
              showTargets ? /* @__PURE__ */ jsx("td", { className: `${TD} hidden md:table-cell`, children: apiKeyTargetsLabel(k, copy.allTargets) }) : null,
              /* @__PURE__ */ jsx("td", { className: `${TD} hidden md:table-cell`, children: k.createdByEmail }),
              /* @__PURE__ */ jsx("td", { className: `${TD} hidden whitespace-nowrap tabular-nums sm:table-cell`, children: formatApiKeyLastUsed(k.lastUsedAt, now) }),
              /* @__PURE__ */ jsx("td", { className: `${TD} hidden text-right tabular-nums sm:table-cell`, children: formatApiKeyCount(k.todayCount) }),
              /* @__PURE__ */ jsx("td", { className: `${TD} w-10 text-right`, children: data.canManage ? /* @__PURE__ */ jsx("button", { type: "button", className: "rounded-md p-2 text-danger-ink hover:bg-danger-soft", "aria-label": `${k.name} \u3092\u6B62\u3081\u308B`, title: `${k.name} \u3092\u6B62\u3081\u308B`, onClick: () => setTarget(k), children: /* @__PURE__ */ jsx(RowMenuIcon, { name: "trash", className: "h-5 w-5" }) }) : null })
            ] }, k.id)) })
          ] }) }),
          keys.length > 0 ? /* @__PURE__ */ jsx("p", { className: `m-0 mt-3.5 ${TEXT.label} text-ink-muted`, children: copy.limitNote ?? /* @__PURE__ */ jsxs(Fragment, { children: [
            "\u4ECA\u65E5\u306E API \u306E\u5229\u7528 ",
            /* @__PURE__ */ jsx("b", { className: "tabular-nums text-ink", children: formatApiKeyCount(data.today) }),
            " \u56DE\u3002",
            showTargets ? `1\u65E5\u306E\u4E0A\u9650\u306F\u3001\u547C\u3073\u51FA\u3057\u305F\u30AD\u30FC\u306E${copy.target}1\u3064\u3042\u305F\u308A ${formatApiKeyCount(data.perStorePerDay)} \u56DE\u3067\u3059\uFF08\u4F1A\u793E\u3067\u5408\u8A08\u3057\u3066\u6570\u3048\u307E\u3059\u3002\u65E5\u672C\u6642\u9593 0\u6642\u306B\u623B\u308A\u307E\u3059\u3002AI\u63A5\u7D9A\u306E\u56DE\u6570\u3068\u306F\u5225\u3067\u3059\uFF09\u3002` : `1\u65E5\u306E\u4E0A\u9650\u306F ${formatApiKeyCount(data.perStorePerDay)} \u56DE\u3067\u3059\uFF08\u65E5\u672C\u6642\u9593 0\u6642\u306B\u623B\u308A\u307E\u3059\u3002AI\u63A5\u7D9A\u306E\u56DE\u6570\u3068\u306F\u5225\u3067\u3059\uFF09\u3002`
          ] }) }) : null
        ]
      }
    ),
    /* @__PURE__ */ jsxs(Card, { title: "\u4F7F\u3044\u65B9", lead: copy.usageLead ?? "\u30AD\u30FC\u3092\u4ED8\u3051\u3066\u547C\u3073\u51FA\u3057\u307E\u3059\u3002\u4F7F\u3048\u308B\u9053\u5177\u3068\u9805\u76EE\u306F AI\u63A5\u7D9A\u3068\u540C\u3058\u3067\u3059\u3002", children: [
      /* @__PURE__ */ jsx("pre", { className: `m-0 mt-3 overflow-x-auto rounded-[10px] bg-surface-muted px-3 py-2.5 font-mono ${TEXT.note} text-ink`, children: apiKeyCurlExample(copy.origin, copy.example.tool, copy.example.args, { basePath, headers: copy.exampleHeaders }) }),
      /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap gap-2", children: [
        /* @__PURE__ */ jsx("a", { className: "sm-btn sm-btn-secondary sm-btn-sm no-underline", href: `${copy.origin}${basePath}/docs.md`, target: "_blank", rel: "noreferrer", children: "\u8AAC\u660E\u66F8\u3092\u958B\u304F" }),
        /* @__PURE__ */ jsx("a", { className: "sm-btn sm-btn-secondary sm-btn-sm no-underline", href: `${copy.origin}${basePath}/openapi.json`, target: "_blank", rel: "noreferrer", children: "\u4ED5\u69D8\u66F8\uFF08OpenAPI\uFF09" })
      ] }),
      /* @__PURE__ */ jsx("p", { className: `m-0 mt-3 ${TEXT.note} text-ink-muted`, children: copy.note })
    ] }),
    issuing ? /* @__PURE__ */ jsx(ApiKeyIssueDialog, { open: true, targets: data.stores, canWrite: data.canWrite, copy, onIssue, onClose: () => setIssuing(false) }) : null,
    /* @__PURE__ */ jsx(
      ConfirmDialog,
      {
        open: target !== null,
        panelClassName: CONFIRM_PANEL,
        title: "\u3053\u306E\u30AD\u30FC\u3092\u6B62\u3081\u307E\u3059\u304B\uFF1F",
        lines: [copy.revokeLine ?? "\u6B62\u3081\u308B\u3068\u3001\u3053\u306E\u30AD\u30FC\u3092\u4F7F\u3063\u3066\u3044\u308B\u9023\u643A\u306F\u3059\u3050\u306B\u8AAD\u3081\u306A\u304F\u306A\u308A\u307E\u3059\u3002\u5143\u306B\u306F\u623B\u305B\u307E\u305B\u3093\u3002"],
        confirmLabel: "\u30AD\u30FC\u3092\u6B62\u3081\u308B",
        cancelLabel: "\u3042\u3068\u3067",
        tone: "danger",
        busy,
        onClose: () => {
          if (!busy) setTarget(null);
        },
        onConfirm: () => void stop()
      }
    )
  ] });
}
export {
  ApiKeyPanel
};
//# sourceMappingURL=ApiKeyPanel.js.map