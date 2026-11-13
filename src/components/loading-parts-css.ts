// InlineLoading / BusyLabel / LoadError が自分で持つ CSS（玉本体の CSS は handy-portal-loader-css.ts）。
// 文字の大きさ・太さは typography.css の変数。色は palette のトークン。
export const HP_PARTS_CSS = `
:where(.hp-inline-loading) { color: color-mix(in srgb, currentColor 68%, transparent); font-size: var(--sm-text-note, 12px); line-height: var(--sm-leading-note, 18px); }
.hp-inline-loading { display: inline-flex; align-items: center; gap: 8px; }
.hp-busy { display: inline-grid; align-items: center; justify-items: center; }
.hp-busy > span { grid-area: 1 / 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.hp-busy > [data-hidden="true"] { visibility: hidden; }
.hp-load-error { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; font-size: var(--sm-text-note, 12px); line-height: var(--sm-leading-note, 18px); color: currentColor; font-weight: var(--sm-weight-strong, 600); }
.hp-load-error__retry { height: 32px; padding: 0 12px; border: 1px solid color-mix(in srgb, currentColor 28%, transparent); border-radius: 8px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.hp-load-error__retry:focus-visible { outline: 2px solid var(--sb-accent-bg, #2563eb); outline-offset: 2px; }
`;
