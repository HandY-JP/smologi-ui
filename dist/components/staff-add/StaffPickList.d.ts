import { type StaffCandidate } from './model';
export declare function StaffPickList({ candidates, loadError, onRetry, picked, onToggle, canInvite, disabled, }: {
    /** 読み込み中は null。 */
    candidates: readonly StaffCandidate[] | null;
    loadError?: string | null;
    onRetry?: () => void;
    picked: ReadonlySet<string>;
    onToggle: (id: string) => void;
    canInvite: boolean;
    disabled: boolean;
}): import("react").JSX.Element;
//# sourceMappingURL=StaffPickList.d.ts.map