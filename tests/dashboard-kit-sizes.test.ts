import { describe, expect, it } from 'vitest';
import { cycleItemSize, normalizeItems, SIZE_CLASS, SIZE_COLS, SIZE_LABEL, sizeClassFor, sizeHeightPx, WIDGET_SIZES, type WidgetDef } from '../src/dashboard-kit';

describe('縦長(T)', () => {
  it('4 列・4 段（半分の行で数える）・「縦長」。静的なクラス名を持つ', () => {
    expect(WIDGET_SIZES).toContain('T');
    expect(SIZE_LABEL.T).toBe('縦長');
    expect(SIZE_COLS.T).toBe(4);
    // 2 列の小画面は 1 列ぶん（col-span-2 を付けない）・1 列は全幅。高さは L と同じ 4 段
    expect(SIZE_CLASS.T).toBe('row-span-4 min-[821px]:col-span-4');
  });
  it('タイルの高さ: S/M は 220、L/T は gap 込み 456、W は rows で 102 か 220', () => {
    expect(sizeHeightPx('S')).toBe(220);
    expect(sizeHeightPx('M')).toBe(220);
    expect(sizeHeightPx('T')).toBe(456);
    expect(sizeHeightPx('L')).toBe(456);
    expect(sizeHeightPx('W')).toBe(102);
    expect(sizeHeightPx('W', 2)).toBe(220);
    expect(sizeClassFor('W', 2)).toContain('row-span-2');
  });
  it('サイズ切り替えは定義の順に回る（大 → 縦長 → 大）', () => {
    const defs: WidgetDef[] = [{ id: 'a', title: 'A', sizes: ['L', 'T'], defaultSize: 'T', defaultOn: true }];
    let layout = [{ id: 'a', on: true, size: 'T' as const }];
    layout = cycleItemSize(layout, 'a', defs);
    expect(layout[0].size).toBe('L');
    layout = cycleItemSize(layout, 'a', defs);
    expect(layout[0].size).toBe('T');
  });
  it('sizeMap は選べないサイズだけを読み替える（選べるサイズは触らない）', () => {
    const defs: WidgetDef[] = [{ id: 'a', title: 'A', sizes: ['L', 'T'], defaultSize: 'T', defaultOn: true, sizeMap: { M: 'T', L: 'T' } }];
    expect(normalizeItems(defs, [{ id: 'a', on: true, size: 'M' }])[0].size).toBe('T');
    expect(normalizeItems(defs, [{ id: 'a', on: true, size: 'L' }])[0].size).toBe('L');
    // sizeMap が無い定義は列数の近さ（M は T と L が同距離なので大きい L）
    const plain: WidgetDef[] = [{ id: 'a', title: 'A', sizes: ['L', 'T'], defaultSize: 'T', defaultOn: true }];
    expect(normalizeItems(plain, [{ id: 'a', on: true, size: 'M' }])[0].size).toBe('L');
  });
});

describe('insertAtTopIfMissing', () => {
  const defs: WidgetDef[] = [
    { id: 'new', title: 'N', sizes: ['W'], defaultSize: 'W', defaultOn: false, insertAtTopIfMissing: true },
    { id: 'a', title: 'A', sizes: ['S'], defaultSize: 'S', defaultOn: true },
    { id: 'b', title: 'B', sizes: ['S'], defaultSize: 'S', defaultOn: false },
  ];
  it('保存に無いときだけ先頭に on で足す（ほかの足りない id は末尾）', () => {
    expect(normalizeItems(defs, [{ id: 'a', on: true, size: 'S' }])).toEqual([
      { id: 'new', on: true, size: 'W' },
      { id: 'a', on: true, size: 'S' },
      { id: 'b', on: false, size: 'S' },
    ]);
  });
  it('保存にあれば自分の on/off と位置のまま', () => {
    const saved = [{ id: 'a', on: true, size: 'S' }, { id: 'new', on: false, size: 'W' }];
    expect(normalizeItems(defs, saved).slice(0, 2)).toEqual(saved);
  });
});
