import { describe, expect, it } from 'vitest';
import { cellLabels, labelCardSummary, type PreviewItem, type PreviewTarget } from '../../src/product-label/dialog-model';
import { normalizeLabelItemOrder, orderPreviewTargets, sortItemsByShelfRank } from '../../src/product-label/item-order';
import { parseLabelDocMetadata } from '../../src/product-label/label-doc';
import { DEFAULT_PRODUCT_LABEL_SETTINGS, normalizeProductLabelSettings } from '../../src/product-label/settings';
import { getSheet } from '../../src/product-label/sheets';

const item = (fnSku: string, shelfRank?: number | null): PreviewItem => ({
  productName: `商品${fnSku}`, fnSku, sellerSku: null, quantity: 1, hasImage: false, expiration: null,
  conditionLabel: '新品', fnSkuEm: 0.6, conditionEm: 0.6, skuEm: 0.6, shelfRank,
});
const target = (id: string, items: PreviewItem[]): PreviewTarget => ({
  shipmentId: id, attachmentUrl: `/${id}.pdf`, fileName: `${id}.pdf`, orderNumber: null, mode: 'generate', hasItems: true, labelCount: null, items,
});

describe('sortItemsByShelfRank', () => {
  it('rank の小さい順。rank 無しは最後、同順位は元の順', () => {
    const rows = [{ k: 'a', r: 2 }, { k: 'b', r: null }, { k: 'c', r: 0 }, { k: 'd', r: 2 }, { k: 'e', r: undefined }, { k: 'f', r: 1 }];
    expect(sortItemsByShelfRank(rows, (x) => x.r).map((x) => x.k)).toEqual(['c', 'f', 'a', 'd', 'b', 'e']);
  });
  it('元の配列は変えない', () => {
    const rows = [{ r: 1 }, { r: 0 }];
    sortItemsByShelfRank(rows, (x) => x.r);
    expect(rows.map((x) => x.r)).toEqual([1, 0]);
  });
});

describe('orderPreviewTargets', () => {
  const targets = [target('s1', [item('A', 3), item('B', null), item('C', 1)]), target('s2', [item('D', 0), item('E', 5)])];

  it("'plan' はそのまま", () => {
    expect(orderPreviewTargets(targets, 'plan')).toBe(targets);
  });

  it("'shelf' は出荷の中だけ並べ替え、出荷の順は保つ。planIndex を付ける", () => {
    const out = orderPreviewTargets(targets, 'shelf');
    expect(out.map((t) => t.shipmentId)).toEqual(['s1', 's2']);
    expect(out[0].items.map((i) => [i.fnSku, i.planIndex])).toEqual([['C', 2], ['A', 0], ['B', 1]]);
    expect(out[1].items.map((i) => i.fnSku)).toEqual(['D', 'E']);
  });

  it('Seller（shelfRank なし）は棚の順でも並びが変わらない', () => {
    const plain = [target('s1', [item('A'), item('B'), item('C')])];
    expect(orderPreviewTargets(plain, 'shelf')[0].items.map((i) => i.fnSku)).toEqual(['A', 'B', 'C']);
  });

  it('並べ替えても見本画像は元の位置（planIndex）で引く', () => {
    const out = orderPreviewTargets(targets, 'shelf');
    const cells = cellLabels(out, { expirySticker: false }, 3);
    expect(cells.map((c) => [c.fnSku, c.faceRef?.itemIndex])).toEqual([['C', 2], ['A', 0], ['B', 1]]);
    const card = labelCardSummary(out, { expirySticker: false }, getSheet('A4_40_52x29')!);
    expect(card.rows.map((r) => [r.fnSku, r.label.faceRef?.itemIndex])).toEqual([['C', 2], ['A', 0], ['B', 1], ['D', 0], ['E', 1]]);
  });
});

describe('itemOrder の設定', () => {
  it('既定は plan、未知の値は plan', () => {
    expect(DEFAULT_PRODUCT_LABEL_SETTINGS.itemOrder).toBe('plan');
    expect(normalizeProductLabelSettings({}).itemOrder).toBe('plan');
    expect(normalizeProductLabelSettings({ itemOrder: 'x' }).itemOrder).toBe('plan');
    expect(normalizeProductLabelSettings({ itemOrder: 'shelf' }).itemOrder).toBe('shelf');
    expect(normalizeLabelItemOrder(undefined)).toBe('plan');
  });
});

describe('label doc の smologiProductCode', () => {
  it('あれば読み、空・無しは null', () => {
    const doc = parseLabelDocMetadata({
      items: [
        { fnSku: 'X1', quantity: 1, productName: 'a', smologiProductCode: ' P-1 ' },
        { fnSku: 'X2', quantity: 1, productName: 'b', smologiProductCode: '' },
        { fnSku: 'X3', quantity: 1, productName: 'c' },
      ],
    });
    expect(doc?.items.map((i) => i.smologiProductCode)).toEqual(['P-1', null, null]);
  });
});
