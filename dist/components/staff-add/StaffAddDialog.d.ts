import { type ReactNode } from 'react';
import { type StaffAddResult, type StaffCandidate, type StaffRoleOption } from './model';
export interface StaffAddDialogProps {
    open: boolean;
    onClose: () => void;
    /** 「〇〇だけ使えるようになる」に入れるアプリの呼び名。 */
    appName: string;
    roles: readonly StaffRoleOption[];
    /** 最初に選んでおく権限。省くと roles の先頭。 */
    defaultRole?: string;
    /** ポータルのスタッフ。読み込み中は null。 */
    candidates: readonly StaffCandidate[] | null;
    loadError?: string | null;
    onRetry?: () => void;
    /** 会社に新しい人を入れられるか（ポータルが返す値）。false なら「メールで招待」を出さない。 */
    canInvite: boolean;
    onGrant: (input: {
        ids: string[];
        role: string;
    }) => Promise<StaffAddResult>;
    onInvite: (input: {
        email: string;
        role: string;
    }) => Promise<StaffAddResult>;
    /** 権限の隣に足すアプリだけの欄（工場の拠点）。 */
    appFields?: ReactNode;
    /** アプリだけの足し方（工場の「番号で登録」）。 */
    extraWay?: {
        label: string;
        submitLabel: string;
        fields: ReactNode;
        /** 入力の途中か（閉じる前に確かめる）。 */
        dirty?: boolean;
        onSubmit: (input: {
            role: string;
        }) => Promise<StaffAddResult>;
    };
}
/** 開くたびに最初の状態から始める。 */
export declare function StaffAddDialog(props: StaffAddDialogProps): import("react").JSX.Element | null;
//# sourceMappingURL=StaffAddDialog.d.ts.map