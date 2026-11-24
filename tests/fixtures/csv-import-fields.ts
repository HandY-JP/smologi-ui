import type { MatchField } from '../../src/lib/csv-import/header-match';

/** smologi の商品マスタCSVの項目（テスト用の抜粋。別名の癖を移設前と同じ条件で確かめる）。 */
export const PRODUCT_FIELDS: MatchField[] = [
  { key: 'productCode', label: '商品コード', aliases: ['商品cd', 'sku', '品番', '型番', '商品番号', 'productcode'] },
  { key: 'janCode', label: 'バーコード', aliases: ['jan', 'ean', 'upc', 'gtin', 'JANコード', 'バーコード', 'jancode', 'jan/ean'] },
  { key: 'productName', label: '商品名', aliases: ['品名', '名称', '商品名称', 'タイトル', 'productname', 'itemname'] },
  { key: 'caseQuantity', label: 'ケース入数（発注・請求）', aliases: ['ケース入数', 'ケース数', '入数', 'ケース', '内箱入数', 'casequantity'] },
  { key: 'supplierName', label: '標準仕入先', aliases: ['仕入先', '仕入先名', 'supplier', 'ベンダー', '取引先'], excludeIfIncludes: ['コード', 'code', '品番', '型番', '番号', 'cd', 'id'] },
  { key: 'caseJanCode', label: 'ケースJAN（ITF）', aliases: ['ケースjan', 'ケースjan1', 'itf', 'itfコード', 'ケースバーコード', '集合包装', 'gtin14', 'gtin-14', '外装バーコード'] },
];
