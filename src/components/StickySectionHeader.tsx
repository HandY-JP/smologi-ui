'use client';
// トップバー再設計（2026-09-14 追加決定）: 一覧の日付／グループの sticky 見出し行。
// 通常時は不透明のまま、実際に追従中（stuck＝画面上端に貼り付いている）のときだけ、
// 浮遊カプセルと同じガラス値（半透明白+blur 18px saturate 1.6、内側リム、上辺ハイライト、影）で
// 両端を丸めた細い帯（高さ32px・一覧の左右8px内側・角丸999px）に切り替える。
//
// stuck の判定は IntersectionObserver で行う: この見出しの直前に高さ0のセンチネルを置き、
// センチネルが画面外（sticky の top 位置より上）へ出た＝見出しが貼り付いた、とみなす
// （rootMargin を -topPx にして「top 位置を過ぎたら」判定に補正する定番の手法）。
//
// 2026-09-15 バグ修正①: コールバックを `!entry.isIntersecting` にすると、「まだ下にあって
// 一度もラインを跨いでいないセクション」と「上へ通り過ぎたセクション」のどちらも
// isIntersecting=false になり区別できない（画面の遥か下にある見出しが、マウント直後の
// 初回コールバックだけで stuck 扱いになってしまう＝グループが複数あるとき、まだスクロール
// していないのに一覧末尾の見出しがガラス化して見えるという実害があった）。
// 「上へ通り過ぎた」かどうかは boundingClientRect.top と topPx の大小関係で直接判定する
// （rootMargin はそのまま使い、交差のたびにコールバックを発火させる用途にのみ使う）。
//
// 2026-09-15 バグ修正②（実機確認で発覚・重要）: この見出しは一覧の表（table）の中に置かれ、
// その表は横スクロール用の `overflow-x-auto` な div に包まれ、さらにカード外枠が
// `overflow-clip`（角丸で切るため）。CSS の position:sticky は「visible 以外の overflow を持つ
// 最も近い祖先」を基準にする ため、overflow-x-auto の div 自体が（横方向しか要らなくても）
// sticky の基準にされてしまい、その div は縦方向には一切スクロールしない箱なので、
// 見出しは実質 position:static と同じ（追従しない）になっていた（実機で「グループ2つ目の見出しが
// 画面外へそのまま流れて消える」ことを検証して発見。inbounds の日付見出しも同様に壊れていた）。
// overflow-clip/overflow-auto な祖先が挟まる限り CSS sticky では解決できないため、stuck 中だけ
// JS で position:fixed に手動で切り替える（左端・幅はセンチネル行の実測値から計算する。
// センチネルは常に通常フローに残るので、いつでも正しい行の位置・幅が取れる）。
//
// 2026-09-15 バグ修正③（本番スクショ）: fixed 化した帯が一覧の行より**後ろ**に描画され、見出しの
// 文字が行に隠れて右端の「次のグループ ▸」だけが見える状態になっていた。原因は重ね順ではなく
// stacking context: 帯の親 `.sb-sticky-cell` は `position:relative; z-index:10` を持つため
// そこで新しい stacking context が作られ、中の `z-index:35` は「10 の中での 35」に閉じ込められる。
// 一覧の各行のセルも同じ z-index:10 を持ち、DOM 順で後ろにある行が帯より前に来てしまう。
// 対策: fixed 中の帯は createPortal で body 直下へ出す（祖先の stacking context・overflow の
// 影響を完全に断つ）。z-index は浮遊カプセル（40）より下・一覧より上の 38。
// body へ出すと `.sb-sticky-row.is-stuck .sb-sticky-inner` のような子孫セレクタが効かなくなるため、
// ガラスの見た目は `.sb-sticky-inner-fixed` 自身に付くスタイル（globals.css）で表現している。
//
// 併せて left/width は「一覧の外枠」（table を包む overflow-x-auto / overflow-clip な箱）の
// 実測値から出す。センチネル行（table 内）の実測だと、表が横スクロールしているときに
// 表の左端＝画面外の位置を拾ってしまい、帯の左端が一覧とずれる。
//
// 2026-09-23 バグ修正（本番報告「日付が変わる際どいところでスクロール中にチラつく」）:
// #595 で「貼り付く線（topPx）」が動かなくなった後も、帯 A → 帯 B の受け渡しでチラつきが残っていた。
// Playwright で #app-main を 2px/フレーム送りながら rAF ごとに実測したところ、空白フレームや
// 二重表示のフレームは 0 で、原因は別のところにあった:
//
//   f25 y=9401  帯A「6/29」が top=64 に固定  次の見出しセル「6/26」の top=65 ← 帯Aの真下に潜り込む
//   f26 y=9403  帯A「6/29」が top=64         セル「6/26」top=63 ← 帯Aの裏（ガラス越し）に完全に重なる
//   f28 y=9407  帯A「6/29」が top=64         セル「6/26」top=59
//   f29 y=9409  帯B「6/26」が top=64 へ切替   自分のセルは空（portal 済み）top=58
//
// つまり「貼り付いた帯 A は topPx から一切動かない」ため、次の見出し行が帯の**裏を通り抜ける**。
// 帯は半透明ガラス（backdrop-filter）なので、通り抜ける 20 フレームほどのあいだ
// 「6/29」の下に「6/26」がぼんやり二重に見え、切替の瞬間にそれが消える＝これがチラつきの正体。
// （スクリーンショットでも帯の中に薄く次の日付が透けているのを確認した。）
//
// 直し方は CSS の position:sticky と同じ「押し出し（push-off）」にする。次の見出しセルの上端を
// 毎フレーム測り、帯の top を `min(topPx, 次の見出しの上端 - 32)` にする。こうすると
// 次の見出しが近づくぶんだけ帯が上へ退き、両者が同じ 32px の帯域に重なる瞬間が無くなる。
// 貼り付きを次へ渡したあと（visuallyActive=false）も、画面上端へ抜けきるまで（top <= -32）は
// 押し出しを続けて描画する。こうしないと切替の瞬間に帯が top=topPx-32 の位置で消えてしまう
// （＝ポップ）。上方向へ戻すときも同じ式で連続に戻ってくる。
// 併せて globals.css の .sb-sticky-cell から background-color / border-bottom-color の
// 120ms トランジションを外した（切替の瞬間に「消えたはずの灰色帯が 8 フレーム残る／
// 戻したとき 8 フレーム遅れて出る」クロスフェードが起きていたため）。
//
// 2026-09-15: 一覧に見出しが複数あると、スクロールの仕方次第で複数のセクションが同時に stuck
// （通り過ぎた）状態になり得る。position:fixed で描画する都合上、CSS の sticky のように
// 「後ろに隠れる」ができず、素直に両方ガラス表示するとテキストが同じ位置に重なってしまう。
// `visuallyActive=false` を渡すと、内部的には stuck でも通常表示（＝画面外へ素通りして見えなく
// なる）に留める。呼び出し側（useLastStuckSection）が「いちばん後ろの stuck セクションだけ」
// visuallyActive=true にすることで、常に高々1つだけがガラス表示される。
//
// 2026-09-23 本番指摘（発注履歴タブ）「表示が多くて見づらい。日付が邪魔している」:
// `trailing`（SectionJumpNav＝表示中ページの全日付チップ列）は、これまで**帯ごとに毎回**
// 描いていた。日付帯が何十も並ぶページでは、同じチップ列がそのまま何十回も繰り返し表示され、
// 一覧が縦にとても長くなっていた。
//
// 直したい形: trailing を描くのは「追従中（stuck）の帯」だけ、何も追従していないとき（スクロール
// 前・最上部にいるとき）は「先頭の帯」だけ。呼び出し側（各ページ）は変えず、この部品 1 か所だけで
// 全ページに効かせる。呼び出し側から渡ってくる既存の信号だけで判定する:
//   - `showGlass`（stuck && visuallyActive）＝このインスタンスが「いちばん後ろの stuck セクション」
//     として選ばれている、まさにその帯。ここは何もしなくても「追従中の帯」の条件そのもの。
//   - 「先頭の帯」＝一覧の中でいちばん上に描かれている StickySectionHeader。これは呼び出し側の
//     状態を増やさずに、DOM 上の並び順から判定する（`.sb-sticky-row` の中で自分が最初かどうか）。
//   - 「何も追従していない」＝画面のどこにも `.sb-sticky-row.is-stuck`（＝floating 中の帯）が無い。
//     これも DOM を見れば分かる（floating の帯だけがこのクラスを持つ）。
// どちらも既存のクラス名（`sb-sticky-row` / `is-stuck`）を使った DOM 参照だけで済み、
// 新しいコンテキスト・レジストリを持たずに 1 ファイルの変更で全ページに効く。
// 「先頭の帯」の判定はこのインスタンスだけで完結する軽い処理（querySelector で先頭1件を見るだけ）
// だが、cross-instance の scroll 監視（`anySectionStuck` の再計算）は「自分が先頭のときだけ」
// 有効にする（200件表示のような帯が多い一覧で、全帯が常時 scroll listener を持つ事態を避ける
// ため。2026-09-15 の SectionJumpNav 性能修正と同じ配慮）。
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { shouldShowStickyTrailing } from '../lib/sticky-trailing-visibility';

/** 帯の高さ（globals.css の .sb-sticky-inner と揃える）。 */
const BAND_HEIGHT_PX = 32;

/**
 * 帯の left/width の基準にする「一覧の外枠」を探す。
 * table を包む最も近い「overflow が visible でない箱」（横スクロール用の div ／角丸で切るカード）を
 * 使う。見つからなければ table 自身。表が横スクロールしていても画面上の一覧の幅が取れる。
 */
function findListBoundsElement(sentinel: HTMLElement): HTMLElement {
  const table = sentinel.closest('table') ?? sentinel;
  let node = table.parentElement;
  while (node && node !== document.body) {
    const style = getComputedStyle(node);
    if (style.overflowX !== 'visible' || style.overflowY !== 'visible') return node;
    node = node.parentElement;
  }
  return table as HTMLElement;
}

/**
 * 押し出し（push-off）の基準になる「次のセクション見出しのセル」を探す。
 * 同じ table の中の .sb-sticky-cell を並び順に見て、自分のセルの次を返す。最後のセクションなら null。
 */
function findNextSectionCell(sentinel: HTMLElement): HTMLElement | null {
  const ownCell = sentinel.nextElementSibling?.querySelector<HTMLElement>('.sb-sticky-cell') ?? null;
  if (!ownCell) return null;
  const scope: ParentNode = sentinel.closest('table') ?? document;
  const cells = Array.from(scope.querySelectorAll<HTMLElement>('.sb-sticky-cell'));
  const index = cells.indexOf(ownCell);
  if (index < 0) return null;
  return cells[index + 1] ?? null;
}

export function StickySectionHeader({
  topPx,
  colSpan,
  children,
  className,
  id,
  trailing,
  visuallyActive = true,
  onStuckChange,
  dataTour,
  pushOff = false,
  singleTrailing = false,
}: {
  /** stuck 時に固定する top（px）。畳み時は浮遊カプセルの下（60px 目安）、通常時は上段バーの高さに合わせて呼び出し側が計算する。 */
  topPx: number;
  colSpan: number;
  children: ReactNode;
  className?: string;
  /** 見出しの実体（.sb-sticky-inner）に付ける id。「次のグループ／次の日付」ジャンプ導線の着地点として使う。 */
  id?: string;
  /**
   * 見出し右端に置く要素（「次のグループ ▸」等）。無ければ何も出さない。
   * singleTrailing のときは「追従中の帯」か「何も追従していないときの先頭の帯」の1本だけに出す。
   */
  trailing?: ReactNode;
  /** false のときは stuck でもガラス化しない（複数セクション同時 stuck の重なり防止。既定 true）。 */
  visuallyActive?: boolean;
  /** stuck 状態が変わるたびに呼ばれる（useLastStuckSection と組み合わせて使う）。 */
  onStuckChange?: (stuck: boolean) => void;
  /**
   * ガイドツアーのスポットライト対象にする data-tour 値。常に通常フローに残る td に付ける
   * （帯の div は stuck 中 body へ portal されるため、位置の基準に使えない）。
   * 同じ値を複数の見出しに付けないこと（querySelector は先頭1件しか見ない）。
   */
  dataTour?: string;
  /**
   * 次の見出しが近づいたら帯を上へ押し出す（CSS sticky と同じ受け渡し。2026-09-23 smologi）。
   * 既定 false（帯は topPx に固定のまま、貼り付きが次の帯へ切り替わる）。
   */
  pushOff?: boolean;
  /**
   * trailing を「追従中の帯」か「何も追従していないときの先頭の帯」の1本だけに出す
   * （2026-09-23 smologi）。既定 false（trailing を渡した帯すべてに出す）。
   */
  singleTrailing?: boolean;
}) {
  const [stuck, setStuck] = useState(false);
  const [fixedBounds, setFixedBounds] = useState<{ left: number; width: number; inView: boolean } | null>(null);
  const sentinelRef = useRef<HTMLTableRowElement | null>(null);
  const rowRef = useRef<HTMLTableRowElement | null>(null);
  const nextCellRef = useRef<HTMLElement | null>(null);
  // 次の見出しに押し出された帯の top。次の見出しがまだ遠ければ topPx、画面上端より上へ
  // 抜けきったら -BAND_HEIGHT_PX に丸める（丸めることで遠いセクションは値が動かず再レンダーしない）。
  const [pushTopPx, setPushTopPx] = useState<number | null>(null);

  /** 次の見出しに押されているか（押し出し量を実測できていて、まだ線より上に余地がある）。 */
  const pushed = pushTopPx !== null && pushTopPx < topPx;
  // 帯を描く top。貼り付きを持っている側は線（topPx）まで、持っていない（次へ渡した）側は
  // 「線の真上」までに制限する。IntersectionObserver は 1 フレーム遅れて発火することがあり、
  // 制限しないと新旧の帯が 1px 重なるフレームができる。
  const bandTopPx = visuallyActive
    ? (pushTopPx === null ? topPx : Math.min(topPx, pushTopPx))
    : Math.min(topPx - BAND_HEIGHT_PX, pushTopPx ?? topPx);
  /** 押し出されて画面上端より上へ抜けた（もう描く必要がない）。 */
  const pushedOut = bandTopPx <= -BAND_HEIGHT_PX;
  // 貼り付き中の帯を出す条件。いま貼り付きを持っている（visuallyActive）セクションに加えて、
  // 「次へ渡したが、まだ押し出され切っていない」セクションも出す（切替の瞬間のポップ防止）。
  const showGlass = stuck && !pushedOut && (visuallyActive || pushed);
  // 2026-09-23 マージ（#604 帯ジャンプ列 × #607 押し出し）: trailing の出し分けは
  // showGlass ではなく「いま貼り付きを持っている帯か」で見る。#607 以降 showGlass は
  // 受け渡しの前後だけ 2 本のインスタンスで同時に true になるため、そのまま使うと
  // ジャンプ列が一瞬だけ二重（線の上と線の位置）に出てしまう。
  const holdsBand = stuck && visuallyActive;

  // 「先頭の帯」判定: 一覧の中で、いま画面に出ている StickySectionHeader のうち
  // DOM 上いちばん最初のものかどうか。何番目の日付／グループかではなく、実際に
  // レンダーされている最初の行を見る（絞り込み・並べ替え・ページ送りでも自然に付いてくる）。
  // 同じクラス名を使う他ページの一覧が同時に画面上に無い前提（通常は1ページ1一覧）。
  const [isFirstRow, setIsFirstRow] = useState(false);
  // 依存配列を持たず毎レンダー後に再判定する（意図的）: 一覧の並び替え・絞り込み・ページ送りで
  // 他の StickySectionHeader インスタンスが増減しても、自分の props/state が変わらないまま
  // 「先頭かどうか」だけが変わることがあるため。setIsFirstRow は真偽値が変わらない限り
  // React が再レンダーを打ち切る（Object.is比較）ので、無限更新はしない。
  // eslint-disable-next-line react-hooks/exhaustive-deps -- 依存配列を意図的に持たない（上のコメント参照）
  useLayoutEffect(() => {
    const el = rowRef.current;
    if (!singleTrailing || !el || typeof document === 'undefined') return;
    setIsFirstRow(document.querySelector('.sb-sticky-row') === el);
  });

  // 「何も追従していない」＝画面のどこにも floating 中の帯（is-stuck）が無いか。
  // 先頭の帯のときだけ監視する（帯が多い一覧で全帯が常時 scroll listener を持たないように）。
  // 自分自身が showGlass のときは以下の disjunction の前段で trailing が出るので、
  // ここが false のままでも表示は壊れない。
  const [noStuckAnywhere, setNoStuckAnywhere] = useState(true);
  useEffect(() => {
    if (!singleTrailing || !isFirstRow || typeof document === 'undefined') return;
    const recompute = () => setNoStuckAnywhere(document.querySelector('.sb-sticky-row.is-stuck') === null);
    recompute();
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => { raf = 0; recompute(); });
    };
    window.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [singleTrailing, isFirstRow]);

  // trailing（SectionJumpNav 等）を描くのは「追従中（stuck）の帯」＝showGlass の
  // 自分自身か、「何も追従していないときの先頭の帯」だけ。他の帯では出さない。
  const showTrailing = !singleTrailing || shouldShowStickyTrailing({ showGlass: holdsBand, isFirstRow, noStuckAnywhere });

  // 一覧の左右8px内側（仕様どおり）に合わせて、stuck 中の position:fixed の left/width を
  // 一覧の外枠の実測値から計算する。
  //
  // inView: 一覧そのものが帯の位置より上へ流れ去ったか（レビュー指摘・2026-09-15）。
  // fixed なので CSS sticky と違い「親の下端で止まる」挙動が無く、一覧の最後尾まで
  // スクロールして表がヘッダーの上まで抜けても、最後のセクションの帯だけが画面上端に
  // 残り続けていた。外枠の下端が帯の下端（top + 32px）より上に来たら帯を消す。
  const measureBounds = useCallback(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const rect = findListBoundsElement(el).getBoundingClientRect();
    setFixedBounds((prev) => {
      const next = {
        left: rect.left + 8,
        width: Math.max(0, rect.width - 16),
        inView: rect.bottom > Math.max(0, topPx) + BAND_HEIGHT_PX,
      };
      if (prev && prev.left === next.left && prev.width === next.width && prev.inView === next.inView) return prev;
      return next;
    });
  }, [topPx]);

  // 押し出し量の実測。次のセクション見出しのセルの上端から帯の高さを引いた値が、
  // 「次の見出しに押されたときに帯が置かれるべき top」になる（CSS sticky と同じ式）。
  const measurePush = useCallback(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    let next = nextCellRef.current;
    if (!next || !next.isConnected) {
      next = findNextSectionCell(sentinel);
      nextCellRef.current = next;
    }
    if (!next) {
      setPushTopPx((prev) => (prev === null ? prev : null));
      return;
    }
    const raw = next.getBoundingClientRect().top - BAND_HEIGHT_PX;
    const clamped = raw >= topPx ? topPx : raw <= -BAND_HEIGHT_PX ? -BAND_HEIGHT_PX : raw;
    setPushTopPx((prev) => (prev === clamped ? prev : clamped));
  }, [topPx]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const nowStuck = entry.boundingClientRect.top < Math.max(0, topPx) + 1;
        setStuck(nowStuck);
        if (nowStuck) { measureBounds(); if (pushOff) measurePush(); }
        else { nextCellRef.current = null; setPushTopPx(null); }
      },
      { threshold: 0, rootMargin: `-${Math.max(0, topPx) + 1}px 0px 0px 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [topPx, measureBounds, measurePush, pushOff]);

  // stuck の実測値（=画面上の実際の位置に基づく判定。visuallyActive とは独立）を呼び出し側へ
  // 報告する。unmount 時は false を報告してから離脱する（useLastStuckSection 側の Set に
  // 消し忘れの key が残らないように）。onStuckChange は呼び出し側で key を bind するクロージャで
  // 毎レンダー新しい関数になりがちなので、依存には含めない（含めると report 発火が無限ループしうる）。
  useEffect(() => {
    onStuckChange?.(stuck);
    return () => onStuckChange?.(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stuck]);

  // stuck のあいだは（表示中かどうかに関わらず）「次の見出しにどれだけ押されているか」を
  // 毎フレーム測る。表示中でないセクションも測るのは、貼り付きを次の帯へ渡したあと
  // 画面上端へ抜けきるまで押し出しを続ける必要があるため。
  // 読むのは次の見出しセル 1 つの getBoundingClientRect だけで、値は上下に丸めてあるので、
  // 受け渡しの前後にいる 2 つ以外のセクションは state が動かず再レンダーしない。
  useEffect(() => {
    if (!pushOff || !stuck) return;
    let raf = 0;
    // 実測は必ず rAF の中で行う（effect 本体から同期的に state を更新しない）。
    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => { raf = 0; measurePush(); });
    };
    schedule();
    // capture: 実スクローラーは #app-main（window はスクロールしない）。
    window.addEventListener('scroll', schedule, true);
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule, true);
      window.removeEventListener('resize', schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [pushOff, stuck, measurePush]);

  // ガラス表示中は、ウィンドウ幅の変化（サイドバー開閉・パネル押しのけ等）にも追従して
  // left/width を測り直す（一覧が横に伸び縮みしても見出しの帯がずれないように）。
  useEffect(() => {
    if (!showGlass) return;
    measureBounds();
    window.addEventListener('resize', measureBounds);
    // スクロール中も測り直す（一覧の下端が帯を追い越したら消すため。上の inView 参照）。
    // capture: 実スクローラーは #app-main（window はスクロールしない）なので window 直付けでは拾えない。
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => { raf = 0; measureBounds(); });
    };
    window.addEventListener('scroll', onScroll, true);
    let ro: ResizeObserver | undefined;
    // 一覧の外枠そのものを監視する（サイドバーの開閉で --sidebar-width が変わると本文の幅が
    // 変わる＝ここが動く）。センチネル行ではなく外枠を見ることで、帯の基準と監視対象を揃える。
    if (typeof ResizeObserver !== 'undefined' && sentinelRef.current) {
      ro = new ResizeObserver(measureBounds);
      ro.observe(findListBoundsElement(sentinelRef.current));
    }
    return () => {
      window.removeEventListener('resize', measureBounds);
      window.removeEventListener('scroll', onScroll, true);
      if (raf) window.cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [showGlass, measureBounds]);

  // 実寸が取れるまでは fixed 化しない（測る前に position:fixed にすると left/width 無しで
  // 画面左上に一瞬飛ぶため）。一覧が帯の位置より上へ流れ去ったとき（inView=false）も出さない。
  const floating = showGlass && !!fixedBounds && fixedBounds.inView;
  // 押し出し中（bandTopPx < topPx）の帯は、トップバーの下端（topPx）より上を切り取る。
  // トップバーの帯を透明にした（2026-10-03）ので、帯がバーの裏を通る間もそのまま見えてしまう。
  // 影（下方向に広がる）は切らないよう、上辺だけ inset する。
  const pushClipStyle = bandTopPx < topPx ? { clipPath: `inset(${Math.min(BAND_HEIGHT_PX, topPx - bandTopPx)}px -40px -40px -40px)` } : undefined;
  const inner = (
    <div
      className={`sb-sticky-inner${floating ? ' sb-sticky-inner-fixed' : ''}`}
      style={floating && fixedBounds ? { top: bandTopPx, left: fixedBounds.left, width: fixedBounds.width, ...pushClipStyle } : undefined}
    >
      <span className="flex min-w-0 items-center overflow-hidden">{children}</span>
      {/* 右側（グループへ移動の一覧など）。残り幅を受け取って右寄せする（中の一覧が
          「入り切る分だけ表示して残りは＋n に畳む」計算をするために、実際の余り幅が要る）。
          追従中の帯／先頭の帯だけに出す（2026-09-23: 帯ごとに毎回出ていたのを1本化）。 */}
      {trailing && showTrailing && <span className="ml-auto flex min-w-0 flex-1 items-center justify-end pl-3">{trailing}</span>}
    </div>
  );

  return (
    <>
      {/* 高さ0のセンチネル。table 内なので有効な行として tr/td で作る。 */}
      <tr ref={sentinelRef} aria-hidden className="pointer-events-none">
        <td colSpan={colSpan} style={{ padding: 0, border: 0, height: 0, lineHeight: 0 }} />
      </tr>
      <tr ref={rowRef} className={`sb-sticky-row${floating ? ' is-stuck' : ''}${className ? ` ${className}` : ''}`}>
        {/* 高さは常に32pxで固定する（ガラス表示中は中の div が position:fixed で
            通常フローから抜けるため、td 側で明示しないと行の高さが0に潰れてしまう）。
            id（「次のグループ ▸」の着地点）は常に通常フローに残るこの td に付ける
            （帯の div は fixed 中 body へ portal されるので、位置の基準に使えない）。 */}
        <td id={id} data-tour={dataTour} colSpan={colSpan} className="sb-sticky-cell" style={{ height: 32 }}>
          {floating ? createPortal(inner, document.body) : inner}
        </td>
      </tr>
    </>
  );
}
