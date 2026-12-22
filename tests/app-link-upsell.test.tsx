// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, type ReactNode } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import {
  AppLinkFlow, AppLinkHintLine, AppLinkStartModal, AppLinkUpsellCard, useAppLinkHintDismissed,
} from '../src/index';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
const mount = (node: ReactNode) => act(() => { root.render(node); });
const byText = (selector: string, text: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(selector)).find((el) => el.textContent?.trim() === text);
const click = (el: HTMLElement | undefined) => act(() => { el!.click(); });

beforeEach(() => {
  window.localStorage.clear();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
});

describe('AppLinkFlow', () => {
  const tones = () => Array.from(host.querySelectorAll<HTMLElement>('[data-tone]')).map((el) => `${el.firstChild?.textContent}:${el.dataset.tone}`);
  it('自分の側が塗り・相手が点線・Amazon は無彩。読み上げ用の文がある', () => {
    mount(<AppLinkFlow self="seller" />);
    expect(tones()).toEqual(['Amazon:plain', 'Seller:self', 'スモロジ:other']);
    expect(host.querySelector('[role="img"]')?.getAttribute('aria-label')).toContain('在庫数・原価・送料');
    mount(<AppLinkFlow self="smologi" />);
    expect(tones()).toEqual(['Amazon:plain', 'Seller:other', 'スモロジ:self']);
  });
});

describe('AppLinkUpsellCard', () => {
  const base = { badge: 'スモロジ', title: '見出し', self: 'seller', points: ['一', '二', '三'], primaryLabel: '始め方を見る' } as const;
  it('できることを並べ、ボタンで onPrimary。secondary・footnote は無ければ出さない', () => {
    const onPrimary = vi.fn();
    mount(<AppLinkUpsellCard {...base} points={[...base.points]} onPrimary={onPrimary} />);
    expect(Array.from(host.querySelectorAll('li')).map((li) => li.textContent)).toEqual(['一', '二', '三']);
    expect(host.querySelectorAll('a')).toHaveLength(0);
    expect(host.querySelectorAll('button')).toHaveLength(1);
    click(byText('button', '始め方を見る'));
    expect(onPrimary).toHaveBeenCalledTimes(1);
  });
  it('secondary は href ならリンク、onClick ならボタン', () => {
    const onClick = vi.fn();
    mount(<AppLinkUpsellCard {...base} points={[]} onPrimary={() => {}} secondary={{ label: '一覧', href: '/help' }} footnote="補足" />);
    expect(byText('a', '一覧')?.getAttribute('href')).toBe('/help');
    expect(host.textContent).toContain('補足');
    mount(<AppLinkUpsellCard {...base} points={[]} onPrimary={() => {}} secondary={{ label: '一覧', onClick }} />);
    click(byText('button', '一覧'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('AppLinkStartModal', () => {
  const props = {
    onClose: () => {}, badge: 'スモロジ', title: 'スモロジの始め方', lead: '今のまま使えます。',
    steps: [{ title: '始める', description: '無料から' }, { title: '入れる', description: '商品' }, { title: 'つながる', description: '自動' }],
    primaryLabel: 'Portal で始める', primaryHref: 'https://portal.example.test/apps/smologi',
  };
  it('番号つきのステップ・別タブのリンク・「あとで」（× は出さない）', () => {
    const onClose = vi.fn();
    mount(<AppLinkStartModal {...props} open onClose={onClose} />);
    expect(Array.from(document.querySelectorAll('ol > li')).map((li) => li.firstChild?.textContent)).toEqual(['1', '2', '3']);
    const link = byText('a', 'Portal で始める')!;
    expect(link.getAttribute('href')).toBe(props.primaryHref);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(document.querySelector('[aria-label="閉じる"]')).toBeNull();
    click(byText('button', 'あとで'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('始められない人にはボタンの代わりに文を出す。閉じていれば何も出さない', () => {
    mount(<AppLinkStartModal {...props} open canStart={false} />);
    expect(byText('a', 'Portal で始める')).toBeUndefined();
    expect(document.body.textContent).toContain('管理者のアカウントから始められます');
    expect(byText('button', 'あとで')).toBeTruthy();
    mount(<AppLinkStartModal {...props} open={false} />);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});

describe('AppLinkHintLine / useAppLinkHintDismissed', () => {
  const onAction = vi.fn();
  function Hint({ k }: { k: string }) {
    const [dismissed, dismiss] = useAppLinkHintDismissed(k);
    return dismissed ? null : <AppLinkHintLine text={`案内 ${k}`} actionLabel="始め方" onAction={onAction} onDismiss={dismiss} />;
  }
  it('「表示しない」はその key だけを消し、端末に残す', () => {
    mount(<><Hint k="t:a" /><Hint k="t:b" /></>);
    expect(host.textContent).toContain('案内 t:a');
    click(byText('button', '始め方'));
    expect(onAction).toHaveBeenCalledTimes(1);
    click(byText('button', '表示しない'));
    expect(host.textContent).not.toContain('案内 t:a');
    expect(host.textContent).toContain('案内 t:b');
    expect(window.localStorage.getItem('app-link-hint:t:a')).not.toBeNull();
    expect(window.localStorage.getItem('app-link-hint:t:b')).toBeNull();
  });
  it('記録があれば最初から出さない', () => {
    window.localStorage.setItem('app-link-hint:t:c', '1');
    mount(<Hint k="t:c" />);
    expect(host.textContent).toBe('');
  });
  it('サーバーでは出さず、hydration のあとに出す（不一致の警告なし）', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const html = renderToString(<Hint k="t:d" />);
    expect(html).toBe('');
    const el = document.createElement('div');
    document.body.appendChild(el);
    el.innerHTML = html;
    let hydrated!: Root;
    act(() => { hydrated = hydrateRoot(el, <Hint k="t:d" />); });
    expect(el.textContent).toContain('案内 t:d');
    expect(error).not.toHaveBeenCalled();
    act(() => hydrated.unmount());
    el.remove();
  });
  it('localStorage が使えなくても落ちず、押せば消える', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied'); });
    mount(<Hint k="t:e" />);
    expect(host.textContent).toContain('案内 t:e');
    click(byText('button', '表示しない'));
    expect(host.textContent).toBe('');
  });
});
