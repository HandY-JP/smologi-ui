// v0.38.0: スージーの「いま開いている画面」の集め方・マスク・エラーの声かけ（@handy-jp/smologi-ui/suzy-chat）。
// Seller・スモロジにあった同じテストをここへ移した（中身は同じ。node 環境の偽の document で確かめる）。
import { describe, expect, it } from 'vitest';
import {
  buildErrorAskQuestion,
  buildErrorAskTalk,
  collectScreenContext,
  maskPersonalText,
  pickSecondBubble,
} from '../src/suzy-chat';

describe('マスク', () => {
  it('メール・電話・郵便番号・長い数字を伏せる', () => {
    expect(maskPersonalText('連絡先 taro@example.co.jp まで')).toBe('連絡先 [メール] まで');
    expect(maskPersonalText('電話 03-1234-5678 です')).toBe('電話 [番号] です');
    expect(maskPersonalText('090 1234 5678')).toBe('[番号]');
    expect(maskPersonalText('〒123-4567 東京')).toBe('[郵便番号] 東京');
    expect(maskPersonalText('伝票 123456789012')).toBe('伝票 [番号]');
  });
  it('普通のエラー文は変えない', () => {
    expect(maskPersonalText('保存できませんでした（E1001）')).toBe('保存できませんでした（E1001）');
  });
});

describe('吹き出しの優先順位と文面', () => {
  it('対応済み声かけ ＞ エラー ＞ ひとこと', () => {
    expect(pickSecondBubble({ followup: true, error: true })).toBe('followup');
    expect(pickSecondBubble({ followup: false, error: true })).toBe('error');
    expect(pickSecondBubble({ followup: false, error: false })).toBe('tip');
  });
  it('先頭40字・口調・質問文', () => {
    const long = 'あ'.repeat(60);
    expect(buildErrorAskTalk(long, false)).toBe(`この画面に『${'あ'.repeat(40)}…』って出てますね。このエラー、聞いておきますか？`);
    expect(buildErrorAskTalk('失敗', true)).toContain('僕が聞いておこうか');
    expect(buildErrorAskQuestion('失敗')).toBe('この画面に出ているエラー『失敗』はどういう意味ですか？どうすればいいですか？');
  });
});

interface FakeEl {
  textContent: string;
  visible?: boolean;
  inInput?: boolean; // td/input/パネルなどの中
  hasForm?: boolean; // 中に input/table を含む
  hidden?: boolean;
}
const el = (e: FakeEl) =>
  ({
    textContent: e.textContent,
    closest: (sel: string) => (sel.startsWith('td,th') ? (e.inInput ? {} : null) : sel.includes('aria-hidden') ? (e.hidden ? {} : null) : null),
    querySelector: () => (e.hasForm ? {} : null),
    getClientRects: () => ({ length: e.visible === false ? 0 : 1 }),
  }) as unknown as Element;

function fakeDoc(map: { h1?: FakeEl[]; tab?: FakeEl[]; err?: FakeEl[]; title?: string }) {
  return {
    title: map.title ?? '',
    querySelectorAll: (sel: string) => {
      if (sel === 'h1') return (map.h1 ?? []).map(el);
      if (sel.startsWith('[role="tab"]')) return (map.tab ?? []).map(el);
      return (map.err ?? []).map(el);
    },
  } as unknown as Document;
}

describe('collectScreenContext', () => {
  it('h1・選択中タブ・エラー文を集め、メール・電話を伏せる', () => {
    const r = collectScreenContext(
      fakeDoc({
        h1: [{ textContent: '注文一覧' }],
        tab: [{ textContent: ' 未出荷 ' }],
        err: [{ textContent: '保存失敗 taro@example.com 03-1234-5678' }],
      }),
    );
    expect(r.screenTitle).toBe('注文一覧');
    expect(r.activeTab).toBe('未出荷');
    expect(r.errors).toEqual(['保存失敗 [メール] [番号]']);
  });
  it('h1 が無ければ document.title', () => {
    expect(collectScreenContext(fakeDoc({ title: '在庫' })).screenTitle).toBe('在庫');
  });
  it('表のセル・入力欄の中・フォームを抱えたブロック・見えないものは拾わない', () => {
    const r = collectScreenContext(
      fakeDoc({
        err: [
          { textContent: 'セルの中', inInput: true },
          { textContent: 'フォーム全体', hasForm: true },
          { textContent: '見えない', visible: false },
          { textContent: '見える' },
        ],
      }),
    );
    expect(r.errors).toEqual(['見える']);
  });
  it('エラーは最大3件・120字・重複なし', () => {
    const r = collectScreenContext(
      fakeDoc({ err: [{ textContent: 'a' }, { textContent: 'a' }, { textContent: 'b' }, { textContent: 'c' }, { textContent: 'd' }, { textContent: 'x' }] }),
    );
    expect(r.errors).toEqual(['a', 'b', 'c']);
    expect(collectScreenContext(fakeDoc({ err: [{ textContent: 'y'.repeat(300) }] })).errors[0]).toHaveLength(120);
  });
});
