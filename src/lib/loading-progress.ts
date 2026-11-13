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
 * 最初の2.4秒で1%から60%まで進め、その後は待ち時間に応じて減速しながら
 * 90%まで進める。完了前に100%へ到達しないための疑似進捗。
 */
export function getAutomaticLoadingProgress(
  elapsedMs: number,
  durationMs = AUTO_LOADING_PROGRESS_DURATION_MS,
): number {
  const safeDuration = Math.max(1, durationMs);
  const safeElapsed = Math.max(0, elapsedMs);
  if (safeElapsed <= safeDuration) {
    const elapsedRatio = safeElapsed / safeDuration;
    return Math.floor(1 + elapsedRatio * (AUTO_LOADING_PROGRESS_LIMIT - 1));
  }

  const waitingMs = safeElapsed - safeDuration;
  if (waitingMs <= 5_000) {
    return AUTO_LOADING_PROGRESS_LIMIT + Math.floor((waitingMs / 5_000) * 15);
  }
  if (waitingMs <= 15_000) {
    return 75 + Math.floor(((waitingMs - 5_000) / 10_000) * 9);
  }
  return Math.min(
    PASSIVE_LOADING_PROGRESS_LIMIT,
    84 + Math.floor(((waitingMs - 15_000) / 20_000) * 6),
  );
}

/**
 * 実進捗 (0〜100) は60〜100%に割り当て、待ち時間による表示より後退させない。
 */
export function getDisplayedLoadingProgress(
  automaticProgress: number,
  actualProgress?: number,
): number {
  const automatic = Math.min(PASSIVE_LOADING_PROGRESS_LIMIT, Math.max(1, Math.round(automaticProgress)));
  const actual = actualProgress === undefined ? undefined : clampProgress(actualProgress);

  // API完了は待ち時間に関係なく100%まで進める。
  if (actual === 100) return 100;

  if (automatic < AUTO_LOADING_PROGRESS_LIMIT || actual === undefined) {
    return automatic;
  }

  return Math.max(automatic, Math.round(AUTO_LOADING_PROGRESS_LIMIT + actual * 0.4));
}

/**
 * 玉を滑らかに動かすための、切り捨てしない版（同じ区切り・同じ速さ）。
 * `getAutomaticLoadingProgress` と整数部は一致する。
 */
export function getSmoothLoadingProgress(elapsedMs: number): number {
  const e = Math.max(0, elapsedMs);
  const d = AUTO_LOADING_PROGRESS_DURATION_MS;
  if (e <= d) return 1 + (e / d) * (AUTO_LOADING_PROGRESS_LIMIT - 1);
  const w = e - d;
  if (w <= 5_000) return AUTO_LOADING_PROGRESS_LIMIT + (w / 5_000) * 15;
  if (w <= 15_000) return 75 + ((w - 5_000) / 10_000) * 9;
  return Math.min(PASSIVE_LOADING_PROGRESS_LIMIT, 84 + ((w - 15_000) / 20_000) * 6);
}

/** 切り捨てしない版の表示値。実進捗は 60〜100% に割り当て、後退させない。 */
export function getSmoothDisplayedProgress(smoothAutomatic: number, actualProgress?: number): number {
  const automatic = Math.min(PASSIVE_LOADING_PROGRESS_LIMIT, Math.max(1, smoothAutomatic));
  const actual = actualProgress === undefined ? undefined : clampProgress(actualProgress);
  if (actual === 100) return 100;
  if (automatic < AUTO_LOADING_PROGRESS_LIMIT || actual === undefined) return automatic;
  return Math.max(automatic, AUTO_LOADING_PROGRESS_LIMIT + actual * 0.4);
}
