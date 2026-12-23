import type { ReactNode } from 'react';
import { type ErrorScreenContact, type ErrorScreenKind } from './error-screen-copy';
export type ErrorScreenAction = {
    label: string;
    href: string;
} | {
    label: string;
    onClick: () => void;
};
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
export declare function ErrorScreen({ kind, title, body, primary, secondary, contact, fullPage }: ErrorScreenProps): import("react").JSX.Element;
//# sourceMappingURL=ErrorScreen.d.ts.map