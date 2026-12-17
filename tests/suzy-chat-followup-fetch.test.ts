// v0.41.0: 声かけの取得（followup-fetch）。 Seller・スモロジにあった同じテストをここへ移した。
import { describe, expect, it } from 'vitest';
import {
  countUnseenFollowups,
  fetchFollowups,
  followupBadgeAriaLabel,
  followupBadgeText,
  parseFollowups,
  showFollowupBadge,
} from '../src/suzy-chat';

const f = (id: string) => ({ id, question: `q${id}`, label: `l${id}`, stage: 'resolved' as const });

describe('声かけの取得', () => {
  it('形の正しいものだけ取り出す', () => {
    expect(parseFollowups({ followups: [f('a'), { id: 1 }, null, 'x'], more: true })).toEqual({ items: [f('a')], more: true });
    expect(parseFollowups(null)).toEqual({ items: [], more: false });
  });

  it('stage が master のものは master、無い・不明は resolved', () => {
    const r = parseFollowups({ followups: [{ id: 'm_a', question: 'q', label: 'l', stage: 'master' }, { id: 'b', question: 'q', label: 'l' }, { id: 'c', question: 'q', label: 'l', stage: 'x' }] });
    expect(r.items.map((i) => i.stage)).toEqual(['master', 'resolved', 'resolved']);
  });

  it('既読の id を ?seen= に付けて呼ぶ。失敗は null', async () => {
    const urls: string[] = [];
    const ok = async (u: string) => {
      urls.push(u);
      return { ok: true, json: async () => ({ followups: [f('a')] }) };
    };
    expect((await fetchFollowups('/api/support-chat', ok, ['x', 'y']))?.items).toHaveLength(1);
    expect(urls[0]).toBe('/api/support-chat/followups?seen=x,y');
    await fetchFollowups('/api/support-chat/staff', ok, []);
    expect(urls[1]).toBe('/api/support-chat/staff/followups');
    expect(await fetchFollowups('/a', async () => ({ ok: false, json: async () => ({}) }), [])).toBeNull();
    expect(await fetchFollowups('/a', async () => { throw new Error('net'); }, [])).toBeNull();
  });
});

describe('起動ボタンの印', () => {
  it('表示済みを除いて数える', () => {
    expect(countUnseenFollowups([f('a'), f('b'), f('c')], (id) => id === 'b')).toBe(2);
    expect(countUnseenFollowups([], () => false)).toBe(0);
  });

  it('件数の文字: 0 は出さない、1〜3 はそのまま、それ以上は 3+', () => {
    expect(followupBadgeText(0)).toBe('');
    expect(followupBadgeText(1)).toBe('1');
    expect(followupBadgeText(3)).toBe('3');
    expect(followupBadgeText(4)).toBe('3+');
    expect(followupBadgeText(99)).toBe('3+');
  });

  it('パネルを開いたら消える。aria-label も切り替わる', () => {
    expect(showFollowupBadge(2, false)).toBe(true);
    expect(showFollowupBadge(2, true)).toBe(false);
    expect(showFollowupBadge(0, false)).toBe(false);
    expect(followupBadgeAriaLabel(2, false)).toBe('スージーからのお知らせが2件');
    expect(followupBadgeAriaLabel(0, false)).toBe('スージー（AI）に質問する');
    expect(followupBadgeAriaLabel(2, true)).toBe('スージー（AI）を閉じる');
  });
});

describe('声かけの取得（sell_issue）', () => {
  it('parseFollowups は sell_issue と内部パスの href を通し、外部 URL は落とす', () => {
    const r = parseFollowups({ followups: [
      { id: 's_1', question: 'q', label: 'l', stage: 'sell_issue', href: '/amazon/sell?view=status' },
      { id: 's_2', question: 'q', label: 'l', stage: 'sell_issue', href: 'https://evil.example' },
      { id: 'x', question: 'q', label: 'l', stage: 'zzz', href: '/a' },
    ] });
    expect(r.items.map((i) => [i.stage, i.href])).toEqual([['sell_issue', '/amazon/sell?view=status'], ['sell_issue', undefined], ['resolved', undefined]]);
  });
});
