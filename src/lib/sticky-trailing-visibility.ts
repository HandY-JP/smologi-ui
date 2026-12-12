/**
 * StickySectionHeader（一覧の日付／グループ見出し帯）の trailing（SectionJumpNav 等）を
 * 描くかどうかの純粋な判定。
 *
 * 本番指摘（2026-09-23・発注履歴タブ）「表示が多くて見づらい。日付が邪魔しているのかな」:
 * 以前は帯（StickySectionHeader）ごとに毎回 trailing を描いていたため、日付帯が何十も
 * 並ぶページでは同じジャンプ一覧が何十回も繰り返し表示されていた。
 *
 * 直した規則: trailing を描くのは「追従中（stuck）の帯」＝一覧の中でいちばん後ろの
 * stuck セクションとして選ばれ、いままさにガラス表示中の帯（showGlass）だけ。
 * まだ何も追従していない（スクロール前・最上部にいる）ときは、代わりに「先頭の帯」だけに出す。
 *
 * components/StickySectionHeader.tsx（singleTrailing）から呼ぶ（DOM 上の「先頭かどうか」「他に追従中の帯が無いか」の
 * 実測は同ファイルの useLayoutEffect/useEffect が担い、ここでは判定式だけを持つ）。
 */
export function shouldShowStickyTrailing(params: {
  /** このインスタンスが「いちばん後ろの stuck セクション」として選ばれ、ガラス表示中か。 */
  showGlass: boolean;
  /** 一覧の中で DOM 上いちばん最初の StickySectionHeader か。 */
  isFirstRow: boolean;
  /** 画面のどこにも floating 中（is-stuck）の帯が無いか。 */
  noStuckAnywhere: boolean;
}): boolean {
  return params.showGlass || (params.isFirstRow && params.noStuckAnywhere);
}
