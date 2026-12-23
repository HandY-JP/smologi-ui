// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { checkInviteEmail, filterStaffCandidates, StaffAddDialog, type StaffAddDialogProps, type StaffCandidate } from '../src/components/staff-add';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const people: StaffCandidate[] = [
  { id: 'a', name: '中村 真理', email: 'nakamura@example.test', state: 'available' },
  { id: 'b', name: '', email: 'kobayashi@example.test', state: 'available' },
  { id: 'c', name: '工場長', email: 'kojocho@example.test', state: 'joined' },
  { id: 'd', name: '井上 健', email: 'inoue@example.test', state: 'stopped' },
];
const roles = [{ value: 'floor', label: '現場', hint: '製造をつける' }, { value: 'admin', label: '管理者', hint: '設定も触れる' }];

let root: Root | null = null;
afterEach(() => { act(() => root?.unmount()); root = null; document.body.innerHTML = ''; });

function open(over: Partial<StaffAddDialogProps> = {}) {
  const props = {
    open: true, onClose: vi.fn(), appName: '工場アプリ', roles, candidates: people, canInvite: true,
    onGrant: vi.fn(async () => ({ ok: true as const })), onInvite: vi.fn(async () => ({ ok: true as const })), ...over,
  };
  const host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root!.render(<StaffAddDialog {...props} />));
  return props;
}
const button = (label: string) => [...document.querySelectorAll('button')].find((b) => b.textContent === label)!;
const click = (el: HTMLElement) => act(async () => { el.click(); });
const type = (el: HTMLInputElement, value: string) => act(async () => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
});
const boxes = () => [...document.querySelectorAll<HTMLInputElement>('input[type=checkbox]')];
const alertText = () => document.querySelector('[role=alert]')?.textContent;

describe('スタッフ追加の決まり', () => {
  it('全角・大文字・空白の違いを見ずにさがす', () => {
    expect(filterStaffCandidates(people, '中村真').map((p) => p.id)).toEqual(['a']);
    expect(filterStaffCandidates(people, 'ＫＯＢＡ').map((p) => p.id)).toEqual(['b']);
    expect(filterStaffCandidates(people, '  ')).toHaveLength(4);
  });
  it('メールの形と重なりを見分ける', () => {
    expect(checkInviteEmail('x@y', people).kind).toBe('error');
    expect(checkInviteEmail(' New@Example.test ', people)).toEqual({ kind: 'invite', email: 'new@example.test' });
    expect(checkInviteEmail('NAKAMURA@example.test', people)).toEqual({ kind: 'grant', id: 'a' });
    expect(checkInviteEmail('kojocho@example.test', people)).toEqual({ kind: 'error', error: 'もう登録されています。' });
    expect(checkInviteEmail('inoue@example.test', people).kind).toBe('error');
  });
});

describe('StaffAddDialog', () => {
  it('登録済み・停止中は選べず、選んだ人数と権限で送って閉じる', async () => {
    const props = open();
    expect(boxes().map((b) => b.disabled)).toEqual([false, false, true, true]);
    await click(boxes()[0]);
    await click(boxes()[1]);
    await click(button('管理者'));
    await click(button('2人を追加する'));
    expect(props.onGrant).toHaveBeenCalledWith({ ids: ['a', 'b'], role: 'admin' });
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });
  it('誰も選ばなければ送らない', async () => {
    const props = open();
    await click(button('追加する'));
    expect(alertText()).toBe('追加する人を選んでください。');
    expect(props.onGrant).not.toHaveBeenCalled();
  });
  it('招待できない人には「メールで招待」を出さず、頼む先を案内する', async () => {
    open({ canInvite: false });
    expect(button('メールで招待')).toBeUndefined();
    await type(document.querySelector('input[type=search]')!, 'だれもいない');
    expect(document.body.textContent).toContain('会社管理者に追加を頼んでください。');
  });
  it('招待の失敗は開いたまま理由を出し、入れた文字を残す', async () => {
    const props = open({ onInvite: vi.fn(async () => ({ ok: false as const, error: '人数の上限です。' })) });
    await click(button('メールで招待'));
    const input = document.querySelector<HTMLInputElement>('input[inputmode=email]')!;
    await type(input, 'new@example.test');
    await click(button('招待メールを送る'));
    expect(props.onInvite).toHaveBeenCalledWith({ email: 'new@example.test', role: 'floor' });
    expect(alertText()).toBe('人数の上限です。');
    expect(input.value).toBe('new@example.test');
    expect(props.onClose).not.toHaveBeenCalled();
  });
  it('送る関数が落ちても固まらない', async () => {
    open({ onGrant: vi.fn(async () => { throw new Error('x'); }) });
    await click(boxes()[0]);
    await click(button('1人を追加する'));
    expect(alertText()).toContain('もう一度お試しください');
    expect(button('1人を追加する').disabled).toBe(false);
  });
  it('アプリだけの足し方は権限を渡して送る', async () => {
    const onSubmit = vi.fn(async () => ({ ok: true as const }));
    open({ extraWay: { label: '番号で登録', submitLabel: '登録する', fields: <input id="n" />, onSubmit } });
    await click(button('番号で登録'));
    expect(document.getElementById('n')).not.toBeNull();
    await click(button('登録する'));
    expect(onSubmit).toHaveBeenCalledWith({ role: 'floor' });
  });
  it('読み込み中と失敗を出し分ける', async () => {
    const onRetry = vi.fn();
    open({ candidates: null, loadError: '読み込めませんでした。', onRetry });
    await click(button('もう一度読み込む'));
    expect(onRetry).toHaveBeenCalled();
  });
});
