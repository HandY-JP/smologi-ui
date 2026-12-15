// @vitest-environment jsdom
// v0.40.0: スクロールで塗られるワードマーク（ScrollWordmark・WordmarkFoot）。smologi-mobile の同名部品と同じ動きであることを確かめる。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement as h, useRef, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ScrollWordmark, scrollWordmarkProgress } from '../src/components/ScrollWordmark';
import { WordmarkFoot } from '../src/components/WordmarkFoot';
import * as pkg from '../src/index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
let reduced = false;
let rafQueue: FrameRequestCallback[] = [];
const mount = (node: ReactNode) => act(() => { root.render(node); });
const flushRaf = () => act(() => { const q = rafQueue; rafQueue = []; q.forEach((cb) => cb(0)); });
const rectAt = (top: number, height: number, bottom = top + height) =>
  ({ top, height, bottom, left: 0, right: 0, width: 0, x: 0, y: top, toJSON() {} }) as DOMRect;

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  reduced = false;
  rafQueue = [];
  window.matchMedia = ((query: string) => ({
    matches: query.includes('prefers-reduced-motion') ? reduced : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { rafQueue.push(cb); return rafQueue.length; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const SRC = (rel: string) => path.join(process.cwd(), 'src', rel);
const wordmark = () => host.querySelector<HTMLElement>('.scroll-wordmark')!;

describe('scrollWordmarkProgress', () => {
  it('(枠の下端 − 上端) ÷ (高さ + 120) を 0〜100 に収める', () => {
    expect(scrollWordmarkProgress(900, 180, 800)).toBe(0); // まだ画面の下
    expect(scrollWordmarkProgress(800, 180, 800)).toBe(0);
    expect(scrollWordmarkProgress(650, 180, 800)).toBe(50);
    expect(scrollWordmarkProgress(500, 180, 800)).toBe(100);
    expect(scrollWordmarkProgress(100, 180, 800)).toBe(100);
  });
});

describe('ScrollWordmark', () => {
  it('既定は「Smologi」＋青い点を輪郭と塗りの 2 枚で描き、飾りとして読み上げない', () => {
    const html = renderToStaticMarkup(h(ScrollWordmark));
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('class="scroll-wordmark"');
    expect(html.match(/Smologi<b>\.<\/b>/g)).toHaveLength(2);
    expect(html).toContain('scroll-wordmark-outline');
    expect(html).toContain('scroll-wordmark-fill');
    // サーバーでは --wp を付けない（= 0%。表示後に合わせる）
    expect(html).not.toContain('--wp');
  });

  it('text・dot・className を反映する（書体のクラスは外側に付く）', () => {
    const html = renderToStaticMarkup(h(ScrollWordmark, { text: 'B2B', dot: false, className: 'font-x' }));
    expect(html).toContain('class="scroll-wordmark font-x"');
    expect(html).toContain('>B2B</span>');
    expect(html).not.toContain('<b>');
  });

  it('window のスクロールで --wp が進む（requestAnimationFrame で 1 回にまとめる）', () => {
    let top = 900;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => rectAt(top, 180));
    mount(h(ScrollWordmark));
    expect(wordmark().style.getPropertyValue('--wp')).toBe('0%');
    top = 650;
    act(() => { window.dispatchEvent(new Event('scroll')); window.dispatchEvent(new Event('scroll')); });
    expect(rafQueue).toHaveLength(1);
    flushRaf();
    expect(wordmark().style.getPropertyValue('--wp')).toBe('50%');
    top = 300;
    act(() => { window.dispatchEvent(new Event('resize')); });
    flushRaf();
    expect(wordmark().style.getPropertyValue('--wp')).toBe('100%');
  });

  it('一番近いスクロールする祖先の下端を見て、そのスクロールを聞く', () => {
    const scroller = document.createElement('div');
    scroller.style.overflowY = 'auto';
    host.appendChild(scroller);
    const inner = createRoot(scroller);
    let top = 500;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this === scroller ? rectAt(0, 400) : rectAt(top, 180);
    });
    act(() => { inner.render(h(ScrollWordmark)); });
    const el = scroller.querySelector<HTMLElement>('.scroll-wordmark')!;
    expect(el.style.getPropertyValue('--wp')).toBe('0%'); // 枠の下端 400 より下
    top = 250;
    act(() => { scroller.dispatchEvent(new Event('scroll')); });
    flushRaf();
    expect(el.style.getPropertyValue('--wp')).toBe('50%');
    act(() => inner.unmount());
  });

  it('scrollSelector / scrollRef で枠を指定できる', () => {
    function WithRef() {
      const ref = useRef<HTMLDivElement>(null);
      return h('div', { ref, 'data-box': '' }, h('div', { 'data-outer': '' }, h(ScrollWordmark, { scrollRef: ref })));
    }
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.hasAttribute('data-box') || this.hasAttribute('data-outer') ? rectAt(0, 300) : rectAt(150, 180);
    });
    mount(h(WithRef));
    expect(wordmark().style.getPropertyValue('--wp')).toBe('50%'); // (300 − 150) ÷ 300
    act(() => root.unmount());
    root = createRoot(host);
    mount(h('div', { 'data-outer': '' }, h(ScrollWordmark, { scrollSelector: '[data-outer]' })));
    expect(wordmark().style.getPropertyValue('--wp')).toBe('50%');
  });

  it('モーション低減設定では最初から全部塗り、スクロールを聞かない', () => {
    reduced = true;
    const add = vi.spyOn(window, 'addEventListener');
    mount(h(ScrollWordmark));
    expect(wordmark().style.getPropertyValue('--wp')).toBe('100%');
    expect(add.mock.calls.some(([type]) => type === 'scroll')).toBe(false);
  });

  it('外したら scroll / resize の聞き取りを外す', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    mount(h(ScrollWordmark));
    act(() => root.unmount());
    root = createRoot(host);
    const types = remove.mock.calls.map(([type]) => type);
    expect(types).toContain('scroll');
    expect(types).toContain('resize');
  });
});

describe('WordmarkFoot', () => {
  it('tone で台のクラスが変わる（既定 dark）', () => {
    expect(renderToStaticMarkup(h(WordmarkFoot))).toContain('class="wordmark-foot wordmark-foot-dark"');
    expect(renderToStaticMarkup(h(WordmarkFoot, { tone: 'canvas' }))).toContain('class="wordmark-foot wordmark-foot-canvas"');
  });

  it('bleedX / bleedBottom は CSS 変数で渡し、無ければ style を付けない', () => {
    expect(renderToStaticMarkup(h(WordmarkFoot))).not.toContain('style=');
    const html = renderToStaticMarkup(h(WordmarkFoot, { bleedX: '1.5rem', bleedBottom: 'var(--tabbar-space)' }));
    expect(html).toContain('--wordmark-foot-x:1.5rem');
    expect(html).toContain('--wordmark-foot-bottom:var(--tabbar-space)');
  });

  it('caption / captionEnd で小さな行を出し、children はその後ろ', () => {
    const html = renderToStaticMarkup(
      h(WordmarkFoot, { caption: 'Smologi Seller', captionEnd: '12:30 更新' }, h('p', null, 'extra')),
    );
    expect(html).toContain('<div class="wordmark-foot-caption"><span>Smologi Seller</span><span class="wordmark-foot-caption-end">12:30 更新</span></div><p>extra</p>');
    expect(renderToStaticMarkup(h(WordmarkFoot))).not.toContain('wordmark-foot-caption');
  });

  it('text・dot・className・wordmarkClassName を渡す', () => {
    const html = renderToStaticMarkup(
      h(WordmarkFoot, { text: 'Seller', dot: false, className: 'font-var', wordmarkClassName: 'wm' }),
    );
    expect(html).toContain('class="wordmark-foot wordmark-foot-dark font-var"');
    expect(html).toContain('class="scroll-wordmark wm"');
    expect(html).toContain('>Seller</span>');
    expect(html).not.toContain('<b>');
  });
});

describe('公開と CSS', () => {
  it('メインの index から書き出す', () => {
    expect(pkg.ScrollWordmark).toBe(ScrollWordmark);
    expect(pkg.WordmarkFoot).toBe(WordmarkFoot);
    expect(pkg.scrollWordmarkProgress).toBe(scrollWordmarkProgress);
  });

  it('ScrollWordmark はクライアント部品、WordmarkFoot はフックなし（サーバーでも描ける）', () => {
    const sw = readFileSync(SRC('components/ScrollWordmark.tsx'), 'utf8');
    const wf = readFileSync(SRC('components/WordmarkFoot.tsx'), 'utf8');
    expect(sw.split('\n', 1)[0]).toBe("'use client';");
    expect(sw).not.toMatch(/next\/font/);
    expect(wf).not.toMatch(/\buse[A-Z]\w*\(/);
  });

  it('wordmark.css: 書体は変数・台の色は --wordmark-foot-bg・点はブランドの青・低減設定で動きを止める', () => {
    const css = readFileSync(SRC('styles/wordmark.css'), 'utf8');
    expect(css).toMatch(/:where\(\.scroll-wordmark\)\s*\{\s*font-family:\s*var\(--wordmark-font\)/);
    expect(css).toContain('background-color: rgb(var(--wordmark-foot-bg, 31 28 26))');
    expect(css).toContain('--brand-dot: 23 105 255');
    expect(css).toContain('clip-path: inset(-1em calc(100% - var(--wp, 0%)) -1em 0)');
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.scroll-wordmark-fill\s*\{\s*transition: none/);
    // アプリ固有の変数を持ち込まない
    expect(css).not.toMatch(/--tabbar-space|--seller-top-bg/);
    const components = readFileSync(SRC('styles/components.css'), 'utf8');
    expect(components).toContain("@import './wordmark.css';");
    expect(components).not.toMatch(/\.scroll-wordmark\s*\{/);
  });
});
