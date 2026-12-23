import { describe, expect, it } from 'vitest';
import type { ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as Icons from '../src/components/Icons';
import { ArcSpinner, MiniSpinner } from '../src/components/MiniSpinner';

// 共通アイコンの絵が書き写し元（Seller = amazon-app、スモロジ = smologi）と同じであることを守る。
// 中身（path・circle・rect）と viewBox・線の端と角の丸めは、元のファイルの svg から 1 文字も変えずに写したもの。
// 絵を直したくなったら、ここを直す前に「元の画面の見た目が変わってよいか」を確かめること。
type Row = [name: keyof typeof Icons, inner: string, width: number, source: string, opts?: { viewBox?: string; cap?: boolean; join?: boolean }];

const ROWS: Row[] = [
  ['PlusIcon', '<path d="M12 5v14M5 12h14"></path>', 2, 'smologi src/app/admin/logistics/inbounds/_parts/useInboundsToolbar.tsx:25'],
  ['PlusWideIcon', '<path d="M12 4v16m8-8H4"></path>', 2, 'smologi src/components/customer/destination/DestinationParts.tsx:63'],
  ['CheckIcon', '<path d="M5 13l4 4L19 7"></path>', 2.5, 'smologi src/app/admin/logistics/inbounds/page.tsx:55'],
  ['ChevronRightIcon', '<path d="M9 5l7 7-7 7"></path>', 2, 'smologi src/components/customer/help/HelpCenterDrawer.tsx:227'],
  ['ChevronLeftIcon', '<path d="M15 19l-7-7 7-7"></path>', 2, 'smologi src/components/customer/help/HelpCenterDrawer.tsx:121'],
  ['ChevronDownIcon', '<path d="M19 9l-7 7-7-7"></path>', 2, 'smologi src/components/ui/ProductFilterControls.tsx:66'],
  ['ChevronDownSmallIcon', '<path d="m6 9 6 6 6-6"></path>', 2, 'smologi src/components/layout/MonthStepper.tsx:90'],
  ['DownloadIcon', '<path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14"></path>', 2, 'smologi src/components/customer/HandoffCsvExportDialog.tsx:156'],
  ['DownloadWideIcon', '<path d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16"></path>', 1.8, 'smologi src/app/customer/invoices/_parts/shared.tsx:33'],
  ['DownloadShortIcon', '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14"></path>', 1.8, 'amazon-app src/app/(portal)/amazon/analytics/page.tsx:98'],
  [
    'UploadIcon',
    '<path d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"></path>',
    2,
    'amazon-app src/lib/navigation.tsx:84 / src/components/ui/Icons.tsx:221',
  ],
  ['RefreshIcon', '<path d="M20 11a8.1 8.1 0 00-15.5-2M4 4v5h5m-5 4a8.1 8.1 0 0015.5 2M20 20v-5h-5"></path>', 1.8, 'smologi src/app/admin/logistics/page.tsx:313'],
  ['SyncIcon', '<path d="M4 4v6h6M20 20v-6h-6M20 9a8 8 0 0 0-14.3-3M4 15a8 8 0 0 0 14.3 3"></path>', 1.8, 'amazon-app src/app/(portal)/amazon/inventory/page.tsx:97'],
  [
    'EditSquareIcon',
    '<path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>',
    2,
    'smologi src/app/admin/logistics/billing/_parts/billingDetailTab/buildBillingDetailTable.tsx:181',
  ],
  [
    'PencilIcon',
    '<path d="M16.862 4.487l1.651-1.651a2.121 2.121 0 113 3L9.75 18.6 4.5 20.25l1.65-5.25 10.712-10.513z"></path>',
    2,
    'amazon-app src/components/amazon/saved-views/SavedViewsMenu.tsx:312',
  ],
  [
    'PaperclipIcon',
    '<path d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path>',
    2,
    'smologi src/components/customer/shipments/ShipmentDetailModal.tsx:455',
  ],
  ['SearchIcon', '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>', 2, 'amazon-app src/components/amazon/smologi-link/LinkCandidateParts.tsx:180', { join: false }],
  ['BoxIcon', '<path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>', 2, 'amazon-app src/lib/navigation.tsx:67'],
  ['BoxLidIcon', '<path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4"></path>', 1.5, 'smologi src/app/admin/logistics/inbounds/_parts/buildInboundsDetail.tsx:112'],
  [
    'CubeIcon',
    '<path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"></path><path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12"></path>',
    1.8,
    'smologi src/components/customer/PurchaseOrderDetailPanel.tsx:461',
  ],
  [
    'TrashIcon',
    '<path d="M6 7h12M9 7V5.75A1.75 1.75 0 0110.75 4h2.5A1.75 1.75 0 0115 5.75V7m-7.5 0l.75 12A2 2 0 0010.25 21h3.5a2 2 0 002-1.875L16.5 7M10 11v6M14 11v6"></path>',
    2,
    'amazon-app src/components/amazon/saved-views/SavedViewsMenu.tsx:342',
  ],
  [
    'TrashBinIcon',
    '<path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>',
    2,
    'smologi src/components/customer/ProductExportColumnPicker.tsx:185',
  ],
  [
    'ExternalLinkIcon',
    '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"></path>',
    1.8,
    'amazon-app src/components/rakuten/ProductMobileCard.tsx:124',
  ],
  [
    'ClipboardIcon',
    '<path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>',
    2,
    'amazon-app src/lib/navigation.tsx:92',
  ],
  [
    'LogoutIcon',
    '<path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>',
    2,
    'smologi src/components/layout/SettingsSidebar.tsx:243',
  ],
  [
    'DocumentIcon',
    '<path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>',
    2,
    'smologi src/components/logistics/AdminShipmentDetailView.tsx:614',
  ],
  [
    'WarningIcon',
    '<path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>',
    2,
    'smologi src/components/admin/logistics/AdminShipmentEditPanel.tsx:220',
  ],
  ['MailIcon', '<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path>', 2, 'エラーの画面のモック（v0.47.0）'],
  [
    'MegaphoneIcon',
    '<path d="M10.34 15.84A3 3 0 006.6 18.6M3 11v2a2 2 0 002 2h2l5.5 3.5a1 1 0 001.5-.87V6.37a1 1 0 00-1.5-.87L7 9H5a2 2 0 00-2 2zM18 9.5a4 4 0 010 5"></path>',
    2,
    'smologi src/components/customer/AnnouncementBanner.tsx:89',
  ],
  [
    'HelpCircleIcon',
    '<circle cx="12" cy="12" r="9"></circle><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17.2h.01"></path>',
    1.8,
    'amazon-app src/app/(portal)/amazon/sales/page.tsx:154',
  ],
  [
    'CopyIcon',
    '<rect x="6.5" y="6.5" width="9" height="9" rx="1.5"></rect><path d="M4.5 12.5h-1v-9h9v1"></path>',
    1.7,
    'amazon-app src/components/amazon/inbound-plans/InboundPlanOverviewRow.tsx:154',
    { viewBox: '0 0 20 20', join: false },
  ],
  ['StarIcon', '<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"></path>', 1.6, 'amazon-app src/components/amazon/ReviewsIntro.tsx:55', { cap: false }],
];

function expected(inner: string, width: number, { viewBox = '0 0 24 24', cap = true, join = true }: Row[4] = {}, className = 'h-4 w-4') {
  const capAttr = cap ? ' stroke-linecap="round"' : '';
  const joinAttr = join ? ' stroke-linejoin="round"' : '';
  return `<svg class="${className}" viewBox="${viewBox}" fill="none" stroke="currentColor" stroke-width="${width}"${capAttr}${joinAttr} aria-hidden="true">${inner}</svg>`;
}

describe('共通アイコン（絵が書き写し元と同じ）', () => {
  it.each(ROWS)('%s', (name, inner, width, _source, opts) => {
    const Icon = Icons[name] as ComponentType<Icons.IconProps>;
    expect(renderToStaticMarkup(<Icon />)).toBe(expected(inner, width, opts));
  });

  it('アイコンを足したら ROWS にも足す（漏れがない）', () => {
    const exported = Object.entries(Icons)
      .filter(([, v]) => typeof v === 'function')
      .map(([k]) => k)
      .sort();
    expect(exported).toEqual(ROWS.map((r) => r[0]).sort());
  });

  it('className・strokeWidth・そのほかの属性を渡せる（既定を上書き）', () => {
    const html = renderToStaticMarkup(<Icons.SearchIcon className="h-3 w-3 text-ink-muted" strokeWidth={2.5} strokeLinecap="butt" />);
    expect(html).toBe(
      '<svg class="h-3 w-3 text-ink-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="butt" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>',
    );
  });

  it('StarIcon filled は線も塗りも付けない（塗りは className で。amazon-app reviews/results/parts.tsx:63 と同じ）', () => {
    expect(renderToStaticMarkup(<Icons.StarIcon filled className="h-3.5 w-3.5 fill-current" />)).toBe(
      '<svg class="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linejoin="round" d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"></path></svg>',
    );
  });
});

describe('MiniSpinner / ArcSpinner', () => {
  it('既定はスモロジの InlineActionSpinner と同じクラス', () => {
    expect(renderToStaticMarkup(<MiniSpinner />)).toBe(
      '<span class="inline-block shrink-0 h-3.5 w-3.5 animate-spin rounded-full border-2 border-line-strong border-t-ink-muted" aria-hidden="true"></span>',
    );
  });
  it('大きさ・色・並び方・追加クラスを渡せる（空文字で外せる）', () => {
    const html = renderToStaticMarkup(
      <MiniSpinner size="h-[18px] w-[18px]" tone="border-current border-t-transparent" layout="" className="motion-reduce:animate-none" />,
    );
    expect(html).toBe(
      '<span class="h-[18px] w-[18px] animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" aria-hidden="true"></span>',
    );
  });
  it('label を渡すと読み上げる', () => {
    const html = renderToStaticMarkup(<MiniSpinner label="保存しています" />);
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-label="保存しています"');
    expect(html).not.toContain('aria-hidden');
  });
  it('ArcSpinner は smologi src/components/layout/GlassActionBar.tsx:157 の svg と同じ', () => {
    expect(renderToStaticMarkup(<ArcSpinner className="h-4 w-4" />)).toBe(
      '<svg class="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>',
    );
  });
});
