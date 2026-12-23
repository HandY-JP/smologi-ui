// @vitest-environment jsdom
// SearchableSelect の候補パネル: 大きさ・上下どちらに開くか・重ね順・入れ物を閉じないこと。
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement as h, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useDismiss, useEscapeDismiss } from '../src/components/Modal';
import { SearchableSelect } from '../src/components/SearchableSelect';
import { useOutsideDismiss } from '../src/components/useOutsideDismiss';
import { selectPanelPosition } from '../src/lib/select-panel-position';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const rect = (top: number, left = 100, width = 268) => ({ top, bottom: top + 40, left, width });

describe('selectPanelPosition', () => {
  const viewport = { width: 1440, height: 900 };

  it('枠付きは幅 400px 以上・高さ 560px までで下へ開く', () => {
    expect(selectPanelPosition(rect(160), viewport, false)).toEqual({ left: 100, width: 400, top: 204, maxHeight: 560 });
  });

  it('欄のほうが広ければ欄の幅に合わせる', () => {
    expect(selectPanelPosition(rect(160, 100, 600), viewport, false).width).toBe(600);
  });

  it('低い画面では画面に収まる高さにする', () => {
    expect(selectPanelPosition(rect(160), { width: 1440, height: 600 }, false).maxHeight).toBe(388);
  });

  it('画面の下のほうの欄は上へ開く', () => {
    expect(selectPanelPosition(rect(800), viewport, false)).toEqual({ left: 100, width: 400, bottom: 104, maxHeight: 560 });
  });

  it('スマホ幅でもはみ出さない', () => {
    const p = selectPanelPosition(rect(100, 40), { width: 375, height: 700 }, false);
    expect(p.left).toBe(8);
    expect(p.width).toBe(359);
  });

  it('枠なし（inline）は従来どおり: 最小 320px・高さの上限なし・下へ開く', () => {
    expect(selectPanelPosition(rect(10), viewport, true)).toEqual({ left: 100, width: 320, top: 54, maxHeight: 838 });
    expect(selectPanelPosition(rect(800), viewport, true).bottom).toBeUndefined();
  });
});

describe('SearchableSelect の候補パネル', () => {
  let host: HTMLDivElement;
  let root: Root;
  const options = [{ value: 'a', label: '会社A' }, { value: 'b', label: '会社B' }];

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  const open = () => act(() => { host.querySelector<HTMLInputElement>('input[role=combobox]')!.focus(); });
  const panel = () => document.querySelector<HTMLElement>('[role=listbox]');

  it('z-index の高いモーダルの中でも、そのすぐ上に出る', () => {
    act(() => root.render(h('div', { style: { position: 'fixed', zIndex: 1100 } },
      h(SearchableSelect, { options, value: '', onChange: () => {} }))));
    open();
    expect(host.contains(panel())).toBe(false);
    expect(panel()!.style.zIndex).toBe('1101');
  });

  it('モーダルの中で Escape を押すと候補だけが閉じ、もう一度押すとモーダルが閉じる', () => {
    const onClose = vi.fn();
    function Box() {
      useEscapeDismiss(true, onClose);
      return h(SearchableSelect, { options, value: '', onChange: () => {} });
    }
    act(() => root.render(h(Box)));
    open();
    const esc = () => act(() => {
      (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    esc();
    expect(panel()).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    esc();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('外側クリックで閉じる入れ物の中で選んでも、入れ物は閉じずに選べる', () => {
    const onDismiss = vi.fn();
    const onChange = vi.fn();
    function Box() {
      const ref = useRef<HTMLDivElement | null>(null);
      useDismiss(ref, onDismiss);
      useOutsideDismiss(true, onDismiss, ref);
      return h('div', { ref }, h(SearchableSelect, { options, value: '', onChange }));
    }
    act(() => root.render(h(Box)));
    open();
    const row = [...panel()!.querySelectorAll<HTMLElement>('[role=option]')][1];
    act(() => {
      row.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      row.click();
    });
    expect(onDismiss).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith('b');
    expect(panel()).toBeNull();

    act(() => { document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); });
    expect(onDismiss).toHaveBeenCalled();
  });
});
