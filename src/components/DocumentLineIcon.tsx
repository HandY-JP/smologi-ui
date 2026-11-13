/**
 * 書類（ノート）の線のアイコン。角を折った紙に 2 本の行。
 *
 * 「この行のくわしい内容・履歴を見る」ボタンに使う（Smologi の商品一覧の「入出荷・発注ログを表示」、
 * 商品詳細の「ログ（変更履歴）」、発注候補の「不足や待っている受注を見る」）。
 * Smologi 本体の src/components/icons/DocumentLineIcon.tsx と同じ名前・同じ引数・同じ絵。
 */
export function DocumentLineIcon({ className = 'h-4 w-4', strokeWidth = 2 }: {
  /** 大きさ・色のクラス（既定は h-4 w-4）。親の CSS で大きさを決める所では空文字を渡す。 */
  className?: string;
  /** 線の太さ（既定 2）。道具バーのように細い線でそろえる所は 1.8。 */
  strokeWidth?: number;
}) {
  return (
    <svg className={className || undefined} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={strokeWidth} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.5L19 8.5V19a2 2 0 01-2 2z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 3v6h6" />
    </svg>
  );
}
