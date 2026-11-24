import { describe, expect, it } from 'vitest';
import { decodeCsvFile, parseCsvRows } from '../src/lib/csv-import/parse';

describe('parseCsvRows', () => {
  it('引用符・引用符の中のカンマと改行・"" の逃がしを読む', () => {
    const text = 'a,b,c\r\n"1,2","x\ny","say ""hi"""\n';
    expect(parseCsvRows(text)).toEqual([['a', 'b', 'c'], ['1,2', 'x\ny', 'say "hi"']]);
  });

  it('空行は捨て、セルの前後の空白は除く', () => {
    expect(parseCsvRows('a, b \n\n\nc,d\n')).toEqual([['a', 'b'], ['c', 'd']]);
  });

  it('タブ区切りも読める', () => {
    expect(parseCsvRows('a\tb\n1\t2', '\t')).toEqual([['a', 'b'], ['1', '2']]);
  });
});

describe('decodeCsvFile', () => {
  it('UTF-8 の BOM を落とす', async () => {
    const blob = new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), '注文番号,数量']);
    expect(await decodeCsvFile(blob)).toBe('注文番号,数量');
  });

  it('UTF-8 で読めなければ Shift_JIS として読む', async () => {
    // 「注文」の Shift_JIS
    const blob = new Blob([new Uint8Array([0x92, 0x8d, 0x95, 0xb6])]);
    expect(await decodeCsvFile(blob)).toBe('注文');
  });
});
