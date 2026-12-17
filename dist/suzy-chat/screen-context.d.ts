import { type SupportChatScreenContext } from './screen-text';
/** サーバー側の検証。形式が違えば捨てる（エラーにはしない）。何も残らなければ null。 */
export declare function parseSupportChatScreenContext(raw: unknown): SupportChatScreenContext | null;
/** 最後の user 発言の前に付ける1行。 */
export declare function buildScreenContextLine(ctx: SupportChatScreenContext): string;
//# sourceMappingURL=screen-context.d.ts.map