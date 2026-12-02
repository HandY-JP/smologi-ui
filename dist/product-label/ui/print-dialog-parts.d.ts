import { type ReactNode } from 'react';
import { type LabelFaces } from './LabelFaceImage';
import type { FaceOptions } from './ProductLabelFace';
import { useDismiss as defaultUseDismiss } from '../../components/Modal';
import { type PreviewTarget } from '../dialog-model';
import { type ProductLabelPrintSettings } from '../settings';
import type { SheetCapabilities } from '../label-layout';
import type { SheetDef } from '../sheets';
export declare const field = "rounded-lg border border-line-strong bg-surface px-2.5 py-2 text-[14px] leading-[22px] text-ink focus:outline focus:outline-2 focus:outline-[var(--sb-accent-bg)]";
export declare function TargetRows({ target, targetIndex, multiple, selectedKey, onSelect, }: {
    target: PreviewTarget;
    targetIndex: number;
    multiple: boolean;
    selectedKey: string | null;
    onSelect: (key: string) => void;
}): import("react").JSX.Element;
/** ⚙ ボタンと、画面端・親の枠からはみ出さないポップオーバー（body 直下に出す）。 */
export declare function GearPopover({ open, onOpenChange, useDismiss, children, }: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    useDismiss: typeof defaultUseDismiss;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function SettingsBody({ settings, patch, hasExpiryItems, caps, limitNotice, onClearNotice, saveState, onSave, }: {
    settings: ProductLabelPrintSettings;
    patch: (next: Partial<ProductLabelPrintSettings>) => void;
    hasExpiryItems: boolean;
    caps: SheetCapabilities;
    limitNotice: string | null;
    onClearNotice: () => void;
    saveState: 'idle' | 'saving' | 'saved';
    onSave: () => void;
}): import("react").JSX.Element;
export declare function SheetPage({ sheet, settings, start, onPick, preview, countOpts, total, page, faces, faceOpts, }: {
    sheet: SheetDef;
    settings: ProductLabelPrintSettings;
    start: number;
    onPick: (n: number) => void;
    preview: PreviewTarget[];
    countOpts: {
        expirySticker: boolean;
    };
    total: number | null;
    page: number;
    faces: LabelFaces;
    faceOpts: FaceOptions;
}): import("react").JSX.Element;
//# sourceMappingURL=print-dialog-parts.d.ts.map