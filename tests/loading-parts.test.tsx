// @vitest-environment jsdom
// 読み込みの共通部品: InlineLoading / BusyLabel / LoadError / 骨組み / LoadingBall size。
import { describe, expect, it, vi } from 'vitest';
import { act, createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { getBusyAvailableWidth, BusyLabel, CardSkeleton, InlineLoading, ListSkeleton, LoadError, LOADING_TEXT, LoadingBall, Skeleton, SkeletonBox } from '../src/index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const body = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, '');

describe('読み込みの共通部品', () => {
  it('LOADING_TEXT と InlineLoading', () => {
    expect(LOADING_TEXT).toBe('読み込み中…');
    const html = body(renderToStaticMarkup(h(InlineLoading, { className: 'mt-2' })));
    expect(html).toContain('role="status"');
    expect(html).toContain('読み込み中…');
    expect(html).toContain('hp-ball-hop');
    expect(html).toContain('mt-2');
    expect(body(renderToStaticMarkup(h(InlineLoading, { label: '取得中…', size: 'md' })))).toContain('hp-ball-hop--md');
  });

  it('LoadingBall: sm が既定、md は大きい', () => {
    expect(body(renderToStaticMarkup(h(LoadingBall)))).not.toContain('--md');
    expect(body(renderToStaticMarkup(h(LoadingBall, { size: 'md', className: 'mr-1' })))).toContain('hp-ball-hop hp-ball-hop--md mr-1');
  });

  it('BusyLabel: busy でないときは children だけ（DOM は包む前と同じ）', () => {
    const idle = renderToStaticMarkup(h(BusyLabel, { busy: false, busyText: '取り込み中…' }, '保存'));
    expect(idle).toBe('保存');
  });

  it('BusyLabel: busy のとき children を hidden で残して幅を保ち、玉＋文を重ねる（読み込み用の層は絶対配置）', () => {
    const html = body(renderToStaticMarkup(h(BusyLabel, { busy: true, busyText: '保存中…' }, '保存')));
    expect(html).toContain('class="hp-busy__hold" data-hold="hidden" aria-hidden="true">保存');
    expect(html).toContain('hp-busy__layer');
    expect(html).toContain('hp-ball-hop');
    expect(html).toContain('<span>保存中…</span>');
    expect(html).not.toContain('role="status"');
    // 文が無いときは玉だけ。children は読み上げに残す（hidden / aria-hidden にしない）
    const ballOnly = body(renderToStaticMarkup(h(BusyLabel, { busy: true }, '送信')));
    expect(ballOnly).toContain('data-hold="clear"');
    expect(ballOnly).not.toContain('aria-hidden="true">送信');
  });

  it('BusyLabel: 文が普段の幅に収まらないときは玉だけにして、文は sr-only に残す', () => {
    const spy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const w = this.classList.contains('hp-busy__run') ? 90 : this.classList.contains('hp-busy') ? 24 : 0;
      return { width: w, height: 20, top: 0, left: 0, right: w, bottom: 20, x: 0, y: 0, toJSON() {} } as DOMRect;
    });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    act(() => root.render(h(BusyLabel, { busy: true, busyText: '取り込み中…' }, 'はい')));
    expect(host.querySelector('.hp-busy__sr')!.textContent).toBe('取り込み中…');
    expect(host.querySelector('.hp-busy__run')!.textContent).toBe('');
    act(() => root.unmount());
    spy.mockRestore();
    // 収まるときは文を出す
    const spy2 = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const w = this.classList.contains('hp-busy__run') ? 50 : this.classList.contains('hp-busy') ? 100 : 0;
      return { width: w, height: 20, top: 0, left: 0, right: w, bottom: 20, x: 0, y: 0, toJSON() {} } as DOMRect;
    });
    const root2 = createRoot(host);
    act(() => root2.render(h(BusyLabel, { busy: true, busyText: '保存中…' }, '保存する内容')));
    expect(host.querySelector('.hp-busy__sr')).toBeNull();
    expect(host.querySelector('.hp-busy__run')!.textContent).toBe('保存中…');
    act(() => root2.unmount());
    spy2.mockRestore();
    host.remove();
  });

  it('getBusyAvailableWidth: 中央寄せのときだけ親の空きを足す', () => {
    // 幅いっぱいのボタンの中で wrapper だけが中央（ログインの「次へ」）
    expect(getBusyAvailableWidth(24, 172, 172)).toBe(368);
    // min-width つき（左右 40 ずつ空き）
    expect(getBusyAvailableWidth(30, 40, 40)).toBe(110);
    // 内容ぴったり
    expect(getBusyAvailableWidth(24, 0, 0)).toBe(24);
    // 左寄せ・右寄せ・他の子と並ぶ（アイコン）: wrapper の幅のまま
    expect(getBusyAvailableWidth(24, 0, 344)).toBe(24);
    expect(getBusyAvailableWidth(24, 344, 0)).toBe(24);
    expect(getBusyAvailableWidth(24, 30, 90)).toBe(24);
    // 誤差 1.5px までは中央扱い、負の値は 0
    expect(getBusyAvailableWidth(24, 10, 11)).toBe(24 + 20);
    expect(getBusyAvailableWidth(24, -3, -3)).toBe(24);
  });

  it('LoadingBall lg', () => {
    expect(body(renderToStaticMarkup(h(LoadingBall, { size: 'lg' })))).toContain('hp-ball-hop hp-ball-hop--lg');
  });

  it('LoadError: 既定の文、onRetry があるときだけ「もう一度読み込む」', () => {
    expect(body(renderToStaticMarkup(h(LoadError)))).toContain('読み込めませんでした');
    expect(body(renderToStaticMarkup(h(LoadError)))).not.toContain('button');
    const host = document.createElement('div');
    document.body.appendChild(host);
    const onRetry = vi.fn();
    const root = createRoot(host);
    act(() => root.render(h(LoadError, { message: '失敗', onRetry })));
    const btn = host.querySelector('button')!;
    expect(btn.textContent).toBe('もう一度読み込む');
    act(() => btn.click());
    expect(onRetry).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
    host.remove();
  });

  it('SkeletonBox / Skeleton（既存名）/ CardSkeleton / ListSkeleton', () => {
    expect(body(renderToStaticMarkup(h(SkeletonBox, { className: 'h-4 w-24' })))).toContain('hp-bone h-4 w-24');
    expect(body(renderToStaticMarkup(h(Skeleton, { tone: 'subtle' })))).toContain('data-tone="subtle"');
    const card = body(renderToStaticMarkup(h(CardSkeleton, { lines: 4 })));
    expect((card.match(/hp-bone"/g) ?? []).length).toBe(4);
    const list = body(renderToStaticMarkup(h(ListSkeleton, { rows: 3, columns: ['30%', '4rem'], showHeader: true, thumb: true })));
    expect((list.match(/class="hp-bone-row"/g) ?? []).length).toBe(3);
    expect(list).toContain('hp-bone-head');
    expect(list).toContain('data-thumb');
    expect(list).toContain('grid-template-columns:22px minmax(0, 30%) minmax(0, 4rem)');
    expect((body(renderToStaticMarkup(h(ListSkeleton)))).match(/class="hp-bone-row"/g)).toHaveLength(5);
  });
});
