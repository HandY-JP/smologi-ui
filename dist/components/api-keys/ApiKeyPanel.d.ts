import type { ApiKeyData, ApiKeyIssueInput, ApiKeyPanelCopy } from './types';
export interface ApiKeyPanelProps {
    data: ApiKeyData;
    copy: ApiKeyPanelCopy;
    onIssue: (input: ApiKeyIssueInput) => Promise<{
        key: string;
    } | {
        error: string;
    }>;
    /** 止める。失敗なら理由、成功は null。 */
    onRevoke: (id: string) => Promise<string | null>;
}
export declare function ApiKeyPanel({ data, copy, onIssue, onRevoke }: ApiKeyPanelProps): import("react").JSX.Element;
//# sourceMappingURL=ApiKeyPanel.d.ts.map