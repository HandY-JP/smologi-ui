/**
 * 行の右クリックメニューの 16px 線アイコン（24 グリッド・線 1.8）。
 * 色は currentColor（メニュー側が弱い文字色・赤を当てる）。
 */
declare const PATHS: {
    readonly cart: "M3 4h2l2.4 11h10.2L20 7H6.2M9 19.5h.01M17 19.5h.01";
    readonly star: "m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z";
    readonly open: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5";
    readonly doc: "M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-6ZM14 2v6h5";
    readonly mail: "M4 6h16v12H4zM4 7l8 6 8-6";
    readonly image: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M9 9h.01";
    readonly copy: "M9 9h10v11H9zM5 15V4h10";
    readonly trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13";
    readonly eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z";
    readonly redo: "M4 12a8 8 0 1 1 2.3 5.7M4 18v-5h5";
    readonly truck: "M3 6h11v10H3zM14 9h4l3 3v4h-7M7 18.5h.01M17 18.5h.01";
    readonly edit: "M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4";
    readonly pin: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11ZM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z";
    readonly x: "M6 6l12 12M18 6 6 18";
    readonly yen: "M6 4l6 8 6-8M12 12v8M7 12h10M7 16h10";
    readonly note: "M5 4h14v12l-4 4H5zM15 20v-4h4";
    readonly check: "M5 12.5l4.5 4.5L19 7";
    readonly back: "M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10";
    readonly box: "M3 8l9-5 9 5v8l-9 5-9-5V8ZM3 8l9 5 9-5M12 13v8";
    readonly stop: "M6 6h12v12H6z";
    readonly list: "M4 6h16M4 12h16M4 18h10";
    readonly tag: "M3 12V4h8l10 10-8 8L3 12ZM7.5 8h.01";
    readonly select: "M4 4h16v16H4zM8 12l3 3 5-6";
    readonly move: "M5 12h14M13 6l6 6-6 6";
    readonly merge: "M7 4v5a5 5 0 0 0 10 0V4M12 14v6";
    readonly clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2";
    readonly download: "M12 4v11m-5-4 5 5 5-5M5 20h14";
};
export type RowMenuIconName = keyof typeof PATHS;
export declare const ROW_MENU_ICON_NAMES: RowMenuIconName[];
export declare function RowMenuIcon({ name, className }: {
    name: RowMenuIconName;
    className?: string;
}): import("react").JSX.Element;
export {};
//# sourceMappingURL=icons.d.ts.map