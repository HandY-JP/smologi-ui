// スージーの「開いたまま放っておかれたら、画面のヒントを話す」ための純関数（タイマー状態・選び方・止める設定）。
// React には依存しない。時間は呼び出し側が tick(ms) で進める（テストしやすくするため）。
// v0.41.0: Seller・スモロジにあった support-chat-idle.ts を 1 本にした。ヒントの文の表はアプリに残し、
// ここはヒントの型を引数（IdleTip を満たす型）で受ける。

/** ヒント 1 つ。選ぶのに使うのは id だけ（文・リンクなどはアプリの型が持つ）。 */
export interface IdleTip {
  id: string;
}

/** 画面ごとのヒントの表の 1 行。 */
export interface IdleTipGroup<T extends IdleTip = IdleTip> {
  /** 画面のパス。exact でなければ配下（/path/...）も含む。 */
  path: string;
  exact?: boolean;
  tips: readonly T[];
}

/** 無操作がこの時間続くたびに、ヒントを1つ話す。 */
export const IDLE_TIP_INTERVAL_MS = 40_000;
/** 別の画面へ移ってから、その画面のヒントを話すまでの待ち。 */
export const IDLE_TIP_NAV_DELAY_MS = 1_500;
/** パネルを1回開いている間に話す最大数。 */
export const IDLE_TIP_MAX_PER_OPEN = 3;

const IDLE_TIPS_OFF_KEY = 'support-chat-idle-tips-off';
const IDLE_TIPS_SEEN_KEY = 'support-chat-idle-tips-seen';
const IDLE_TIPS_SEEN_MAX = 200;

/** 表示中のパスに合うヒントの一覧。いちばん長く合う表を使う。合う表がなければ空。 */
export function tipsForPath<T extends IdleTip>(pathname: string, table: readonly IdleTipGroup<T>[]): readonly T[] {
  const bare = (pathname.split(/[?#]/)[0] || '/').replace(/\/+$/, '') || '/';
  let best: { len: number; tips: readonly T[] } | null = null;
  for (const g of table) {
    const hit = bare === g.path || (!g.exact && bare.startsWith(`${g.path}/`));
    if (hit && (!best || g.path.length > best.len)) best = { len: g.path.length, tips: g.tips };
  }
  return best?.tips ?? [];
}

/** まだ話していない（今回も、これまでも）ヒントからランダムに1つ。残りがなければ null（繰り返さない）。 */
export function pickIdleTip<T extends IdleTip>(
  pathname: string,
  table: readonly IdleTipGroup<T>[],
  excludeIds: readonly string[],
  random: () => number = Math.random,
): T | null {
  const fresh = tipsForPath(pathname, table).filter((t) => !excludeIds.includes(t.id));
  if (fresh.length === 0) return null;
  return fresh[Math.min(fresh.length - 1, Math.floor(random() * fresh.length))];
}

/** 話してよい状況か。入力中・送信中・応答待ち・会話が始まった・止める設定・最初の吹き出しの途中は話さない。 */
export interface IdleGate {
  /** 「ヒントを止める」を押していない。 */
  enabled: boolean;
  /** このパネルを開いてから、ユーザーが発言を送った。 */
  conversationStarted: boolean;
  /** 入力欄に文字がある。 */
  hasInput: boolean;
  /** 送信中または AI の応答待ち。 */
  sending: boolean;
  /** あいさつ・声かけ・最初のひとことなど、最初の吹き出しが出終わっている。 */
  introSettled: boolean;
}

export function canSpeakIdleTip(g: IdleGate): boolean {
  return g.enabled && !g.conversationStarted && !g.hasInput && !g.sending && g.introSettled;
}

export interface IdleState {
  /** 無操作で経過した時間（ms）。非表示のタブでは進めない。 */
  idleMs: number;
  /** 今回パネルを開いてから話した数。 */
  spoken: number;
  /** 画面が変わってから話すまでの残り（ms）。待っていなければ null。 */
  navWaitMs: number | null;
  path: string;
}

export function initialIdleState(path: string): IdleState {
  return { idleMs: 0, spoken: 0, navWaitMs: null, path };
}

export type IdleEvent =
  | { type: 'tick'; ms: number; visible: boolean }
  | { type: 'activity' }
  | { type: 'path'; path: string }
  | { type: 'spoke' };

export type IdleSpeak = 'idle' | 'nav' | null;

/** 1つの出来事で状態を進め、いま話すべきかを返す。話したら呼び出し側が { type: 'spoke' } を渡す。 */
export function stepIdle(state: IdleState, event: IdleEvent, gate: IdleGate): { state: IdleState; speak: IdleSpeak } {
  switch (event.type) {
    case 'activity':
      return { state: { ...state, idleMs: 0 }, speak: null };
    case 'path':
      if (event.path === state.path) return { state, speak: null };
      return { state: { ...state, path: event.path, idleMs: 0, navWaitMs: IDLE_TIP_NAV_DELAY_MS }, speak: null };
    case 'spoke':
      return { state: { ...state, spoken: state.spoken + 1, idleMs: 0, navWaitMs: null }, speak: null };
    case 'tick': {
      if (!event.visible) return { state, speak: null };
      let next: IdleState = { ...state, idleMs: state.idleMs + event.ms };
      if (next.navWaitMs !== null) {
        const left = next.navWaitMs - event.ms;
        next = { ...next, navWaitMs: left };
        if (left <= 0) {
          next = { ...next, navWaitMs: null };
          if (next.spoken < IDLE_TIP_MAX_PER_OPEN && canSpeakIdleTip(gate)) return { state: next, speak: 'nav' };
        }
      }
      if (next.idleMs >= IDLE_TIP_INTERVAL_MS) {
        // 話せる状況でなければ数え直す（状況が戻った直後にいきなり話さない）
        if (next.spoken < IDLE_TIP_MAX_PER_OPEN && canSpeakIdleTip(gate)) return { state: next, speak: 'idle' };
        next = { ...next, idleMs: 0 };
      }
      return { state: next, speak: null };
    }
  }
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** 「ヒントを止める」を押しているか。保存できない環境では常に false（話す）。 */
export function readIdleTipsOff(storage: StorageLike | null = defaultStorage()): boolean {
  try {
    return storage?.getItem(IDLE_TIPS_OFF_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeIdleTipsOff(off: boolean, storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.setItem(IDLE_TIPS_OFF_KEY, off ? '1' : '0');
  } catch {
    // 保存できなくても、この開いている間は止まる
  }
}

export function readSeenIdleTips(storage: StorageLike | null = defaultStorage()): string[] {
  try {
    const raw = storage?.getItem(IDLE_TIPS_SEEN_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

/** 話したヒントを既出に追加（新しいものを後ろに。200件だけ残す）。 */
export function markIdleTipSeen(id: string, storage: StorageLike | null = defaultStorage()): void {
  try {
    const cur = readSeenIdleTips(storage).filter((v) => v !== id);
    cur.push(id);
    storage?.setItem(IDLE_TIPS_SEEN_KEY, JSON.stringify(cur.slice(-IDLE_TIPS_SEEN_MAX)));
  } catch {
    // 保存できなくても話すのは止めない
  }
}
