// @vitest-environment jsdom
// v0.39.0 の小さな共通の道具: useOutsideDismiss・useDebouncedValue・useDebouncedCallback・saveBlob・downloadText・ResizableTh。
// どれも各アプリの手書きの写しと同じ動きであることを確かめる（既定はいちばん多い形）。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement as h, useRef, type RefObject } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useOutsideDismiss, type OutsideDismissOptions } from '../src/components/useOutsideDismiss';
import { useDebouncedCallback, useDebouncedValue, type DebouncedFunction } from '../src/lib/use-debounced';
import { downloadText, saveBlob } from '../src/lib/download';
import { FIXED_TABLE_CLASS, ResizableTh, columnsMinWidth, useResizableTable } from '../src/components/ResizableTh';
import type { UseColumnWidthsResult } from '../src/components/useColumnWidths';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const fire = (target: EventTarget, type: string) =>
  act(() => { target.dispatchEvent(new Event(type, { bubbles: true })); });
const pressKey = (key: string) =>
  act(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); });

describe('useOutsideDismiss', () => {
  function Popover({ open, close, options, mountPanel = true, extra = false }: {
    open: boolean; close: () => void; options?: OutsideDismissOptions; mountPanel?: boolean; extra?: boolean;
  }) {
    const panelRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    useOutsideDismiss(open, close, extra ? [panelRef, buttonRef] : panelRef, options);
    return h('div', null,
      h('button', { id: 'trigger', ref: buttonRef }, 'open'),
      mountPanel ? h('div', { id: 'panel', ref: panelRef }, h('span', { id: 'inside' }, 'x')) : null,
      h('span', { id: 'outside' }, 'y'));
  }
  const el = (id: string) => document.getElementById(id)!;

  it('既定: 外側の mousedown と Escape で閉じ、内側では閉じない', () => {
    const close = vi.fn();
    act(() => root.render(h(Popover, { open: true, close })));
    fire(el('inside'), 'mousedown');
    expect(close).not.toHaveBeenCalled();
    fire(el('outside'), 'mousedown');
    expect(close).toHaveBeenCalledTimes(1);
    pressKey('Escape');
    expect(close).toHaveBeenCalledTimes(2);
    pressKey('Enter');
    expect(close).toHaveBeenCalledTimes(2);
  });

  it('既定は mousedown だけ（pointerdown・touchstart・click では閉じない）', () => {
    const close = vi.fn();
    act(() => root.render(h(Popover, { open: true, close })));
    fire(el('outside'), 'pointerdown');
    fire(el('outside'), 'touchstart');
    fire(el('outside'), 'click');
    expect(close).not.toHaveBeenCalled();
  });

  it('open が false の間はリスナーを付けない', () => {
    const close = vi.fn();
    act(() => root.render(h(Popover, { open: false, close })));
    fire(el('outside'), 'mousedown');
    pressKey('Escape');
    expect(close).not.toHaveBeenCalled();
  });

  it('bubble で付ける（内側で stopPropagation されたら届かない）・Escape を止めない', () => {
    const close = vi.fn();
    act(() => root.render(h(Popover, { open: true, close })));
    el('outside').addEventListener('mousedown', (e) => e.stopPropagation());
    fire(el('outside'), 'mousedown');
    expect(close).not.toHaveBeenCalled();
    const later = vi.fn();
    window.addEventListener('keydown', later);
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    act(() => { document.dispatchEvent(event); });
    expect(close).toHaveBeenCalledTimes(1);
    expect(later).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(false);
    window.removeEventListener('keydown', later);
  });

  it('refs を複数渡すとどれの内側でも閉じない', () => {
    const close = vi.fn();
    act(() => root.render(h(Popover, { open: true, close, extra: true })));
    fire(el('trigger'), 'mousedown');
    fire(el('inside'), 'mousedown');
    expect(close).not.toHaveBeenCalled();
    fire(el('outside'), 'mousedown');
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("events: ['pointerdown'] / ['mousedown','touchstart']", () => {
    const close = vi.fn();
    act(() => root.render(h(Popover, { open: true, close, options: { events: ['pointerdown'] } })));
    fire(el('outside'), 'mousedown');
    expect(close).not.toHaveBeenCalled();
    fire(el('outside'), 'pointerdown');
    expect(close).toHaveBeenCalledTimes(1);
    act(() => root.render(h(Popover, { open: true, close, options: { events: ['mousedown', 'touchstart'] } })));
    fire(el('outside'), 'touchstart');
    fire(el('outside'), 'mousedown');
    fire(el('outside'), 'pointerdown');
    expect(close).toHaveBeenCalledTimes(3);
  });

  it('escape: false なら Escape では閉じない', () => {
    const close = vi.fn();
    act(() => root.render(h(Popover, { open: true, close, options: { escape: false } })));
    pressKey('Escape');
    expect(close).not.toHaveBeenCalled();
    fire(el('outside'), 'mousedown');
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("1 つ目の ref が空: 既定は閉じる、whenFirstRefEmpty: 'ignore' は何もしない", () => {
    const close = vi.fn();
    act(() => root.render(h(Popover, { open: true, close, mountPanel: false })));
    fire(el('outside'), 'mousedown');
    expect(close).toHaveBeenCalledTimes(1);
    act(() => root.render(h(Popover, { open: true, close, mountPanel: false, options: { whenFirstRefEmpty: 'ignore' } })));
    fire(el('outside'), 'mousedown');
    expect(close).toHaveBeenCalledTimes(1);
    pressKey('Escape');
    expect(close).toHaveBeenCalledTimes(2);
  });

  it('外したらリスナーを外す', () => {
    const close = vi.fn();
    act(() => root.render(h(Popover, { open: true, close })));
    act(() => root.render(h('div')));
    fire(document.body, 'mousedown');
    pressKey('Escape');
    expect(close).not.toHaveBeenCalled();
  });

  it('close が変わったら新しい close を呼ぶ', () => {
    const first = vi.fn();
    const second = vi.fn();
    act(() => root.render(h(Popover, { open: true, close: first })));
    act(() => root.render(h(Popover, { open: true, close: second })));
    fire(document.body, 'mousedown');
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe('useDebouncedValue', () => {
  let seen: string[] = [];
  function Probe({ value, ms }: { value: string; ms: number }) {
    seen.push(useDebouncedValue(value, ms));
    return null;
  }
  const last = () => seen[seen.length - 1];
  beforeEach(() => { seen = []; vi.useFakeTimers(); });

  it('最初は value そのもの。止まってから ms 後に 1 回だけ反映（後ろ側だけ）', () => {
    act(() => root.render(h(Probe, { value: 'a', ms: 300 })));
    expect(last()).toBe('a');
    act(() => root.render(h(Probe, { value: 'ab', ms: 300 })));
    act(() => { vi.advanceTimersByTime(299); });
    expect(last()).toBe('a');
    act(() => root.render(h(Probe, { value: 'abc', ms: 300 })));
    act(() => { vi.advanceTimersByTime(299); });
    expect(last()).toBe('a');
    act(() => { vi.advanceTimersByTime(1); });
    expect(last()).toBe('abc');
  });

  it('ms 0 でも setTimeout を通す（同じ描画では変わらない）', () => {
    act(() => root.render(h(Probe, { value: '', ms: 0 })));
    act(() => root.render(h(Probe, { value: 'x', ms: 0 })));
    expect(last()).toBe('');
    act(() => { vi.advanceTimersByTime(0); });
    expect(last()).toBe('x');
  });

  it('外したら待ちを消す', () => {
    const spy = vi.spyOn(globalThis, 'clearTimeout');
    act(() => root.render(h(Probe, { value: 'a', ms: 300 })));
    act(() => root.render(h(Probe, { value: 'b', ms: 300 })));
    const before = spy.mock.calls.length;
    act(() => root.render(h('div')));
    expect(spy.mock.calls.length).toBe(before + 1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('関数の値もそのまま返す（更新関数として呼ばない）', () => {
    const fnSeen: unknown[] = [];
    function FnProbe({ value }: { value: () => string }) { fnSeen.push(useDebouncedValue(value, 10)); return null; }
    const f1 = () => 'one';
    const f2 = () => 'two';
    act(() => root.render(h(FnProbe, { value: f1 })));
    act(() => root.render(h(FnProbe, { value: f2 })));
    act(() => { vi.advanceTimersByTime(10); });
    expect(fnSeen[0]).toBe(f1);
    expect(fnSeen[fnSeen.length - 1]).toBe(f2);
  });
});

describe('useDebouncedCallback', () => {
  let debounced: DebouncedFunction<[string]>;
  function Probe({ fn, ms = 500 }: { fn: (v: string) => void; ms?: number }) {
    debounced = useDebouncedCallback(fn, ms);
    return null;
  }
  beforeEach(() => { vi.useFakeTimers(); });

  it('呼ぶたびに待ち直し、最後の引数で 1 回だけ実行', () => {
    const fn = vi.fn();
    act(() => root.render(h(Probe, { fn })));
    debounced('a');
    vi.advanceTimersByTime(400);
    debounced('b');
    vi.advanceTimersByTime(499);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('b');
  });

  it('描画をまたいで同じ関数。実行するのは呼んだ時点の fn', () => {
    const first = vi.fn();
    const second = vi.fn();
    act(() => root.render(h(Probe, { fn: first })));
    const keep = debounced;
    debounced('a');
    act(() => root.render(h(Probe, { fn: second })));
    expect(debounced).toBe(keep);
    vi.advanceTimersByTime(500);
    expect(first).toHaveBeenCalledWith('a');
    expect(second).not.toHaveBeenCalled();
    debounced('b');
    vi.advanceTimersByTime(500);
    expect(second).toHaveBeenCalledWith('b');
  });

  it('cancel() と 外したときは実行しない', () => {
    const fn = vi.fn();
    act(() => root.render(h(Probe, { fn })));
    debounced('a');
    debounced.cancel();
    vi.advanceTimersByTime(1000);
    expect(fn).not.toHaveBeenCalled();
    debounced('b');
    act(() => root.render(h('div')));
    vi.advanceTimersByTime(1000);
    expect(fn).not.toHaveBeenCalled();
  });
});

describe('saveBlob / downloadText', () => {
  let order: string[];
  let clicked: HTMLAnchorElement[];
  beforeEach(() => {
    order = [];
    clicked = [];
    Object.assign(URL, {
      createObjectURL: vi.fn(() => { order.push('create'); return 'blob:test/1'; }),
      revokeObjectURL: vi.fn((url: string) => { order.push(`revoke:${url}`); }),
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      order.push(`click:${this.isConnected ? 'in-body' : 'detached'}`);
      clicked.push(this);
    });
  });

  it('既定: body に足さずに押し、押した直後に URL を捨てる', () => {
    const blob = new Blob(['x']);
    saveBlob(blob, '在庫.csv');
    expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
    expect(order).toEqual(['create', 'click:detached', 'revoke:blob:test/1']);
    expect(clicked[0].href).toBe('blob:test/1');
    expect(clicked[0].download).toBe('在庫.csv');
  });

  it('append: true は body に足して押し、すぐ外す', () => {
    saveBlob(new Blob(['x']), 'a.pdf', { append: true });
    expect(order).toEqual(['create', 'click:in-body', 'revoke:blob:test/1']);
    expect(clicked[0].isConnected).toBe(false);
  });

  it('revokeAfterMs は待ってから捨てる', () => {
    vi.useFakeTimers();
    saveBlob(new Blob(['x']), 'a.png', { revokeAfterMs: 1000 });
    expect(order).toEqual(['create', 'click:detached']);
    vi.advanceTimersByTime(999);
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(order).toEqual(['create', 'click:detached', 'revoke:blob:test/1']);
  });

  it('downloadText は new Blob([text], { type: mime }) を保存する', async () => {
    downloadText('a.csv', '﻿a,b\r\n', 'text/csv;charset=utf-8;');
    const blob = (URL.createObjectURL as ReturnType<typeof vi.fn>).mock.calls[0][0] as Blob;
    expect(blob.type).toBe('text/csv;charset=utf-8;');
    const bytes = await new Promise<ArrayBuffer>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.readAsArrayBuffer(blob);
    });
    expect(Array.from(new Uint8Array(bytes))).toEqual(Array.from(new TextEncoder().encode('﻿a,b\r\n')));
    expect(clicked[0].download).toBe('a.csv');
  });
});

describe('ResizableTh / useResizableTable（B2B・ポータルの写しと同じ中身）', () => {
  function fakeCw(widths: Record<string, number | null>, customized: boolean): UseColumnWidthsResult {
    return {
      isCustomized: customized,
      widthOf: (key: string) => widths[key] ?? null,
      setWidth: vi.fn(),
      resetColumn: vi.fn(),
      resetAll: vi.fn(),
      seedWidths: vi.fn(),
    } as unknown as UseColumnWidthsResult;
  }
  const SPECS = [{ key: 'a', defaultWidth: 100, minWidth: 80 }, { key: 'b', defaultWidth: null, minWidth: 200 }, { key: 'c', defaultWidth: null }];

  it('未カスタマイズなら table-layout はそのまま（クラス・style なし）', () => {
    let table!: ReturnType<typeof useResizableTable>;
    function T() { table = useResizableTable(fakeCw({}, false), SPECS); return null; }
    act(() => root.render(h(T)));
    expect(table.tableClass).toBe('');
    expect(table.tableStyle).toBeUndefined();
    expect(table.colStyle('a')).toBeUndefined();
  });

  it('カスタマイズ後は固定クラス・最小幅・col の幅', () => {
    const cw = fakeCw({ a: 150 }, true);
    let table!: ReturnType<typeof useResizableTable>;
    function T() { table = useResizableTable(cw, SPECS); return null; }
    act(() => root.render(h(T)));
    expect(table.tableClass).toBe(` ${FIXED_TABLE_CLASS}`);
    expect(table.tableStyle).toEqual({ minWidth: 150 + 200 + 120 });
    expect(columnsMinWidth(cw, SPECS)).toBe(470);
    expect(table.colStyle('a')).toEqual({ width: 150 });
    expect(table.colStyle('b')).toBeUndefined();
  });

  it('th は data-col-key と relative を付け、sticky のときは relative を足さない。label が既定の中身', () => {
    function Head({ className }: { className?: string }) {
      const cw = fakeCw({}, false);
      const table = useResizableTable(cw, SPECS);
      return h('table', { ref: table.ref as RefObject<HTMLTableElement> },
        h('thead', null, h('tr', null, h(ResizableTh, { cw, table, colKey: 'a', label: '商品名', className }))));
    }
    act(() => root.render(h(Head, { className: 'px-2' })));
    let th = host.querySelector('th')!;
    expect(th.getAttribute('data-col-key')).toBe('a');
    expect(th.className).toBe('relative px-2');
    expect(th.textContent).toContain('商品名');
    act(() => root.render(h(Head, { className: 'sticky left-0' })));
    th = host.querySelector('th')!;
    expect(th.className).toBe('sticky left-0');
  });
});
