export type ErrorScreenKind = '404' | '403' | 'error';
export interface ErrorScreenCopy {
    /** 絵の数字。 */
    digits: string;
    /** 見出しの上の小さな行。 */
    code: string;
    title: string;
    body: string;
}
export declare const ERROR_SCREEN_COPY: Record<ErrorScreenKind, ErrorScreenCopy>;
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
/**
 * 会社の管理者への連絡（403）。宛先が無ければ undefined（ボタンを出さない）。
 * emails は、ログイン中の人の「自分の会社の管理者」をサーバー側で確かめたものだけを渡すこと。
 */
export declare function adminContact(emails: readonly string[], context: ContactContext): ErrorScreenContact | undefined;
/** スモロジの窓口への連絡（404・そのほか・ログイン前）。窓口のアドレスが決まっていなければ undefined（リンクを出さない）。 */
export declare function supportContact(email: string | null | undefined, kind: ErrorScreenKind, context: ContactContext): ErrorScreenContact | undefined;
export declare function contactHref({ email, subject, body }: ErrorScreenContact): string;
//# sourceMappingURL=error-screen-copy.d.ts.map