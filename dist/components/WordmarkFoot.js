import { jsx, jsxs } from "react/jsx-runtime";
import { ScrollWordmark } from "./ScrollWordmark.js";
function WordmarkFoot({
  tone = "dark",
  text,
  dot,
  scrollSelector,
  scrollRef,
  bleedX,
  bleedBottom,
  caption,
  captionEnd,
  children,
  className,
  wordmarkClassName,
  style
}) {
  const vars = {
    ...bleedX ? { "--wordmark-foot-x": bleedX } : {},
    ...bleedBottom ? { "--wordmark-foot-bottom": bleedBottom } : {},
    ...style
  };
  const hasCaption = caption != null || captionEnd != null;
  return /* @__PURE__ */ jsxs("footer", { className: ["wordmark-foot", `wordmark-foot-${tone}`, className].filter(Boolean).join(" "), style: vars, children: [
    /* @__PURE__ */ jsx(
      ScrollWordmark,
      {
        text,
        dot,
        scrollSelector,
        scrollRef,
        className: wordmarkClassName
      }
    ),
    hasCaption && /* @__PURE__ */ jsxs("div", { className: "wordmark-foot-caption", children: [
      /* @__PURE__ */ jsx("span", { children: caption }),
      captionEnd != null && /* @__PURE__ */ jsx("span", { className: "wordmark-foot-caption-end", children: captionEnd })
    ] }),
    children
  ] });
}
export {
  WordmarkFoot
};
//# sourceMappingURL=WordmarkFoot.js.map