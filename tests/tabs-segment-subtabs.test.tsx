// @vitest-environment jsdom
// Segment（丸い切替）・SubTabs（下線のタブ）・矢印キーの共通処理（v0.27.0）。
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { nextTabIndex, tabBadgeText, tabKeyMove } from '../src/lib/tab-keys';
import { Segment, segmentClass } from '../src/components/Segment';
import { SubTabs, subTabId } from '../src/components/SubTabs';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
const mount = (node: ReactNode) => act(() => { root.render(node); });
const key = (el: Element, k: string) => act(() => { el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); });
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); });

const OPTS = [
  { value: 'a', label: '拠点別' },
  { value: 'b', label: '止まっている日数', disabled: true },
  { value: 'c', label: '全部', badge: 1200 },
] as const;

describe('tab-keys', () => {
  it('矢印・Home・End だけを動きにする', () => {
    expect(tabKeyMove('ArrowRight')).toBe('next');
    expect(tabKeyMove('ArrowLeft')).toBe('prev');
    expect(tabKeyMove('Home')).toBe('first');
    expect(tabKeyMove('End')).toBe('last');
    expect(tabKeyMove('Enter')).toBeNull();
  });
  it('押せないものを飛ばし、端で反対へ回る', () => {
    const items = [{}, { disabled: true }, {}];
    expect(nextTabIndex(items, 0, 'next')).toBe(2);
    expect(nextTabIndex(items, 2, 'next')).toBe(0);
    expect(nextTabIndex(items, 0, 'prev')).toBe(2);
    expect(nextTabIndex([{ disabled: true }, {}], 0, 'first')).toBe(1);
    expect(nextTabIndex([{ disabled: true }], 0, 'next')).toBe(-1);
  });
  it('件数は 999 を超えたら 999+', () => {
    expect(tabBadgeText(null)).toBeNull();
    expect(tabBadgeText(12)).toBe('12');
    expect(tabBadgeText(1000)).toBe('999+');
  });
});

describe('Segment', () => {
  it('既定は tablist。選んだものだけ tabIndex=0・aria-selected', () => {
    const html = renderToStaticMarkup(<Segment ariaLabel="表示" value="c" options={OPTS} onChange={() => {}} />);
    expect(html).toContain('role="tablist"');
    expect(html).toContain('class="sm-segment sm-segment-md sm-segment-soft"');
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    expect(html).toMatch(/aria-selected="true" tabindex="0"[^>]*class="sm-segment-opt is-on"/);
    expect(html).toContain('<span class="sm-segment-badge">999+</span>');
  });
  it('asGroup は role="group"＋aria-pressed（tabIndex は付けない）', () => {
    const html = renderToStaticMarkup(<Segment asGroup ariaLabel="区分で絞る" value="a" options={OPTS} onChange={() => {}} />);
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-pressed="true"');
    expect(html).not.toContain('role="tab"');
    expect(html).not.toContain('tabindex');
  });
  it('fullWidth は等幅の列（中身の幅より狭くしない）・size と tone のクラス', () => {
    const html = renderToStaticMarkup(<Segment fullWidth size="lg" tone="solid" ariaLabel="x" value="a" options={OPTS} onChange={() => {}} className="mx-4" />);
    expect(html).toContain('grid-template-columns:repeat(3, minmax(max-content, 1fr))');
    expect(segmentClass({ size: 'lg', tone: 'solid', fullWidth: true, className: 'mx-4' })).toBe('sm-segment sm-segment-lg sm-segment-solid sm-segment-full mx-4');
  });
  it('→ で押せないものを飛ばして選ぶ', () => {
    let value = 'a';
    const render = () => mount(h(Segment, { ariaLabel: 'x', value, options: OPTS, onChange: (v: string) => { value = v; render(); } }));
    render();
    const tabs = host.querySelectorAll('[role="tab"]');
    key(tabs[0]!, 'ArrowRight');
    expect(value).toBe('c');
    expect(document.activeElement).toBe(tabs[2]);
  });
});

describe('SubTabs', () => {
  const TABS = [
    { value: 'sync', label: '同期' },
    { value: 'logs', label: 'ログ', badge: 3 },
    { value: 'settings', label: '設定', attention: true },
  ];
  it('ボタンのタブは tablist。panelId で id と aria-controls', () => {
    const html = renderToStaticMarkup(<SubTabs ariaLabel="NE連携" value="logs" tabs={TABS} onChange={() => {}} panelId="ne-panel" />);
    expect(html).toContain('class="sm-subtabs sm-subtabs-md sm-subtabs-bordered"');
    expect(html).toContain('role="tablist"');
    expect(html).toContain(`id="${subTabId('ne-panel', 'logs')}"`);
    expect(html).toContain('aria-controls="ne-panel"');
    expect(html).toContain('class="sm-subtabs-tab is-on"');
    expect(html).toContain('<span class="sm-subtabs-badge">3</span>');
    expect(html).toContain('class="sm-subtabs-dot"');
  });
  it('href のタブは nav＋aria-current。renderLink が無ければ <a>', () => {
    const tabs = [{ value: 'profit', label: '利益分析', href: '/rakuten/profit' }, { value: 'ts', label: '時系列', href: '/rakuten/timeseries' }];
    const html = renderToStaticMarkup(<SubTabs ariaLabel="分析" value="profit" tabs={tabs} bordered={false} underline="inset" />);
    expect(html).toContain('<nav aria-label="分析"');
    expect(html).toContain('<a href="/rakuten/profit" class="sm-subtabs-tab is-on" aria-current="page">');
    expect(html).toContain('class="sm-subtabs sm-subtabs-md sm-subtabs-inset"');
    const linked = renderToStaticMarkup(
      <SubTabs ariaLabel="分析" value="ts" tabs={tabs} renderLink={(p) => <b data-link={p.href} className={p.className}>{p.children}</b>} />,
    );
    expect(linked).toContain('<b data-link="/rakuten/timeseries" class="sm-subtabs-tab is-on">');
  });
  it('selectedTone="ink"・trailing・size', () => {
    const html = renderToStaticMarkup(<SubTabs ariaLabel="ショップ" value="sync" tabs={TABS} selectedTone="ink" size="lg" trailing={<i>＋</i>} />);
    expect(html).toContain('sm-subtabs-lg');
    expect(html).toContain('sm-subtabs-ink');
    expect(html).toContain('<div class="sm-subtabs-trailing"><i>＋</i></div>');
  });
  it('← で末尾へ回って選ぶ', () => {
    let value = 'sync';
    const render = () => mount(h(SubTabs, { ariaLabel: 'x', value, tabs: TABS, onChange: (v: string) => { value = v; render(); } }));
    render();
    key(host.querySelector('[role="tab"]')!, 'ArrowLeft');
    expect(value).toBe('settings');
  });
});

describe('タブの CSS', () => {
  const css = readFileSync(path.join(process.cwd(), 'src/styles/tabs.css'), 'utf8');
  it('部品が使うクラスがある', () => {
    for (const c of [
      'sm-segment', 'sm-segment-sm', 'sm-segment-lg', 'sm-segment-soft', 'sm-segment-solid', 'sm-segment-full', 'sm-segment-opt', 'sm-segment-badge',
      'sm-subtabs', 'sm-subtabs-bordered', 'sm-subtabs-tab', 'sm-subtabs-sm', 'sm-subtabs-lg', 'sm-subtabs-ink', 'sm-subtabs-inset', 'sm-subtabs-dot', 'sm-subtabs-trailing',
      'sm-viewtabs-row', 'sm-viewtabs-scroll', 'sm-viewtabs-div', 'sm-viewtab-sm', 'sm-viewtabs-add', 'sm-viewtabs-add-sm', 'sm-popover', 'sm-viewmenu-item', 'sm-switch-knob', 'sm-sr-only',
    ]) expect(css).toContain(`.${c}`);
  });
  it('controls.css（スモロジ）からも読まれる', () => {
    const controls = readFileSync(path.join(process.cwd(), 'src/styles/controls.css'), 'utf8');
    expect(controls).toContain("@import './tabs.css';");
  });
  it('ダークは html.theme-dark と B2B の html.dark の両方で受ける', () => {
    expect(css).toContain(':is(html.theme-dark, html.dark)');
  });
});
