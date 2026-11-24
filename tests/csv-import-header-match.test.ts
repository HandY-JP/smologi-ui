import { describe, it, expect } from 'vitest';
import { normalizeHeader, suggestMapping, type MatchField } from '../src/lib/csv-import/header-match';

const PRODUCT_FIELDS: MatchField[] = [
  { key: 'productCode', label: '商品コード', aliases: ['商品cd', 'sku', '品番', 'productcode'] },
  { key: 'janCode', label: 'JANコード', aliases: ['jan', 'ean', 'jancode'] },
  { key: 'productName', label: '商品名', aliases: ['品名', 'productname'] },
  { key: 'costJpy', label: '原価（税込）', aliases: ['原価', '仕入単価', 'cost'] },
  { key: 'asin', label: 'ASIN', aliases: ['amazon'] },
];

describe('normalizeHeader', () => {
  it('全角→半角・小文字化・空白/記号除去で表記ゆれを吸収する', () => {
    expect(normalizeHeader('ＪＡＮコード')).toBe('janコード');
    expect(normalizeHeader('原価（税込）')).toBe('原価税込');
    expect(normalizeHeader('  商品 コード ')).toBe('商品コード');
    expect(normalizeHeader('SKU')).toBe('sku');
  });
});

describe('suggestMapping', () => {
  it('別名・全角・記号ありのヘッダを正しく対応づける', () => {
    const headers = ['商品コード', 'ＪＡＮコード', '商品名', '原価（税込）', 'ASIN'];
    expect(suggestMapping(headers, PRODUCT_FIELDS)).toEqual({
      productCode: '商品コード',
      janCode: 'ＪＡＮコード',
      productName: '商品名',
      costJpy: '原価（税込）',
      asin: 'ASIN',
    });
  });

  it('完全一致を部分一致より優先し、JAN列を商品コードが先取りしない', () => {
    // "JAN code" は normalize で 'jancode' → janCode が完全一致で確保。
    // 商品コードの別名に 'code' を入れていないのでそもそも競合しないが、
    // 2パス（完全一致優先）で janCode が確実に取れることを確認。
    const headers = ['品番', 'JAN code', '品名'];
    const out = suggestMapping(headers, PRODUCT_FIELDS);
    expect(out.productCode).toBe('品番');
    expect(out.janCode).toBe('JAN code');
    expect(out.productName).toBe('品名');
  });

  it('1つのヘッダは1項目にだけ割り当てる', () => {
    const headers = ['SKU'];
    const out = suggestMapping(headers, PRODUCT_FIELDS);
    expect(out.productCode).toBe('SKU');
    // SKU は他項目には割り当てられない
    expect(Object.values(out).filter((v) => v === 'SKU')).toHaveLength(1);
  });

  it('該当ヘッダが無い項目は結果に含めない', () => {
    const headers = ['商品コード', '商品名'];
    const out = suggestMapping(headers, PRODUCT_FIELDS);
    expect(out).toEqual({ productCode: '商品コード', productName: '商品名' });
    expect(out.asin).toBeUndefined();
  });
});
