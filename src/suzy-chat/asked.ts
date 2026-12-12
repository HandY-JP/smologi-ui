// 起動ボタンの「スージーに質問」ラベルを出すか（まだ一度もスージーに質問したことのない人だけ）。
// 正はアプリのサーバー（アカウント単位。GET {apiBase}/status の asked）。
// ブラウザの localStorage は「この画面で質問した直後からすぐ消す」ための補助だけで、これが無くても正しく動く。
// 取得できていない間（読み込み中・通信失敗）は出さない（出したり消えたりのちらつきを避ける）。

const ASKED_KEY = 'smologi:suzy-asked';

type FetchLike = (input: string) => Promise<{ ok: boolean; json: () => Promise<unknown> }>;

/** サーバーに「質問したことがあるか」を聞く。通信エラー・失敗は null（不明）。 */
export async function fetchHasAsked(apiBase: string, fetcher: FetchLike): Promise<boolean | null> {
  try {
    const res = await fetcher(`${apiBase}/status`);
    if (!res.ok) return null;
    const json = (await res.json().catch(() => null)) as { asked?: unknown } | null;
    return typeof json?.asked === 'boolean' ? json.asked : null;
  } catch {
    return null;
  }
}

export function readAskedLocal(): boolean {
  try {
    return window.localStorage.getItem(ASKED_KEY) === '1';
  } catch {
    return false;
  }
}

export function markAskedLocal(): void {
  try {
    window.localStorage.setItem(ASKED_KEY, '1');
  } catch {
    /* 使えなくてもサーバー側の記録で次回から消える */
  }
}

/** serverAsked: true=質問済み／false=まだ／null=不明。ラベルを出すのは「サーバーがまだと答え、このブラウザでも質問していない」ときだけ。 */
export function shouldShowSuzyLabel(serverAsked: boolean | null, askedHere: boolean): boolean {
  return serverAsked === false && !askedHere;
}
