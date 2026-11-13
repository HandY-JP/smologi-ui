// HandyPortalLoader（玉）が自分で持つ CSS。React 19 の <style href precedence> で 1 回だけ head に入る。
// 見た目の正: screenshots/loading-compare/loading-simple-v5.html の「案2 玉」。
// 色はトークン（palette.css の RGB 三つ組）を使い、ダークは palette 側で切り替わる。
// 文字の大きさ・太さは typography.css の変数（--sm-text-note など）。
export const HP_BALL_CSS = `
.hp-ball {
  --hp-ball-accent: var(--sb-accent-bg, #2563eb);
  --hp-ball-track: color-mix(in srgb, currentColor 14%, transparent);
  --hp-ball-muted: color-mix(in srgb, currentColor 68%, transparent);
  --hp-ball-dot: rgb(var(--surface, 255 255 255));
  --hp-ball-line: color-mix(in srgb, currentColor 28%, transparent);
  box-sizing: border-box;
  transition: opacity 300ms ease;
}
.hp-ball *, .hp-ball *::before, .hp-ball *::after { box-sizing: border-box; }
.hp-ball.is-failed { --hp-ball-accent: color-mix(in srgb, currentColor 38%, transparent); }
.hp-ball.is-done { opacity: 0; pointer-events: none; }
.hp-ball--page { width: 100%; display: flex; align-items: center; justify-content: center; min-height: 40vh; padding: 16px; }
.hp-ball--screen { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 16px; background: var(--page-bg, rgb(var(--canvas, 246 247 251))); }
.hp-ball--inline { width: 100%; padding: 12px 0; }
.hp-ball__stack { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.hp-ball__late { transition: opacity 300ms ease; }
.hp-ball.is-waiting .hp-ball__late { visibility: hidden; }
.hp-ball__sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }

.hp-ball__roll { position: relative; width: 100%; max-width: 240px; height: 18px; }
.hp-ball__roll::before { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; border-radius: 1px; background: var(--hp-ball-track); }
.hp-ball__dot { position: absolute; left: 0; bottom: 2px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: var(--hp-ball-accent); will-change: transform; }
.hp-ball__dot::after { content: ""; position: absolute; right: 2px; top: 5.5px; width: 3px; height: 3px; border-radius: 50%; background: var(--hp-ball-dot); }
.hp-ball__fill { display: none; }
.hp-ball__roll--card { max-width: none; height: 14px; }
.hp-ball__roll--card .hp-ball__dot { width: 10px; height: 10px; margin-left: -5px; }
.hp-ball__roll--card .hp-ball__dot::after { right: 1.5px; top: 3.75px; width: 2.5px; height: 2.5px; }

.hp-ball__status { width: 100%; min-height: 36px; text-align: center; font-size: var(--sm-text-note, 12px); line-height: var(--sm-leading-note, 18px); }
.hp-ball__status > span { display: block; min-height: 18px; color: var(--hp-ball-muted); transition: opacity 110ms ease; }
.hp-ball__status > .is-out { opacity: 0; }
.hp-ball.is-failed .hp-ball__status > span:first-child { color: inherit; font-weight: var(--sm-weight-strong, 600); }
.hp-ball__retry { margin-top: 8px; height: 32px; padding: 0 12px; border: 1px solid var(--hp-ball-line); border-radius: 8px; background: transparent; color: inherit; font: inherit; font-size: var(--sm-text-note, 12px); font-weight: var(--sm-weight-strong, 600); cursor: pointer; }
.hp-ball__retry:focus-visible { outline: 2px solid var(--hp-ball-accent); outline-offset: 2px; }

.hp-ball-hop { position: relative; display: inline-block; flex: none; width: 10px; height: 16px; vertical-align: middle; }
.hp-ball-hop > i { position: absolute; left: 1px; bottom: 1px; width: 8px; height: 8px; border-radius: 50%; background: currentColor; animation: hp-ball-hop 0.62s infinite; }
.hp-ball-hop--lg { --hp-ball-hop-y: -14px; width: 18px; height: 28px; }
.hp-ball-hop--lg > i { left: 2.5px; bottom: 2px; width: 13px; height: 13px; }
.hp-ball-hop--md { --hp-ball-hop-y: -11px; width: 14px; height: 22px; }
.hp-ball-hop--md > i { left: 1.5px; bottom: 1.5px; width: 11px; height: 11px; }
@keyframes hp-ball-hop {
  0%, 100% { transform: translateY(0) scale(1.1, 0.88); animation-timing-function: cubic-bezier(0.2, 0.7, 0.4, 1); }
  50% { transform: translateY(var(--hp-ball-hop-y, -8px)); animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.3); }
}

@supports not (color: color-mix(in srgb, red 10%, transparent)) {
  .hp-ball { --hp-ball-track: rgba(128, 128, 128, 0.16); --hp-ball-muted: rgb(107, 114, 128); --hp-ball-line: rgba(128, 128, 128, 0.4); }
  .hp-ball.is-failed { --hp-ball-accent: rgba(128, 128, 128, 0.6); }
}
@media (prefers-reduced-motion: reduce) {
  .hp-ball__dot { display: none; }
  .hp-ball__roll::before { height: 4px; border-radius: 9999px; }
  .hp-ball__roll--card::before { height: 3px; }
  .hp-ball__fill { display: block; position: absolute; left: 0; bottom: 0; width: 1%; height: 4px; border-radius: 9999px; background: var(--hp-ball-accent); }
  .hp-ball__roll--card .hp-ball__fill { height: 3px; }
  .hp-ball__status > span { transition: none; }
  .hp-ball-hop > i { animation: none; }
}
`;
