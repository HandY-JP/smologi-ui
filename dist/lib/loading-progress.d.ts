export declare const AUTO_LOADING_PROGRESS_LIMIT = 60;
export declare const PASSIVE_LOADING_PROGRESS_LIMIT = 90;
export declare const AUTO_LOADING_PROGRESS_DURATION_MS = 2400;
/**
 * 玉を滑らかに動かすための、切り捨てしない版（本体）。最初の2.4秒で1%から60%まで進め、
 * その後は待ち時間に応じて減速しながら90%まで進める。完了前に100%へ到達しないための疑似進捗。
 */
export declare function getSmoothLoadingProgress(elapsedMs: number, durationMs?: number): number;
/** 整数版（切り捨て）。小数版を丸めただけ。 */
export declare function getAutomaticLoadingProgress(elapsedMs: number, durationMs?: number): number;
/** 切り捨てしない版の表示値（本体）。実進捗は 60〜100% に割り当て、後退させない。 */
export declare function getSmoothDisplayedProgress(smoothAutomatic: number, actualProgress?: number): number;
/** 実進捗 (0〜100) は60〜100%に割り当て、待ち時間による表示より後退させない（整数版）。 */
export declare function getDisplayedLoadingProgress(automaticProgress: number, actualProgress?: number): number;
//# sourceMappingURL=loading-progress.d.ts.map