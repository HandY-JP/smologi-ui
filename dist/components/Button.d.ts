import type { ButtonHTMLAttributes } from 'react';
export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'md' | 'sm';
export interface ButtonClassOptions {
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** 道具バー・ガラスの帯の中だけ true（丸）。 */
    pill?: boolean;
    className?: string;
}
/** ボタンのクラス文字列。<a> や Link をボタンの見た目にするときに使う。 */
export declare function buttonClass({ variant, size, pill, className }?: ButtonClassOptions): string;
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, Omit<ButtonClassOptions, 'className'> {
}
/** 共通ボタン。type は既定で "button"（フォームをうっかり送信しない）。 */
export declare const Button: import("react").ForwardRefExoticComponent<ButtonProps & import("react").RefAttributes<HTMLButtonElement>>;
/** 入力欄（input / select / textarea）のクラス。標準は高さ 40、小は 32。 */
export declare const FIELD_CLASS = "sm-field";
export declare const FIELD_SM_CLASS = "sm-field sm-field-sm";
//# sourceMappingURL=Button.d.ts.map