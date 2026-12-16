// v0.41.0: 放っておかれたときのヒント（idle）。 Seller・スモロジにあった同じテストをここへ移した。
import { describe, expect, it } from 'vitest';
import {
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
  writeIdleTipsOff,
  type IdleGate,
  type IdleTipGroup,
  type IdleState,
} from '../src/suzy-chat';

const OK: IdleGate = { enabled: true, conversationStarted: false, hasInput: false, sending: false, introSettled: true };

const TABLE: readonly IdleTipGroup<{ id: string; talk: string }>[] = [
  { path: '/app', exact: true, tips: [{ id: 'root', talk: 'ルートです。' }] },
  { path: '/app/orders', tips: [{ id: 'o1', talk: 'あ。' }, { id: 'o2', talk: 'い。' }, { id: 'o3', talk: 'う。' }] },
  { path: '/app/orders/logs', tips: [{ id: 'l1', talk: 'え。' }] },
];

function mem() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

/** ms だけ 1 秒刻みで進め、話した回数を返す（話したら spoke を渡す）。 */
function run(state: IdleState, ms: number, gate: IdleGate = OK, visible = true) {
  let st = state;
  const spoke: string[] = [];
  for (let t = 0; t < ms; t += 1000) {
    const r = stepIdle(st, { type: 'tick', ms: 1000, visible }, gate);
    st = r.state;
    if (r.speak) {
      spoke.push(r.speak);
      st = stepIdle(st, { type: 'spoke' }, gate).state;
    }
  }
  return { state: st, spoke };
}

describe('tipsForPath / pickIdleTip', () => {
  it('いちばん長く合う表を使い、exact は配下に広げない', () => {
    expect(tipsForPath('/app', TABLE).map((t) => t.id)).toEqual(['root']);
    expect(tipsForPath('/app/other', TABLE)).toEqual([]);
    expect(tipsForPath('/app/orders', TABLE)).toHaveLength(3);
    expect(tipsForPath('/app/orders/123?tab=x', TABLE)).toHaveLength(3);
    expect(tipsForPath('/app/orders/logs/', TABLE).map((t) => t.id)).toEqual(['l1']);
    expect(tipsForPath('/other', TABLE)).toEqual([]);
  });

  it('既出は除き、残りがなければ null（繰り返さない）', () => {
    expect(pickIdleTip('/app/orders', TABLE, ['o1', 'o2'], () => 0)?.id).toBe('o3');
    expect(pickIdleTip('/app/orders', TABLE, ['o1', 'o2', 'o3'])).toBeNull();
    expect(pickIdleTip('/nowhere', TABLE, [])).toBeNull();
  });
});

describe('話してよい状況', () => {
  it('入力中・送信中・会話開始・止める設定・最初の吹き出しの途中は話さない', () => {
    expect(canSpeakIdleTip(OK)).toBe(true);
    expect(canSpeakIdleTip({ ...OK, hasInput: true })).toBe(false);
    expect(canSpeakIdleTip({ ...OK, sending: true })).toBe(false);
    expect(canSpeakIdleTip({ ...OK, conversationStarted: true })).toBe(false);
    expect(canSpeakIdleTip({ ...OK, enabled: false })).toBe(false);
    expect(canSpeakIdleTip({ ...OK, introSettled: false })).toBe(false);
  });
});

describe('stepIdle（タイマー）', () => {
  it('無操作40秒ごとに1つ話し、最大3つで止まる', () => {
    const s0 = initialIdleState('/app/orders');
    expect(run(s0, IDLE_TIP_INTERVAL_MS - 1000).spoke).toEqual([]);
    expect(run(s0, IDLE_TIP_INTERVAL_MS).spoke).toEqual(['idle']);
    const r = run(s0, IDLE_TIP_INTERVAL_MS * 6);
    expect(r.spoke).toHaveLength(IDLE_TIP_MAX_PER_OPEN);
    expect(r.state.spoken).toBe(3);
  });

  it('操作があれば数え直す', () => {
    let st = run(initialIdleState('/app/orders'), 39_000).state;
    st = stepIdle(st, { type: 'activity' }, OK).state;
    expect(run(st, 39_000).spoke).toEqual([]);
    expect(run(st, 40_000).spoke).toEqual(['idle']);
  });

  it('タブが見えていない間は数えない', () => {
    const hidden = run(initialIdleState('/app/orders'), 120_000, OK, false);
    expect(hidden.spoke).toEqual([]);
    expect(hidden.state.idleMs).toBe(0);
  });

  it('画面が変わったら1.5秒後に1つ話す。同じパスでは話さない', () => {
    const s0 = initialIdleState('/app/orders');
    expect(stepIdle(s0, { type: 'path', path: '/app/orders' }, OK).state.navWaitMs).toBeNull();
    const moved = stepIdle(s0, { type: 'path', path: '/app/orders/logs' }, OK).state;
    expect(moved.navWaitMs).toBe(IDLE_TIP_NAV_DELAY_MS);
    expect(run(moved, 1000).spoke).toEqual([]);
    expect(run(moved, 2000).spoke).toEqual(['nav']);
  });

  it('入力中・送信中は話さず、状況が戻っても40秒は待つ', () => {
    const typing = { ...OK, hasInput: true };
    const blocked = run(initialIdleState('/app/orders'), 100_000, typing);
    expect(blocked.spoke).toEqual([]);
    expect(blocked.state.spoken).toBe(0);
    // ブロックが解けたあとは数え直し（100秒時点で残り20秒分）。すぐには話さない
    const freed = run({ ...blocked.state, idleMs: 0 }, 39_000);
    expect(freed.spoke).toEqual([]);
    expect(run(freed.state, 1000).spoke).toEqual(['idle']);
  });

  it('会話が始まったら、その間は話さない', () => {
    const talked = { ...OK, conversationStarted: true };
    expect(run(initialIdleState('/app/orders'), 200_000, talked).spoke).toEqual([]);
    const moved = stepIdle(initialIdleState('/app/orders'), { type: 'path', path: '/app/x' }, talked).state;
    expect(run(moved, 5000, talked).spoke).toEqual([]);
  });

  it('画面移動を含めても1回開く間に最大3つ', () => {
    let st = initialIdleState('/a');
    let total = 0;
    for (let i = 0; i < 6; i++) {
      st = stepIdle(st, { type: 'path', path: `/p${i}` }, OK).state;
      const r = run(st, 3000);
      total += r.spoke.length;
      st = r.state;
    }
    expect(total).toBe(IDLE_TIP_MAX_PER_OPEN);
  });
});

describe('止める設定と既出の記録（localStorage）', () => {
  it('止める・再開できる。保存できない環境では話す側になる', () => {
    const st = mem();
    expect(readIdleTipsOff(st)).toBe(false);
    writeIdleTipsOff(true, st);
    expect(readIdleTipsOff(st)).toBe(true);
    writeIdleTipsOff(false, st);
    expect(readIdleTipsOff(st)).toBe(false);
    const broken = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
    expect(readIdleTipsOff(broken)).toBe(false);
    expect(() => writeIdleTipsOff(true, broken)).not.toThrow();
    expect(readIdleTipsOff(null)).toBe(false);
  });

  it('話したヒントを覚え、重複せず、壊れた値は空として扱う', () => {
    const st = mem();
    markIdleTipSeen('a', st);
    markIdleTipSeen('b', st);
    markIdleTipSeen('a', st);
    expect(readSeenIdleTips(st)).toEqual(['b', 'a']);
    st.setItem('support-chat-idle-tips-seen', '{oops');
    expect(readSeenIdleTips(st)).toEqual([]);
  });
});
