// v0.41.0: 回答のリンク（link）。Seller・スモロジにあった同じテストをここへ移した。
import { describe, expect, it } from 'vitest';
import { supportChatLinkRegExp } from '../src/suzy-chat';

const links = (t: string) => [...t.matchAll(supportChatLinkRegExp())].map((m) => m[2]);

describe('回答のリンク', () => {
  it('/customer のアプリ内パスだけリンクにする', () => {
    expect(links('[商品](/customer/products) と [一覧](/customer/products?tab=a#x) と [TOP](/customer)')).toEqual([
      '/customer/products',
      '/customer/products?tab=a#x',
      '/customer',
    ]);
  });
  it('https・//・\\・/customer 以外・/customerx は文字のまま', () => {
    expect(links('[a](https://example.com) [b](//evil.com) [c](/\\evil.com) [d](/admin/x) [e](/customerx/y) [f](/customer/\\x)')).toEqual([]);
  });

  const sellerLinks = (t: string) => [...t.matchAll(supportChatLinkRegExp('/amazon,/rakuten'))].map((m) => m[2]);
  it('カンマ区切りで複数: /amazon と /rakuten のアプリ内パスだけリンクにする', () => {
    expect(sellerLinks('[注文](/amazon/orders) と [一覧](/amazon/listing?tab=a#x) と [楽天](/rakuten/orders) と [TOP](/amazon)')).toEqual([
      '/amazon/orders',
      '/amazon/listing?tab=a#x',
      '/rakuten/orders',
      '/amazon',
    ]);
  });
  it('https・//・\\・許可外・/amazonx は文字のまま', () => {
    expect(sellerLinks('[a](https://example.com) [b](//evil.com) [c](/\\evil.com) [d](/admin/x) [e](/amazonx/y) [f](/amazon/\\x) [g](/customer/products)')).toEqual([]);
  });
});
