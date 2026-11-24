import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CsvColumnMatchStage, isCsvColumnPlanReady, missingRequiredFieldKeys, type CsvColumnMatchField } from '../src/components/CsvColumnMatchStage';
import type { CsvColumnPlanEntry } from '../src/lib/csv-import/column-plan';

const FIELDS: CsvColumnMatchField[] = [
  { key: 'orderNumber', label: '注文番号', required: true },
  { key: 'jan', label: 'JANコード', required: true },
  { key: 'note', label: '備考' },
];

const entry = (index: number, fieldKey: string): CsvColumnPlanEntry => ({
  index, header: `列${index}`, samples: [], fieldKey, auto: false,
});

describe('CsvColumnMatchStage の判定', () => {
  it('必須なのに当たっていない項目を返す', () => {
    expect(missingRequiredFieldKeys(FIELDS, [entry(0, 'orderNumber'), entry(1, '')])).toEqual(['jan']);
  });

  it('必須がそろい重複がなければ進める', () => {
    expect(isCsvColumnPlanReady(FIELDS, [entry(0, 'orderNumber'), entry(1, 'jan'), entry(2, '')])).toBe(true);
  });

  it('同じ取り込み先に2列あたっていれば進めない', () => {
    expect(isCsvColumnPlanReady(FIELDS, [entry(0, 'orderNumber'), entry(1, 'jan'), entry(2, 'jan')])).toBe(false);
  });
});

describe('CsvColumnMatchStage の表示', () => {
  it('重複と未対応の必須項目を、その行・その場所に出す', () => {
    const html = renderToStaticMarkup(
      <CsvColumnMatchStage fields={FIELDS} plan={[entry(0, 'note'), entry(1, 'note'), entry(2, '')]} onChange={() => {}} />,
    );
    expect(html).toContain('ほかの列も「備考」に対応しています');
    expect(html).toContain('「注文番号」に対応する列を選んでください');
    expect(html).toContain('取り込まない列（1）');
  });
});
