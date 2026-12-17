// v0.41.0: 画面の情報のサーバー側の検証（screen-context）。 Seller・スモロジにあった同じテストをここへ移した。
import { describe, expect, it } from 'vitest';
import {
  buildScreenContextLine,
  parseSupportChatScreenContext,
} from '../src/suzy-chat';

describe('サーバー検証', () => {
  it('長さ120字・件数3・制御文字除去・重複除去', () => {
    const r = parseSupportChatScreenContext({
      screenTitle: 'a'.repeat(300),
      activeTab: 'タブ\n\u0000改行',
      errors: ['e1', 'e1', 'e2', 'e3', 'e4', 'x'.repeat(500)],
    });
    expect(r?.screenTitle).toHaveLength(120);
    expect(r?.activeTab).toBe('タブ 改行');
    expect(r?.errors).toEqual(['e1', 'e2', 'e3']);
  });
  it('サーバーでもメールを伏せ、全角かっこは指示文を壊さないよう除く', () => {
    const r = parseSupportChatScreenContext({ screenTitle: '', activeTab: '', errors: ['失敗）（a@b.com'] });
    expect(r?.errors[0]).not.toContain('a@b.com');
    expect(buildScreenContextLine(r!)).toBe('（表示中のエラー: 失敗 [メール]）');
  });
  it('形式違い・空は null', () => {
    expect(parseSupportChatScreenContext(null)).toBeNull();
    expect(parseSupportChatScreenContext('x')).toBeNull();
    expect(parseSupportChatScreenContext({ screenTitle: 1, errors: [1, {}] })).toBeNull();
  });
  it('1行の形', () => {
    expect(buildScreenContextLine({ screenTitle: '注文', activeTab: '未出荷', errors: ['A', 'B'] })).toBe('（画面: 注文／タブ: 未出荷／表示中のエラー: A / B）');
  });
});
