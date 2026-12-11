import { describe, expect, it } from 'vitest';
import { draftFor } from '../src/dashboard-kit/layout';

describe('draftFor', () => {
  const items = [{ id: 'a' }];
  it('同じキーなら下書きを返す', () => {
    expect(draftFor({ key: 'A', items }, 'A')).toBe(items);
  });
  it('キーが違えば null（別アカウントに保存しない）', () => {
    expect(draftFor({ key: 'A', items }, 'B')).toBeNull();
  });
  it('下書きなしは null、キー未指定同士は有効', () => {
    expect(draftFor(null, 'A')).toBeNull();
    expect(draftFor({ key: undefined, items }, undefined)).toBe(items);
  });
});
