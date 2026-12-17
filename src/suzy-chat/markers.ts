// v0.41.0: Seller・スモロジにあった support-chat-core/markers.ts を 1 本にした（サーバーでも使う純関数）。
// AI の回答に付く制御マーカー（[[FLAG:...]] [[FEEDBACK:...]] [[SHOW_FACE]]）の取り出しと除去の共通部分。
// 本文からはマーカーを必ず除去する（複数・不正形式・閉じ忘れ・全角括弧・途中切れも。お客様に出さない保険）。

const OPEN_BRACKETS = '\\[［【〔';
const CLOSE_BRACKETS = '\\]］】〕';

export interface SupportChatMarkerSpec {
  /** マーカー名（途中切れの末尾片を消すのに使う。例: 'FLAG'）。 */
  word: string;
  /** 照合用の正規表現ソース。省略時は word。 */
  pattern?: string;
  /**
   * payload: [[NAME:本文]]。閉じていないものは行頭の [[NAME から末尾まで消す。
   * bare: [[NAME]] だけ（本文なし）。括弧で囲まれたマーカーだけを消し、同じ行の本文は残す。
   */
  shape: 'payload' | 'bare';
}

/** マーカーを取り出して本文から除去する。payload は完全なマーカーの本文（最後の有効判定は呼び出し側）を順に返す。 */
export function extractSupportChatMarker(
  raw: string,
  spec: SupportChatMarkerSpec,
): { text: string; payloads: string[]; found: boolean } {
  const name = spec.pattern ?? spec.word;
  const partialTail = new RegExp(`\\[\\[?\\s*${spec.word.split('').map((c) => `${c}?`).join('')}\\s*$`, 'i');

  if (spec.shape === 'bare') {
    const marker = new RegExp(`[${OPEN_BRACKETS}]+\\s*${name}\\s*[${CLOSE_BRACKETS}]*`, 'gi');
    const closed = new RegExp(`[${OPEN_BRACKETS}]+\\s*${name}\\s*[${CLOSE_BRACKETS}]+`, 'i');
    return { text: raw.replace(marker, '').replace(partialTail, '').trim(), payloads: [], found: closed.test(raw) };
  }

  const complete = new RegExp(`\\[\\[\\s*${name}\\s*:([^\\]]*)\\]\\]`, 'gi');
  const payloads = Array.from(raw.matchAll(complete), (m) => m[1]);
  const text = raw
    .replace(complete, '')
    .replace(new RegExp(`\\[\\[\\s*${name}\\b[\\s\\S]*$`, 'i'), '')
    .replace(new RegExp(`[${OPEN_BRACKETS}]\\s*${name}[^\\n]*`, 'gi'), '')
    .replace(partialTail, '')
    .trim();
  return { text, payloads, found: payloads.length > 0 };
}

// モデルが回答に混ぜてしまう内部用の疑似タグ（<reasoning_effort>5</reasoning_effort> / <thinking>…</thinking> など）の除去。
// お客様の文章に出る通常の < は消さない（英小文字・数字・アンダースコアの名前のタグに絞る）。
const LT = '[<＜]';
const GT = '[>＞]';
const TAG_NAME = '[a-z][a-z0-9_]*';
const THOUGHT_WORDS = ['thinking', 'thought', 'reasoning', 'analysis', 'scratchpad'];

/** 回答本文から内部用の疑似タグを取り除く。タグだけの行は行ごと消し、行の途中のタグは中身ごと消す。 */
export function stripSupportChatPseudoTags(raw: string): string {
  const wordsPattern = THOUGHT_WORDS.join('|');
  // 先頭の語（3文字以上）の途中切れ。例: <thin / <reasoning_ / </think
  const partials = THOUGHT_WORDS.flatMap((w) => Array.from({ length: w.length - 2 }, (_, i) => w.slice(0, i + 3)));
  const tail = new RegExp(`${LT}\\/?(?:${partials.join('|')})[a-z_]*${GT}?\\s*$`, 'i');
  const thought = `${LT}((?:${wordsPattern})[a-z_]*)${GT}[\\s\\S]*?${LT}\\/\\1${GT}`;
  let text = raw
    // 考えごとタグは複数行でも中身ごと消す（行頭からなら行ごと、行の途中なら改行は残す）
    .replace(new RegExp(`^[ \\t]*${thought}[ \\t]*(?:\\r?\\n|$)`, 'gim'), '')
    .replace(new RegExp(thought, 'gi'), '')
    // <name>短い値</name> だけの行 / 行内
    .replace(new RegExp(`^[ \\t]*${LT}(${TAG_NAME})${GT}[^<＜>＞\\n]{0,40}${LT}\\/\\1${GT}[ \\t]*(?:\\r?\\n|$)`, 'gim'), '')
    .replace(new RegExp(`${LT}(${TAG_NAME})${GT}[^<＜>＞\\n]{0,40}${LT}\\/\\1${GT}`, 'gi'), '')
    // 開きタグ・閉じタグだけの行
    .replace(new RegExp(`^[ \\t]*${LT}\\/?${TAG_NAME}${GT}[ \\t]*(?:\\r?\\n|$)`, 'gim'), '')
    // 閉じていない末尾の途中切れ
    .replace(tail, '');
  text = text.replace(/\n{3,}/g, '\n\n');
  return text.trim();
}
