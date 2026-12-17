const IDLE_TIP_INTERVAL_MS = 4e4;
const IDLE_TIP_NAV_DELAY_MS = 1500;
const IDLE_TIP_MAX_PER_OPEN = 3;
const IDLE_TIPS_OFF_KEY = "support-chat-idle-tips-off";
const IDLE_TIPS_SEEN_KEY = "support-chat-idle-tips-seen";
const IDLE_TIPS_SEEN_MAX = 200;
function tipsForPath(pathname, table) {
  const bare = (pathname.split(/[?#]/)[0] || "/").replace(/\/+$/, "") || "/";
  let best = null;
  for (const g of table) {
    const hit = bare === g.path || !g.exact && bare.startsWith(`${g.path}/`);
    if (hit && (!best || g.path.length > best.len)) best = { len: g.path.length, tips: g.tips };
  }
  return best?.tips ?? [];
}
function pickIdleTip(pathname, table, excludeIds, random = Math.random) {
  const fresh = tipsForPath(pathname, table).filter((t) => !excludeIds.includes(t.id));
  if (fresh.length === 0) return null;
  return fresh[Math.min(fresh.length - 1, Math.floor(random() * fresh.length))];
}
function canSpeakIdleTip(g) {
  return g.enabled && !g.conversationStarted && !g.hasInput && !g.sending && g.introSettled;
}
function initialIdleState(path) {
  return { idleMs: 0, spoken: 0, navWaitMs: null, path };
}
function stepIdle(state, event, gate) {
  switch (event.type) {
    case "activity":
      return { state: { ...state, idleMs: 0 }, speak: null };
    case "path":
      if (event.path === state.path) return { state, speak: null };
      return { state: { ...state, path: event.path, idleMs: 0, navWaitMs: IDLE_TIP_NAV_DELAY_MS }, speak: null };
    case "spoke":
      return { state: { ...state, spoken: state.spoken + 1, idleMs: 0, navWaitMs: null }, speak: null };
    case "tick": {
      if (!event.visible) return { state, speak: null };
      let next = { ...state, idleMs: state.idleMs + event.ms };
      if (next.navWaitMs !== null) {
        const left = next.navWaitMs - event.ms;
        next = { ...next, navWaitMs: left };
        if (left <= 0) {
          next = { ...next, navWaitMs: null };
          if (next.spoken < IDLE_TIP_MAX_PER_OPEN && canSpeakIdleTip(gate)) return { state: next, speak: "nav" };
        }
      }
      if (next.idleMs >= IDLE_TIP_INTERVAL_MS) {
        if (next.spoken < IDLE_TIP_MAX_PER_OPEN && canSpeakIdleTip(gate)) return { state: next, speak: "idle" };
        next = { ...next, idleMs: 0 };
      }
      return { state: next, speak: null };
    }
  }
}
function defaultStorage() {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}
function readIdleTipsOff(storage = defaultStorage()) {
  try {
    return storage?.getItem(IDLE_TIPS_OFF_KEY) === "1";
  } catch {
    return false;
  }
}
function writeIdleTipsOff(off, storage = defaultStorage()) {
  try {
    storage?.setItem(IDLE_TIPS_OFF_KEY, off ? "1" : "0");
  } catch {
  }
}
function readSeenIdleTips(storage = defaultStorage()) {
  try {
    const raw = storage?.getItem(IDLE_TIPS_SEEN_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}
function markIdleTipSeen(id, storage = defaultStorage()) {
  try {
    const cur = readSeenIdleTips(storage).filter((v) => v !== id);
    cur.push(id);
    storage?.setItem(IDLE_TIPS_SEEN_KEY, JSON.stringify(cur.slice(-IDLE_TIPS_SEEN_MAX)));
  } catch {
  }
}
export {
  IDLE_TIP_INTERVAL_MS,
  IDLE_TIP_MAX_PER_OPEN,
  IDLE_TIP_NAV_DELAY_MS,
  canSpeakIdleTip,
  initialIdleState,
  markIdleTipSeen,
  pickIdleTip,
  readIdleTipsOff,
  readSeenIdleTips,
  stepIdle,
  tipsForPath,
  writeIdleTipsOff
};
//# sourceMappingURL=idle.js.map