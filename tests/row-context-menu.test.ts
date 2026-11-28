// 行の右クリックメニュー（useRowContextMenu）の純関数。smologi-b2b の B2bRowContextMenu から移設。
import { describe, expect, it } from 'vitest';
import {
  buildRowMenuItems,
  computeRowMenuPlacement,
  edgeRowMenuIndex,
  nextRowMenuIndex,
  type RowMenuItem,
} from '../src/components/row-context-menu/items';

const noop = () => undefined;
const action = (label: string, extra: Partial<Extract<RowMenuItem, { kind: 'action' }>> = {}): RowMenuItem => ({
  kind: 'action', label, onSelect: noop, ...extra,
});

describe('buildRowMenuItems', () => {
  it('空の項目を落とし、先頭・連続・末尾の区切りを整理する', () => {
    const items = buildRowMenuItems([
      { kind: 'separator' },
      { kind: 'header', label: '見出し' },
      { kind: 'separator' },
      action('開く'),
      false,
      null,
      { kind: 'separator' },
      { kind: 'separator' },
      undefined,
      action('コピー'),
      { kind: 'separator' },
    ]);
    expect(items.map((item) => (item.kind === 'separator' ? '-' : 'label' in item ? item.label : ''))).toEqual([
      '見出し', '開く', '-', 'コピー',
    ]);
  });

  it('選べる項目が無ければ空（メニューを開かない）', () => {
    expect(buildRowMenuItems([{ kind: 'header', label: '見出し' }, { kind: 'separator' }])).toEqual([]);
    expect(buildRowMenuItems([])).toEqual([]);
  });

  it('押せない項目だけでも開く（理由を見せるため）', () => {
    expect(buildRowMenuItems([action('出荷を登録', { disabled: true, disabledReason: '在庫がありません' })])).toHaveLength(1);
  });

  it('アイコン・太字・リンクの属性はそのまま残す', () => {
    const icon = 'i';
    const [first, second] = buildRowMenuItems([
      action('開く', { icon, emphasis: true }),
      { kind: 'link', label: '画像を保存', href: '/x.jpg', download: true },
    ]);
    expect(first).toMatchObject({ icon, emphasis: true });
    expect(second).toMatchObject({ kind: 'link', download: true });
  });
});

describe('nextRowMenuIndex / edgeRowMenuIndex', () => {
  const items: RowMenuItem[] = [
    { kind: 'header', label: 'h' },
    action('a'),
    { kind: 'separator' },
    action('b', { disabled: true }),
    { kind: 'link', label: 'c', href: '/c' },
  ];

  it('見出し・区切り・押せない項目を飛ばし、端で折り返す', () => {
    expect(nextRowMenuIndex(items, -1, 1)).toBe(1);
    expect(nextRowMenuIndex(items, 1, 1)).toBe(4);
    expect(nextRowMenuIndex(items, 4, 1)).toBe(1);
    expect(nextRowMenuIndex(items, 1, -1)).toBe(4);
  });

  it('止まれる項目が無ければ今の位置のまま・空なら -1', () => {
    expect(nextRowMenuIndex([action('x', { disabled: true })], 0, 1)).toBe(0);
    expect(nextRowMenuIndex([], 0, 1)).toBe(-1);
  });

  it('先頭・末尾', () => {
    expect(edgeRowMenuIndex(items, 'first')).toBe(1);
    expect(edgeRowMenuIndex(items, 'last')).toBe(4);
    expect(edgeRowMenuIndex([{ kind: 'header', label: 'h' }], 'first')).toBe(-1);
  });
});

describe('computeRowMenuPlacement', () => {
  const base = { menuWidth: 260, menuHeight: 300, viewportWidth: 1440, viewportHeight: 900 };

  it('入る場所ではカーソルの右下に出す', () => {
    expect(computeRowMenuPlacement({ ...base, anchorX: 100, anchorY: 120 })).toEqual({ left: 100, top: 120, maxHeight: 884 });
  });

  it('右端・下端では反転する', () => {
    expect(computeRowMenuPlacement({ ...base, anchorX: 1400, anchorY: 800 })).toMatchObject({ left: 1140, top: 500 });
  });

  it('反転しても入らなければ画面の内側へ寄せる', () => {
    expect(computeRowMenuPlacement({ ...base, anchorX: 150, anchorY: 100, viewportWidth: 300 })).toMatchObject({ left: 8 });
    expect(computeRowMenuPlacement({ ...base, anchorX: 20, anchorY: 100, viewportWidth: 270 })).toMatchObject({ left: 8 });
    expect(computeRowMenuPlacement({ ...base, anchorX: 10, anchorY: 10, menuHeight: 2000 })).toMatchObject({ top: 8, maxHeight: 884 });
  });

  it('とても低い画面でも高さの上限は 120px を下回らない', () => {
    expect(computeRowMenuPlacement({ ...base, anchorX: 0, anchorY: 0, viewportHeight: 50 }).maxHeight).toBe(120);
  });
});
