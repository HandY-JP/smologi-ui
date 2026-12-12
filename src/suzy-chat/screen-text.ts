// スージーに渡す「いま開いている画面」の情報（画面名・開いているタブ・出ているエラー文だけ）の型と、
// 文字の整え方（マスク・上限）、エラーの声かけの文面。表の中身・入力値は扱わない。

export interface SupportChatScreenContext {
  screenTitle: string;
  activeTab: string;
  errors: string[];
}

const SCREEN_CONTEXT_MAX_CHARS = 120;
export const SCREEN_CONTEXT_MAX_ERRORS = 3;

// 制御文字・改行・区切りに使う全角かっこを空白にする
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\uFF08\uFF09]/g;

/** メール・電話番号・長い数字列・郵便番号らしい文字列を伏せる。 */
export function maskPersonalText(text: string): string {
  return text
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[メール]')
    .replace(/\+?\d[\d\-\s()]{8,}\d/g, '[番号]')
    .replace(/〒?\s*(?<!\d)\d{3}-\d{4}(?!\d)/g, '[郵便番号]')
    .replace(/\d{7,}/g, '[番号]');
}

/** 空白を整え、マスクして、上限で切る。空になれば ''。 */
export function cleanScreenText(raw: unknown, max = SCREEN_CONTEXT_MAX_CHARS): string {
  if (typeof raw !== 'string') return '';
  const s = maskPersonalText(raw.replace(CONTROL_CHARS, ' ').replace(/\s+/g, ' ').trim());
  return s.length > max ? s.slice(0, max) : s;
}

/** 2つ目の吹き出しの優先順位: 対応済み声かけ ＞ エラー ＞ ひとこと。 */
export function pickSecondBubble(state: { followup: boolean; error: boolean }): 'followup' | 'error' | 'tip' {
  if (state.followup) return 'followup';
  if (state.error) return 'error';
  return 'tip';
}

/** エラー声かけのセリフ。スモージーの日は男の子口調。 */
export function buildErrorAskTalk(error: string, smoogy: boolean): string {
  const head = error.length > 40 ? `${error.slice(0, 40)}…` : error;
  return smoogy
    ? `この画面に『${head}』って出てるね！このエラー、僕が聞いておこうか？`
    : `この画面に『${head}』って出てますね。このエラー、聞いておきますか？`;
}

export function buildErrorAskQuestion(error: string): string {
  return `この画面に出ているエラー『${error}』はどういう意味ですか？どうすればいいですか？`;
}
