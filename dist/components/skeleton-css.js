const HP_BONE_CSS = `
:where(.hp-bone) { border-radius: 5px; }
.hp-bone { display: block; background: color-mix(in srgb, currentColor 10%, transparent); animation: hp-bone 2.8s ease-in-out infinite; }
.hp-bone[data-tone="muted"] { background: rgb(var(--surface-muted, 228 232 239)); }
.hp-bone[data-tone="subtle"] { background: rgb(var(--surface-subtle, 243 244 248)); }
.hp-bone[data-tone="surface"] { background: rgb(var(--surface, 255 255 255)); }
.hp-bone[data-tone="accent"] { background: var(--accent-subtle, rgb(var(--surface-muted, 228 232 239))); }
@keyframes hp-bone { 0%, 100% { opacity: 1; } 50% { opacity: 0.62; } }
.hp-bone-list { width: 100%; border: 1px solid color-mix(in srgb, currentColor 12%, transparent); border-radius: 8px; overflow: hidden; }
.hp-bone-row { display: grid; align-items: center; gap: 10px; height: 34px; padding: 0 10px; }
.hp-bone-row + .hp-bone-row { border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent); }
.hp-bone-row .hp-bone { height: 8px; }
.hp-bone-row .hp-bone[data-thumb] { width: 22px; height: 22px; }
.hp-bone-head { height: 32px; background: color-mix(in srgb, currentColor 5%, transparent); border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent); }
.hp-bone-head + .hp-bone-row { border-top: 0; }
.hp-bone-card { display: grid; gap: 8px; padding: 14px; border: 1px solid color-mix(in srgb, currentColor 12%, transparent); border-radius: 12px; }
.hp-bone-card .hp-bone { height: 9px; }
@media (prefers-reduced-motion: reduce) { .hp-bone { animation: none; } }
`;
export {
  HP_BONE_CSS
};
//# sourceMappingURL=skeleton-css.js.map