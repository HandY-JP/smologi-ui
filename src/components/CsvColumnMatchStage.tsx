'use client';

// CSV 取込の「列の対応」段階（v0.25.0）。CSV の列ごとに「取り込み先 / 取り込まない」を選ぶ表。
//
// props だけで動く純 UI。読み込み・保存・送信・通知は持たない（呼び出し側の段階管理が持つ）。
// 計算は lib/csv-import/column-plan（buildColumnPlan / duplicateFieldKeys など）を使う。
// 画面の言葉は「対応」「取り込まない」にそろえる（マッピング等の専門用語は出さない）。
import { useMemo } from 'react';
import { duplicateFieldKeys, type CsvColumnPlanEntry } from '../lib/csv-import/column-plan';
import type { MatchField } from '../lib/csv-import/header-match';
import { TEXT, WEIGHT } from '../lib/typography';
import { SearchableSelect, type SearchableOption } from './SearchableSelect';

export interface CsvColumnMatchField extends MatchField {
  /** 必ずどれかの列を当てる項目。当たっていないと missingRequiredFieldKeys に入る。 */
  required?: boolean;
  /** 当て先に選ばれた列の下に出す補足。 */
  hint?: string;
}

/** 必須なのにどの列も当たっていない項目キー。 */
export function missingRequiredFieldKeys(
  fields: readonly CsvColumnMatchField[],
  plan: readonly CsvColumnPlanEntry[],
): string[] {
  const assigned = new Set(plan.map((entry) => entry.fieldKey).filter(Boolean));
  return fields.filter((field) => field.required && !assigned.has(field.key)).map((field) => field.key);
}

/** この段階で先へ進めるか（必須がそろい、同じ取り込み先に2列当たっていない）。 */
export function isCsvColumnPlanReady(
  fields: readonly CsvColumnMatchField[],
  plan: readonly CsvColumnPlanEntry[],
): boolean {
  return missingRequiredFieldKeys(fields, plan).length === 0 && duplicateFieldKeys([...plan]).length === 0;
}

export interface CsvColumnMatchStageProps {
  fields: readonly CsvColumnMatchField[];
  plan: readonly CsvColumnPlanEntry[];
  onChange: (columnIndex: number, fieldKey: string) => void;
  className?: string;
}

export function CsvColumnMatchStage({ fields, plan, onChange, className = '' }: CsvColumnMatchStageProps) {
  const options: SearchableOption[] = useMemo(
    () => fields.map((field) => ({ value: field.key, label: field.label, keywords: (field.aliases ?? []).join(' ') })),
    [fields],
  );
  const fieldByKey = useMemo(() => new Map(fields.map((field) => [field.key, field] as const)), [fields]);
  const duplicates = new Set(duplicateFieldKeys([...plan]));
  const missing = missingRequiredFieldKeys(fields, plan);
  const assigned = plan.filter((entry) => entry.fieldKey);
  const unassigned = plan.filter((entry) => !entry.fieldKey);

  const renderRow = (entry: CsvColumnPlanEntry) => {
    const field = entry.fieldKey ? fieldByKey.get(entry.fieldKey) : undefined;
    const duplicated = Boolean(entry.fieldKey && duplicates.has(entry.fieldKey));
    return (
      <li
        key={entry.index}
        className={`grid grid-cols-[minmax(0,1fr)_16px_minmax(0,240px)] items-center gap-3 border-b border-[var(--sb-border)] px-4 py-2.5 ${
          duplicated ? 'bg-[rgb(var(--danger-soft))]' : ''
        }`}
      >
        <div className="min-w-0">
          <p className={`truncate ${TEXT.body} ${WEIGHT.medium} text-[var(--sb-heading)]`}>
            {entry.header || `${entry.index + 1}列目`}
          </p>
          <p className={`truncate ${TEXT.note} text-[var(--sb-label)]`}>
            {entry.samples.length > 0 ? entry.samples.join(', ') : '（データなし）'}
          </p>
        </div>
        <span className="text-center text-[var(--sb-label)]" aria-hidden>→</span>
        <SearchableSelect
          options={options}
          value={entry.fieldKey}
          onChange={(value) => onChange(entry.index, value)}
          placeholder="取り込まない"
          searchPlaceholder="項目を探す"
          leadingOptions={[{ value: '', label: '取り込まない' }]}
          ariaLabel={`${entry.header || `${entry.index + 1}列目`} の取り込み先`}
          className="w-full"
        />
        {duplicated ? (
          <p className={`col-span-full ${TEXT.note} ${WEIGHT.strong} text-[rgb(var(--danger-ink))]`}>
            ほかの列も「{field?.label ?? entry.fieldKey}」に対応しています。どちらかを「取り込まない」にしてください
          </p>
        ) : field?.hint ? (
          <p className={`col-span-full ${TEXT.note} text-[var(--sb-label)]`}>{field.hint}</p>
        ) : null}
      </li>
    );
  };

  return (
    <div className={className}>
      <p className={`px-4 pb-1 pt-2 ${TEXT.meta} ${WEIGHT.strong} text-[var(--sb-label)]`}>CSVの列 → 取り込み先</p>
      <ul>{assigned.map(renderRow)}</ul>
      {missing.length > 0 ? (
        <ul className="px-4 py-2">
          {missing.map((key) => (
            <li key={key} className={`${TEXT.note} ${WEIGHT.strong} text-[rgb(var(--danger-ink))]`}>
              「{fieldByKey.get(key)?.label ?? key}」に対応する列を選んでください
            </li>
          ))}
        </ul>
      ) : null}
      {unassigned.length > 0 ? (
        <>
          <p className={`px-4 pb-1 pt-5 ${TEXT.meta} ${WEIGHT.strong} text-[var(--sb-label)]`}>
            取り込まない列（{unassigned.length}）
          </p>
          <ul>{unassigned.map(renderRow)}</ul>
        </>
      ) : null}
    </div>
  );
}
