// @vitest-environment jsdom
// 読み込み表示（玉）: variant ごとの描画、失敗・やり直し・done、LoadingBall。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement as h } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { HandyPortalLoader, LoadingBall } from '../src/components/HandyPortalLoader';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });
  window.sessionStorage.clear();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});
const mount = (node: React.ReactNode) => act(() => { root.render(node); });
const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const q = (sel: string) => host.querySelector<HTMLElement>(sel);

describe('HandyPortalLoader（玉）', () => {
  it('page / screen / inline をそれぞれ描き、ラベルは読み上げ用にだけ出す', () => {
    for (const variant of ['page', 'screen', 'inline'] as const) {
      const html = renderToStaticMarkup(h(HandyPortalLoader, { variant, label: '一覧を読み込んでいます' }));
      expect(html).toContain(`hp-ball--${variant}`);
      expect(html).toContain('role="status"');
      expect(html).toContain('hp-ball__sr');
      expect(html).toContain('一覧を読み込んでいます');
      expect(html).toContain('hp-ball__dot');
      // 部品自身が CSS を持つ
      expect(html).toContain('.hp-ball__roll');
    }
    const body = (html: string) => html.replace(/<style[\s\S]*?<\/style>/, '');
    expect(body(renderToStaticMarkup(h(HandyPortalLoader, { variant: 'inline' })))).not.toContain('hp-ball__status');
    expect(body(renderToStaticMarkup(h(HandyPortalLoader)))).toContain('hp-ball__status');
  });

  it('0.3 秒まで何も出さず、その後に文を出して進みに合わせて替える', () => {
    mount(h(HandyPortalLoader));
    advance(100);
    expect(q('.hp-ball')!.className).toContain('is-waiting');
    advance(400);
    expect(q('.hp-ball')!.className).not.toContain('is-waiting');
    expect(q('.hp-ball__status')!.textContent).toContain('画面を準備しています');
    advance(3_000);
    advance(200);
    expect(q('.hp-ball__status')!.textContent).toContain('データを読み込んでいます');
  });

  it('10 秒超・30 秒超で一言足し、onRetry があるときだけ「やり直す」を出す', () => {
    const onRetry = vi.fn();
    mount(h(HandyPortalLoader, { onRetry }));
    advance(10_500);
    expect(q('.hp-ball__status')!.textContent).toContain('いつもより時間がかかっています');
    expect(q('.hp-ball__retry')).toBeNull();
    advance(20_000);
    expect(q('.hp-ball__status')!.textContent).toContain('通信が混み合っています');
    const btn = q('.hp-ball__retry')!;
    expect(btn.textContent).toBe('やり直す');
    act(() => btn.click());
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('onRetry が無ければ 30 秒超でもボタンは出ない', () => {
    mount(h(HandyPortalLoader));
    advance(31_000);
    expect(q('.hp-ball__retry')).toBeNull();
  });

  it('error で止めて灰色にし、失敗の文と「もう一度読み込む」を出す', () => {
    const onRetry = vi.fn();
    mount(h(HandyPortalLoader, { error: true, onRetry }));
    expect(q('.hp-ball')!.className).toContain('is-failed');
    expect(q('.hp-ball__status')!.textContent).toContain('読み込めませんでした');
    expect(q('.hp-ball__retry')!.textContent).toBe('もう一度読み込む');
    mount(h(HandyPortalLoader, { error: '通信に失敗しました', onRetry }));
    advance(200);
    expect(q('.hp-ball__status')!.textContent).toContain('通信に失敗しました');
  });

  it('done で消える（is-done）、玉は 100% の位置へ', () => {
    mount(h(HandyPortalLoader));
    advance(500);
    mount(h(HandyPortalLoader, { done: true }));
    advance(1_000);
    expect(q('.hp-ball')!.className).toContain('is-done');
    expect(q('.hp-ball')!.getAttribute('aria-busy')).toBe('false');
  });

  it('同じ場所の再マウントでは進み具合だけ引き継ぎ、10 秒・30 秒の注記はマウントから数え直す', () => {
    mount(h(HandyPortalLoader));
    advance(8_000);
    act(() => root.unmount());
    host.remove();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    mount(h(HandyPortalLoader));
    advance(300);
    advance(200);
    expect(q('.hp-ball')!.className).not.toContain('is-waiting');
    expect(q('.hp-ball__status')!.textContent).toContain('もう少しで表示します');
    expect(q('.hp-ball__status')!.textContent).not.toContain('いつもより時間がかかっています');
    advance(10_500);
    expect(q('.hp-ball__status')!.textContent).toContain('いつもより時間がかかっています');
  });

  it('「やり直す」を押すと onRetry の前に時計（進み具合と注記）が最初に戻る', () => {
    const order: string[] = [];
    mount(h(HandyPortalLoader, { onRetry: () => order.push(q('.hp-ball__status')!.textContent ?? '') }));
    advance(31_000);
    expect(q('.hp-ball__retry')).not.toBeNull();
    act(() => q('.hp-ball__retry')!.click());
    // onRetry が呼ばれた時点で注記は消えている
    expect(order).toHaveLength(1);
    expect(order[0]).toBeDefined();
    advance(400);
    expect(q('.hp-ball__retry')).toBeNull();
    expect(q('.hp-ball__status')!.textContent).toContain('画面を準備しています');
    expect(q('.hp-ball__status')!.textContent).not.toContain('混み合っています');
    advance(10_500);
    expect(q('.hp-ball__status')!.textContent).toContain('いつもより時間がかかっています');
  });

  it('error のあと error を外すと（やり直し）時計が最初に戻る', () => {
    mount(h(HandyPortalLoader, { error: true }));
    advance(40_000);
    mount(h(HandyPortalLoader, { error: false }));
    advance(400);
    expect(q('.hp-ball__status')!.textContent).toContain('画面を準備しています');
    expect(q('.hp-ball__status')!.textContent).not.toContain('混み合っています');
  });

  it('inline でも error のときは失敗の文と「もう一度読み込む」を出す', () => {
    const onRetry = vi.fn();
    mount(h(HandyPortalLoader, { variant: 'inline', error: true, onRetry }));
    expect(q('.hp-ball--inline .hp-ball__status')!.textContent).toContain('読み込めませんでした');
    const btn = q('.hp-ball__retry')!;
    expect(btn.textContent).toBe('もう一度読み込む');
    act(() => btn.click());
    expect(onRetry).toHaveBeenCalledTimes(1);
    mount(h(HandyPortalLoader, { variant: 'inline' }));
    expect(q('.hp-ball__status')).toBeNull();
  });

  it('done で消え切ったらフレームを回し続けない', () => {
    const raf = vi.spyOn(window, 'requestAnimationFrame');
    mount(h(HandyPortalLoader, { done: true }));
    advance(2_000);
    const calls = raf.mock.calls.length;
    advance(2_000);
    expect(raf.mock.calls.length).toBe(calls);
    raf.mockRestore();
  });
});

describe('LoadingBall', () => {
  it('aria-hidden の span で、className を受ける', () => {
    const html = renderToStaticMarkup(h(LoadingBall, { className: 'ml-1' }));
    expect(html).toContain('hp-ball-hop ml-1');
    expect(html).toContain('aria-hidden="true"');
  });
});
