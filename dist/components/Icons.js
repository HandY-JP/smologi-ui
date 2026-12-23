import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function strokeIcon(name, spec) {
  const { strokeWidth: defaultWidth, viewBox = "0 0 24 24", cap = true, join = true, shapes } = spec;
  function Icon({ className = "h-4 w-4", strokeWidth = defaultWidth, ...rest }) {
    return /* @__PURE__ */ jsx(
      "svg",
      {
        className,
        viewBox,
        fill: "none",
        stroke: "currentColor",
        strokeWidth,
        strokeLinecap: cap ? "round" : void 0,
        strokeLinejoin: join ? "round" : void 0,
        "aria-hidden": "true",
        ...rest,
        children: shapes
      }
    );
  }
  Icon.displayName = name;
  return Icon;
}
const PlusIcon = strokeIcon("PlusIcon", { strokeWidth: 2, shapes: /* @__PURE__ */ jsx("path", { d: "M12 5v14M5 12h14" }) });
const PlusWideIcon = strokeIcon("PlusWideIcon", { strokeWidth: 2, shapes: /* @__PURE__ */ jsx("path", { d: "M12 4v16m8-8H4" }) });
const CheckIcon = strokeIcon("CheckIcon", { strokeWidth: 2.5, shapes: /* @__PURE__ */ jsx("path", { d: "M5 13l4 4L19 7" }) });
const ChevronRightIcon = strokeIcon("ChevronRightIcon", { strokeWidth: 2, shapes: /* @__PURE__ */ jsx("path", { d: "M9 5l7 7-7 7" }) });
const ChevronLeftIcon = strokeIcon("ChevronLeftIcon", { strokeWidth: 2, shapes: /* @__PURE__ */ jsx("path", { d: "M15 19l-7-7 7-7" }) });
const ChevronDownIcon = strokeIcon("ChevronDownIcon", { strokeWidth: 2, shapes: /* @__PURE__ */ jsx("path", { d: "M19 9l-7 7-7-7" }) });
const ChevronDownSmallIcon = strokeIcon("ChevronDownSmallIcon", { strokeWidth: 2, shapes: /* @__PURE__ */ jsx("path", { d: "m6 9 6 6 6-6" }) });
const DownloadIcon = strokeIcon("DownloadIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M12 4v11m0 0 4-4m-4 4-4-4M5 20h14" })
});
const DownloadWideIcon = strokeIcon("DownloadWideIcon", {
  strokeWidth: 1.8,
  shapes: /* @__PURE__ */ jsx("path", { d: "M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" })
});
const DownloadShortIcon = strokeIcon("DownloadShortIcon", {
  strokeWidth: 1.8,
  shapes: /* @__PURE__ */ jsx("path", { d: "M12 4v11m0 0-4-4m4 4 4-4M5 19h14" })
});
const UploadIcon = strokeIcon("UploadIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" })
});
const RefreshIcon = strokeIcon("RefreshIcon", {
  strokeWidth: 1.8,
  shapes: /* @__PURE__ */ jsx("path", { d: "M20 11a8.1 8.1 0 00-15.5-2M4 4v5h5m-5 4a8.1 8.1 0 0015.5 2M20 20v-5h-5" })
});
const SyncIcon = strokeIcon("SyncIcon", {
  strokeWidth: 1.8,
  shapes: /* @__PURE__ */ jsx("path", { d: "M4 4v6h6M20 20v-6h-6M20 9a8 8 0 0 0-14.3-3M4 15a8 8 0 0 0 14.3 3" })
});
const EditSquareIcon = strokeIcon("EditSquareIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" })
});
const PencilIcon = strokeIcon("PencilIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M16.862 4.487l1.651-1.651a2.121 2.121 0 113 3L9.75 18.6 4.5 20.25l1.65-5.25 10.712-10.513z" })
});
const PaperclipIcon = strokeIcon("PaperclipIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" })
});
const SearchIcon = strokeIcon("SearchIcon", {
  strokeWidth: 2,
  join: false,
  shapes: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "11", cy: "11", r: "7" }),
    /* @__PURE__ */ jsx("path", { d: "m20 20-3.5-3.5" })
  ] })
});
const BoxIcon = strokeIcon("BoxIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" })
});
const BoxLidIcon = strokeIcon("BoxLidIcon", {
  strokeWidth: 1.5,
  shapes: /* @__PURE__ */ jsx("path", { d: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4" })
});
const CubeIcon = strokeIcon("CubeIcon", {
  strokeWidth: 1.8,
  shapes: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" }),
    /* @__PURE__ */ jsx("path", { d: "M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" })
  ] })
});
const TrashIcon = strokeIcon("TrashIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M6 7h12M9 7V5.75A1.75 1.75 0 0110.75 4h2.5A1.75 1.75 0 0115 5.75V7m-7.5 0l.75 12A2 2 0 0010.25 21h3.5a2 2 0 002-1.875L16.5 7M10 11v6M14 11v6" })
});
const TrashBinIcon = strokeIcon("TrashBinIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" })
});
const ExternalLinkIcon = strokeIcon("ExternalLinkIcon", {
  strokeWidth: 1.8,
  shapes: /* @__PURE__ */ jsx("path", { d: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" })
});
const ClipboardIcon = strokeIcon("ClipboardIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" })
});
const LogoutIcon = strokeIcon("LogoutIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" })
});
const DocumentIcon = strokeIcon("DocumentIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" })
});
const WarningIcon = strokeIcon("WarningIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" })
});
const MailIcon = strokeIcon("MailIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "3", y: "5", width: "18", height: "14", rx: "2" }),
    /* @__PURE__ */ jsx("path", { d: "m3 7 9 6 9-6" })
  ] })
});
const MegaphoneIcon = strokeIcon("MegaphoneIcon", {
  strokeWidth: 2,
  shapes: /* @__PURE__ */ jsx("path", { d: "M10.34 15.84A3 3 0 006.6 18.6M3 11v2a2 2 0 002 2h2l5.5 3.5a1 1 0 001.5-.87V6.37a1 1 0 00-1.5-.87L7 9H5a2 2 0 00-2 2zM18 9.5a4 4 0 010 5" })
});
const HelpCircleIcon = strokeIcon("HelpCircleIcon", {
  strokeWidth: 1.8,
  shapes: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "12", r: "9" }),
    /* @__PURE__ */ jsx("path", { d: "M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17.2h.01" })
  ] })
});
const CopyIcon = strokeIcon("CopyIcon", {
  strokeWidth: 1.7,
  viewBox: "0 0 20 20",
  join: false,
  shapes: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "6.5", y: "6.5", width: "9", height: "9", rx: "1.5" }),
    /* @__PURE__ */ jsx("path", { d: "M4.5 12.5h-1v-9h9v1" })
  ] })
});
const STAR_PATH = "m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z";
const StarOutline = strokeIcon("StarIcon", {
  strokeWidth: 1.6,
  cap: false,
  shapes: /* @__PURE__ */ jsx("path", { d: STAR_PATH })
});
function StarIcon({ filled = false, ...props }) {
  if (!filled) return /* @__PURE__ */ jsx(StarOutline, { ...props });
  const { className = "h-4 w-4", ...rest } = props;
  return /* @__PURE__ */ jsx("svg", { className, viewBox: "0 0 24 24", "aria-hidden": "true", ...rest, children: /* @__PURE__ */ jsx("path", { strokeLinejoin: "round", d: STAR_PATH }) });
}
export {
  BoxIcon,
  BoxLidIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronDownSmallIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardIcon,
  CopyIcon,
  CubeIcon,
  DocumentIcon,
  DownloadIcon,
  DownloadShortIcon,
  DownloadWideIcon,
  EditSquareIcon,
  ExternalLinkIcon,
  HelpCircleIcon,
  LogoutIcon,
  MailIcon,
  MegaphoneIcon,
  PaperclipIcon,
  PencilIcon,
  PlusIcon,
  PlusWideIcon,
  RefreshIcon,
  SearchIcon,
  StarIcon,
  SyncIcon,
  TrashBinIcon,
  TrashIcon,
  UploadIcon,
  WarningIcon
};
//# sourceMappingURL=Icons.js.map