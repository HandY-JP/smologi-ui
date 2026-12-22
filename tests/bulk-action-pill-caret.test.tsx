// @vitest-environment jsdom
// 一括操作ピルの開閉の印は、文字の「▾」ではなく共通アイコンで出す（字形しだいで小さく見えるため）。
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { BulkActionPill } from '../src/components/BulkActionPill';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const menuItems = [{ key: 'a', label: 'A', onClick: () => {} }];

describe('BulkActionPill の開閉の印', () => {
  it('スプリットボタンとメニューだけのボタンの両方でアイコンを出す', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    act(() => root.render(
      <BulkActionPill
        ariaLabel="一括操作"
        selectedCount={1}
        primary={[{ key: 'split', label: '分割', onClick: () => {}, menuItems }]}
        secondary={[{ key: 'menu', label: 'メニュー', menuItems }]}
      />,
    ));
    expect(host.textContent).not.toContain('▾');
    expect(host.querySelectorAll('button[aria-haspopup="true"] svg')).toHaveLength(2);
    act(() => root.unmount());
    host.remove();
  });
});
