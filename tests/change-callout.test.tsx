// @vitest-environment jsdom
// ChangeCallout: 画面を変えたときに移動先を指す吹き出し。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement as h, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  ChangeCallout, isRecentUiChange, requestChangeCallout, shouldShowChangeCallout, type UiChange,
} from '../src/components/ChangeCallout';
import { placeAnchoredCard } from '../src/components/anchored-card';
import { Modal } from '../src/components/Modal';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const change: UiChange = { id: 'admin:c1', title: '移りました', body: '説明', target: '[data-change="a"]', changedAt: '2026-12-23T00:00:00+09:00' };
const OLD = '2026-01-01T00:00:00Z';
const NOW = new Date('2026-12-25T00:00:00+09:00');

describe('shouldShowChangeCallout', () => {
  const st = { createdAt: OLD, seen: [] as string[] };
  it('変更前からの人・未読・30日以内だけ出す', () => {
    expect(shouldShowChangeCallout(change, st, NOW)).toBe(true);
    expect(shouldShowChangeCallout(change, { ...st, seen: ['admin:c1'] }, NOW)).toBe(false);
    expect(shouldShowChangeCallout(change, { ...st, createdAt: change.changedAt }, NOW)).toBe(false);
    for (const createdAt of [null, undefined, 'x']) expect(shouldShowChangeCallout(change, { ...st, createdAt }, NOW)).toBe(false);
    expect(shouldShowChangeCallout(change, null, NOW)).toBe(false);
  });
  it('期限は days（既定 30 日）', () => {
    expect(isRecentUiChange(change, new Date('2027-01-21T23:59:59+09:00'))).toBe(true);
    expect(isRecentUiChange(change, new Date('2027-01-22T00:00:00+09:00'))).toBe(false);
    expect(isRecentUiChange({ ...change, days: 60 }, new Date('2027-02-01T00:00:00+09:00'))).toBe(true);
  });
});

describe('placeAnchoredCard', () => {
  const vp = { width: 1000, height: 600 };
  const rect = (left: number, top: number, width: number, height: number) => ({ left, top, width, height, right: left + width, bottom: top + height });
  it('下 → 上 → 重ねる の順。左右は画面の中に収める', () => {
    expect(placeAnchoredCard(rect(100, 50, 80, 30), { width: 300, height: 140 }, vp)).toEqual({ left: 100, top: 90, side: 'below' });
    expect(placeAnchoredCard(rect(950, 550, 40, 30), { width: 300, height: 140 }, vp)).toEqual({ left: 688, top: 400, side: 'above' });
    expect(placeAnchoredCard(rect(0, 0, 1000, 600), { width: 300, height: 140 }, vp)).toEqual({ left: 12, top: 448, side: 'over' });
  });
});

describe('ChangeCallout', () => {
  let host: HTMLDivElement;
  let root: Root;
  const mount = (node: ReactNode) => act(() => { root.render(node); });
  const card = () => document.querySelector('[data-change-callout] [role="dialog"]');
  const click = (el: Element) => act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  const seenState = { createdAt: OLD, seen: [] as string[] };

  beforeEach(() => {
    vi.useFakeTimers({ now: NOW });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 50, 200, 30));
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });
  const ui = (onSeen = vi.fn(), extra: ReactNode = null, state: typeof seenState | null = seenState) => h('div', null,
    h('button', { 'data-change': 'a' }, '対象'), h(ChangeCallout, { change, seenState: state, onSeen }), extra);

  it('出した時点で 1 度だけ記録し、「わかりました」で消えて（記録が反映されなくても）もう出ない', () => {
    const onSeen = vi.fn();
    mount(ui(onSeen));
    expect(card()?.textContent).toContain('移りました');
    expect(onSeen.mock.calls).toEqual([['admin:c1']]);
    click(card()!.querySelector('button')!);
    act(() => { vi.advanceTimersByTime(1000); });
    expect(card()).toBeNull();
    expect(onSeen).toHaveBeenCalledTimes(1);
  });
  it('記録が分からない間・対象が無い間は出さず、対象が後から出たら出す', () => {
    mount(ui(vi.fn(), null, null));
    expect(card()).toBeNull();
    const onSeen = vi.fn();
    mount(h(ChangeCallout, { change, seenState, onSeen }));
    expect(card()).toBeNull();
    expect(onSeen).not.toHaveBeenCalled();
    const late = document.createElement('i');
    late.dataset.change = 'a';
    host.appendChild(late);
    act(() => { vi.advanceTimersByTime(300); });
    expect(card()).not.toBeNull();
  });
  it('暗い所を押すと消える。対象を押すと操作が通ったうえで消える', () => {
    mount(ui());
    click(document.querySelector('[data-change-callout-shield]')!);
    expect(card()).toBeNull();
    act(() => requestChangeCallout('admin:c1'));
    expect(card()).not.toBeNull();
    const target = document.querySelector('[data-change="a"]')!;
    const hit = vi.fn();
    target.addEventListener('click', hit);
    click(target);
    expect(hit).toHaveBeenCalledTimes(1);
    expect(card()).toBeNull();
  });
  it('モーダルの中では、Esc 1回目は吹き出しだけ、2回目でモーダルを閉じる。暗い所でもモーダルは閉じない', () => {
    const onClose = vi.fn();
    mount(h(Modal, { open: true, onClose, ariaLabel: 'x' }, ui()));
    const esc = () => act(() => { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); });
    expect(card()).not.toBeNull();
    esc();
    expect(card()).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    act(() => requestChangeCallout('admin:c1'));
    const shield = document.querySelector('[data-change-callout-shield]')!;
    act(() => { shield.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); });
    click(shield);
    expect(card()).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    esc();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('見た後でも requestChangeCallout で出し直せる。同時に出るのは 1 つ', () => {
    const c2 = { ...change, id: 'admin:c2', title: '二つ目' };
    mount(ui(vi.fn(), h(ChangeCallout, { change: c2, seenState, onSeen: vi.fn() }), { ...seenState, seen: ['admin:c1'] }));
    act(() => requestChangeCallout('admin:c1'));
    expect(document.querySelectorAll('[data-change-callout]')).toHaveLength(1);
    expect(card()?.textContent).toContain('二つ目');
    click(card()!.querySelector('button')!);
    act(() => { vi.advanceTimersByTime(300); });
    expect(card()?.textContent).toContain('移りました');
  });
});
