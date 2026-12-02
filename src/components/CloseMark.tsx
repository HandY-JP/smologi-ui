// 閉じる・解除の印（細い ×）。絞り込みチップの解除などで、文字の「×」の代わりに使う（v0.30.0）。
// 大きさは className（既定 h-3 w-3）、色は currentColor。読み上げはボタン側の aria-label に書く。
export function CloseMark({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
