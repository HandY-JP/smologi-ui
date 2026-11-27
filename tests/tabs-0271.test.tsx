// @vitest-environment jsdom
// v0.27.1 で足した props（4 アプリの置き換えで足りなかった所）: ラベルの ReactNode・短い名前・文字の札・件数の上限・
// 1 つごとの id / panelId / data-*・dimmed・onReselect・weight・underlineOffset・Segment の dense / selectedTone・
// ProcessSegment の shortLabel / separators・ViewTabs の増えたタブへのスクロール・色の決め方（tabs.css）。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot, type Root } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { tabBadgeText } from '../src/lib/tab-keys';
import { Segment, type SegmentOption } from '../src/components/Segment';
import { SubTabs, subTabId, type SubTabItem } from '../src/components/SubTabs';
import { ProcessSegment } from '../src/components/ProcessSegment';
import { ViewTabs } from '../src/components/view-tabs/index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
const mount = (node: ReactNode) => act(() => { root.render(node); });
const click = (el: Element | null | undefined) => act(() => { el!.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); document.body.innerHTML = ''; });
const noop = () => {};

describe('ラベル（ReactNode・shortLabel）', () => {
  it('文字のラベルは今までどおり（span 1 つ・aria-label なし）', () => {
    const html = renderToStaticMarkup(<Segment ariaLabel="x" value="a" options={[{ value: 'a', label: '拠点別' }]} onChange={noop} />);
    expect(html).toContain('<span class="sm-segment-label">拠点別</span>');
    expect(html).not.toContain('aria-label="拠点別"');
    expect(html).not.toContain('sm-tab-short');
  });
  it('shortLabel は長い名前と短い名前の 2 つを描き、短い方は読み上げない', () => {
    const html = renderToStaticMarkup(
      <SubTabs ariaLabel="x" value="a" onChange={noop} tabs={[{ value: 'a', label: '倉庫連携', shortLabel: '倉庫' }]} />,
    );
    expect(html).toContain('<span class="sm-subtabs-label sm-tab-full">倉庫連携</span><span class="sm-subtabs-label sm-tab-short" aria-hidden="true">倉庫</span>');
  });
  it('ReactNode のラベルは ariaLabel を読み上げの名前にする（件数も足す）', () => {
    const tabs: SubTabItem[] = [{ value: 'me', label: <><img alt="" src="a.png" />自分</>, ariaLabel: '自分', badge: 3 }];
    const html = renderToStaticMarkup(<SubTabs ariaLabel="担当者" value="me" onChange={noop} tabs={tabs} />);
    expect(html).toContain('aria-label="自分 3"');
    expect(html).toContain('<span class="sm-subtabs-label"><img alt="" src="a.png"/>自分</span>');
  });
  it('型: ReactNode のラベルには ariaLabel が要る', () => {
    // @ts-expect-error ariaLabel が無い
    const bad: SegmentOption = { value: 'a', label: <b>新</b> };
    const ok: SegmentOption = { value: 'a', label: <b>新</b>, ariaLabel: '新着' };
    expect([bad, ok]).toHaveLength(2);
  });
});

describe('バッジ（文字の札・上限）', () => {
  it('件数の上限は badgeMax（既定 999）', () => {
    expect(tabBadgeText(120, 99)).toBe('99+');
    expect(tabBadgeText(1000)).toBe('999+');
    const html = renderToStaticMarkup(<Segment ariaLabel="x" value="a" badgeMax={99} options={[{ value: 'a', label: '欠品', badge: 120 }]} onChange={noop} />);
    expect(html).toContain('<span class="sm-segment-badge">99+</span>');
  });
  it('{ text } は文字の札、tone="danger" は赤（is-danger）', () => {
    const html = renderToStaticMarkup(
      <Segment ariaLabel="x" value="a" onChange={noop}
        options={[{ value: 'a', label: '欠品', badge: { text: '…' } }, { value: 'b', label: '在庫', badge: { text: '新', tone: 'danger' } }]} />,
    );
    expect(html).toContain('<span class="sm-segment-badge">…</span>');
    expect(html).toContain('<span class="sm-segment-badge is-danger">新</span>');
    const sub = renderToStaticMarkup(<SubTabs ariaLabel="x" value="a" onChange={noop} tabs={[{ value: 'a', label: 'a', badge: { text: '未紐付け', tone: 'danger' } }]} />);
    expect(sub).toContain('<span class="sm-subtabs-badge is-danger">未紐付け</span>');
  });
  it('null・undefined は出さない（0 は出す＝今までどおり）', () => {
    const html = renderToStaticMarkup(<Segment ariaLabel="x" value="a" onChange={noop} options={[{ value: 'a', label: 'a', badge: null }, { value: 'b', label: 'b', badge: 0 }]} />);
    expect(html.match(/sm-segment-badge/g)).toHaveLength(1);
  });
});

describe('1 つごとの id・panelId・data-*', () => {
  it('Segment: id・aria-controls・data-*', () => {
    const html = renderToStaticMarkup(
      <Segment ariaLabel="x" value="a" onChange={noop}
        options={[{ value: 'a', label: 'a', id: 'seg-a', panelId: 'panel-a', data: { 'data-report-swipe-ignore': '' } }, { value: 'b', label: 'b' }]} />,
    );
    expect(html).toContain('data-report-swipe-ignore=""');
    expect(html).toContain('id="seg-a"');
    expect(html).toContain('aria-controls="panel-a"');
    expect(html.match(/aria-controls/g)).toHaveLength(1);
  });
  it('SubTabs: タブの panelId・id が部品全体の panelId・idPrefix より優先', () => {
    const tabs: SubTabItem[] = [
      { value: 'info', label: '情報', panelId: 'p-info', data: { 'data-shop-page-tab': 'info' } },
      { value: 'stock', label: '在庫', id: 'my-stock' },
    ];
    const html = renderToStaticMarkup(<SubTabs ariaLabel="x" value="info" onChange={noop} tabs={tabs} panelId="panel" />);
    expect(html).toContain('data-shop-page-tab="info"');
    expect(html).toContain(`id="${subTabId('panel', 'info')}"`);
    expect(html).toContain('aria-controls="p-info"');
    expect(html).toContain('id="my-stock"');
    expect(html).toContain('aria-controls="panel"');
  });
  it('リンクのタブは renderLink に id・data-* を渡す', () => {
    const html = renderToStaticMarkup(
      <SubTabs ariaLabel="x" value="a" tabs={[{ value: 'a', label: 'a', href: '/a', id: 'tab-a', data: { 'data-selected': 'true' } }]} />,
    );
    expect(html).toContain('<a data-selected="true" href="/a" class="sm-subtabs-tab is-on" aria-current="page" id="tab-a">');
  });
});

describe('SubTabs の dimmed・onReselect・weight・underlineOffset', () => {
  it('dimmed は is-dimmed（押せる）', () => {
    const html = renderToStaticMarkup(<SubTabs ariaLabel="x" value="a" onChange={noop} tabs={[{ value: 'a', label: 'a' }, { value: 'b', label: 'b', dimmed: true }]} />);
    expect(html).toContain('class="sm-subtabs-tab is-dimmed"');
    expect(html).not.toContain('disabled=""');
  });
  it('weight="semibold"・underlineOffset="raised" のクラス（既定は付かない）', () => {
    const html = renderToStaticMarkup(<SubTabs ariaLabel="x" value="a" onChange={noop} underline="inset" bordered={false} underlineOffset="raised" weight="semibold" tabs={[{ value: 'a', label: 'a' }]} />);
    expect(html).toContain('class="sm-subtabs sm-subtabs-md sm-subtabs-inset sm-subtabs-raised sm-subtabs-semibold"');
    const plain = renderToStaticMarkup(<SubTabs ariaLabel="x" value="a" onChange={noop} tabs={[{ value: 'a', label: 'a' }]} />);
    expect(plain).toContain('class="sm-subtabs sm-subtabs-md sm-subtabs-bordered"');
  });
  it('選んでいるタブをもう一度押すと onReselect（onChange は呼ばない）', () => {
    const changed = vi.fn();
    const reselected = vi.fn();
    mount(h(SubTabs, { ariaLabel: 'x', value: 'a', tabs: [{ value: 'a', label: 'a' }, { value: 'b', label: 'b' }], onChange: changed, onReselect: reselected }));
    const [a, b] = Array.from(host.querySelectorAll('[role="tab"]'));
    click(a);
    expect(reselected).toHaveBeenCalledWith('a');
    expect(changed).not.toHaveBeenCalled();
    click(b);
    expect(changed).toHaveBeenCalledWith('b');
    expect(reselected).toHaveBeenCalledTimes(1);
  });
});

describe('Segment の onReselect・dense・selectedTone', () => {
  it('選んでいるものをもう一度押すと onReselect', () => {
    const reselected = vi.fn();
    mount(h(Segment, { ariaLabel: 'x', value: 'a', options: [{ value: 'a', label: 'a' }, { value: 'b', label: 'b' }], onChange: noop, onReselect: reselected }));
    click(host.querySelector('.is-on'));
    expect(reselected).toHaveBeenCalledWith('a');
  });
  it('dense・selectedTone="ink"（ink は solid のときだけ）', () => {
    const html = renderToStaticMarkup(<Segment dense fullWidth tone="solid" selectedTone="ink" ariaLabel="x" value="a" options={[{ value: 'a', label: 'a' }]} onChange={noop} />);
    expect(html).toContain('class="sm-segment sm-segment-md sm-segment-solid sm-segment-full sm-segment-dense sm-segment-ink"');
    const soft = renderToStaticMarkup(<Segment selectedTone="ink" ariaLabel="x" value="a" options={[{ value: 'a', label: 'a' }]} onChange={noop} />);
    expect(soft).toContain('class="sm-segment sm-segment-md sm-segment-soft"');
  });
});

describe('ProcessSegment の shortLabel・separators', () => {
  const stages = [{ key: 'a', label: '会社の設定', shortLabel: '会社' }, { key: 'b', label: '運営' }];
  it('shortLabel があれば 2 つ、無ければ今までどおり文字だけ', () => {
    const html = renderToStaticMarkup(<ProcessSegment variant="center" ariaLabel="x" stages={stages} currentStage="a" onSelectStage={noop} />);
    expect(html).toContain('<span class="sm-tab-full">会社の設定</span><span class="sm-tab-short" aria-hidden="true">会社</span>');
    expect(html).toContain('class="sb-glass-stage">運営</button>');
  });
  it('separators={false} で「›」を出さない（既定は出す）', () => {
    const on = renderToStaticMarkup(<ProcessSegment variant="compact" ariaLabel="x" stages={stages} currentStage="a" onSelectStage={noop} />);
    expect(on).toContain('sb-glass-chevron');
    const off = renderToStaticMarkup(<ProcessSegment variant="center" separators={false} ariaLabel="x" stages={stages} currentStage="a" onSelectStage={noop} />);
    expect(off).not.toContain('sb-glass-chevron');
  });
});

describe('ViewTabs の増えたタブへのスクロール', () => {
  const tabs = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
  const spy = () => {
    const calls: string[] = [];
    (Element.prototype as unknown as { scrollIntoView: () => void }).scrollIntoView = function (this: Element) { calls.push(this.textContent ?? ''); };
    return calls;
  };
  it('renderAddMenu の close のあとに増えたタブへ寄せる（「＋」を開く前に増えたものは寄せない）', () => {
    const calls = spy();
    let close: () => void = noop;
    const render = (list: typeof tabs) => mount(h(ViewTabs, {
      ariaLabel: 'v', tabs: list, currentId: 'a', onSelect: noop,
      renderAddMenu: (ctx: { close: () => void }) => { close = ctx.close; return h('i', null, 'menu'); },
    }));
    render(tabs);
    render([...tabs, { id: 'x', label: 'X' }]);
    expect(calls).toEqual([]);
    click(host.querySelector('.sm-viewtabs-add-sm'));
    act(() => close());
    render([...tabs, { id: 'x', label: 'X' }, { id: 'c', label: 'C' }]);
    expect(calls).toEqual(['C']);
  });
  it('scrollToId が変わるとそのタブへ寄せる', () => {
    const calls = spy();
    mount(h(ViewTabs, { ariaLabel: 'v', tabs, currentId: 'a', onSelect: noop, scrollToId: 'b' }));
    expect(calls).toEqual(['B']);
  });
});

describe('tabs.css（v0.27.1）', () => {
  const css = readFileSync(path.join(process.cwd(), 'src/styles/tabs.css'), 'utf8');
  it('新しいクラスがある', () => {
    for (const c of ['sm-tab-full', 'sm-tab-short', 'sm-segment-dense', 'sm-segment-ink', 'sm-subtabs-raised', 'sm-subtabs-semibold', 'is-dimmed', 'is-danger']) {
      expect(css).toContain(`.${c}`);
    }
    expect(css).toContain('@media (max-width: 639.98px)');
  });
  it('選択肢は縮めない（省略の「…」にしない）', () => {
    expect(css).toMatch(/\.sm-segment-opt \{[^}]*flex-shrink: 0/);
  });
  it('トラックはパレットの surface-muted（ダークは subtle）→ --sb-hover の順。縁の線はガラスで上書きできる変数', () => {
    expect(css).toContain('--smt-track: var(--smt-p-muted, var(--sb-hover,');
    expect(css).toContain('--smt-track: var(--smt-p-subtle, var(--sb-hover,');
    expect(css).toMatch(/\.sm-segment \{[^}]*box-shadow: var\(--smt-track-ring\)/);
    // .sb-glass-chip（同じ詳細度・後に読まれる）が地と影を替えられるよう、トラックの地は .sm-segment 1 つで指定する。
    expect(css).not.toMatch(/\.sm-segment-(soft|solid) \{[^}]*background/);
  });
  it('選んだ文字の色は最後に --sb-accent-bg（下線と同じ色）へ落ちる', () => {
    expect(css).toContain('--smt-accent-ink: var(--sb-accent-ink, var(--smt-p-accent-ink, var(--sb-accent-bg, rgb(37 99 235))));');
  });
});
