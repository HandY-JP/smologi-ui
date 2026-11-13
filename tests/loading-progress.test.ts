import { describe, expect, it } from 'vitest';
import {
  AUTO_LOADING_PROGRESS_DURATION_MS,
  PASSIVE_LOADING_PROGRESS_LIMIT,
  getAutomaticLoadingProgress,
  getDisplayedLoadingProgress,
  getSmoothDisplayedProgress,
  getSmoothLoadingProgress,
} from '../src/lib/loading-progress';

describe('loading progress', () => {
  it('automatically advances from 1 to 60, then slowly approaches 90', () => {
    expect(getAutomaticLoadingProgress(0)).toBe(1);
    expect(getAutomaticLoadingProgress(AUTO_LOADING_PROGRESS_DURATION_MS / 2)).toBe(30);
    expect(getAutomaticLoadingProgress(AUTO_LOADING_PROGRESS_DURATION_MS)).toBe(60);
    expect(getAutomaticLoadingProgress(AUTO_LOADING_PROGRESS_DURATION_MS + 5_000)).toBe(75);
    expect(getAutomaticLoadingProgress(AUTO_LOADING_PROGRESS_DURATION_MS + 15_000)).toBe(84);
    expect(getAutomaticLoadingProgress(AUTO_LOADING_PROGRESS_DURATION_MS + 35_000)).toBe(90);
    expect(getAutomaticLoadingProgress(AUTO_LOADING_PROGRESS_DURATION_MS + 60_000)).toBe(PASSIVE_LOADING_PROGRESS_LIMIT);
  });

  it('does not use partial actual progress before 60, but always accepts completion', () => {
    expect(getDisplayedLoadingProgress(42, 50)).toBe(42);
    expect(getDisplayedLoadingProgress(42, 100)).toBe(100);
  });

  it('maps actual progress onto the remaining 60 to 100 range', () => {
    expect(getDisplayedLoadingProgress(60, 0)).toBe(60);
    expect(getDisplayedLoadingProgress(60, 50)).toBe(80);
    expect(getDisplayedLoadingProgress(60, 100)).toBe(100);
  });

  it('keeps passive progress when actual progress is unavailable', () => {
    expect(getDisplayedLoadingProgress(82)).toBe(82);
  });

  it('never moves backwards when actual progress arrives', () => {
    expect(getDisplayedLoadingProgress(82, 25)).toBe(82);
  });

  it('clamps invalid actual progress values', () => {
    expect(getDisplayedLoadingProgress(60, -20)).toBe(60);
    expect(getDisplayedLoadingProgress(60, 140)).toBe(100);
    expect(getDisplayedLoadingProgress(60, Number.NaN)).toBe(60);
  });
});

describe('smooth loading progress (玉の位置)', () => {
  it('matches the stepped version at the break points and is never fractional-behind', () => {
    for (const ms of [0, 1_200, 2_400, 7_400, 17_400, 37_400, 90_000]) {
      const smooth = getSmoothLoadingProgress(ms);
      expect(Math.floor(smooth)).toBe(getAutomaticLoadingProgress(ms));
    }
  });

  it('moves continuously between whole percentages', () => {
    expect(getSmoothLoadingProgress(10)).toBeGreaterThan(1);
    expect(getSmoothLoadingProgress(10)).toBeLessThan(2);
    expect(getSmoothLoadingProgress(Number.MAX_SAFE_INTEGER)).toBe(PASSIVE_LOADING_PROGRESS_LIMIT);
  });

  it('maps actual progress to 60..100 without going backwards', () => {
    expect(getSmoothDisplayedProgress(42.5, 50)).toBe(42.5);
    expect(getSmoothDisplayedProgress(42.5, 100)).toBe(100);
    expect(getSmoothDisplayedProgress(60, 50)).toBe(80);
    expect(getSmoothDisplayedProgress(82.3, 25)).toBe(82.3);
    expect(getSmoothDisplayedProgress(60, Number.NaN)).toBe(60);
  });
});
