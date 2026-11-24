export declare function normalizeHeader(s: string): string;
export interface MatchField {
    key: string;
    label: string;
    aliases?: string[];
    excludeIfIncludes?: string[];
}
export declare function suggestMapping(headers: string[], fields: MatchField[]): Record<string, string>;
//# sourceMappingURL=header-match.d.ts.map