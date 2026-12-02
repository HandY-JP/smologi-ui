'use client';
// トップバー再設計（2026-09）: 道具バー（amazon-app の AmazonToolsSidebar のカプセル意匠を流用。
// 色は青系に置換）。通常時（variant="normal"）は上段左端に置く 42px の帯、畳み時
// （variant="compact"）は FloatingGlassDock が浮かべるガラスカプセルの中身として使う。
//
// 状態表現（2026-09-14 決定）: ループする光り物は禁止。
//   idle    = 何も出さない
//   progress= **アイコン自体が縦に往復**（2026-09-15 ユーザー決定でリング回転は廃止）。
//             進捗%が取れるときはボタン下辺に 2px の進捗バーを足す（円弧も廃止）。
//             進行中はボタンを押せなくする（disabled＋cursor:progress＋opacity .6）。
//   done    = アイコンが 400ms だけチェックに変わってポップし、その後は右上に青い点＋件数。
//             押すとダウンロード一覧などを開ける
//   failed  = アイコンが3回小さく横揺れし、右上に赤い点＋ツールチップ
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { orderToolItems, overflowedBarItems, selectBarItemKeys, type TopToolPlacement } from '../lib/top-tool-placement';
import { CaretDownIcon, CheckIcon, ToolMenu, ToolTooltip } from './top-tool-menu';
import { ToolListPanel } from './top-tool-list-panel';

// @types/node を持たないパッケージ用の最小宣言(このファイル内だけ。型は出力しない)。
declare const process: { env: { NODE_ENV?: string } };

export interface TopToolMenuItem {
  key: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  /**
   * 一言説明（20文字前後）。帯の右端の「▾」で開く一覧パネル（ToolListPanel）でのみ出す。
   * ドロップダウン（ToolMenu）と吹き出しは従来どおり label だけ。
   */
  description?: string;
  /** 直前に区切り線を入れる（同じメニュー内で毛色の違う項目を分けるとき。先頭では無視）。 */
  separatorBefore?: boolean;
}

/**
 * その画面に紐づく設定への導線（2026-09-23 ユーザー決定）。
 * 帯（カプセル）には絶対に出さず、右端の「▾」で開く一覧パネル（ToolListPanel）の**末尾**に
 * 区切り線＋「関連する設定」見出しでまとめて出す。道具が無い画面と同じ扱い＝渡さなければ何も出ない。
 */
export interface TopToolSettingsLink {
  label: string;
  /** 一言説明（20文字前後）。道具の一覧の他の行と同じ体裁。 */
  description?: string;
  /** 遷移先。router.push で移動する（onClick を渡した場合はそちらを優先）。 */
  href?: string;
  onClick?: () => void;
}

export interface TopToolItem {
  key: string;
  label: string;
  icon: ReactNode;
  /** menuItems が無いときのクリック動作。menuItems がある場合はクリックでメニューを開閉する
   *  （onClick は無視する。両方渡さないこと）。 */
  onClick?: () => void;
  /**
   * 渡すと単発クリックの代わりにドロップダウン（ポップオーバー）を開くボタンになる
   * （CSV▾／PDF▾ のような、複数の書き出し先を持つボタン向け）。
   * Escape・外側クリックで閉じる。`aria-haspopup="menu"` を持つ。
   */
  menuItems?: TopToolMenuItem[];
  /**
   * 一言説明（20文字前後）。帯の右端の「▾」で開く一覧パネル（ToolListPanel）でのみ出す。
   * 帯のボタン自体の吹き出し（ToolTooltip）は従来どおり label を出す。
   */
  description?: string;
  /**
   * 2026-09-22 ユーザー決定: 帯（カプセル）にワンクリックで出す道具は「新規（primary の ＋）」
   * 「更新」＋あと最大3個まで。それ以外は帯に出さず、右端の「▾」で開く一覧
   * パネルからだけ実行する。'list' を指定した道具は帯に描画しない。
   * 2026-11-12 ユーザー決定: 一覧には帯に出ていない道具だけを出す（帯と一覧で同じ道具を重ねない）。
   * 2026-09-23 ユーザー決定: 帯・一覧の並びは常に「＋新規→更新→その他」（orderToolItems）。
   */
  placement?: TopToolPlacement;
  primary?: boolean;
  /**
   * ON/OFF のトグル（商品詳細の「ログ」など）で、いま ON であることを示す。
   * `aria-pressed` を持ち、注意色（warning トークン）で点灯する（primary との併用は想定しない）。
   */
  active?: boolean;
  disabled?: boolean;
  /** このボタンの前に区切り線を入れる（グループ分け）。 */
  separatorBefore?: boolean;
  status?: 'idle' | 'progress' | 'done' | 'failed';
  /** 非同期ジョブの進捗（0-100）。指定するとボタン下辺に 2px の進捗バーを出す。 */
  progressPercent?: number | null;
  /** 進行中アニメの種類。'paper'（PDF・印刷）は紙が上下する小さめの振れ幅にする。 */
  progressMotion?: 'default' | 'paper';
  /** status="done" のときの右上バッジに出す件数（例: CSVダウンロード件数）。 */
  doneCount?: number;
  /** status="failed" のときにツールチップへ出す理由。 */
  statusMessage?: string;
  /** disabled=true のときにツールチップへ出す理由（例:「出荷作業中でのみ利用できます」）。 */
  disabledReason?: string;
  /** status バッジ自体をクリックしたときの処理（ダウンロード一覧を開く等）。渡さなければボタン本体の onClick を使う。 */
  onStatusClick?: () => void;
  /**
   * status とは独立の小さい丸（success-solid）。件数もチェック演出も持たない「新着」の目印だけを
   * 出したいとき用（例: 受注取込の完了帯が画面外にあるあいだ、更新アイコンに点を出す。2026-09-30）。
   * status の done/failed バッジと同時には使わない想定（両方 true のときは status 側を優先する）。
   */
  extraDot?: boolean;
}

function ToolButton({ item, variant }: { item: TopToolItem; variant: 'normal' | 'compact' }) {
  const btnClass = variant === 'normal' ? 'sb-tool-btn' : 'sb-glass-btn';
  const dot = item.status === 'done' || item.status === 'failed';
  const title = item.disabled && item.disabledReason
    ? item.disabledReason
    : item.status === 'failed' && item.statusMessage ? item.statusMessage : item.label;
  const hasMenu = !!item.menuItems && item.menuItems.length > 0;
  const [menuOpen, setMenuOpen] = useState(false);
  // ツールチップは「マウスを載せている間」か「キーボードのフォーカス（:focus-visible）中」だけ。
  // クリックでフォーカスが残っただけの状態では出さない（本番スクショで CSV と PDF の吹き出しが
  // 同時に出ていた原因。:focus-visible は環境によってはクリック後のフォーカス復帰でも
  // 一致するため、CSS の :focus-visible 任せをやめて明示的に制御する）。
  const [hovering, setHovering] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  // 完了の瞬間だけアイコンをチェックに差し替える（400ms）。status が 'done' に**変わった**
  // ときだけ動かす（'done' のまま留まる間ずっとチェックにはしない）。
  const [showCheck, setShowCheck] = useState(false);
  const prevStatusRef = useRef(item.status);
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = item.status;
    if (item.status !== 'done' || prev === 'done') return;
    setShowCheck(true);
    const id = window.setTimeout(() => setShowCheck(false), 400);
    return () => window.clearTimeout(id);
  }, [item.status]);
  // ホバー判定は（disabled なボタンがマウスイベントを発火しないので）外側の箱で受ける。
  // 「利用できない理由」のツールチップは disabled のときこそ出す必要がある。
  return (
    <div
      className="relative flex items-center"
      onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHovering(true); }}
      onPointerLeave={() => setHovering(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={hasMenu ? () => setMenuOpen((v) => !v) : item.onClick}
        // 進行中は押せない（二重起動の防止も兼ねる。呼び出し側が disabled を立てていなくても）。
        disabled={item.disabled || item.status === 'progress'}
        aria-busy={item.status === 'progress' ? true : undefined}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setKeyboardFocus(true); }}
        onBlur={() => setKeyboardFocus(false)}
        aria-label={item.label}
        aria-pressed={item.active != null ? item.active : undefined}
        aria-haspopup={hasMenu ? 'menu' : undefined}
        aria-expanded={hasMenu ? menuOpen : undefined}
        className={`${btnClass}${item.primary ? ' primary' : ''}${item.active ? ' is-active' : ''}${item.status === 'progress' ? ' is-progress' : ''}${item.progressMotion === 'paper' ? ' paper' : ''}${item.status === 'failed' ? ' is-failed' : ''}`}
      >
        <span className={`sb-tool-icon${showCheck ? ' is-check' : ''}`}>{showCheck ? CheckIcon : item.icon}</span>
        {item.status === 'progress' && item.progressPercent != null && (
          <span className="sb-tool-progress" aria-hidden>
            <i style={{ width: `${Math.max(0, Math.min(100, item.progressPercent))}%` }} />
          </span>
        )}
        {dot && (
          <span
            role={item.onStatusClick ? 'button' : undefined}
            onClick={item.onStatusClick ? (e) => { e.stopPropagation(); item.onStatusClick?.(); } : undefined}
            className={`sb-tool-dot ${item.status}`}
            key={item.status === 'done' ? `done-${item.doneCount ?? 0}` : item.status}
            aria-label={item.status === 'done' ? `完了（${item.doneCount ?? 0}件）` : '失敗しました'}
          >
            {item.status === 'done' ? (item.doneCount != null ? Math.min(99, item.doneCount) : '') : '!'}
          </span>
        )}
        {!dot && item.extraDot && (
          <span aria-hidden className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[rgb(var(--success-solid))]" />
        )}
      </button>
      {/* メニューを開いている間は吹き出しを出さない（メニューと重なるため）。
          畳み時（compact＝浮遊カプセル内）も同じ吹き出しを使う。 */}
      {(hovering || keyboardFocus) && !menuOpen && <ToolTooltip text={title} triggerRef={triggerRef} />}
      {hasMenu && menuOpen && (
        <ToolMenu items={item.menuItems!} onClose={() => setMenuOpen(false)} triggerRef={triggerRef} />
      )}
    </div>
  );
}

/**
 * 帯の右端の「▾」ハンドル。押すと帯に出ていない道具の縦一覧（ToolListPanel）が開く。
 * アイコンだけの帯では何のボタンか分からないので、名前と一言説明を読める場所を必ず1つ用意する。
 */
function ToolListHandle({
  items,
  settingsLinks,
  variant,
  hiddenStatus,
}: {
  items: TopToolItem[];
  settingsLinks?: TopToolSettingsLink[];
  variant: 'normal' | 'compact';
  /** 帯に出ていない道具の done/failed をまとめたもの（ハンドル右上の点で知らせる）。 */
  hiddenStatus: { status: 'done' | 'failed'; count: number } | null;
}) {
  const btnClass = variant === 'normal' ? 'sb-tool-btn' : 'sb-glass-btn';
  const [open, setOpen] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const close = () => {
    setOpen(false);
    // 閉じたらハンドルへフォーカスを戻す（キーボード操作で行き場を失わないように）。
    triggerRef.current?.focus();
  };

  const handleLabel = hiddenStatus?.status === 'failed'
    ? '道具の一覧を開く（失敗したものがあります）'
    : hiddenStatus?.status === 'done'
      ? `道具の一覧を開く（${hiddenStatus.count.toLocaleString()}件 できあがり）`
      : '道具の一覧を開く';

  return (
    <div
      className="relative flex items-center"
      onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHovering(true); }}
      onPointerLeave={() => setHovering(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setKeyboardFocus(true); }}
        onBlur={() => setKeyboardFocus(false)}
        aria-label={handleLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${btnClass} sb-tool-caret`}
      >
        <span className="sb-tool-icon">{CaretDownIcon}</span>
        {/* 帯から外した道具の「できあがり／失敗」は帯では見えないので、ハンドル自身に点で出す。
            押せば一覧が開き、その行に状態ピル（N件 できあがり 等）が出る。 */}
        {hiddenStatus && (
          <span
            className={`sb-tool-dot ${hiddenStatus.status}`}
            key={hiddenStatus.status === 'done' ? `done-${hiddenStatus.count}` : 'failed'}
            aria-hidden
          >
            {hiddenStatus.status === 'done' ? (hiddenStatus.count > 0 ? Math.min(99, hiddenStatus.count) : '') : '!'}
          </span>
        )}
      </button>
      {(hovering || keyboardFocus) && !open && <ToolTooltip text={handleLabel} triggerRef={triggerRef} />}
      {open && (
        <ToolListPanel items={items} settingsLinks={settingsLinks} onClose={close} triggerRef={triggerRef} />
      )}
    </div>
  );
}

/** 帯に出す道具の既定の上限（新規＋更新＋3）。規則の実体は src/lib/top-tool-placement.ts。 */
const DEFAULT_MAX_BAR_ITEMS = 5;

export function TopToolCapsule({
  ariaLabel,
  items,
  settingsLinks,
  variant = 'normal',
  dataTour,
  listPanel = true,
  maxBarItems = DEFAULT_MAX_BAR_ITEMS,
}: {
  ariaLabel: string;
  items: TopToolItem[];
  /**
   * その画面に紐づく設定への導線（2026-09-23 ユーザー決定）。帯には出さず、「▾」一覧の末尾に
   * 「関連する設定」としてまとめて出す。無い画面では何も出ない。
   */
  settingsLinks?: TopToolSettingsLink[];
  variant?: 'normal' | 'compact';
  dataTour?: string;
  /** 帯の右端に「▾」（帯に出ていない道具の縦一覧）を出すか。既定 true。一覧に出すものが無ければ出さない。 */
  listPanel?: boolean;
  /** 帯に出す道具の上限。既定 5（新規＋更新＋3）。超えた分は一覧パネルのみへ回す。 */
  maxBarItems?: number;
}) {
  const capsuleClass = variant === 'normal' ? 'sb-tool-capsule' : 'sb-glass';
  const railClass = variant === 'normal' ? 'sb-tool-rail' : 'sb-glass-tools';
  const sepClass = variant === 'normal' ? 'sb-tool-sep' : 'sb-glass-sep';
  const showListPanel = listPanel && items.length > 0;
  // 2026-09-23 ユーザー決定: 帯・一覧とも並びは常に「＋新規（primary）→更新→その他」に揃える
  // （画面の toolItems 定義順に依存しない）。
  const orderedItems = orderToolItems(items);
  // 一覧パネルを出せないときまで道具を隠すと実行できなくなるので、そのときだけ上限を外す。
  const barKeys = selectBarItemKeys(orderedItems, showListPanel ? maxBarItems : Number.POSITIVE_INFINITY);
  const barItems = showListPanel ? orderedItems.filter((item) => barKeys.has(item.key)) : orderedItems;
  // 帯に出ていない道具の done/failed は帯では見えないので、ハンドルの点でまとめて知らせる。
  const hiddenItems = orderedItems.filter((item) => !barKeys.has(item.key));
  // 一覧は帯に出ていない道具と「関連する設定」だけ。どちらも無ければ「▾」自体を出さない。
  const showListHandle = showListPanel && (hiddenItems.length > 0 || (settingsLinks?.length ?? 0) > 0);
  const hiddenFailed = hiddenItems.some((item) => item.status === 'failed');
  const hiddenDoneCount = hiddenItems
    .filter((item) => item.status === 'done')
    .reduce((sum, item) => sum + (item.doneCount ?? 0), 0);
  const hiddenDone = hiddenItems.some((item) => item.status === 'done');
  const hiddenStatus: { status: 'done' | 'failed'; count: number } | null = hiddenFailed
    ? { status: 'failed', count: 0 }
    : hiddenDone ? { status: 'done', count: hiddenDoneCount } : null;

  // 開発時だけ、帯からあふれた道具を知らせる（並びを決め直す合図。1回だけ）。
  const warnedRef = useRef(false);
  useEffect(() => {
    // `process.env.NODE_ENV` はリテラルのまま書く(Next のバンドラが置換する)。置換されない環境でも
    // 落ちないよう typeof で守る。パッケージは @types/node を持たないので process は下で最小限だけ宣言している。
    if (typeof process === 'undefined' || process.env.NODE_ENV === 'production' || warnedRef.current) return;
    const overflow = overflowedBarItems(orderedItems, barKeys);
    if (overflow.length === 0) return;
    warnedRef.current = true;
    console.warn(
      `[TopToolCapsule] ${ariaLabel}: 帯の上限（${maxBarItems}）を超えたため ${overflow.map((item) => item.key).join(', ')} を一覧のみにしました。placement: 'list' を明示してください。`,
    );
  });

  return (
    <nav aria-label={ariaLabel} data-tour={dataTour} role="toolbar" className={capsuleClass}>
      <div className={railClass}>
        {barItems.map((item, i) => (
          <span key={item.key} className="flex items-center">
            {(item.separatorBefore && i > 0) && <span className={sepClass} aria-hidden />}
            <ToolButton item={item} variant={variant} />
          </span>
        ))}
        {showListHandle && (
          <>
            {barItems.length > 0 && <span className={sepClass} aria-hidden />}
            <ToolListHandle
              items={hiddenItems}
              settingsLinks={settingsLinks}
              variant={variant}
              hiddenStatus={hiddenStatus}
            />
          </>
        )}
      </div>
    </nav>
  );
}
