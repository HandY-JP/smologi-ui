// 追加シートの候補に描く小さな見本（データは使わず CSS だけ）。
import type { WidgetPreview } from './types';

/** データを使わず CSS だけで描く小さな見本。色は currentColor の濃淡だけ（背景は opacity の層）。 */
export function WidgetPreviewArt({ kind }: { kind: WidgetPreview }) {
  return (
    <div aria-hidden className="relative mb-2 flex h-14 items-end overflow-hidden rounded-lg p-2">
      <span className="absolute inset-0 bg-current opacity-5" />
      {kind === 'chart' ? (
        <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="relative h-full w-full">
          <polyline points="0,26 16,20 32,23 48,12 64,15 80,6 100,9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity="0.6" />
        </svg>
      ) : kind === 'bars' ? (
        <div className="relative flex h-full w-full items-end gap-1.5">
          {[40, 65, 50, 85, 60, 95].map((h, i) => <span key={i} className="flex-1 rounded-sm bg-current opacity-40" style={{ height: `${h}%` }} />)}
        </div>
      ) : kind === 'list' ? (
        <div className="relative flex h-full w-full flex-col justify-between">
          {[90, 70, 80].map((w, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-current opacity-40" />
              <span className="h-1.5 rounded-full bg-current opacity-30" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="relative flex w-full flex-col gap-1.5 self-center">
          <span className="h-3 w-2/5 rounded-sm bg-current opacity-50" />
          <span className="h-1.5 w-3/5 rounded-full bg-current opacity-25" />
        </div>
      )}
    </div>
  );
}
