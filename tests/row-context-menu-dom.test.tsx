// @vitest-environment jsdom
// 行の右クリックメニュー: 標準メニューを残す判定と、フックの開く・閉じる・allowOnLinks。
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement as h } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { isNativeContextMenuTarget, ROW_MENU_SURFACE_ATTR } from '../src/components/row-context-menu/guards';
import { useRowContextMenu, type UseRowContextMenuOptions } from '../src/components/row-context-menu/useRowContextMenu';
import { RowMenuIcon } from '../src/components/row-context-menu/icons';
import { ConfirmProvider } from '../src/components/ConfirmProvider';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function el(html: string): HTMLElement {
  const wrap = document.createElement('div');
  wrap.innerHTML = html;
  document.body.appendChild(wrap);
  return wrap;
}

describe('isNativeContextMenuTarget', () => {
  afterEach(() => { document.body.innerHTML = ''; });

  it('入力欄・ボタン・リンク・画像の上は標準のメニューを残す', () => {
    const root = el('<div><input id="i"><button id="b"><span id="bs">x</span></button><a href="#" id="a"><img id="img"></a><span id="t">text</span><div contenteditable="true"><b id="ce">e</b></div></div>');
    for (const id of ['i', 'b', 'bs', 'a', 'img', 'ce']) {
      expect(isNativeContextMenuTarget(root.querySelector(`#${id}`)), id).toBe(true);
    }
    expect(isNativeContextMenuTarget(root.querySelector('#t'))).toBe(false);
    expect(isNativeContextMenuTarget(null)).toBe(false);
  });

  it('allowOnLinks ではリンク・画像の上でも行のメニュー。入力欄・ボタンは標準のまま', () => {
    const root = el('<a href="#"><img id="img"><span id="s">s</span></a><button id="b">b</button><textarea id="ta"></textarea>');
    expect(isNativeContextMenuTarget(root.querySelector('#img'), { allowOnLinks: true })).toBe(false);
    expect(isNativeContextMenuTarget(root.querySelector('#s'), { allowOnLinks: true })).toBe(false);
    expect(isNativeContextMenuTarget(root.querySelector('#b'), { allowOnLinks: true })).toBe(true);
    expect(isNativeContextMenuTarget(root.querySelector('#ta'), { allowOnLinks: true })).toBe(true);
  });

  it('行全体を覆うボタン（印つき）の上では行のメニュー', () => {
    const root = el(`<button id="cover" ${ROW_MENU_SURFACE_ATTR}>行</button>`);
    expect(isNativeContextMenuTarget(root.querySelector('#cover'))).toBe(false);
  });
});

describe('useRowContextMenu', () => {
  let host: HTMLDivElement;
  let root: Root;
  const picked: string[] = [];

  function Harness({ options }: { options?: UseRowContextMenuOptions }) {
    const menu = useRowContextMenu<string>((ctx) => [
      { kind: 'header', label: `行 ${ctx.row}` },
      { kind: 'action', label: '開く', emphasis: true, icon: h(RowMenuIcon, { name: 'eye' }), onSelect: () => picked.push(`open:${ctx.row}`) },
      { kind: 'link', label: '新しいタブで開く', href: '/x', newTab: true },
      { kind: 'separator' },
      { kind: 'action', label: '削除', danger: true, disabled: true, disabledReason: '今は消せません', onSelect: () => picked.push('delete') },
    ], { ariaLabel: 'テストの操作', ...options });
    return h('div', null,
      h('div', { id: 'row', tabIndex: 0, ...menu.getRowProps('A') },
        h('span', { id: 'cell' }, 'セル'),
        h('a', { id: 'link', href: '/p' }, h('img', { id: 'img', alt: '' })),
      ),
      menu.menu,
    );
  }

  beforeEach(() => {
    picked.length = 0;
    window.matchMedia = ((query: string) => ({ matches: query === '(pointer: fine)', media: query })) as unknown as typeof window.matchMedia;
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    document.body.innerHTML = '';
  });

  const rightClick = (target: Element) => {
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 50 });
    act(() => { target.dispatchEvent(event); });
    return event;
  };

  it('行の上の右クリックで開き、項目・理由・↗ を出す。押すと実行して閉じる', () => {
    act(() => root.render(h(ConfirmProvider, null, h(Harness))));
    const event = rightClick(document.getElementById('cell')!);
    expect(event.defaultPrevented).toBe(true);
    const menu = document.querySelector('[role="menu"]')!;
    expect(menu.getAttribute('aria-label')).toBe('テストの操作');
    expect(menu.textContent).toContain('行 A');
    expect(menu.textContent).toContain('今は消せません');
    expect(menu.textContent).toContain('↗');
    const items = Array.from(menu.querySelectorAll('[role="menuitem"]'));
    expect(items).toHaveLength(3);
    expect(items[2].getAttribute('aria-disabled')).toBe('true');
    expect(items[0].querySelector('svg')).not.toBeNull();
    act(() => { (items[0] as HTMLElement).click(); });
    expect(picked).toEqual(['open:A']);
  });

  it('リンク・画像の上は標準のまま。allowOnLinks なら開く', () => {
    act(() => root.render(h(ConfirmProvider, null, h(Harness))));
    expect(rightClick(document.getElementById('img')!).defaultPrevented).toBe(false);
    expect(document.querySelector('[role="menu"]')).toBeNull();
    act(() => root.render(h(ConfirmProvider, null, h(Harness, { options: { allowOnLinks: true } }))));
    expect(rightClick(document.getElementById('img')!).defaultPrevented).toBe(true);
    expect(document.querySelector('[role="menu"]')).not.toBeNull();
  });

  it('タッチ端末では開かない', () => {
    window.matchMedia = ((query: string) => ({ matches: false, media: query })) as unknown as typeof window.matchMedia;
    act(() => root.render(h(ConfirmProvider, null, h(Harness))));
    expect(rightClick(document.getElementById('cell')!).defaultPrevented).toBe(false);
    expect(document.querySelector('[role="menu"]')).toBeNull();
  });

  it('Shift+F10 で開いて先頭項目にフォーカスし、Escape で閉じて行へ戻る', async () => {
    act(() => root.render(h(ConfirmProvider, null, h(Harness))));
    const row = document.getElementById('row')!;
    row.focus();
    act(() => { row.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', shiftKey: true, bubbles: true, cancelable: true })); });
    const first = document.querySelector('[role="menuitem"]');
    expect(document.activeElement).toBe(first);
    await act(async () => { await new Promise((resolve) => requestAnimationFrame(() => resolve(null))); });
    act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); });
    expect(document.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(row);
  });
});
