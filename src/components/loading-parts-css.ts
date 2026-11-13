// InlineLoading / BusyLabel / LoadError が自分で持つ CSS（玉本体の CSS は handy-portal-loader-css.ts）。
// 文字の大きさ・太さは typography.css の変数。色は palette のトークン。
export const HP_PARTS_CSS = `
:where(.hp-inline-loading) { color: rgb(107, 114, 128); color: color-mix(in srgb, currentColor 68%, transparent); }
.hp-inline-loading { display: inline-flex; align-items: center; gap: 8px; }
.hp-busy { position: relative; display: inline-flex; align-items: center; gap: inherit; max-width: 100%; line-height: inherit; }
.hp-busy__hold[data-hold="hidden"] { visibility: hidden; }
.hp-busy__hold[data-hold="clear"] { opacity: 0; }
.hp-busy__hold { display: inline-flex; align-items: center; gap: inherit; max-width: 100%; }
.hp-busy__layer { position: absolute; top: 0; bottom: 0; left: 50%; transform: translateX(-50%); display: flex; align-items: center; justify-content: center; white-space: nowrap; }
.hp-busy__run { flex: none; display: inline-flex; align-items: center; gap: 6px; }
.hp-busy__sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.hp-load-error { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; font-size: var(--sm-text-note, 12px); line-height: var(--sm-leading-note, 18px); color: currentColor; font-weight: var(--sm-weight-strong, 600); }
.hp-load-error__retry { height: 32px; padding: 0 12px; border: 1px solid rgba(128, 128, 128, 0.4); border: 1px solid color-mix(in srgb, currentColor 28%, transparent); border-radius: 8px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.hp-load-error__retry:focus-visible { outline: 2px solid var(--sb-accent-bg, #2563eb); outline-offset: 2px; }
`;
