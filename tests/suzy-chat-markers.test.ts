// v0.41.0: スージーの回答マーカー（markers）。 Seller・スモロジにあった同じテストをここへ移した。
import { describe, expect, it } from 'vitest';
import { extractSupportChatMarker, stripSupportChatPseudoTags } from '../src/suzy-chat';

describe('extractSupportChatMarker', () => {
  it('payload: 完全なマーカーの本文を順に返し、本文から除去する', () => {
    const r = extractSupportChatMarker('答え。[[FLAG:bug|a]]\n続き[[FLAG:unanswered|b]]', { word: 'FLAG', shape: 'payload' });
    expect(r.payloads).toEqual(['bug|a', 'unanswered|b']);
    expect(r.text).toBe('答え。\n続き');
    expect(r.found).toBe(true);
  });

  it('payload: 閉じ忘れ・全角・途中切れの末尾片も除去する', () => {
    const spec = { word: 'FEEDBACK', shape: 'payload' } as const;
    expect(extractSupportChatMarker('本文\n[[FEEDBACK:request|あ', spec).text).toBe('本文');
    expect(extractSupportChatMarker('本文\n【FEEDBACK: x】', spec).text).toBe('本文');
    expect(extractSupportChatMarker('本文 [[FEED', spec).text).toBe('本文');
  });

  it('bare: 括弧で囲まれたマーカーだけを消して同じ行の本文を残す。閉じた形のときだけ found', () => {
    const spec = { word: 'SHOW_FACE', pattern: 'SHOW_?FACE', shape: 'bare' } as const;
    expect(extractSupportChatMarker('どうぞ [[SHOW_FACE]]', spec)).toEqual({ text: 'どうぞ', payloads: [], found: true });
    expect(extractSupportChatMarker('どうぞ [[SHOWFACE', spec).found).toBe(false);
    expect(extractSupportChatMarker('どうぞ [[SHOWFACE', spec).text).toBe('どうぞ');
  });
});

describe('stripSupportChatPseudoTags', () => {
  it('タグだけの行・<name>値</name> の行を消す', () => {
    expect(stripSupportChatPseudoTags('答えです。\n<reasoning_effort>5</reasoning_effort>\n続き')).toBe('答えです。\n続き');
    expect(stripSupportChatPseudoTags('前\n<thinking>\n考え中\n</thinking>\n後')).toBe('前\n後');
    expect(stripSupportChatPseudoTags('<reasoning_effort>\n5\n</reasoning_effort>')).toBe('');
    expect(stripSupportChatPseudoTags('前\n<thinking_process>\n考え中\n</thinking_process>\n後')).toBe('前\n後');
    expect(stripSupportChatPseudoTags('前\n<reasoning_effort>\n後')).toBe('前\n後');
    expect(stripSupportChatPseudoTags('前＜reasoning_effort＞5＜/reasoning_effort＞\n後')).toBe('前\n後');
  });
  it('通常の < や a < b は残す', () => {
    expect(stripSupportChatPseudoTags('在庫 a < b のとき <5 個です')).toBe('在庫 a < b のとき <5 個です');
    expect(stripSupportChatPseudoTags('「<」を含む列名')).toBe('「<」を含む列名');
  });
  it('末尾の途中切れを消す', () => {
    expect(stripSupportChatPseudoTags('答えです。\n<reasoning_')).toBe('答えです。');
    expect(stripSupportChatPseudoTags('答えです。<thin')).toBe('答えです。');
    expect(stripSupportChatPseudoTags('答えです。</reasoning_effort')).toBe('答えです。');
    expect(stripSupportChatPseudoTags('条件は qty <min_qty')).toBe('条件は qty <min_qty');
  });
});
