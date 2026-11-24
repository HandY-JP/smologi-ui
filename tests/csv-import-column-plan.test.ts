import { describe, expect, it } from 'vitest';
import {
  applyFieldMapping,
  buildColumnPlan,
  chunkRows,
  columnSamples,
  detectHeaderRowIndex,
  duplicateFieldKeys,
  headerSignature,
  rowToValues,
  toFieldMapping,
} from '../src/lib/csv-import/column-plan';
import { PRODUCT_FIELDS } from './fixtures/csv-import-fields';

const FIELDS = PRODUCT_FIELDS;

describe('headerSignature（見出し集合のハッシュ）', () => {
  it('列の並び順が違っても同じ値になる', () => {
    expect(headerSignature(['商品コード', 'JAN', '商品名']))
      .toBe(headerSignature(['商品名', '商品コード', 'JAN']));
  });

  it('全角・空白・記号の表記ゆれを吸収する', () => {
    expect(headerSignature(['商品コード', 'ＪＡＮ']))
      .toBe(headerSignature([' 商品コード ', 'JAN']));
  });

  it('列が違えば別の値になる', () => {
    expect(headerSignature(['商品コード', 'JAN']))
      .not.toBe(headerSignature(['商品コード', 'JAN', '商品名']));
  });

  it('見出しが無ければ空文字（保存しない）', () => {
    expect(headerSignature([])).toBe('');
    expect(headerSignature(['', '  '])).toBe('');
  });
});

describe('detectHeaderRowIndex（見出し行の自動検出）', () => {
  it('1行目が見出しならそのまま 0', () => {
    const rows = [['商品コード', 'JAN', '商品名'], ['SKU-1', '4901234567894', 'A']];
    expect(detectHeaderRowIndex(rows, FIELDS)).toBe(0);
  });

  it('先頭に表題行が入っていても見出し行を見つける', () => {
    const rows = [
      ['2026年9月 商品一覧'],
      ['商品コード', 'JAN', '商品名'],
      ['SKU-1', '4901234567894', 'A'],
    ];
    expect(detectHeaderRowIndex(rows, FIELDS)).toBe(1);
  });

  it('どの行も当たらなければ 1 行目とみなす', () => {
    const rows = [['あ', 'い'], ['1', '2']];
    expect(detectHeaderRowIndex(rows, FIELDS)).toBe(0);
  });
});

describe('buildColumnPlan（別名での自動対応）', () => {
  const headers = ['品番', 'JANコード', '品名', '入数', 'ITF', '備考'];
  const rows = [
    ['SKU-1', '4901234567894', 'サンプルA', '24', '14901234567891', 'メモ'],
    ['SKU-2', '4901234567900', 'サンプルB', '12', '', ''],
  ];

  it('別名（品番・JANコード・品名・入数・ITF）を正しい項目へ当てる', () => {
    const plan = buildColumnPlan(headers, rows, FIELDS);
    const byHeader = Object.fromEntries(plan.map((e) => [e.header, e.fieldKey]));
    expect(byHeader['品番']).toBe('productCode');
    expect(byHeader['JANコード']).toBe('janCode');
    expect(byHeader['品名']).toBe('productName');
    expect(byHeader['入数']).toBe('caseQuantity');
    expect(byHeader['ITF']).toBe('caseJanCode');
  });

  it('当たらない列は「取り込まない」（空文字）になる', () => {
    const plan = buildColumnPlan(headers, rows, FIELDS);
    expect(plan.find((e) => e.header === '備考')?.fieldKey).toBe('');
  });

  it('列の実データをサンプルとして持つ', () => {
    const plan = buildColumnPlan(headers, rows, FIELDS);
    expect(plan.find((e) => e.header === 'JANコード')?.samples)
      .toEqual(['4901234567894', '4901234567900']);
    // 空セルは飛ばして詰める
    expect(columnSamples(rows, 4)).toEqual(['14901234567891']);
  });

  it('同じ見出しが2列あっても当て先は先頭の1列だけ', () => {
    const plan = buildColumnPlan(['JAN', 'JAN'], [['1', '2']], FIELDS);
    expect(plan.map((e) => e.fieldKey)).toEqual(['janCode', '']);
  });
});

describe('対応の保存と復元', () => {
  const headers = ['A列', 'B列', 'C列'];
  const rows = [['SKU-1', '4901234567894', '捨てる']];

  it('保存した { 項目: 見出し } をそのまま当て直せる', () => {
    const plan = buildColumnPlan(headers, rows, FIELDS);
    // 自動では当たらない見出しでも、保存済みの対応なら復元できる
    expect(plan.every((e) => e.fieldKey === '')).toBe(true);
    const restored = applyFieldMapping(plan, { productCode: 'A列', janCode: 'B列' });
    expect(restored.map((e) => e.fieldKey)).toEqual(['productCode', 'janCode', '']);
    expect(toFieldMapping(restored)).toEqual({ productCode: 'A列', janCode: 'B列' });
  });

  it('保存済みの見出しがいまのCSVに無ければ取り込まない扱いにする', () => {
    const plan = buildColumnPlan(headers, rows, FIELDS);
    const restored = applyFieldMapping(plan, { productCode: '無い列' });
    expect(restored.every((e) => e.fieldKey === '')).toBe(true);
  });
});

describe('duplicateFieldKeys / rowToValues', () => {
  it('同じ項目に2列あたっていれば拾う', () => {
    const plan = [
      { index: 0, header: 'a', samples: [], fieldKey: 'janCode', auto: true },
      { index: 1, header: 'b', samples: [], fieldKey: 'janCode', auto: false },
      { index: 2, header: 'c', samples: [], fieldKey: '', auto: false },
    ];
    expect(duplicateFieldKeys(plan)).toEqual(['janCode']);
  });

  it('取り込まない列は値に含めない', () => {
    const plan = [
      { index: 0, header: 'a', samples: [], fieldKey: 'productCode', auto: true },
      { index: 1, header: 'b', samples: [], fieldKey: '', auto: false },
      { index: 2, header: 'c', samples: [], fieldKey: 'janCode', auto: true },
    ];
    expect(rowToValues([' SKU-1 ', '捨てる', '4901234567894'], plan))
      .toEqual({ productCode: 'SKU-1', janCode: '4901234567894' });
  });
});

describe('chunkRows', () => {
  it('500行ずつに分ける', () => {
    const rows = Array.from({ length: 1200 }, (_, i) => i);
    const chunks = chunkRows(rows, 500);
    expect(chunks.map((c) => c.length)).toEqual([500, 500, 200]);
  });

  it('chunkサイズ以下ならそのまま1つ', () => {
    expect(chunkRows([1, 2, 3], 500)).toEqual([[1, 2, 3]]);
  });
});
