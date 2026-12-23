"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { TEXT } from "../../lib/typography.js";
import { Button, FIELD_CLASS } from "../Button.js";
import { Modal } from "../Modal.js";
import { ChoiceChips } from "./ChoiceChips.js";
import { checkInviteEmail } from "./model.js";
import { StaffPickList } from "./StaffPickList.js";
import { StaffRoleField } from "./StaffRoleField.js";
function StaffAddDialog(props) {
  return props.open ? /* @__PURE__ */ jsx(StaffAddBody, { ...props }) : null;
}
function StaffAddBody({
  onClose,
  appName,
  roles,
  defaultRole,
  candidates,
  loadError,
  onRetry,
  canInvite,
  onGrant,
  onInvite,
  appFields,
  extraWay
}) {
  const emailId = useId();
  const [way, setWay] = useState("pick");
  const [picked, setPicked] = useState(/* @__PURE__ */ new Set());
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(defaultRole ?? roles[0]?.value ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const ways = [
    { value: "pick", label: "\u30DD\u30FC\u30BF\u30EB\u304B\u3089\u9078\u3076" },
    ...canInvite ? [{ value: "invite", label: "\u30E1\u30FC\u30EB\u3067\u62DB\u5F85" }] : [],
    ...extraWay ? [{ value: "extra", label: extraWay.label }] : []
  ];
  const submitLabel = way === "extra" ? extraWay?.submitLabel : way === "invite" ? "\u62DB\u5F85\u30E1\u30FC\u30EB\u3092\u9001\u308B" : picked.size ? `${picked.size}\u4EBA\u3092\u8FFD\u52A0\u3059\u308B` : "\u8FFD\u52A0\u3059\u308B";
  const toggle = (id) => {
    setError("");
    setPicked((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };
  const send = () => {
    if (way === "extra" && extraWay) return extraWay.onSubmit({ role });
    if (way === "pick") {
      return picked.size ? onGrant({ ids: [...picked], role }) : Promise.resolve({ ok: false, error: "\u8FFD\u52A0\u3059\u308B\u4EBA\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002" });
    }
    const check = checkInviteEmail(email, candidates ?? []);
    if (check.kind === "error") return Promise.resolve({ ok: false, error: check.error });
    return check.kind === "grant" ? onGrant({ ids: [check.id], role }) : onInvite({ email: check.email, role });
  };
  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await send();
      if (result.ok) onClose();
      else setError(result.error);
    } catch {
      setError("\u3046\u307E\u304F\u3044\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002");
    } finally {
      setBusy(false);
    }
  };
  const roleField = /* @__PURE__ */ jsx(StaffRoleField, { roles, value: role, onChange: setRole, disabled: busy });
  return /* @__PURE__ */ jsx(
    Modal,
    {
      open: true,
      onClose,
      title: "\u30B9\u30BF\u30C3\u30D5\u3092\u8FFD\u52A0",
      size: "lg",
      dismissable: !busy,
      dirty: picked.size > 0 || email !== "" || !!extraWay?.dirty,
      onSubmit: submit,
      footerClassName: "flex flex-wrap items-center justify-end gap-2",
      footer: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("p", { role: "alert", className: `${TEXT.label} text-[rgb(var(--danger-ink))]`, children: error }),
        /* @__PURE__ */ jsx(Button, { onClick: onClose, disabled: busy, children: "\u3042\u3068\u3067" }),
        /* @__PURE__ */ jsx(Button, { type: "submit", variant: "primary", disabled: busy, children: submitLabel })
      ] }),
      children: /* @__PURE__ */ jsxs("div", { className: "h-[min(444px,54vh)]", children: [
        ways.length > 1 && /* @__PURE__ */ jsx("div", { className: "mb-4", children: /* @__PURE__ */ jsx(ChoiceChips, { ariaLabel: "\u8FFD\u52A0\u306E\u3057\u304B\u305F", value: way, options: ways, onChange: (next) => {
          setWay(next);
          setError("");
        }, disabled: busy }) }),
        way === "pick" && /* @__PURE__ */ jsx("div", { className: "mb-4", children: /* @__PURE__ */ jsx(StaffPickList, { candidates, loadError, onRetry, picked, onToggle: toggle, canInvite, disabled: busy }) }),
        /* @__PURE__ */ jsxs("div", { className: "grid gap-4 pb-4 sm:grid-cols-2", children: [
          way === "invite" && /* @__PURE__ */ jsxs("div", { className: "sm:col-span-2", children: [
            /* @__PURE__ */ jsx("label", { htmlFor: emailId, className: `mb-1 block ${TEXT.label} font-medium text-[rgb(var(--ink))]`, children: "\u30E1\u30FC\u30EB\u30A2\u30C9\u30EC\u30B9" }),
            /* @__PURE__ */ jsx(
              "input",
              {
                id: emailId,
                inputMode: "email",
                autoComplete: "off",
                autoCapitalize: "none",
                spellCheck: false,
                className: `${FIELD_CLASS} w-full`,
                placeholder: "name@example.com",
                value: email,
                disabled: busy,
                onChange: (event) => {
                  setEmail(event.target.value);
                  setError("");
                }
              }
            ),
            /* @__PURE__ */ jsxs("p", { className: `mt-1 ${TEXT.note} text-[rgb(var(--ink-muted))]`, children: [
              "\u30DD\u30FC\u30BF\u30EB\u306E\u30B9\u30BF\u30C3\u30D5\u306B\u3082\u767B\u9332\u3055\u308C\u3001",
              appName,
              "\u3060\u3051\u4F7F\u3048\u308B\u3088\u3046\u306B\u306A\u308B"
            ] })
          ] }),
          way === "extra" ? /* @__PURE__ */ jsxs(Fragment, { children: [
            extraWay?.fields,
            roleField
          ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
            roleField,
            appFields
          ] })
        ] })
      ] })
    }
  );
}
export {
  StaffAddDialog
};
//# sourceMappingURL=StaffAddDialog.js.map