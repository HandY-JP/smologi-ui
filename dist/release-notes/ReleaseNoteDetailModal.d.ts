import type { ComponentType, ReactNode } from 'react';
import { type TonePillTone } from '../components/TonePill';
import { type ReleaseNote, type ReleaseNoteDetail } from './model';
/** 画面を開くボタンに使うリンク（Next.js の Link を渡す。省けば素の a）。 */
export type ReleaseNoteLinkComponent = ComponentType<{
    href: string;
    className?: string;
    children: ReactNode;
}>;
export declare function ReleaseNoteDetailModal({ note, tone, onClose, LinkComponent, }: {
    note: (ReleaseNote & {
        detail: ReleaseNoteDetail;
    }) | null;
    tone: TonePillTone;
    onClose: () => void;
    LinkComponent?: ReleaseNoteLinkComponent;
}): import("react").JSX.Element | null;
//# sourceMappingURL=ReleaseNoteDetailModal.d.ts.map