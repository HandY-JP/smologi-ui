// v0.38.0: スージーのブラウザ側の小さな部品（@handy-jp/smologi-ui/suzy-chat）。
// Seller・スモロジにあった同じテストをここへ移した（中身は同じ）。
import { describe, expect, it } from 'vitest';
import {
  classifyAttachmentFile,
  decodeCsvBytes,
  fetchHasAsked,
  isFollowupSeen,
  markFollowupSeen,
  readSeenFollowups,
  remainingFollowups,
  sampleCsvBytes,
  sampleCsvText,
  shouldShowSuzyLabel,
  withAttachmentMarker,
  SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY,
} from '../src/suzy-chat';

const ok = (body: unknown) => async () => ({ ok: true, json: async () => body });

describe('fetchHasAsked', () => {
  it('status API の asked をそのまま返し、{apiBase}/status を呼ぶ', async () => {
    const urls: string[] = [];
    const f = async (u: string) => {
      urls.push(u);
      return { ok: true, json: async () => ({ asked: false }) };
    };
    expect(await fetchHasAsked('/chat-api', f)).toBe(false);
    expect(urls).toEqual(['/chat-api/status']);
    expect(await fetchHasAsked('/x', ok({ asked: true }))).toBe(true);
  });

  it('失敗・形が違う・通信エラーは null（不明）', async () => {
    expect(await fetchHasAsked('/x', async () => ({ ok: false, json: async () => ({}) }))).toBeNull();
    expect(await fetchHasAsked('/x', ok({ asked: 'yes' }))).toBeNull();
    expect(await fetchHasAsked('/x', ok(null))).toBeNull();
    expect(await fetchHasAsked('/x', async () => { throw new Error('offline'); })).toBeNull();
  });
});

describe('shouldShowSuzyLabel', () => {
  it('サーバーが「まだ」と答え、このブラウザでも質問していないときだけ出す', () => {
    expect(shouldShowSuzyLabel(false, false)).toBe(true);
    expect(shouldShowSuzyLabel(false, true)).toBe(false);
    expect(shouldShowSuzyLabel(true, false)).toBe(false);
    expect(shouldShowSuzyLabel(null, false)).toBe(false);
  });
});

describe('過去の添付の印', () => {
  it('過去分には印だけ残す', () => {
    expect(withAttachmentMarker('質問', 'image', 2000)).toBe('質問（画像あり）');
    expect(withAttachmentMarker('質問', 'csv', 2000)).toBe('質問（CSVあり）');
    expect(withAttachmentMarker('質問', undefined, 2000)).toBe('質問');
    expect(withAttachmentMarker('あ'.repeat(2000), 'csv', 2000).length).toBe(2000);
  });
});

describe('CSV の見本（ブラウザ側）', () => {
  it('ブラウザ側: 見出し＋最初の5行と全体の行数・列数を取り出す（引用符内の改行は1行）', () => {
    const text = ['a,b,c', '1,"x\ny",3', '2,2,2', '3,3,3', '4,4,4', '5,5,5', '6,6,6', '7,7,7', ''].join('\n');
    const r = sampleCsvText(text)!;
    expect(r.totalRows).toBe(8);
    expect(r.totalCols).toBe(3);
    expect(r.sample.split('\n')).toHaveLength(6);
    expect(r.sample.split('\n')[1]).toBe('1,"x y",3');
  });
  it('タブ区切りも列数を数える', () => {
    expect(sampleCsvText('a\tb\tc\n1\t2\t3')!.totalCols).toBe(3);
  });
  it('Shift_JIS を判定して読む（UTF-8 / BOM 付き UTF-8 も）', () => {
    // 「商品」= 8F A4 95 69（Shift_JIS）
    const sjis = new Uint8Array([0x8f, 0xa4, 0x95, 0x69, 0x2c, 0x61, 0x0a, 0x31, 0x2c, 0x32]);
    const r = sampleCsvBytes(sjis)!;
    expect(r.encoding).toBe('shift_jis');
    expect(r.sample.split('\n')[0]).toBe('商品,a');
    const utf8 = new TextEncoder().encode('商品,a\n1,2');
    expect(decodeCsvBytes(utf8)).toEqual({ text: '商品,a\n1,2', encoding: 'utf-8' });
    const bom = new Uint8Array([0xef, 0xbb, 0xbf, ...utf8]);
    expect(decodeCsvBytes(bom).text).toBe('商品,a\n1,2');
  });
  it('Excel は CSV にするよう分類される', () => {
    expect(classifyAttachmentFile('a.xlsx', '')).toBe('excel');
    expect(classifyAttachmentFile('a.CSV', '')).toBe('csv');
    expect(classifyAttachmentFile('a.png', 'image/png')).toBe('image');
    expect(classifyAttachmentFile('a.pdf', 'application/pdf')).toBe('unsupported');
  });
});

describe('既読（localStorage）', () => {
  const mem = () => {
    const m = new Map<string, string>();
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
  };
  it('一度既読にしたら二度出さない', () => {
    const s = mem();
    expect(isFollowupSeen('a', s)).toBe(false);
    markFollowupSeen('a', s);
    expect(isFollowupSeen('a', s)).toBe(true);
  });
  it('最大50件だけ残す', () => {
    const s = mem();
    for (let i = 0; i < 60; i++) markFollowupSeen(`id${i}`, s);
    const seen = readSeenFollowups(s);
    expect(seen).toHaveLength(50);
    expect(seen[0]).toBe('id10');
    expect(JSON.parse(s.getItem(SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY)!)).toHaveLength(50);
  });
  it('使えない・壊れていても例外にしない', () => {
    const broken = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
    expect(() => markFollowupSeen('a', broken)).not.toThrow();
    expect(isFollowupSeen('a', broken)).toBe(false);
    expect(readSeenFollowups({ getItem: () => 'not json', setItem: () => {} })).toEqual([]);
  });
});

describe('remainingFollowups', () => {
  const items = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  it('押したものだけ除き、残りは残す', () => {
    expect(remainingFollowups(items, [])).toEqual(items);
    expect(remainingFollowups(items, ['b'])).toEqual([{ id: 'a' }, { id: 'c' }]);
    expect(remainingFollowups(items, ['a', 'b', 'c'])).toEqual([]);
  });
});

