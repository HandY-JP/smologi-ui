import type { ApiKeyData, ApiKeyIssueInput } from './types';
export type ApiKeyState = {
    status: 'loading';
} | {
    status: 'off';
} | {
    status: 'error';
    message: string;
} | {
    status: 'ready';
    data: ApiKeyData;
};
export declare function useApiKeys(api: string, enabled?: boolean): {
    state: ApiKeyState;
    issue: (input: ApiKeyIssueInput) => Promise<{
        key: string;
    } | {
        error: string;
    }>;
    revoke: (id: string) => Promise<string | null>;
    reload: () => Promise<void>;
};
export type ApiKeyController = ReturnType<typeof useApiKeys>;
//# sourceMappingURL=useApiKeys.d.ts.map