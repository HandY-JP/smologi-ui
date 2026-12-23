// エラーの画面（ErrorScreen）の言葉と、「連絡する」のメールの中身（v0.47.0）。純関数だけ（サーバーでも使える）。

export type ErrorScreenKind = '404' | '403' | 'error';

export interface ErrorScreenCopy {
  /** 絵の数字。 */
  digits: string;
  /** 見出しの上の小さな行。 */
  code: string;
  title: string;
  body: string;
}

export const ERROR_SCREEN_COPY: Record<ErrorScreenKind, ErrorScreenCopy> = {
  '404': {
    digits: '404',
    code: '404 Not Found',
    title: 'ページが見つかりません',
    body: 'アドレスが変わったか、なくなった画面かもしれません。',
  },
  '403': {
    digits: '403',
    code: '403 Forbidden',
    title: 'この画面を見る権限がありません',
    body: '使うには、会社の管理者に権限を付けてもらってください。',
  },
  error: {
    digits: '500',
    code: '500 Error',
    title: 'うまく表示できませんでした',
    body: '少し待ってから、もう一度お試しください。続くときはご連絡ください。',
  },
};

/** 「連絡する」のリンク。押すとメールのアプリが、件名と本文の入った状態で開く。 */
export interface ErrorScreenContact {
  label: string;
  /** 宛先。複数はカンマ区切り。 */
  email: string;
  subject: string;
  body: string;
}

export interface ContactContext {
  /** アプリの名前（例 Smologi Factory）。 */
  app: string;
  /** 開こうとした画面（アドレスか道）。 */
  screen: string;
  /** ログイン中の人の名前。分からなければ省く。 */
  name?: string | null;
}

function contactBody({ app, screen, name }: ContactContext): string {
  return [`アプリ: ${app}`, `開こうとした画面: ${screen}`, ...(name ? [`名前: ${name}`] : []), ''].join('\n');
}

/**
 * 会社の管理者への連絡（403）。宛先が無ければ undefined（ボタンを出さない）。
 * emails は、ログイン中の人の「自分の会社の管理者」をサーバー側で確かめたものだけを渡すこと。
 */
export function adminContact(emails: readonly string[], context: ContactContext): ErrorScreenContact | undefined {
  if (emails.length === 0) return undefined;
  return {
    label: '管理者に連絡する',
    email: emails.join(','),
    subject: `${context.app} を使えるようにしてください`,
    body: contactBody(context),
  };
}

/** スモロジの窓口への連絡（404・そのほか・ログイン前）。窓口のアドレスが決まっていなければ undefined（リンクを出さない）。 */
export function supportContact(
  email: string | null | undefined,
  kind: ErrorScreenKind,
  context: ContactContext,
): ErrorScreenContact | undefined {
  const to = email?.trim();
  if (!to) return undefined;
  return {
    label: 'スモロジの窓口に連絡する',
    email: to,
    subject: kind === 'error' ? '画面が表示できません' : '開けない画面があります',
    body: contactBody(context),
  };
}

export function contactHref({ email, subject, body }: ErrorScreenContact): string {
  const to = email.split(',').map((address) => encodeURIComponent(address.trim()).replace(/%40/g, '@')).join(',');
  // RFC 6068: 本文の改行は CRLF（%0D%0A）。
  const text = body.replace(/\r?\n/g, '\r\n');
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}
