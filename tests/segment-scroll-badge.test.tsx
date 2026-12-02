// @vitest-environment jsdom
// 監査（12/2）の直し: Segment の等幅（fullWidth）は文字を切らずに横に送れる・赤い件数（{ count, tone: 'danger' }）、
// 絞り込みチップの解除は共通の閉じる印、SearchFilterBar の最小幅は入れ物の幅まで、タブの帯の CSS。
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Segment } from '../src/components/Segment';
import { SubTabs } from '../src/components/SubTabs';
import { FilterChipRow } from '../src/components/FilterChipRow';
import { SearchFilterBar } from '../src/components/SearchFilterBar';
import { tabAriaLabel } from '../src/components/tab-parts';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
const mount = (node: ReactNode) => act(() => { root.render(node); });
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); });

const OPTIONS = [
  { value: 'all', label: 'すべて' }, { value: 'draft', label: '下書き' },
  { value: 'act', label: '要対応', badge: { count: 3, tone: 'danger' as const } },
  { value: 'ship', label: '発送済み' }, { value: 'recv', label: '受領待ち', badge: 12 },
];

describe('Segment', () => {
  it('fullWidth の列は中身の幅より狭くならない（切らずに、トラックごと横に送る）', () => {
    mount(<Segment ariaLabel="納品プラン" fullWidth value="all" onChange={() => {}} options={OPTIONS} />);
    const track = host.querySelector('.sm-segment') as HTMLElement;
    expect(track.style.gridTemplateColumns).toBe('repeat(5, minmax(max-content, 1fr))');
  });

  it('赤い件数は渡した時だけ。数だけなら今までどおり灰色。0 件は出さない・上限は 999+', () => {
    mount(<Segment ariaLabel="x" value="all" onChange={() => {}} options={[...OPTIONS, { value: 'z', label: '空', badge: { count: 0, tone: 'danger' } }, { value: 'm', label: '多', badge: { count: 1200, tone: 'danger' } }]} />);
    const badges = [...host.querySelectorAll('.sm-segment-badge')].map((b) => `${b.className}:${b.textContent}`);
    expect(badges).toEqual(['sm-segment-badge is-danger:3', 'sm-segment-badge:12', 'sm-segment-badge is-danger:999+']);
  });

  it('読み上げの名前に赤い件数も入る（SubTabs も同じ形を受け取れる）', () => {
    expect(tabAriaLabel('要対応', { count: 3, tone: 'danger' }, 999)).toBe('要対応 3');
    expect(tabAriaLabel('要対応', { count: 0, tone: 'danger' }, 999)).toBe('要対応');
    mount(<SubTabs ariaLabel="x" value="a" onChange={() => {}} tabs={[{ value: 'a', label: '送信済み', badge: { count: 2, tone: 'danger' } }]} />);
    expect(host.querySelector('.sm-subtabs-badge.is-danger')?.textContent).toBe('2');
  });
});

describe('絞り込みチップ・検索の欄', () => {
  it('FilterChipRow の解除は文字の × ではなく共通の閉じる印（svg）', () => {
    const g = globalThis as { ResizeObserver?: unknown };
    g.ResizeObserver ??= class { observe() {} disconnect() {} };
    mount(<FilterChipRow chips={[{ id: 'a', field: '状態', label: '出荷待ち', onRemove: () => {} }]} />);
    const btn = host.querySelector('button[aria-label="状態: 出荷待ちの条件を解除"]')!;
    expect(btn.textContent).toBe('');
    expect(btn.querySelector('svg path')?.getAttribute('d')).toBe('M6 18L18 6M6 6l12 12');
  });

  it('SearchFilterBar の最小幅 20rem は md 以上・入れ物の幅まで（狭いポップアップではみ出さない）', () => {
    mount(<SearchFilterBar value="" onValueChange={() => {}} onSearch={() => {}} placeholder="検索" inputAriaLabel="検索" />);
    const cls = host.querySelector('[role="search"]')!.className;
    expect(cls).toContain('md:min-w-[min(20rem,100%)]');
    expect(cls).not.toMatch(/(^|\s)(md:)?min-w-\[20rem\]/);
  });
});

describe('tabs.css（タブの帯）', () => {
  const css = readFileSync(join(process.cwd(), 'src/styles/tabs.css'), 'utf8');
  it('帯の外枠は押下を受けず、帯の中身だけが受ける', () => {
    expect(css).toContain('.sb-glass-float.gf-tabs.is-visible { pointer-events: none; }');
    expect(css).toContain('.sb-glass-float.gf-tabs.is-visible .sm-stage-strip { pointer-events: auto; }');
  });
  it('タッチ端末ではタブの高さ 40px、帯の下端の既定は 56px', () => {
    expect(css).toMatch(/@media \(pointer: coarse\) \{\s*\.sb-stage-tabs \.sb-stage-tab \{ height: 40px; \}/);
    expect(css).toContain(':root { --sb-dock-bottom: 56px; }');
  });
});
