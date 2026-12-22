"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { Button } from "../components/Button.js";
import { Modal } from "../components/Modal.js";
import { TonePill } from "../components/TonePill.js";
import { TEXT } from "../lib/typography.js";
import { RELEASE_NOTE_KIND_LABEL, formatReleaseNoteDay } from "./model.js";
function Section({ heading, children }) {
  return /* @__PURE__ */ jsxs("section", { className: "mb-4", children: [
    /* @__PURE__ */ jsx("h4", { className: `mb-1 ${TEXT.label} font-semibold text-ink-muted`, children: heading }),
    /* @__PURE__ */ jsx("p", { className: `${TEXT.body} text-ink`, children })
  ] });
}
function PlainLink({ href, className, children }) {
  return /* @__PURE__ */ jsx("a", { href, className, children });
}
function ReleaseNoteDetailModal({
  note,
  tone,
  onClose,
  LinkComponent = PlainLink
}) {
  if (!note) return null;
  const { detail } = note;
  return /* @__PURE__ */ jsxs(
    Modal,
    {
      open: true,
      onClose,
      size: "xl",
      ariaLabel: note.title,
      panelClassName: "h-[min(420px,85vh)]",
      footer: /* @__PURE__ */ jsxs("div", { className: "flex justify-end gap-2", children: [
        /* @__PURE__ */ jsx(Button, { variant: "secondary", onClick: onClose, children: "\u9589\u3058\u308B" }),
        detail.link && /* @__PURE__ */ jsx(LinkComponent, { href: detail.link.href, className: "sm-btn sm-btn-primary", children: detail.link.label })
      ] }),
      children: [
        /* @__PURE__ */ jsxs("p", { className: `mb-1 flex items-center gap-1.5 ${TEXT.note} text-ink-muted`, children: [
          /* @__PURE__ */ jsx(TonePill, { tone, children: RELEASE_NOTE_KIND_LABEL[note.kind] }),
          note.tag && /* @__PURE__ */ jsx("span", { children: note.tag }),
          /* @__PURE__ */ jsx("span", { className: "tabular-nums", children: formatReleaseNoteDay(note.date) })
        ] }),
        /* @__PURE__ */ jsx("h3", { className: `mb-4 border-b border-line pb-3 ${TEXT.item} font-semibold text-ink`, children: note.title }),
        detail.image && // 写真は各アプリの public に置いた静的ファイル（大きさは表示の幅に合わせる）。
        // eslint-disable-next-line @next/next/no-img-element
        /* @__PURE__ */ jsx("img", { src: detail.image.src, alt: detail.image.alt, className: "mb-4 w-full rounded-lg border border-line" }),
        /* @__PURE__ */ jsx(Section, { heading: "\u4F55\u304C\u5909\u308F\u3063\u305F\u304B", children: detail.what }),
        /* @__PURE__ */ jsx(Section, { heading: "\u3069\u3053\u3067\u30FB\u3069\u3046\u4F7F\u3046\u304B", children: detail.how }),
        detail.points && detail.points.length > 0 && /* @__PURE__ */ jsx("ul", { className: `list-disc space-y-1 pl-5 ${TEXT.body} text-ink`, children: detail.points.map((point) => /* @__PURE__ */ jsx("li", { children: point }, point)) })
      ]
    }
  );
}
export {
  ReleaseNoteDetailModal
};
//# sourceMappingURL=ReleaseNoteDetailModal.js.map