// 骨組み（SkeletonBox / ListSkeleton / CardSkeleton）が自分で持つ CSS。見た目の正は loading-simple-v5.html の「案4 骨組み」。
// 灰色は 2 段まで: 箱 = surface-muted、見出しの帯 = surface-subtle。罫線は line。影・グラデーションなし。
export const HP_BONE_CSS = `
:where(.hp-bone) { border-radius: 5px; }
.hp-bone { display: block; background: rgb(var(--surface-muted, 228 232 239)); animation: hp-bone 2.8s ease-in-out infinite; }
.hp-bone[data-tone="subtle"] { background: rgb(var(--surface-subtle, 243 244 248)); }
.hp-bone[data-tone="surface"] { background: rgb(var(--surface, 255 255 255)); }
.hp-bone[data-tone="accent"] { background: var(--accent-subtle, rgb(var(--surface-muted, 228 232 239))); }
@keyframes hp-bone { 0%, 100% { opacity: 1; } 50% { opacity: 0.62; } }
.hp-bone-list { width: 100%; border: 1px solid rgb(var(--line, 229 232 238)); border-radius: 8px; overflow: hidden; background: rgb(var(--surface, 255 255 255)); }
.hp-bone-row { display: grid; align-items: center; gap: 10px; height: 34px; padding: 0 10px; }
.hp-bone-row + .hp-bone-row { border-top: 1px solid rgb(var(--line, 229 232 238)); }
.hp-bone-row .hp-bone { height: 8px; }
.hp-bone-row .hp-bone[data-thumb] { width: 22px; height: 22px; }
.hp-bone-head { height: 32px; background: rgb(var(--surface-subtle, 243 244 248)); border-bottom: 1px solid rgb(var(--line, 229 232 238)); }
.hp-bone-head + .hp-bone-row { border-top: 0; }
.hp-bone-card { display: grid; gap: 8px; padding: 14px; border: 1px solid rgb(var(--line, 229 232 238)); border-radius: 12px; background: rgb(var(--surface, 255 255 255)); }
.hp-bone-card .hp-bone { height: 9px; }
@media (prefers-reduced-motion: reduce) { .hp-bone { animation: none; } }
`;
