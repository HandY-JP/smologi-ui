import { jsx, jsxs } from "react/jsx-runtime";
import { buttonClass } from "../Button.js";
import { MailIcon } from "../Icons.js";
import { TEXT, WEIGHT } from "../../lib/typography.js";
import { contactHref, ERROR_SCREEN_COPY } from "./error-screen-copy.js";
import { FallingDigits } from "./FallingDigits.js";
const LINK_CLASS = `sm-error-link inline-flex items-center gap-1.5 px-0.5 py-1.5 underline underline-offset-[3px] ${TEXT.body}`;
function Action({ action, main }) {
  const className = main ? buttonClass({ variant: "primary" }) : LINK_CLASS;
  if ("onClick" in action) return /* @__PURE__ */ jsx("button", { type: "button", className, onClick: action.onClick, children: action.label });
  if ("href" in action) return /* @__PURE__ */ jsx("a", { className, href: action.href, children: action.label });
  return /* @__PURE__ */ jsxs("a", { className, href: contactHref(action), children: [
    /* @__PURE__ */ jsx(MailIcon, {}),
    action.label
  ] });
}
function ErrorScreen({ kind, title, body, primary, secondary, contact, fullPage = false }) {
  const copy = ERROR_SCREEN_COPY[kind];
  const actions = (kind === "403" && !primary ? [contact, secondary] : [primary, secondary, contact]).filter((a) => a != null);
  const card = /* @__PURE__ */ jsxs("section", { className: "sm-error mx-auto w-full max-w-[848px]", children: [
    /* @__PURE__ */ jsx(FallingDigits, { text: copy.digits }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-2.5 px-4 pb-7 pt-6 text-center sm:px-6", children: [
      /* @__PURE__ */ jsx("div", { className: `sm-error-muted tabular-nums tracking-[0.08em] ${TEXT.note}`, children: copy.code }),
      /* @__PURE__ */ jsx("h1", { className: `text-balance [word-break:auto-phrase] ${TEXT.heading} max-[480px]:text-[18px] max-[480px]:leading-[26px] ${WEIGHT.strong}`, children: title ?? copy.title }),
      /* @__PURE__ */ jsx("div", { className: `sm-error-muted max-w-[30em] [word-break:auto-phrase] ${TEXT.item}`, children: body ?? copy.body }),
      actions.length > 0 && /* @__PURE__ */ jsx("div", { className: "mt-2.5 flex flex-wrap items-center justify-center gap-x-[18px] gap-y-2.5", children: actions.map((action, i) => /* @__PURE__ */ jsx(Action, { action, main: i === 0 }, action.label)) }),
      contact && /* @__PURE__ */ jsxs("div", { className: `sm-error-muted mt-1 [overflow-wrap:anywhere] ${TEXT.note}`, children: [
        "\u30E1\u30FC\u30EB\u304C\u958B\u304B\u306A\u3044\u3068\u304D\u306E\u5B9B\u5148: ",
        contact.email.split(",").join("\u3001")
      ] })
    ] })
  ] });
  return fullPage ? /* @__PURE__ */ jsx("main", { className: "flex min-h-screen flex-col justify-center px-4 py-5", children: card }) : card;
}
export {
  ErrorScreen
};
//# sourceMappingURL=ErrorScreen.js.map