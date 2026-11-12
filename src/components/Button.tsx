// 共通のボタンと入力欄（v0.24.0）。見た目は styles/controls.css の .sm-btn / .sm-field。
//
// ボタンは 3 種類 + 文字だけ、高さ 2 段。主（primary）は「その画面でいちばん大事な 1 つ」だけに使う。
//   <Button variant="primary">保存する</Button>
//   <Button variant="secondary" size="sm">やり直す</Button>
//   <Link href="…" className={buttonClass({ variant: 'primary' })}>開く</Link>
//   <input className={FIELD_CLASS} />
// 丸（pill）は上部の道具バーと下部のガラスの帯の中だけ。

import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'md' | 'sm';

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'sm-btn-primary',
  secondary: 'sm-btn-secondary',
  danger: 'sm-btn-danger',
  ghost: 'sm-btn-ghost',
};

export interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 道具バー・ガラスの帯の中だけ true（丸）。 */
  pill?: boolean;
  className?: string;
}

/** ボタンのクラス文字列。<a> や Link をボタンの見た目にするときに使う。 */
export function buttonClass({ variant = 'secondary', size = 'md', pill = false, className = '' }: ButtonClassOptions = {}): string {
  return ['sm-btn', VARIANT_CLASS[variant], size === 'sm' ? 'sm-btn-sm' : '', pill ? 'sm-btn-pill' : '', className]
    .filter(Boolean)
    .join(' ');
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, Omit<ButtonClassOptions, 'className'> {}

/** 共通ボタン。type は既定で "button"（フォームをうっかり送信しない）。 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, pill, className, type = 'button', ...rest },
  ref,
) {
  return <button ref={ref} type={type} className={buttonClass({ variant, size, pill, className })} {...rest} />;
});

/** 入力欄（input / select / textarea）のクラス。標準は高さ 40、小は 32。 */
export const FIELD_CLASS = 'sm-field';
export const FIELD_SM_CLASS = 'sm-field sm-field-sm';
