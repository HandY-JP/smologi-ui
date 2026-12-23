// @handy/smologi-ui — 公開 API
//
// 方針: ここに出すのは「アプリの事情を知らない純 UI」だけ。
// 通知・ヘルプ・権限・セッション・お客様キャッシュに触れる部品はアプリ側に残す
// （AdminTopBar / CustomerTopBar / SidebarFooter / use-notification-badge など）。
// それらはこのパッケージの部品を組み合わせて各アプリで組み立てる。

// ---- トークン / クラス定数 ----
export * from './lib/theme';
export * from './lib/palette';
export * from './lib/typography';
export * from './lib/flat-table';
export * from './lib/list-card';
export * from './lib/list-page-size';
export * from './lib/workspace';

// ---- レイアウト計算（純関数・テスト済み） ----
export * from './lib/top-tool-placement';
export * from './lib/topbar-compaction';
export * from './lib/filter-controls';
export * from './lib/topbar-slots';

// ---- アプリシェル（コンテキスト・CSS 変数の配線） ----
export * from './components/app-chrome';
export * from './components/AppContentLeftVar';
export * from './components/AppMainTopVar';

// ---- トップバー（新デザインの中核） ----
export * from './components/TopToolCapsule';
export * from './components/ProcessSegment';
// ---- タブ（v0.27.0。丸い切替・下線のタブ・ビュー段。使い分けは README「タブの使い分け」） ----
export * from './lib/tab-keys';
export * from './components/Segment';
export * from './components/SubTabs';
export type { TabBadge, TabLabelFields, TabPassthrough } from './components/tab-parts';
export * from './components/view-tabs/index';
export * from './components/FloatingGlassDock';
export * from './components/TopbarSearchDock';
export * from './components/useTopbarCompaction';
export * from './components/useTopBarFit';

// ---- 一覧（見出し・表・ページャ・一括選択） ----
export * from './components/StickySectionHeader';
export * from './components/SectionJumpNav';
export * from './components/section-jump-measure';
export * from './components/useLastStuckSection';
export * from './components/GroupSelectCheckbox';
export * from './components/BulkActionPill';
export * from './components/ListFooter';
export * from './components/Pagination';
export * from './lib/column-header';
export * from './components/ColumnHeaderMenu';
export * from './lib/column-widths';
export * from './components/useColumnWidths';
export * from './components/ColumnResizeGrip';
export * from './components/ResizableTh';
export * from './components/ColumnWidthResetPill';
// 行の右クリックメニュー（useRowContextMenu・項目の型・アイコン。smologi-b2b から移設）
export * from './components/row-context-menu/index';

// ---- 設定画面（区画・フォーム行・検索） ----
export * from './lib/settings-search-store';
export * from './components/SettingsSection';
export * from './components/SettingsRow';

// ---- 絞り込み ----
export * from './components/FilterPopover';
export * from './components/CloseMark';
export * from './components/SearchFilterBar';
export * from './components/SearchableSelect';
// ---- CSV 取込（v0.25.0。見出しの自動対応・列の対応の表・パーサ） ----
export * from './lib/csv-import/header-match';
export * from './lib/csv-import/column-plan';
export * from './lib/csv-import/parse';
export * from './components/CsvColumnMatchStage';

// ---- モーダル ----
export * from './components/Modal';
export * from './components/LargeModal';
export * from './components/ConfirmDialog';
// ---- AI接続・API キー（v0.35.0。Seller・スモロジ・B2B の設定 › AI接続） ----
export * from './components/api-keys/index';
export * from './components/ConfirmProvider';

// ---- 小物 ----
export * from './components/Toast';
export * from './components/Tooltip';
export * from './components/CellPopover';
export * from './components/GuideTour';
export * from './components/ChangeCallout';
export * from './release-notes/index';
export * from './components/SummaryTile';
export * from './components/TonePill';
export * from './components/Button';
export * from './components/MessageThread';
export * from './components/ReplyComposer';
export * from './components/SplitInbox';
export * from './components/DiscountTicket';
export * from './components/PeriodProgress';
export * from './lib/period';
export * from './lib/use-bottom-bar-height-var';
export * from './components/EmptyState';

// ---- 連携ページ・ショップ設定（v0.14.0） ----
export * from './components/integration/index';
// アプリ連携の案内（v0.43.0。片方だけ使っている会社に「つなぐとできること」を出す）
export * from './components/AppLinkUpsell';
export * from './components/ErrorBanner';
export * from './components/SortIndicator';
export * from './components/Skeleton';
export * from './components/HandyPortalLoader';
export * from './components/ProductThumb';
export * from './components/ProductCells';
export * from './components/ThemeIcon';
export * from './components/GearIcon';
export * from './components/Icons';
export * from './components/MiniSpinner';
export * from './components/AppSwitcherIcon';
export * from './components/SidebarNewDot';
export * from './components/WorkspaceSwitch';
export * from './components/AppLauncherPopover';
export * from './components/SidebarAccountRow';
export * from './components/SidebarToggleDock';

// ---- 共通サイドバー本体（v0.11.0。データで渡す sections／renderLink／slot） ----
export * from './lib/sidebar-nav';
export * from './lib/sidebar-peek';
export * from './components/SidebarNav';
export * from './components/AppSidebar';
export * from './components/AppSidebarAccountMenu';
export * from './components/useSidebarCollapsed';
export * from './components/useSidebarDrawer';
export * from './components/useSidebarPeekHold';
export * from './components/AllPagesDockButton';
export * from './components/DashboardAppRow';
export * from './components/AppBrandIcon';

// ---- ダッシュボード編集キット（ロジックと型だけ。UI はサブパス '@handy-jp/smologi-ui/dashboard-kit'） ----
export * from './dashboard-kit/index';
export * from './components/StoreAccountSwitcher';

// ---- スージー（AI サポートチャット）の共通部品（v0.21.0。星・起動ボタン・見出しの丸・右ペイン） ----
export * from './components/SuzySparkle';
export * from './components/SuzyOrb';
export * from './components/SuzyLauncher';
export * from './lib/suzy-pane';

// ---- 小さな共通の道具（v0.39.0。外側クリック・Esc で閉じる／debounce／ファイル保存） ----
export * from './components/useOutsideDismiss';
export * from './lib/use-debounced';
export * from './lib/download';

// ---- スクロールで塗られるワードマーク（v0.40.0。画面の一番下の「Smologi.」。CSS は wordmark.css／styles.css） ----
export * from './components/ScrollWordmark';
export * from './components/WordmarkFoot';

// ---- エラーの画面（v0.47.0。404・403・そのほか。CSS は error-screen.css／styles.css） ----
export * from './components/error-screen/index';
// ---- スタッフを追加（v0.47.0。ポータルのスタッフから選ぶ・メールで招待する。全アプリ共通） ----
export * from './components/staff-add/index';
