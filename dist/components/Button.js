import { jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
const VARIANT_CLASS = {
  primary: "sm-btn-primary",
  secondary: "sm-btn-secondary",
  danger: "sm-btn-danger",
  ghost: "sm-btn-ghost"
};
function buttonClass({ variant = "secondary", size = "md", pill = false, className = "" } = {}) {
  return ["sm-btn", VARIANT_CLASS[variant], size === "sm" ? "sm-btn-sm" : "", pill ? "sm-btn-pill" : "", className].filter(Boolean).join(" ");
}
const Button = forwardRef(function Button2({ variant, size, pill, className, type = "button", ...rest }, ref) {
  return /* @__PURE__ */ jsx("button", { ref, type, className: buttonClass({ variant, size, pill, className }), ...rest });
});
const FIELD_CLASS = "sm-field";
const FIELD_SM_CLASS = "sm-field sm-field-sm";
export {
  Button,
  FIELD_CLASS,
  FIELD_SM_CLASS,
  buttonClass
};
//# sourceMappingURL=Button.js.map