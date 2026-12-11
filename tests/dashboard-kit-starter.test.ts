import { describe, expect, it } from 'vitest';
import { confirmedSelection, defaultLayoutFor, emptyLayoutFor, hasShownItems, normalizeItems, toggleSelected, type WidgetDef } from '../src/dashboard-kit';

const DEFS: WidgetDef[] = [
  { id: 'a', title: 'A', sizes: ['S', 'M'], defaultSize: 'M', defaultOn: true },
  { id: 'b', title: 'B', sizes: ['M', 'L'], defaultSize: 'L', defaultOn: false },
];

describe('空から始める', () => {
  it('emptyLayoutFor は全 off で、normalizeItems を通しても空のまま', () => {
    const empty = emptyLayoutFor(DEFS);
    expect(empty.every((i) => !i.on)).toBe(true);
    expect(normalizeItems(DEFS, empty)).toEqual(empty);
    expect(normalizeItems(DEFS, [])).toEqual(defaultLayoutFor(DEFS));
  });
  it('hasShownItems は隠す id を数えない', () => {
    expect(hasShownItems(defaultLayoutFor(DEFS))).toBe(true);
    expect(hasShownItems(defaultLayoutFor(DEFS), new Set(['a']))).toBe(false);
  });
  it('複数選択: ロック候補は選べない・確定は候補順', () => {
    const cands = [{ id: 'x' }, { id: 'lock', disabled: true }, { id: 'y' }];
    let sel: string[] = [];
    sel = toggleSelected(sel, cands, 'y');
    sel = toggleSelected(sel, cands, 'lock');
    sel = toggleSelected(sel, cands, 'x');
    expect(sel).toEqual(['y', 'x']);
    expect(confirmedSelection(sel, cands)).toEqual(['x', 'y']);
    expect(toggleSelected(sel, cands, 'y')).toEqual(['x']);
  });
});
