import { type CsvColumnPlanEntry } from '../lib/csv-import/column-plan';
import type { MatchField } from '../lib/csv-import/header-match';
export interface CsvColumnMatchField extends MatchField {
    /** 必ずどれかの列を当てる項目。当たっていないと missingRequiredFieldKeys に入る。 */
    required?: boolean;
    /** 当て先に選ばれた列の下に出す補足。 */
    hint?: string;
}
/** 必須なのにどの列も当たっていない項目キー。 */
export declare function missingRequiredFieldKeys(fields: readonly CsvColumnMatchField[], plan: readonly CsvColumnPlanEntry[]): string[];
/** この段階で先へ進めるか（必須がそろい、同じ取り込み先に2列当たっていない）。 */
export declare function isCsvColumnPlanReady(fields: readonly CsvColumnMatchField[], plan: readonly CsvColumnPlanEntry[]): boolean;
export interface CsvColumnMatchStageProps {
    fields: readonly CsvColumnMatchField[];
    plan: readonly CsvColumnPlanEntry[];
    onChange: (columnIndex: number, fieldKey: string) => void;
    className?: string;
}
export declare function CsvColumnMatchStage({ fields, plan, onChange, className }: CsvColumnMatchStageProps): import("react").JSX.Element;
//# sourceMappingURL=CsvColumnMatchStage.d.ts.map