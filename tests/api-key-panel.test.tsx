// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { ApiKeyPanel } from '../src/components/api-keys/ApiKeyPanel';
import { ApiKeyIssueDialog } from '../src/components/api-keys/ApiKeyIssueDialog';
import { apiKeyCurlExample, apiKeyTargetsLabel, formatApiKeyLastUsed } from '../src/components/api-keys/format';
import type { ApiKeyData, ApiKeyPanelCopy, ApiKeyRow } from '../src/components/api-keys/types';

const copy: ApiKeyPanelCopy = {
  target: '店舗', allTargets: '全店舗', origin: 'https://seller.example.test',
  example: { tool: 'get_sales_profit', args: { from: '2026-12-01' } },
  note: '住所は返しません。', writeDisabledHint: 'x', writeNote: 'y',
};
const row = (over: Partial<ApiKeyRow>): ApiKeyRow => ({
  id: 'k1', name: '集計', keyPrefix: 'smk_s_Ab3d', scopes: ['mcp:read'], write: false, stores: [], hiddenStoreCount: 0, allStores: true,
  createdByEmail: 'a@example.test', createdAt: '2026-12-10T00:00:00Z', expiresAt: null, lastUsedAt: null, state: 'active', todayCount: 3, ...over,
});
const data = (over: Partial<ApiKeyData> = {}): ApiKeyData => ({
  keys: [row({})], stores: [{ id: 's1', name: '本店' }, { id: 's2', name: '2号店' }], today: 3, perStorePerDay: 1000,
  canManage: true, maxActive: 5, canWrite: false, blocked: null, ...over,
});
const render = (d: ApiKeyData, c = copy) => renderToStaticMarkup(<ApiKeyPanel data={d} copy={c} onIssue={async () => ({ key: 'k' })} onRevoke={async () => null} />);

describe('ApiKeyPanel', () => {
  it('止めたキーは出さない・頭の数文字だけ・使い方に見本と仕様書', () => {
    const html = render(data({ keys: [row({}), row({ id: 'k2', name: '古いキー', state: 'revoked' })] }));
    expect(html).toContain('集計');
    expect(html).not.toContain('古いキー');
    expect(html).toContain('smk_s_Ab3d…');
    expect(html).toContain('https://seller.example.test/api/v1/tools/get_sales_profit');
    expect(html).toContain('https://seller.example.test/api/v1/openapi.json');
    expect(html).toContain('https://seller.example.test/api/v1/docs.md');
    expect(html).toContain('説明書を開く');
    expect(html).toContain('店舗1つあたり 1,000 回');
  });
  it('オーナーでなければ発行・止めるのボタンを出さない', () => {
    const html = render(data({ canManage: false }));
    expect(html).not.toContain('キーを発行');
    expect(html).not.toContain('を止める');
    expect(html).toContain('オーナーが行います');
  });
  it('対象が 1 つのアプリは対象の列を出さない', () => {
    expect(render(data())).toContain('>店舗<');
    const one = render(data({ stores: [{ id: 'c1', name: 'A 社' }] }), { ...copy, target: '会社' });
    expect(one).not.toContain('>会社<');
    expect(one).toContain('1日の上限は 1,000 回です');
    expect(one).not.toContain('あたり');
  });
  it('有効なキーが上限なら発行できない・理由があればそれを出す', () => {
    const five = Array.from({ length: 5 }, (_, i) => row({ id: `k${i}` }));
    expect(render(data({ keys: five }))).toMatch(/disabled=""[^>]*title="有効なキーは 5 本まで/);
    expect(render(data({ blocked: { reason: 'company_off', message: 'オフです' } }))).toContain('オフです');
  });
});

describe('ApiKeyIssueDialog', () => {
  const dialog = (c: ApiKeyPanelCopy) => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const root = createRoot(el);
    act(() => root.render(<ApiKeyIssueDialog open targets={[{ id: 'c1', name: 'A 社' }]} canWrite={false} copy={c} onIssue={async () => ({ key: 'k' })} onClose={() => {}} />));
    const text = document.body.textContent ?? '';
    act(() => root.unmount());
    el.remove();
    return text;
  };
  it('読むだけのアプリは「できること」を出さない', () => {
    expect(dialog(copy)).toContain('読む＋変更');
    expect(dialog({ ...copy, readOnly: true })).not.toContain('読む＋変更');
  });
});

describe('api-keys format', () => {
  it('最後に使った日（日本時間）', () => {
    const now = new Date('2026-12-11T03:00:00Z');
    expect(formatApiKeyLastUsed(null, now)).toBe('—');
    expect(formatApiKeyLastUsed('2026-12-11T00:05:00Z', now)).toBe('今日 9:05');
    expect(formatApiKeyLastUsed('2026-12-09T00:05:00Z', now)).toBe('12/9');
  });
  it('対象の欄と curl', () => {
    expect(apiKeyTargetsLabel({ allStores: false, stores: [{ name: '本店' }], hiddenStoreCount: 1 }, '全店舗')).toBe('本店 ほか1');
    expect(apiKeyCurlExample('https://x.test', 'list_stores', {})).toContain("-d '{}'");
  });
});
