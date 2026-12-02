// @vitest-environment jsdom
// v0.30.0: 状態・区分の切替を「バーの下のタブの行」に揃える。
// ProcessSegment の normal（横に送れるタブの行・履歴もタブ・押せないタブ・件数は赤だけ）、
// useTopBarFit の既定（工程はいつもバーの下）、FloatingGlassDock の畳み時（タブの行はバーの下に追従）。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, useState, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { ProcessSegment, stageTabScrollLeft, type ProcessStage } from '../src/components/ProcessSegment';
import { DOCK_BOTTOM_DEFAULT_PX, DOCK_BOTTOM_VAR, FloatingGlassDock, stickyTopBelowDock } from '../src/components/FloatingGlassDock';
import { STAGES_BELOW_TOP_BAR_FIT, ChromeProvider, DEFAULT_TOP_BAR_FIT, useChrome, type TopBarFit } from '../src/components/app-chrome';
import { resolveTopBarFit, useTopBarFit, type TopBarFitOptions } from '../src/components/useTopBarFit';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
const mount = (node: ReactNode) => act(() => { root.render(node); });
const click = (el: Element | null | undefined) => act(() => { el!.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); document.body.innerHTML = ''; vi.restoreAllMocks(); });

const STAGES: ProcessStage[] = [
  { key: 'new', label: '新規', count: 12 },
  { key: 'wait', label: '出荷待ち', count: 4 },
  { key: 'done', label: '出荷済み' },
  { key: 'err', label: 'エラー', count: 3, tone: 'danger' },
];

describe('ProcessSegment normal = バーの下のタブの行', () => {
  it('横に送れる並び（.sb-stage-tabs）にタブを並べ、選んだタブに current と aria-current', () => {
    mount(<ProcessSegment ariaLabel="受注の状態" stages={STAGES} currentStage="wait" onSelectStage={() => {}} />);
    const nav = host.querySelector('nav.sb-stage-tabs')!;
    expect(nav.getAttribute('aria-label')).toBe('受注の状態');
    const tabs = [...nav.querySelectorAll('button.sb-stage-tab')];
    expect(tabs.map((t) => t.textContent)).toEqual(['新規', '出荷待ち', '出荷済み', 'エラー3']);
    expect(tabs[1].classList.contains('current')).toBe(true);
    expect(tabs[1].getAttribute('aria-current')).toBe('step');
    expect(host.querySelector('.sb-glass-stage')).toBeNull();
  });

  it('件数は赤いエラーだけ。showCounts を渡した時だけ全部（0 件は出さない）', () => {
    mount(<ProcessSegment ariaLabel="x" stages={STAGES} currentStage="new" onSelectStage={() => {}} />);
    expect([...host.querySelectorAll('.sb-stage-badge')].map((b) => b.textContent)).toEqual(['3']);
    mount(<ProcessSegment ariaLabel="x" showCounts stages={[...STAGES, { key: 'z', label: '空', count: 0 }]} currentStage="new" onSelectStage={() => {}} />);
    expect([...host.querySelectorAll('.sb-stage-badge')].map((b) => b.textContent)).toEqual(['12', '4', '3']);
  });

  it('押せないタブ（disabled）は押しても選ばれない（請求の「締め」をバーの下へ移しても理由の title が残る）', () => {
    const onSelect = vi.fn();
    mount(<ProcessSegment ariaLabel="x" stages={[{ key: 'a', label: '一覧' }, { key: 'b', label: '締め', disabled: true, title: 'お客様を選ぶと開けます' }]} currentStage="a" onSelectStage={onSelect} />);
    const b = host.querySelectorAll('button.sb-stage-tab')[1] as HTMLButtonElement;
    expect(b.disabled).toBe(true);
    expect(b.title).toBe('お客様を選ぶと開けます');
    click(b);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('履歴は同じ並びの末尾に、区切り線のあとのタブとして出る（表示中は current）', () => {
    const onHistory = vi.fn();
    mount(<ProcessSegment ariaLabel="x" stages={STAGES} currentStage="new" onSelectStage={() => {}} onHistoryClick={onHistory} historyActive />);
    const nav = host.querySelector('nav.sb-stage-tabs')!;
    const last = nav.lastElementChild!;
    expect(last.textContent).toBe('履歴');
    expect(last.className).toBe('sb-stage-tab sb-stage-history current');
    expect(last.getAttribute('aria-current')).toBe('page');
    expect(last.previousElementSibling!.className).toBe('sb-stage-div');
    click(last);
    expect(onHistory).toHaveBeenCalledTimes(1);
  });

  it('center / compact（バーの中のピル）は見た目を変えずに残る', () => {
    mount(<ProcessSegment variant="center" ariaLabel="x" stages={STAGES} currentStage="new" onSelectStage={() => {}} onHistoryClick={() => {}} />);
    expect(host.querySelector('.sb-tool-capsule.sb-glass-center')).not.toBeNull();
    expect(host.querySelectorAll('.sb-glass-stage').length).toBe(5);
    expect(host.querySelector('.sb-stage-tabs')).toBeNull();
  });
});

describe('選んだタブを見える所まで寄せる', () => {
  it('stageTabScrollLeft: 見えていればそのまま・右に隠れていれば右端に・左に隠れていれば左端に寄せる', () => {
    expect(stageTabScrollLeft({ scrollLeft: 0, viewWidth: 300, tabLeft: 100, tabWidth: 80 })).toBe(0);
    expect(stageTabScrollLeft({ scrollLeft: 0, viewWidth: 300, tabLeft: 280, tabWidth: 80 })).toBe(72);
    expect(stageTabScrollLeft({ scrollLeft: 200, viewWidth: 300, tabLeft: 50, tabWidth: 80 })).toBe(38);
    expect(stageTabScrollLeft({ scrollLeft: 0, viewWidth: 0, tabLeft: 500, tabWidth: 80 })).toBe(0);
  });

  it('375px で後ろのタブを選ぶと、並びが横に送られる', () => {
    const index = (el: HTMLElement) => [...(el.parentElement?.children ?? [])].indexOf(el);
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) { return index(this) * 100; });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => 90);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (this: HTMLElement) { return this.tagName === 'NAV' ? 250 : 90; });
    function Host() {
      const [cur, setCur] = useState('new');
      return <ProcessSegment ariaLabel="x" stages={STAGES} currentStage={cur} onSelectStage={setCur} />;
    }
    mount(<Host />);
    const nav = host.querySelector('nav.sb-stage-tabs') as HTMLElement;
    expect(nav.scrollLeft).toBe(0);
    click(nav.querySelectorAll('button')[3]);
    expect(nav.scrollLeft).toBe(300 + 90 + 12 - 250);
  });
});

describe('useTopBarFit の既定 = 工程はいつもバーの下', () => {
  it('Provider の初期値は false のまま（自前のフックのアプリは変わらない）、バーの下の計測前は true', () => {
    expect(DEFAULT_TOP_BAR_FIT).toEqual({ pillWidthPx: null, processInRow2: false });
    expect(STAGES_BELOW_TOP_BAR_FIT).toEqual({ pillWidthPx: null, processInRow2: true });
  });

  const base = { rowContentWidth: 1100, toolsLeftExtraOffset: 0, toolsWidth: 200, centerWidth: 0, lastKnownCenterWidth: 300, processInRow2: false, phone: false };
  it('既定: 検索ピルは道具バーの残り幅（上限 520）、processInRow2 は常に true', () => {
    expect(resolveTopBarFit({ ...base, stagesInBar: false })).toEqual({ pillWidthPx: 520, processInRow2: true });
    expect(resolveTopBarFit({ ...base, rowContentWidth: 700, stagesInBar: false })).toEqual({ pillWidthPx: 476, processInRow2: true });
  });
  it('既定でも、まだ中央スロットに工程を流し込んでいる画面ではその幅を差し引く（重ならない）', () => {
    expect(resolveTopBarFit({ ...base, rowContentWidth: 1000, centerWidth: 300, stagesInBar: false })).toEqual({ pillWidthPx: 464, processInRow2: true });
  });
  it('stagesInBar: 今までどおり工程が第1行の間は工程の幅を差し引き、processInRow2 はそのまま', () => {
    expect(resolveTopBarFit({ ...base, rowContentWidth: 1000, stagesInBar: true })).toEqual({ pillWidthPx: 464, processInRow2: false });
    expect(resolveTopBarFit({ ...base, rowContentWidth: 1000, stagesInBar: true, processInRow2: true })).toEqual({ pillWidthPx: 520, processInRow2: true });
  });
  it('スマホ幅は 44px まで縮める', () => {
    expect(resolveTopBarFit({ ...base, rowContentWidth: 343, toolsWidth: 180, stagesInBar: false, phone: true })).toEqual({ pillWidthPx: 139, processInRow2: true });
  });

  function Probe({ options, onFit }: { options?: TopBarFitOptions | boolean; onFit: (f: TopBarFit) => void }) {
    const set = (v: TopBarFit | ((p: TopBarFit) => TopBarFit)) => { if (typeof v !== 'function') onFit(v); };
    const { rowRef, toolsSlotRef, centerSlotRef } = useTopBarFit(set, options);
    return <div ref={rowRef}><div ref={toolsSlotRef} /><div ref={centerSlotRef} /></div>;
  }
  it('計測前に書き込む値: 既定はバーの下、stagesInBar は第1行、真偽値の第 2 引数（noProcess）は既定扱い', () => {
    const fits: TopBarFit[] = [];
    mount(<Probe onFit={(f) => fits.push(f)} />);
    expect(fits.at(-1)).toEqual(STAGES_BELOW_TOP_BAR_FIT);
    act(() => root.unmount()); root = createRoot(host);
    mount(<Probe options={{ stagesInBar: true }} onFit={(f) => fits.push(f)} />);
    expect(fits.at(-1)).toEqual(DEFAULT_TOP_BAR_FIT);
    act(() => root.unmount()); root = createRoot(host);
    mount(<Probe options onFit={(f) => fits.push(f)} />);
    expect(fits.at(-1)).toEqual(STAGES_BELOW_TOP_BAR_FIT);
  });
});

describe('FloatingGlassDock: 畳んでもタブの行はバーの下に追従', () => {
  const dock = (extra: Partial<Parameters<typeof FloatingGlassDock>[0]> = {}) => (
    <FloatingGlassDock visible tools={[]} toolsAriaLabel="道具" processAriaLabel="受注の状態" stages={STAGES}
      currentStage="new" onSelectStage={() => {}} onHistoryClick={() => {}} historyLabel="履歴" {...extra} />
  );
  // パッケージの useTopBarFit（既定）を使うアプリと同じ状態: processInRow2=true。
  function Below({ children }: { children: ReactNode }) {
    const { setTopBarFit } = useChrome();
    return <><button type="button" id="below" onClick={() => setTopBarFit(STAGES_BELOW_TOP_BAR_FIT)}>below</button>{children}</>;
  }
  const strip = () => document.body.querySelector('.sb-glass-float.gf-tabs.is-visible .sm-stage-strip');

  it('stagesPlacement="below": 右カプセルにピルを出さず、バーの下の帯にタブの行（履歴も同じ並び）', () => {
    mount(<ChromeProvider>{dock({ stagesPlacement: 'below' })}</ChromeProvider>);
    expect([...strip()!.querySelectorAll('button.sb-stage-tab')].map((t) => t.textContent)).toEqual(['新規', '出荷待ち', '出荷済み', 'エラー3', '履歴']);
    expect(document.body.querySelector('.gf-right .sb-glass-stage')).toBeNull();
  });
  it('省略時は processInRow2 が true でも今までどおり右カプセルのピル（版を上げただけで帯が列見出しに重ならない）', () => {
    mount(<ChromeProvider><Below>{dock()}</Below></ChromeProvider>);
    click(host.querySelector('#below'));
    expect(document.body.querySelector('.gf-tabs')).toBeNull();
    expect(document.body.querySelectorAll('.gf-right .sb-glass-stage').length).toBe(5);
    act(() => root.unmount()); root = createRoot(host); document.body.innerHTML = ''; document.body.appendChild(host);
    mount(<ChromeProvider>{dock()}</ChromeProvider>);
    expect(document.body.querySelector('.gf-tabs')).toBeNull();
    expect(document.body.querySelectorAll('.gf-right .sb-glass-stage').length).toBe(5);
  });
  it('帯が出ている間だけ --sb-dock-bottom に帯の下端を書き、畳みを戻す・外すと消す（既定 56px の CSS に戻る）', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) { return this.classList.contains('gf-tabs') ? 52 : 0; });
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return this.classList.contains('gf-tabs') ? 40 : 0; });
    vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(function (this: HTMLElement) { return this.parentElement; });
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return { top: this.classList.contains('sb-glass-layer') ? 12 : 0 } as DOMRect;
    });
    const rootVar = () => document.documentElement.style.getPropertyValue(DOCK_BOTTOM_VAR);
    function Host() {
      const [visible, setVisible] = useState(true);
      return <><button type="button" id="toggle" onClick={() => setVisible((v) => !v)}>t</button>{dock({ stagesPlacement: 'below', visible })}</>;
    }
    mount(<ChromeProvider><Host /></ChromeProvider>);
    expect(rootVar()).toBe('104px');
    click(host.querySelector('#toggle'));
    expect(rootVar()).toBe('');
    click(host.querySelector('#toggle'));
    expect(rootVar()).toBe('104px');
    act(() => root.unmount()); root = createRoot(host);
    expect(rootVar()).toBe('');
    // 帯の無い形（bar）では書かない。
    mount(<ChromeProvider>{dock()}</ChromeProvider>);
    expect(rootVar()).toBe('');
  });
  it('stickyTopBelowDock: 帯の下端 + 8px（帯が無い時は今までと同じ 64px）', () => {
    expect(stickyTopBelowDock()).toBe('calc(var(--sb-dock-bottom, 56px) + 8px)');
    expect(stickyTopBelowDock(12)).toBe('calc(var(--sb-dock-bottom, 56px) + 12px)');
    expect(DOCK_BOTTOM_DEFAULT_PX + 8).toBe(64);
  });
  it('工程が無く processTrailing（期間の選択）だけなら、バーの下でも右カプセルに残す。showProcess={false} は何も出さない', () => {
    mount(<ChromeProvider>{dock({ stagesPlacement: 'below', stages: [], processTrailing: <span id="period">今月</span> })}</ChromeProvider>);
    expect(document.body.querySelector('.gf-tabs')).toBeNull();
    expect(document.body.querySelector('.gf-right #period')).not.toBeNull();
    act(() => root.unmount()); root = createRoot(host); document.body.innerHTML = ''; document.body.appendChild(host);
    mount(<ChromeProvider>{dock({ stagesPlacement: 'below', showProcess: false })}</ChromeProvider>);
    expect(document.body.querySelector('.gf-tabs')).toBeNull();
  });
});
