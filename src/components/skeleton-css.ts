// 骨組み（SkeletonBox / ListSkeleton / CardSkeleton）が自分で持つ CSS。見た目の正は loading-simple-v5.html の「案4 骨組み」。
// 灰色は文字色（currentColor）から作る: 箱 10%・見出しの帯 5%・罫線 12%。テーマの変数が無いアプリでも明暗に追従する。
// tone を明示した Skeleton だけは従来どおり palette の面（変数が無ければライト用の値）。影・グラデーションなし。
export const HP_BONE_CSS = `
:where(.hp-bone) { border-radius: 5px; background: rgba(128, 128, 128, 0.16); background: color-mix(in srgb, currentColor 10%, transparent); }
:where(.hp-bone[data-tone="muted"]) { background: rgb(var(--surface-muted, 228 232 239)); }
:where(.hp-bone[data-tone="subtle"]) { background: rgb(var(--surface-subtle, 243 244 248)); }
:where(.hp-bone[data-tone="surface"]) { background: rgb(var(--surface, 255 255 255)); }
:where(.hp-bone[data-tone="accent"]) { background: var(--accent-subtle, rgb(var(--surface-muted, 228 232 239))); }
.hp-bone { display: block; animation: hp-bone 2.8s ease-in-out infinite; }
@keyframes hp-bone { 0%, 100% { opacity: 1; } 50% { opacity: 0.62; } }
.hp-bone-list { width: 100%; border: 1px solid rgba(128, 128, 128, 0.2); border: 1px solid color-mix(in srgb, currentColor 12%, transparent); border-radius: 8px; overflow: hidden; }
.hp-bone-row { display: grid; align-items: center; gap: 10px; height: 34px; padding: 0 10px; }
.hp-bone-row + .hp-bone-row { border-top: 1px solid rgba(128, 128, 128, 0.2); border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent); }
.hp-bone-row .hp-bone { height: 8px; }
.hp-bone-row .hp-bone[data-thumb] { width: 22px; height: 22px; }
.hp-bone-head { height: 32px; background: rgba(128, 128, 128, 0.08); background: color-mix(in srgb, currentColor 5%, transparent); border-bottom: 1px solid rgba(128, 128, 128, 0.2); border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent); }
.hp-bone-head + .hp-bone-row { border-top: 0; }
.hp-bone-card { display: grid; gap: 8px; padding: 14px; border: 1px solid rgba(128, 128, 128, 0.2); border: 1px solid color-mix(in srgb, currentColor 12%, transparent); border-radius: 12px; }
.hp-bone-card .hp-bone { height: 9px; }
@media (prefers-reduced-motion: reduce) { .hp-bone { animation: none; } }
`;
