// 共通の線アイコン（v0.37.0）。Seller（amazon-app）とスモロジの画面に同じ絵で書き写されていた svg を 1 か所に集めた。
// 絵（path・viewBox・線の端と角の丸め）は書き写し元と 1 文字も変えていない（tests/icons.test.tsx が守る）。
// 作りは GearIcon / CloseMark と同じ:
//   - 大きさは className（既定 h-4 w-4）。色は currentColor（文字色のクラスで変える）。
//   - 線の太さは strokeWidth（既定は書き写し元でいちばん多かった値）。
//   - aria-hidden="true"。読み上げはボタン側の aria-label に書く。
//   - そのほかの svg の属性（style・width・height・strokeLinecap など）はそのまま渡せる（既定を上書きする）。
//     例: 線の端が丸くない元の絵に合わせるときは strokeLinecap="butt"。
//
//   <PlusIcon className="h-3.5 w-3.5" />
//   <CheckIcon className="h-3 w-3" strokeWidth={3} />
//   <ChevronDownIcon className="h-4 w-4 text-ink-muted" />
//
// 線の長さが 1px だけ違う別の絵は寄せずに別名で置いている（PlusWideIcon・DownloadWideIcon・
// DownloadShortIcon・TrashBinIcon・BoxLidIcon）。寄せると見た目が変わるため。

import type { ReactNode, SVGProps } from 'react';

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'ref'>;

interface IconSpec {
  /** 既定の線の太さ。 */
  strokeWidth: number;
  /** 既定 0 0 24 24。 */
  viewBox?: string;
  /** 線の端を丸める（既定 true）。 */
  cap?: boolean;
  /** 線の角を丸める（既定 true）。 */
  join?: boolean;
  shapes: ReactNode;
}

function strokeIcon(name: string, spec: IconSpec) {
  const { strokeWidth: defaultWidth, viewBox = '0 0 24 24', cap = true, join = true, shapes } = spec;
  function Icon({ className = 'h-4 w-4', strokeWidth = defaultWidth, ...rest }: IconProps) {
    return (
      <svg
        className={className}
        viewBox={viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap={cap ? 'round' : undefined}
        strokeLinejoin={join ? 'round' : undefined}
        aria-hidden="true"
        {...rest}
      >
        {shapes}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

/** ＋（足す）。 */
export const PlusIcon = strokeIcon('PlusIcon', { strokeWidth: 2, shapes: <path d="M12 5v14M5 12h14" /> });
/** ＋ の腕が 1px ずつ長い版（スモロジのお客様画面の「追加」）。 */
export const PlusWideIcon = strokeIcon('PlusWideIcon', { strokeWidth: 2, shapes: <path d="M12 4v16m8-8H4" /> });
/** ✓（チェック）。 */
export const CheckIcon = strokeIcon('CheckIcon', { strokeWidth: 2.5, shapes: <path d="M5 13l4 4L19 7" /> });
/** ＞（右向き。次へ・開く）。 */
export const ChevronRightIcon = strokeIcon('ChevronRightIcon', { strokeWidth: 2, shapes: <path d="M9 5l7 7-7 7" /> });
/** ＜（左向き。戻る）。 */
export const ChevronLeftIcon = strokeIcon('ChevronLeftIcon', { strokeWidth: 2, shapes: <path d="M15 19l-7-7 7-7" /> });
/** ∨（下向き。開閉・選ぶ欄）。 */
export const ChevronDownIcon = strokeIcon('ChevronDownIcon', { strokeWidth: 2, shapes: <path d="M19 9l-7 7-7-7" /> });
/** ∨ の小さい版（幅 12。期間・利益の基準のメニュー）。 */
export const ChevronDownSmallIcon = strokeIcon('ChevronDownSmallIcon', { strokeWidth: 2, shapes: <path d="m6 9 6 6 6-6" /> });
/** 下向き矢印＋受け皿（書き出す・ダウンロード）。 */
export const DownloadIcon = strokeIcon('DownloadIcon', {
  strokeWidth: 2,
  shapes: <path d="M12 4v11m0 0 4-4m-4 4-4-4M5 20h14" />,
});
/** DownloadIcon の受け皿が幅 16・矢印が 1px 長い版（請求・分析の書き出し）。 */
export const DownloadWideIcon = strokeIcon('DownloadWideIcon', {
  strokeWidth: 1.8,
  shapes: <path d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" />,
});
/** DownloadIcon の受け皿が 1px 上の版（Seller の一覧の書き出し）。 */
export const DownloadShortIcon = strokeIcon('DownloadShortIcon', {
  strokeWidth: 1.8,
  shapes: <path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14" />,
});
/** 上向き矢印＋受け皿（取り込む・アップロード）。 */
export const UploadIcon = strokeIcon('UploadIcon', {
  strokeWidth: 2,
  shapes: <path d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />,
});
/** 回る矢印 2 本（読み直す。スモロジ）。 */
export const RefreshIcon = strokeIcon('RefreshIcon', {
  strokeWidth: 1.8,
  shapes: <path d="M20 11a8.1 8.1 0 00-15.5-2M4 4v5h5m-5 4a8.1 8.1 0 0015.5 2M20 20v-5h-5" />,
});
/** 回る矢印 2 本（同期する。Seller）。 */
export const SyncIcon = strokeIcon('SyncIcon', {
  strokeWidth: 1.8,
  shapes: <path d="M4 4v6h6M20 20v-6h-6M20 9a8 8 0 0 0-14.3-3M4 15a8 8 0 0 0 14.3 3" />,
});
/** 四角＋鉛筆（編集する）。 */
export const EditSquareIcon = strokeIcon('EditSquareIcon', {
  strokeWidth: 2,
  shapes: (
    <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  ),
});
/** 鉛筆だけ（名前を変える）。 */
export const PencilIcon = strokeIcon('PencilIcon', {
  strokeWidth: 2,
  shapes: <path d="M16.862 4.487l1.651-1.651a2.121 2.121 0 113 3L9.75 18.6 4.5 20.25l1.65-5.25 10.712-10.513z" />,
});
/** クリップ（添付ファイル）。 */
export const PaperclipIcon = strokeIcon('PaperclipIcon', {
  strokeWidth: 2,
  shapes: (
    <path d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
  ),
});
/** 虫めがね（探す）。元の絵は線の端だけ丸い（角は丸めない）。 */
export const SearchIcon = strokeIcon('SearchIcon', {
  strokeWidth: 2,
  join: false,
  shapes: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
});
/** 箱（商品）。 */
export const BoxIcon = strokeIcon('BoxIcon', {
  strokeWidth: 2,
  shapes: <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />,
});
/** 箱の別の絵（上の面の線が「m0-14」で横に通る。入荷・振替の詳細）。BoxIcon とは見た目が違う。 */
export const BoxLidIcon = strokeIcon('BoxLidIcon', {
  strokeWidth: 1.5,
  shapes: <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4" />,
});
/** 立方体（セット・在庫）。 */
export const CubeIcon = strokeIcon('CubeIcon', {
  strokeWidth: 1.8,
  shapes: (
    <>
      <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
      <path d="M3.27 6.96L12 12.01l8.73-5.05M12 22.08V12" />
    </>
  ),
});
/** ごみ箱（消す。角の丸い小さめの版）。 */
export const TrashIcon = strokeIcon('TrashIcon', {
  strokeWidth: 2,
  shapes: (
    <path d="M6 7h12M9 7V5.75A1.75 1.75 0 0110.75 4h2.5A1.75 1.75 0 0115 5.75V7m-7.5 0l.75 12A2 2 0 0010.25 21h3.5a2 2 0 002-1.875L16.5 7M10 11v6M14 11v6" />
  ),
});
/** ごみ箱の別の絵（ふたの取っ手が四角い版。スモロジのお客様画面）。 */
export const TrashBinIcon = strokeIcon('TrashBinIcon', {
  strokeWidth: 2,
  shapes: (
    <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  ),
});
/** 外へ出る矢印（別のタブ・別のサイトで開く）。 */
export const ExternalLinkIcon = strokeIcon('ExternalLinkIcon', {
  strokeWidth: 1.8,
  shapes: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
});
/** チェック付きのクリップボード（作業・やること）。 */
export const ClipboardIcon = strokeIcon('ClipboardIcon', {
  strokeWidth: 2,
  shapes: (
    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  ),
});
/** 扉から出る矢印（ログアウト）。 */
export const LogoutIcon = strokeIcon('LogoutIcon', {
  strokeWidth: 2,
  shapes: (
    <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  ),
});
/** 書類（行の入った紙）。 */
export const DocumentIcon = strokeIcon('DocumentIcon', {
  strokeWidth: 2,
  shapes: (
    <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  ),
});
/** 三角の ！（注意）。 */
export const WarningIcon = strokeIcon('WarningIcon', {
  strokeWidth: 2,
  shapes: (
    <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  ),
});
/** 封筒（メール）。元はエラーの画面のモック。 */
export const MailIcon = strokeIcon('MailIcon', {
  strokeWidth: 2,
  shapes: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
});
/** 拡声器（お知らせ）。 */
export const MegaphoneIcon = strokeIcon('MegaphoneIcon', {
  strokeWidth: 2,
  shapes: (
    <path d="M10.34 15.84A3 3 0 006.6 18.6M3 11v2a2 2 0 002 2h2l5.5 3.5a1 1 0 001.5-.87V6.37a1 1 0 00-1.5-.87L7 9H5a2 2 0 00-2 2zM18 9.5a4 4 0 010 5" />
  ),
});
/** 丸の ？（使い方・ヘルプ）。 */
export const HelpCircleIcon = strokeIcon('HelpCircleIcon', {
  strokeWidth: 1.8,
  shapes: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17.2h.01" />
    </>
  ),
});
/** 重なった四角（コピーする）。元の絵は viewBox 0 0 20 20・線の端だけ丸い（角は丸めない）。 */
export const CopyIcon = strokeIcon('CopyIcon', {
  strokeWidth: 1.7,
  viewBox: '0 0 20 20',
  join: false,
  shapes: (
    <>
      <rect x="6.5" y="6.5" width="9" height="9" rx="1.5" />
      <path d="M4.5 12.5h-1v-9h9v1" />
    </>
  ),
});

const STAR_PATH = 'm12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z';
const StarOutline = strokeIcon('StarIcon', {
  strokeWidth: 1.6,
  cap: false,
  shapes: <path d={STAR_PATH} />,
});

/**
 * 星（レビュー）。既定は線の星。filled のときは線も塗りも付けない svg を出すので、
 * 塗りは className（例 fill-current / fill-surface-muted）で決める（評価の星 5 つの並び用）。
 */
export function StarIcon({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  if (!filled) return <StarOutline {...props} />;
  const { className = 'h-4 w-4', ...rest } = props;
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" {...rest}>
      <path strokeLinejoin="round" d={STAR_PATH} />
    </svg>
  );
}
