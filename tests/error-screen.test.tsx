// @vitest-environment jsdom
// エラーの画面（404・403・そのほか）: 言葉・連絡のメール・動きを止める条件。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { ErrorScreen, FallingDigits, adminContact, contactHref, supportContact } from '../src/components/error-screen/index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const context = { app: 'Smologi Factory', screen: 'https://factory.smologi.com/', name: '山田 & 花子' };
const home = { label: 'ホームへ戻る', href: '/' };
const html = (node: ReactNode) => {
  const box = document.createElement('div');
  box.innerHTML = renderToStaticMarkup(node);
  return box;
};

describe('ErrorScreen の言葉', () => {
  it.each([
    ['404', '404 Not Found', 'ページが見つかりません', 'アドレスが変わったか、なくなった画面かもしれません。'],
    ['403', '403 Forbidden', 'この画面を見る権限がありません', '使うには、会社の管理者に権限を付けてもらってください。'],
    ['error', '500 Error', 'うまく表示できませんでした', '少し待ってから、もう一度お試しください。続くときはご連絡ください。'],
  ] as const)('%s', (kind, code, title, body) => {
    const box = html(<ErrorScreen kind={kind} />);
    expect(box.textContent).toContain(code);
    expect(box.querySelector('h1')?.textContent).toBe(title);
    expect(box.textContent).toContain(body);
    expect(box.querySelector('canvas')?.getAttribute('role')).toBe('img');
    expect(box.querySelector('canvas')?.getAttribute('aria-label')).toBeTruthy();
  });
  it('見出しと説明は差し替えられる', () => {
    const box = html(<ErrorScreen kind="403" title="別の見出し" body="別の説明" />);
    expect(box.querySelector('h1')?.textContent).toBe('別の見出し');
    expect(box.textContent).toContain('別の説明');
  });
});

describe('ボタンと連絡先', () => {
  const mainLabels = (box: HTMLElement) => [...box.querySelectorAll('.sm-btn-primary')].map((el) => el.textContent);
  it('403 は連絡が主、404 は戻るが主。主は 1 つだけ', () => {
    const forbidden = html(<ErrorScreen kind="403" secondary={{ label: 'ポータルへ戻る', href: '/' }} contact={adminContact(['a@example.co.jp'], context)} />);
    expect(mainLabels(forbidden)).toEqual(['管理者に連絡する']);
    expect(forbidden.textContent).toContain('メールが開かないときの宛先: a@example.co.jp');
    const missing = html(<ErrorScreen kind="404" primary={home} contact={supportContact('desk@example.com', '404', context)} />);
    expect(mainLabels(missing)).toEqual(['ホームへ戻る']);
    expect(missing.querySelector('a[href^="mailto:"]')?.textContent).toBe('スモロジの窓口に連絡する');
  });
  it('403 でも primary があればそれが主で、連絡は小さいリンク（ログイン前の窓口など）', () => {
    const box = html(<ErrorScreen kind="403" primary={{ label: 'ログインする', href: '/login' }} contact={supportContact('desk@example.com', '403', context)} />);
    expect(mainLabels(box)).toEqual(['ログインする']);
    expect(box.querySelector('a[href^="mailto:"]')?.className).toContain('sm-error-link');
  });
  it('宛先が無ければ連絡は出さず、残ったボタンが主になる', () => {
    expect(adminContact([], context)).toBeUndefined();
    for (const empty of [undefined, null, '', '  ']) expect(supportContact(empty, '404', context)).toBeUndefined();
    const box = html(<ErrorScreen kind="403" secondary={{ label: 'ポータルへ戻る', href: '/' }} contact={adminContact([], context)} />);
    expect(box.innerHTML).not.toContain('mailto:');
    expect(box.textContent).not.toContain('宛先');
    expect(mainLabels(box)).toEqual(['ポータルへ戻る']);
  });
  it('件名と本文は記号も改行もそのまま届く形にする', () => {
    const href = contactHref(adminContact(['a@example.co.jp', 'b+x@example.co.jp'], context)!);
    expect(href.startsWith('mailto:a@example.co.jp,b%2Bx@example.co.jp?subject=')).toBe(true);
    const query = new URLSearchParams(href.split('?')[1]);
    expect(query.get('subject')).toBe('Smologi Factory を使えるようにしてください');
    expect(query.get('body')).toBe('アプリ: Smologi Factory\r\n開こうとした画面: https://factory.smologi.com/\r\n名前: 山田 & 花子\r\n');
    expect(href).not.toMatch(/[\s"<>]/);
  });
  it('宛先に ? や & を混ぜても、件名や別の宛先は足せない', () => {
    const href = contactHref({ label: '', email: 'a@example.com?bcc=x@example.com&cc=y', subject: 's', body: 'b' });
    expect(href.split('?')).toHaveLength(2);
    expect([...new URLSearchParams(href.split('?')[1]).keys()]).toEqual(['subject', 'body']);
  });
  it('そのほかのエラーは件名が変わり、名前が分からなければ書かない', () => {
    const contact = supportContact('desk@example.com', 'error', { ...context, name: null })!;
    expect(contact.subject).toBe('画面が表示できません');
    expect(contact.body).not.toContain('名前');
  });
});

describe('FallingDigits の動き', () => {
  let host: HTMLDivElement;
  let root: Root;
  let reduced = false;
  let resized: () => void = () => {};
  const disconnect = vi.fn();
  const raf = vi.fn((_: FrameRequestCallback) => 7);
  const cancel = vi.fn();
  const fillRect = vi.fn();
  // jsdom には canvas が無いので、全面が塗られた文字として読める偽物を渡す。
  const context2d = {
    measureText: () => ({ width: 40 }),
    getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4).fill(255) }),
    fillRect, setTransform() {}, clearRect() {}, fillText() {}, save() {}, restore() {}, translate() {}, rotate() {}, beginPath() {}, arc() {}, fill() {},
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.clearAllMocks();
    vi.stubGlobal('requestAnimationFrame', raf);
    vi.stubGlobal('cancelAnimationFrame', cancel);
    vi.stubGlobal('matchMedia', () => ({ matches: reduced, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { resized = cb; } observe() { resized(); } disconnect = disconnect; });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context2d as never);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 600, 300));
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
  });
  afterEach(() => {
    host.remove();
    reduced = false;
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const start = () => {
    act(() => root.render(<FallingDigits text="404" />));
    act(() => { vi.advanceTimersByTime(200); });
  };

  it('ふつうの設定ではコマ送りを始め、外したら止める', () => {
    start();
    expect(raf).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
    expect(cancel).toHaveBeenLastCalledWith(7);
    expect(disconnect).toHaveBeenCalled();
  });
  it('動きを減らす設定では絵を 1 回描くだけで、触っても押しても始めない', () => {
    reduced = true;
    start();
    expect(fillRect).toHaveBeenCalled();
    const canvas = host.querySelector('canvas')!;
    act(() => {
      canvas.dispatchEvent(new MouseEvent('pointermove', { bubbles: true }));
      canvas.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(raf).not.toHaveBeenCalled();
    act(() => root.unmount());
  });
  it('canvas が使えなくても落ちない', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    start();
    expect(raf).not.toHaveBeenCalled();
    act(() => root.unmount());
  });
});
