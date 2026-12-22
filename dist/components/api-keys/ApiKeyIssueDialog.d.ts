import type { ApiKeyIssueInput, ApiKeyPanelCopy, ApiKeyTarget } from './types';
export declare function ApiKeyIssueDialog({ open, targets, canWrite, copy, onIssue, onClose }: {
    open: boolean;
    targets: ApiKeyTarget[];
    canWrite: boolean;
    copy: Pick<ApiKeyPanelCopy, 'target' | 'writeDisabledHint' | 'writeNote' | 'readOnly' | 'writeLabel' | 'readNote' | 'issueNote' | 'namePlaceholder'>;
    onIssue: (input: ApiKeyIssueInput) => Promise<{
        key: string;
    } | {
        error: string;
    }>;
    onClose: () => void;
}): import("react").JSX.Element;
//# sourceMappingURL=ApiKeyIssueDialog.d.ts.map