// エラーの画面（404・403・そのほか）（v0.47.0）。上に数字が崩れる絵、下に言葉とボタン。
// 何も取りに行かない。ボタンの行き先と連絡先はアプリが渡す。連絡先（contact）を渡さなければ、連絡のリンクは出ない。
//
//   <ErrorScreen fullPage kind="404" primary={{ label: 'ホームへ戻る', href: '/' }} contact={supportContact(email, '404', …)} />
//
// ボタンになるのは 1 つだけ（403 は contact → primary → secondary、ほかは primary → secondary → contact の順で最初のもの）。
// 残りは下線のリンク。

import type { ReactNode } from 'react';
import { buttonClass } from '../Button';
import { MailIcon } from '../Icons';
import { TEXT, WEIGHT } from '../../lib/typography';
import { contactHref, ERROR_SCREEN_COPY, type ErrorScreenContact, type ErrorScreenKind } from './error-screen-copy';
import { FallingDigits } from './FallingDigits';

export type ErrorScreenAction = { label: string; href: string } | { label: string; onClick: () => void };

export interface ErrorScreenProps {
  kind: ErrorScreenKind;
  /** 見出し・説明を変えるとき（既定は kind ごとの言葉）。 */
  title?: ReactNode;
  body?: ReactNode;
  primary?: ErrorScreenAction;
  secondary?: ErrorScreenAction;
  contact?: ErrorScreenContact;
  /** 枠（メニュー・上部バー）の無い画面で、縦の真ん中に置く。 */
  fullPage?: boolean;
}

const LINK_CLASS = `sm-error-link inline-flex items-center gap-1.5 px-0.5 py-1.5 underline underline-offset-[3px] ${TEXT.body}`;

function Action({ action, main }: { action: ErrorScreenAction | ErrorScreenContact; main: boolean }) {
  const className = main ? buttonClass({ variant: 'primary' }) : LINK_CLASS;
  if ('onClick' in action) return <button type="button" className={className} onClick={action.onClick}>{action.label}</button>;
  if ('href' in action) return <a className={className} href={action.href}>{action.label}</a>;
  return <a className={className} href={contactHref(action)}><MailIcon />{action.label}</a>;
}

export function ErrorScreen({ kind, title, body, primary, secondary, contact, fullPage = false }: ErrorScreenProps) {
  const copy = ERROR_SCREEN_COPY[kind];
  // 403 で主ボタンの指定が無いときだけ、連絡（管理者あて）を主ボタンにする。ログイン前などで primary があれば、連絡は小さいリンク。
  const actions = (kind === '403' && !primary ? [contact, secondary] : [primary, secondary, contact]).filter((a) => a != null);
  const card = (
    <section className="sm-error mx-auto w-full max-w-[848px]">
      <FallingDigits text={copy.digits} />
      <div className="flex flex-col items-center gap-2.5 px-4 pb-7 pt-6 text-center sm:px-6">
        <div className={`sm-error-muted tabular-nums tracking-[0.08em] ${TEXT.note}`}>{copy.code}</div>
        <h1 className={`text-balance [word-break:auto-phrase] ${TEXT.heading} max-[480px]:text-[18px] max-[480px]:leading-[26px] ${WEIGHT.strong}`}>{title ?? copy.title}</h1>
        <div className={`sm-error-muted max-w-[30em] [word-break:auto-phrase] ${TEXT.item}`}>{body ?? copy.body}</div>
        {actions.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-[18px] gap-y-2.5">
            {actions.map((action, i) => <Action key={action.label} action={action} main={i === 0} />)}
          </div>
        )}
        {contact && (
          <div className={`sm-error-muted mt-1 [overflow-wrap:anywhere] ${TEXT.note}`}>メールが開かないときの宛先: {contact.email.split(',').join('、')}</div>
        )}
      </div>
    </section>
  );
  return fullPage ? <main className="flex min-h-screen flex-col justify-center px-4 py-5">{card}</main> : card;
}
