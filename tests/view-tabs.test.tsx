// @vitest-environment jsdom
// ViewTabs（ビュー段。v0.27.0）: ViewTabsRow と同じ props で動くこと・inline・「⋯」・名前変更・並べ替え・「＋」。
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot, type Root } from 'react-dom/client';
import { ViewTabs, ViewTabsRow, reorderViewTabIds, type ViewTabsProps } from '../src/components/view-tabs/index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
const mount = (node: ReactNode) => act(() => { root.render(node); });
const click = (el: Element | null | undefined) => act(() => { el!.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
const byText = (text: string) => Array.from(document.querySelectorAll('button')).find((b) => b.textContent?.trim() === text);
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });

const TABS = [
  { id: 'all', label: 'すべて', editable: false },
  { id: 'v1', label: '至急', count: 12 },
  { id: 'v2', label: '大口' },
];
const base: ViewTabsProps = { ariaLabel: 'ビュー', tabs: TABS, currentId: 'v1', onSelect: () => {} };

describe('ViewTabs（row＝ViewTabsRow と同じ）', () => {
  it('ViewTabsRow は ViewTabs と同じ部品', () => {
    expect(ViewTabsRow).toBe(ViewTabs);
  });
  it('小さめのタブ・件数・「＋」・右端', () => {
    const html = renderToStaticMarkup(<ViewTabsRow {...base} dirty trailing={<i>chips</i>} dataTour="views" />);
    expect(html).toContain('class="sm-viewtabs-row" data-tour="views"');
    expect(html).toContain('role="group" aria-label="ビュー"');
    expect(html).toContain('class="sb-stage-tab sm-viewtab sm-viewtab-sm current"');
    expect(html).toContain('<span class="sm-viewtab-count">12</span>');
    expect(html).toContain('title="絞り込みを変えています"');
    expect(html).toContain('aria-label="ビューを選ぶ・保存する"');
    expect(html).toContain('<div class="sm-viewtabs-trailing"><i>chips</i></div>');
    expect(html).not.toContain('sm-viewtab-more');
  });
  it('showViewMenu={false} で「＋」を出さない', () => {
    expect(renderToStaticMarkup(<ViewTabs {...base} showViewMenu={false} />)).not.toContain('sm-viewtabs-add');
  });
});

describe('ViewTabs（inline）', () => {
  it('区切り線＋工程タブと同じ大きさのタブ＋「＋」を兄弟で返す', () => {
    const html = renderToStaticMarkup(<ViewTabs {...base} variant="inline" defaultId="v2" />);
    expect(html.startsWith('<span class="sm-viewtabs-div" aria-hidden="true"></span>')).toBe(true);
    expect(html).toContain('class="sb-stage-tab sm-viewtab current"');
    expect(html).toContain('class="sb-stage-tab sm-viewtabs-add"');
    expect(html).toContain('title="大口（最初に開く表示）"');
    expect(html).toContain('sm-viewtab-default');
    expect(html).not.toContain('sm-viewtabs-row');
  });
});

describe('「⋯」メニューと名前変更', () => {
  it('editable な選択中タブだけに「⋯」。項目を押すと onSelect', () => {
    let saved = 0;
    mount(h(ViewTabs, { ...base, variant: 'inline', onRename: () => {}, tabMenu: [{ key: 'save', label: '上書き保存', emphasized: true, onSelect: () => { saved += 1; } }, { key: 'del', label: '削除', danger: true, separatorBefore: true }] }));
    expect(host.querySelectorAll('.sm-viewtab-more')).toHaveLength(1);
    click(host.querySelector('.sm-viewtab-more'));
    const menu = document.querySelector('[role="menu"]');
    expect(menu?.getAttribute('aria-label')).toBe('ビュー「至急」の操作');
    expect(Array.from(menu!.querySelectorAll('[role="menuitem"]')).map((b) => b.textContent)).toEqual(['名前を変える', '上書き保存', '削除']);
    expect(menu!.querySelector('.is-danger')?.textContent).toBe('削除');
    click(byText('上書き保存'));
    expect(saved).toBe(1);
    expect(document.querySelector('[role="menu"]')).toBeNull();
  });
  it('「名前を変える」→ 入力 → Enter で onRename(id, 新しい名前)', async () => {
    const calls: [string, string][] = [];
    mount(h(ViewTabs, { ...base, onRename: (id: string, name: string) => { calls.push([id, name]); } }));
    // 選んでいるタブが editable でも tabMenu が無ければ「名前を変える」だけのメニュー。
    click(host.querySelector('.sm-viewtab-more'));
    click(byText('名前を変える'));
    const input = host.querySelector<HTMLInputElement>('input[aria-label="新しいビュー名"]')!;
    expect(input.value).toBe('至急');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      setter.call(input, '至急便');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => { input.blur(); });
    expect(calls).toEqual([['v1', '至急便']]);
    expect(host.querySelector('input[aria-label="新しいビュー名"]')).toBeNull();
  });
});

describe('並べ替え', () => {
  it('落とした先のタブの前へ入れる', () => {
    expect(reorderViewTabIds(['a', 'b', 'c'], 'c', 'a')).toEqual(['c', 'a', 'b']);
    expect(reorderViewTabIds(['a', 'b', 'c'], 'a', 'c')).toEqual(['b', 'a', 'c']);
    expect(reorderViewTabIds(['a', 'b'], 'a', 'a')).toBeNull();
    expect(reorderViewTabIds(['a', 'b'], 'x', 'a')).toBeNull();
  });
  it('onReorder があるときだけ editable なタブに draggable', () => {
    const html = renderToStaticMarkup(<ViewTabs {...base} onReorder={() => {}} />);
    expect(html.match(/draggable="true"/g)).toHaveLength(2);
    expect(renderToStaticMarkup(<ViewTabs {...base} />)).not.toContain('draggable');
  });
});

describe('「＋」のポップ', () => {
  it('おすすめ・保存したビュー・名前を付けて保存。保存できたら閉じる', async () => {
    const names: string[] = [];
    let toggled = '';
    mount(h(ViewTabs, {
      ...base,
      recommended: [{ id: 'r1', label: '今日の締め', on: true }],
      onToggleRecommended: (id: string) => { toggled = id; },
      saved: [{ id: 's1', label: '大口' }],
      onSave: (name: string) => { names.push(name); },
      addMenuNote: '設定はあなただけに保存されます。',
    }));
    click(host.querySelector('.sm-viewtabs-add-sm'));
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.textContent).toContain('おすすめのビュー');
    expect(dialog.textContent).toContain('保存したビュー');
    expect(dialog.textContent).toContain('設定はあなただけに保存されます。');
    click(dialog.querySelector('[role="switch"]'));
    expect(toggled).toBe('r1');
    await act(async () => { dialog.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(names).toEqual(['']);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
  it('onSave が false なら開いたまま。defaultName が初期値', async () => {
    mount(h(ViewTabs, { ...base, defaultName: 'ビュー3', onSave: async () => false }));
    click(host.querySelector('.sm-viewtabs-add-sm'));
    expect(document.querySelector<HTMLInputElement>('[role="dialog"] input')!.value).toBe('ビュー3');
    await act(async () => { document.querySelector('[role="dialog"] form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
  });
  it('renderAddMenu で中身を差し替える（close を受け取る）', () => {
    mount(h(ViewTabs, { ...base, renderAddMenu: ({ close }: { close: () => void }) => h('button', { type: 'button', onClick: close }, '特集から選ぶ') }));
    click(host.querySelector('.sm-viewtabs-add-sm'));
    expect(document.querySelector('[role="dialog"]')?.textContent).toBe('特集から選ぶ');
    click(byText('特集から選ぶ'));
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});
