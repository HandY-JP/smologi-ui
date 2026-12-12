import { describe, expect, it } from 'vitest';
import { shouldShowStickyTrailing } from '../src/lib/sticky-trailing-visibility';

// 本番指摘（2026-09-23・発注履歴タブ）「表示が多くて見づらい」の直し:
// trailing（SectionJumpNav＝日付/グループへのジャンプ一覧）は、一覧に並ぶ帯すべてでは
// なく「追従中の帯」か「何も追従していないときの先頭の帯」のどちらか1つだけに出す。
// このテストは shouldShowStickyTrailing の真理値表を固定する
// （DOM 観測＝StickySectionHeader.tsx 側の isFirstRow / noStuckAnywhere の実測自体は、
// この一覧はjsdomの無い環境のためここでは対象外）。
describe('shouldShowStickyTrailing', () => {
  it('追従中（stuck の勝者）の帯では、先頭かどうかに関わらず true', () => {
    expect(shouldShowStickyTrailing({ showGlass: true, isFirstRow: false, noStuckAnywhere: false })).toBe(true);
    expect(shouldShowStickyTrailing({ showGlass: true, isFirstRow: true, noStuckAnywhere: false })).toBe(true);
  });

  it('何も追従していない（noStuckAnywhere）ときは、先頭の帯だけ true', () => {
    expect(shouldShowStickyTrailing({ showGlass: false, isFirstRow: true, noStuckAnywhere: true })).toBe(true);
    expect(shouldShowStickyTrailing({ showGlass: false, isFirstRow: false, noStuckAnywhere: true })).toBe(false);
  });

  it('どこかの帯が追従中のときは、先頭でも自分が追従中でなければ false（重複表示を防ぐ）', () => {
    expect(shouldShowStickyTrailing({ showGlass: false, isFirstRow: true, noStuckAnywhere: false })).toBe(false);
  });

  it('先頭でも無く、誰も追従していない訳でも無ければ false', () => {
    expect(shouldShowStickyTrailing({ showGlass: false, isFirstRow: false, noStuckAnywhere: false })).toBe(false);
  });
});
