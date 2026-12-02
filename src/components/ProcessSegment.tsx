'use client';
// 状態・区分のタブ（ページ全体の切替）。
//
// v0.30.0（2026-12-02 ユーザー決定「状態の切替はバーの下のタブの行に揃える」）:
//   - 置き場所は**バーの下のタブの行**（variant="normal"）が標準。11 月下旬の注文・出荷一覧と同じ
//     .sb-stage-tab（15px・選んだものは薄いアプリ色・件数は赤いエラーだけ）。
//   - タブが入りきらない幅（スマホ 375px など）は行の中で横に送れる（.sb-stage-tabs。折り返さない・切らない）。
//     選んだタブは見える所まで自動で寄せる。
//   - 履歴（historyHref / onHistoryClick）も同じ行の末尾に、縦の区切り線のあとのタブとして置く。
//   - variant="center"（上のバーの中の丸いピル）/ "compact"（畳んだ浮いたバーの中のピル）は、
//     まだ置き場所を移していない画面のために見た目を変えずに残す。新しく使わない。
//     useTopBarFit が既定で processInRow2=true を返すので、processInRow2 で出し分けている画面は
//     版を上げるだけで normal（バーの下）に移る。FloatingGlassDock も同じ決まりでタブを浮いたバーの下に出す。
//
// 以前の決まり（2026-09-14〜11 月）: 工程は上段右側グループの中（center）、畳み時は右カプセル（compact）。
// 絞り込みチップ（FilterChipRow）は trailing で同じ第2行に置く（中身が無いときは行ごと描かない）。
import { useLayoutEffect, useRef } from 'react';

export interface ProcessStage {
  key: string;
  label: string;
  /**
   * 画面の幅が 640px 未満のときだけ label の代わりに見せる短い名前（v0.27.1。CSS だけで切り替える。
   * 読み上げは label のまま）。無ければ今までどおり label だけ。
   */
  shortLabel?: string;
  /**
   * 件数バッジ。赤（tone='danger'）の工程で 1 件以上のときだけ出す（利用者ルール 11/20・11/25:
   * 件数は赤いエラー件数のみ）。それ以外は渡しても表示しない。
   * 商品マスタの「保存ビュー」のように、そもそも件数の概念が無いセグメントで使う。
   */
  count?: number | null;
  /** 滞留など要対応の工程はローズ系の強調にする。 */
  tone?: 'default' | 'danger';
  /**
   * ピルに付けるツールチップ。ラベルを詰めて表示する用途（商品マスタの保存ビューは
   * 8文字までに切り詰める）でフル名称を補うために使う。
   * disabled のときは「なぜ押せないか」をここに書く（請求の「お客様を選ぶと開けます」）。
   */
  title?: string;
  /**
   * いまは選べない工程（請求の「締め」「内訳」はお客様を選ぶまで開けない）。
   * 消さずに disabled にして、理由は title のツールチップで出す（位置が動かないように）。
   */
  disabled?: boolean;
}

export { FilterChipRow, type FilterChipItem } from './FilterChipRow';

/** 工程の名前。shortLabel があれば長い名前と短い名前の 2 つを描き、tabs.css の .sm-tab-full / .sm-tab-short で切り替える。 */
function StageLabel({ stage }: { stage: ProcessStage }) {
  if (!stage.shortLabel) return <>{stage.label}</>;
  return (
    <>
      <span className="sm-tab-full">{stage.label}</span>
      <span className="sm-tab-short" aria-hidden="true">{stage.shortLabel}</span>
    </>
  );
}

export function ProcessSegment({
  ariaLabel,
  leadLabel,
  stages,
  currentStage,
  onSelectStage,
  historyHref,
  historyLabel = '履歴',
  onHistoryClick,
  historyActive,
  variant = 'normal',
  dataTour,
  trailing,
  segmentTrailing,
  dense = false,
  separators = true,
  showCounts = false,
}: {
  ariaLabel: string;
  /** 畳み時（compact）だけ左に出す接頭ラベル（「入荷」「出荷」）。通常時はタブ自体が語るので出さない（旧 AdminTopBarFlow は撤去済み）。 */
  leadLabel?: string;
  stages: ProcessStage[];
  currentStage: string;
  onSelectStage: (key: string) => void;
  historyHref?: string;
  historyLabel?: string;
  onHistoryClick?: () => void;
  /** 履歴（タブ）を表示中か。true のとき履歴リンクに aria-current と選択トーンを付ける。 */
  historyActive?: boolean;
  /**
   * normal（既定）= バーの下のタブの行。center / compact = バーの中の丸いピル（v0.30.0 から新しく使わない。
   * 置き場所を移していない画面のために見た目はそのまま残す）。
   */
  variant?: 'normal' | 'compact' | 'center';
  dataTour?: string;
  /** 絞り込みチップなど、工程の後ろ・履歴リンクの前に置く追加要素（通常時のみ想定）。 */
  trailing?: React.ReactNode;
  /**
   * カプセル（center/compact）の**中**、ピル列の直後に置く追加要素。
   * 商品マスタの保存ビューセグメント末尾に付ける「▾」（保存・名前変更・削除）用。
   */
  segmentTrailing?: React.ReactNode;
  /**
   * 本番崩れ修正（2026-09-14）: compact（畳み時の浮遊カプセル）専用。狭い幅で道具バー側の
   * カプセルと重なりそうなとき、件数バッジを省き詰め幅にする（ラベル文字自体は変えない＝
   * データを増やさず CSS だけで縮める）。center/normal では無視する。
   */
  dense?: boolean;
  /**
   * center / compact の工程の間の「›」（v0.27.1）。既定 true。順番の無い区分（管理者ポータルの区分など）は false。
   */
  separators?: boolean;
  /**
   * 第2行のタブ（normal）で、赤以外の工程にも件数を出す（v0.28.1）。0 件は出さない。
   * 件数を見て仕事を拾う一覧（B2B の受注など）用。既定 false（件数は赤だけの決まりのまま）。
   */
  showCounts?: boolean;
}) {
  // stages 部分の中身（ラベル＋件数バッジ）は center（通常時・第1行中央）と compact（畳み時・
  // 浮遊ガラス）で完全に同じマークアップ（sb-glass-stage）を使う。違いは外枠に glass を
  // 足すかどうかだけ＝スクロールで畳んだときにピルの形・幅が変わらず連続して見える。
  // 工程間は「›」区切り（旧 AdminTopBarFlow と同じ書式・撤去済み。Opus レビュー指摘:
  // 区切り無しだと工程の進行順が読み取りづらい）。先頭の前には出さない。
  const stagePills = (
    <>
      {leadLabel && <span className="sb-glass-lead">{leadLabel}</span>}
      {stages.map((s, i) => (
        <span key={s.key} className="flex items-center">
          {i > 0 && separators && <span className="sb-glass-chevron" aria-hidden>›</span>}
          <button
            type="button"
            onClick={() => onSelectStage(s.key)}
            aria-current={currentStage === s.key ? 'step' : undefined}
            disabled={s.disabled}
            title={s.title}
            className={`sb-glass-stage${currentStage === s.key ? ' on' : ''}${s.tone === 'danger' ? ' danger' : ''}${dense ? ' dense' : ''}${s.disabled ? ' is-disabled' : ''}`}
          >
            <StageLabel stage={s} />
            {!dense && s.tone === 'danger' && s.count != null && s.count > 0 && <b>{s.count > 999 ? '999+' : s.count}</b>}
          </button>
        </span>
      ))}
    </>
  );

  // 2026-09-22 ユーザー決定: 「履歴」は工程の後ろに縦の区切り線を挟んで置く（アイコンは付けずテキストのみ）。
  // バーの中（center/compact）は工程ピルと同じ土台（.sb-glass-stage）で薄いグレー文字（.sb-glass-history）、
  // バーの下のタブの行（normal）はタブと同じ土台（.sb-stage-tab）で薄い文字（.sb-stage-history。v0.30.0）。
  // 履歴を表示中は工程の選択状態（.on / .current）と同じ。
  const historyEntry = (look: 'pill' | 'tab') => {
    if (!historyHref && !onHistoryClick) return null;
    const cls = look === 'pill'
      ? `sb-glass-stage sb-glass-history${historyActive ? ' on' : ''}${dense ? ' dense' : ''}`
      : `sb-stage-tab sb-stage-history${historyActive ? ' current' : ''}`;
    return (
      <>
        <span className={look === 'pill' ? 'sb-glass-div' : 'sb-stage-div'} aria-hidden />
        {historyHref ? (
          <a href={historyHref} onClick={onHistoryClick} aria-current={historyActive ? 'page' : undefined} className={cls}>
            {historyLabel}
          </a>
        ) : (
          <button type="button" onClick={onHistoryClick} aria-current={historyActive ? 'page' : undefined} className={cls}>
            {historyLabel}
          </button>
        )}
      </>
    );
  };

  if (variant === 'compact') {
    return (
      <div className={`sb-glass sb-glass-center${dense ? ' dense' : ''}`} role="group" aria-label={ariaLabel} data-tour={dataTour}>
        {stagePills}
        {segmentTrailing}
        {historyEntry('pill')}
      </div>
    );
  }

  if (variant === 'center') {
    // 通常時・第1行（2026-09-14 決定 → 2026-09-15 修正）。
    // 本番崩れ修正: モック v8（.tabs）どおり、通常時も**道具バー・検索ピルと同じカプセル**
    // （.sb-tool-capsule＝--cap-* 相当の白カプセル＋内側リム＋外枠＋影）に入れる。
    // 以前は枠を一切持たず、文字と件数バッジがページ背景へ直置きになっていた
    // （帯を廃止したトップバーでは「浮いている部品」に見えず、畳み時のガラスカプセルとも
    // 形が繋がらなかった）。畳み時（compact）は同じ形のまま .sb-glass（半透明+blur）に
    // 差し替わるので、スクロールで畳んでも同じ部品が浮いたように見える。
    return (
      <div className="sb-tool-capsule sb-glass-center" role="group" aria-label={ariaLabel} data-tour={dataTour}>
        {stagePills}
        {segmentTrailing}
        {historyEntry('pill')}
      </div>
    );
  }

  // normal: バーの下のタブの行（v0.30.0 から状態・区分の切替の標準の置き場所）。
  // 絞り込みチップ・グループチップは trailing で同じ行の右に置く（タブが先、チップは残りの幅）。
  // チップ等（trailing）も工程も無いときは行そのものを描画しない（＝第2行の差し込み口が :empty になり高さ0）。
  const hasRowContent = !!trailing;
  const hasStagesHere = stages.length > 0;
  if (!hasRowContent && !hasStagesHere) return null;
  return (
    <div
      className={`flex min-w-0 flex-1 items-center gap-3 overflow-hidden transition-[height] duration-150 ${hasRowContent ? 'h-11' : 'h-8'}`}
      data-tour={dataTour}
    >
      {hasStagesHere && (
        <StageTabsNav ariaLabel={ariaLabel} currentKey={historyActive ? '__history__' : currentStage}>
          {stages.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => onSelectStage(s.key)}
              aria-current={currentStage === s.key ? 'step' : undefined}
              disabled={s.disabled}
              title={s.title}
              className={`sb-stage-tab${currentStage === s.key ? ' current' : ''}${s.tone === 'danger' ? ' danger' : ''}${s.disabled ? ' is-disabled' : ''}`}
            >
              <StageLabel stage={s} />
              {(showCounts || s.tone === 'danger') && s.count != null && s.count > 0 && <span className="sb-stage-badge">{s.count > 999 ? '999+' : s.count}</span>}
            </button>
          ))}
          {/* 商品マスタの保存ビューの「▾」・ViewTabs の inline など、タブの並びの続き。 */}
          {segmentTrailing}
          {historyEntry('tab')}
        </StageTabsNav>
      )}

      {trailing}
    </div>
  );
}

/**
 * タブの並び（横に送れる・折り返さない）。選んだタブ（.current）が見えていなければ、見える所まで寄せる
 * （スマホ 375px で後ろのタブを選んで開き直したとき、選んだタブが右に隠れたままにならないように）。
 * currentKey は「選んだものが変わった」ことを知るためだけに使う。
 */
function StageTabsNav({ ariaLabel, currentKey, children }: { ariaLabel: string; currentKey: string; children: React.ReactNode }) {
  const navRef = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const nav = navRef.current;
    const cur = nav?.querySelector<HTMLElement>('.sb-stage-tab.current');
    if (!nav || !cur) return;
    nav.scrollLeft = stageTabScrollLeft({
      scrollLeft: nav.scrollLeft, viewWidth: nav.clientWidth, tabLeft: cur.offsetLeft, tabWidth: cur.offsetWidth,
    });
  }, [currentKey]);
  return (
    <nav ref={navRef} aria-label={ariaLabel} className="sb-stage-tabs">
      {children}
    </nav>
  );
}

/** 選んだタブが見えるようにする横の送り量。見えていれば今のまま。端に 12px の余白を残す。 */
export function stageTabScrollLeft(m: { scrollLeft: number; viewWidth: number; tabLeft: number; tabWidth: number }): number {
  const PAD = 12;
  if (m.viewWidth <= 0) return m.scrollLeft;
  if (m.tabLeft - PAD < m.scrollLeft) return Math.max(0, m.tabLeft - PAD);
  if (m.tabLeft + m.tabWidth + PAD > m.scrollLeft + m.viewWidth) return m.tabLeft + m.tabWidth + PAD - m.viewWidth;
  return m.scrollLeft;
}
