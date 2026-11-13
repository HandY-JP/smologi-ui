// @vitest-environment jsdom
// 読み込みの共通部品: InlineLoading / BusyLabel / LoadError / 骨組み / LoadingBall size。
import { describe, expect, it, vi } from 'vitest';
import { act, createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { BusyLabel, CardSkeleton, InlineLoading, ListSkeleton, LoadError, LOADING_TEXT, LoadingBall, Skeleton, SkeletonBox } from '../src/index';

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

  it('BusyLabel: 通常と読み込み中を重ね、出ていない方だけ hidden（幅が変わらない）', () => {
    const idle = body(renderToStaticMarkup(h(BusyLabel, { busy: false, busyText: '保存中…' }, '保存')));
    expect(idle).toContain('保存');
    expect(idle).toContain('保存中…');
    expect(idle).toMatch(/<span data-hidden="false">保存<\/span>/);
    expect(idle).toMatch(/data-hidden="true" aria-hidden="true"/);
    const busy = body(renderToStaticMarkup(h(BusyLabel, { busy: true, busyText: '保存中…' }, '保存')));
    expect(busy).toMatch(/<span data-hidden="true">保存<\/span>/);
    expect(busy).toMatch(/data-hidden="false" aria-hidden="false"/);
    // 玉だけ
    expect(body(renderToStaticMarkup(h(BusyLabel, { busy: true }, '送信')))).toContain('hp-ball-hop');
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
