// ボタンや行の中の小さいくるくる（10〜20px）（v0.37.0）。画面ぜんたいの読み込みは HandyPortalLoader を使う。
//
// MiniSpinner: 線の輪（`animate-spin rounded-full border-2 …` の span）。大きさ・線の太さ・色・並び方は
// それぞれクラスで渡す（空文字で外せる）。既定はスモロジの InlineActionSpinner と同じ形
//   = `inline-block h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-line-strong border-t-ink-muted`。
//   <MiniSpinner />                                                      … 既定（灰色の輪）
//   <MiniSpinner size="h-4 w-4" tone="border-white/30 border-t-white" /> … 主ボタンの中
//   <MiniSpinner tone="border-current border-t-transparent" />           … 文字色に合わせる
//   <MiniSpinner layout="block" size="h-9 w-9" className="mx-auto mb-4" />
//   <MiniSpinner label="保存しています" />                                  … 読み上げる（role="status"）
//
// ArcSpinner: 薄い円＋濃い弧の svg（`opacity-25` の円と `opacity-75` の弧）。大きさ・色は className。
//   <ArcSpinner className="h-4 w-4" />

export interface MiniSpinnerProps {
  /** 大きさのクラス。既定 'h-3.5 w-3.5'。 */
  size?: string;
  /** 色のクラス（輪の地の色と回る部分の色）。既定 'border-line-strong border-t-ink-muted'。 */
  tone?: string;
  /** 線の太さのクラス。既定 'border-2'。 */
  thickness?: string;
  /** 並び方のクラス。既定 'inline-block shrink-0'（ブロックにするなら 'block'、外すなら ''）。 */
  layout?: string;
  /** 余白・速さなどの追加クラス（例 'mt-1'・'motion-reduce:animate-none'・'opacity-70'）。 */
  className?: string;
  /** 渡すと role="status" と aria-label を付ける。無いときは aria-hidden。 */
  label?: string;
}

export function MiniSpinner({
  size = 'h-3.5 w-3.5',
  tone = 'border-line-strong border-t-ink-muted',
  thickness = 'border-2',
  layout = 'inline-block shrink-0',
  className = '',
  label,
}: MiniSpinnerProps) {
  const a11y = label ? { role: 'status' as const, 'aria-label': label } : { 'aria-hidden': true as const };
  const cls = [layout, size, 'animate-spin rounded-full', thickness, tone, className].filter(Boolean).join(' ');
  return <span className={cls} {...a11y} />;
}

/** 薄い円＋濃い弧の svg のくるくる。大きさ・色は className（既定 h-3.5 w-3.5、色は currentColor）。 */
export function ArcSpinner({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}
