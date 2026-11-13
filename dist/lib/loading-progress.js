const AUTO_LOADING_PROGRESS_LIMIT = 60;
const PASSIVE_LOADING_PROGRESS_LIMIT = 90;
const AUTO_LOADING_PROGRESS_DURATION_MS = 2400;
function clampProgress(progress) {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(100, Math.max(0, progress));
}
function getSmoothLoadingProgress(elapsedMs, durationMs = AUTO_LOADING_PROGRESS_DURATION_MS) {
  const safeDuration = Math.max(1, durationMs);
  const e = Math.max(0, elapsedMs);
  if (e <= safeDuration) return 1 + e / safeDuration * (AUTO_LOADING_PROGRESS_LIMIT - 1);
  const w = e - safeDuration;
  if (w <= 5e3) return AUTO_LOADING_PROGRESS_LIMIT + w / 5e3 * 15;
  if (w <= 15e3) return 75 + (w - 5e3) / 1e4 * 9;
  return Math.min(PASSIVE_LOADING_PROGRESS_LIMIT, 84 + (w - 15e3) / 2e4 * 6);
}
function getAutomaticLoadingProgress(elapsedMs, durationMs = AUTO_LOADING_PROGRESS_DURATION_MS) {
  return Math.floor(getSmoothLoadingProgress(elapsedMs, durationMs));
}
function getSmoothDisplayedProgress(smoothAutomatic, actualProgress) {
  const automatic = Math.min(PASSIVE_LOADING_PROGRESS_LIMIT, Math.max(1, smoothAutomatic));
  const actual = actualProgress === void 0 ? void 0 : clampProgress(actualProgress);
  if (actual === 100) return 100;
  if (automatic < AUTO_LOADING_PROGRESS_LIMIT || actual === void 0) return automatic;
  return Math.max(automatic, AUTO_LOADING_PROGRESS_LIMIT + actual * 0.4);
}
function getDisplayedLoadingProgress(automaticProgress, actualProgress) {
  return Math.round(getSmoothDisplayedProgress(Math.round(automaticProgress), actualProgress));
}
export {
  AUTO_LOADING_PROGRESS_DURATION_MS,
  AUTO_LOADING_PROGRESS_LIMIT,
  PASSIVE_LOADING_PROGRESS_LIMIT,
  getAutomaticLoadingProgress,
  getDisplayedLoadingProgress,
  getSmoothDisplayedProgress,
  getSmoothLoadingProgress
};
//# sourceMappingURL=loading-progress.js.map