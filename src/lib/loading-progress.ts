// 読み込み表示の「進み方」の計算（Seller の src/lib/loading-progress.ts から移した。v0.24 系で共通化）。
// 本当の完了率は分からないので、最初の 2.4 秒で 60% まで進め、その後は減速しながら 90% まで進める疑似進捗。
export const AUTO_LOADING_PROGRESS_LIMIT = 60;
export const PASSIVE_LOADING_PROGRESS_LIMIT = 90;
export const AUTO_LOADING_PROGRESS_DURATION_MS = 2_400;

function clampProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(100, Math.max(0, progress));
}

/**
 * 玉を滑らかに動かすための、切り捨てしない版（本体）。最初の2.4秒で1%から60%まで進め、
 * その後は待ち時間に応じて減速しながら90%まで進める。完了前に100%へ到達しないための疑似進捗。
 */
export function getSmoothLoadingProgress(
  elapsedMs: number,
  durationMs = AUTO_LOADING_PROGRESS_DURATION_MS,
): number {
  const safeDuration = Math.max(1, durationMs);
  const e = Math.max(0, elapsedMs);
  if (e <= safeDuration) return 1 + (e / safeDuration) * (AUTO_LOADING_PROGRESS_LIMIT - 1);
  const w = e - safeDuration;
  if (w <= 5_000) return AUTO_LOADING_PROGRESS_LIMIT + (w / 5_000) * 15;
  if (w <= 15_000) return 75 + ((w - 5_000) / 10_000) * 9;
  return Math.min(PASSIVE_LOADING_PROGRESS_LIMIT, 84 + ((w - 15_000) / 20_000) * 6);
}

/** 整数版（切り捨て）。小数版を丸めただけ。 */
export function getAutomaticLoadingProgress(
  elapsedMs: number,
  durationMs = AUTO_LOADING_PROGRESS_DURATION_MS,
): number {
  return Math.floor(getSmoothLoadingProgress(elapsedMs, durationMs));
}

/** 切り捨てしない版の表示値（本体）。実進捗は 60〜100% に割り当て、後退させない。 */
export function getSmoothDisplayedProgress(smoothAutomatic: number, actualProgress?: number): number {
  const automatic = Math.min(PASSIVE_LOADING_PROGRESS_LIMIT, Math.max(1, smoothAutomatic));
  const actual = actualProgress === undefined ? undefined : clampProgress(actualProgress);
  if (actual === 100) return 100;
  if (automatic < AUTO_LOADING_PROGRESS_LIMIT || actual === undefined) return automatic;
  return Math.max(automatic, AUTO_LOADING_PROGRESS_LIMIT + actual * 0.4);
}

/** 実進捗 (0〜100) は60〜100%に割り当て、待ち時間による表示より後退させない（整数版）。 */
export function getDisplayedLoadingProgress(
  automaticProgress: number,
  actualProgress?: number,
): number {
  return Math.round(getSmoothDisplayedProgress(Math.round(automaticProgress), actualProgress));
}
