// v0.29.0: スマホ幅（767px 以下）だけ検索ピルの最小幅を外す。PC の 360px 下限は変えない。
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (name: string) => readFileSync(resolve(__dirname, '../src/components', name), 'utf8');

describe('スマホ幅の検索ピル', () => {
  it('useTopBarFit: PC の下限 360px はそのまま、スマホ幅だけ 44px まで縮める', () => {
    const src = read('useTopBarFit.ts');
    expect(src).toContain('const PILL_MIN_PX = 360;');
    expect(src).toContain('const PILL_MIN_PHONE_PX = 44;');
    expect(src).toContain("'(max-width: 767px)'");
    expect(src).toContain('const pillMinPx = m.phone ? PILL_MIN_PHONE_PX : PILL_MIN_PX;');
    expect(src).toContain('phone: isPhoneWidth()');
  });

  it('SearchFilterBar: 最小幅 20rem は md 以上だけ', () => {
    const src = read('SearchFilterBar.tsx');
    expect(src).toContain('min-w-0 md:min-w-[min(20rem,100%)]');
    expect(src).not.toMatch(/[\s`]min-w-\[20rem\]/);
  });
});
