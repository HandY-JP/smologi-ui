import { type MatchField } from './header-match';
/** 「取り込まない」を表す当て先。空文字はそのまま「割り当てなし」を意味する。 */
export declare const NO_IMPORT_FIELD = "";
/** 自動検出で見る先頭行数。ここまでに見出しが無ければ 1 行目を見出しとして扱う。 */
export declare const HEADER_SCAN_ROWS = 5;
/** 1 リクエストで送る行数。これを超えるCSVは分割して送り、進捗を出す。 */
export declare const IMPORT_CHUNK_SIZE = 500;
/**
 * 見出し集合のハッシュ。
 *
 * 列の並び順・表記ゆれ（全角/半角・空白・記号）が違っても、同じ集合なら同じ値になる。
 * 「同じ見出しのCSVを次に置いたら前回の対応を再利用する」ための識別子で、
 * 保存先（CustomerCsvMapping.name = `auto:<hash>`）のキーに使う。
 * 暗号用途ではないので FNV-1a で十分（衝突しても「前回の対応が出ない」だけ）。
 */
export declare function headerSignature(headers: string[]): string;
/**
 * 見出し行の自動検出。
 *
 * Excel から出したCSVは先頭に表題行・空行が入ることがあるため、先頭数行のうち
 * 「取り込み先を最も多く自動で当てられた行」を見出しとみなす。同点なら手前を優先する
 * （通常のCSVでは 1 行目が勝つ）。1 件も当たらなければ 0（1行目）を返す。
 */
export declare function detectHeaderRowIndex(rows: string[][], fields: MatchField[], maxScan?: number): number;
/** 列 1 つぶんの「CSVの見出し → 取り込み先」。fieldKey が空文字なら取り込まない。 */
export interface CsvColumnPlanEntry {
    /** CSV の何列目か（0 始まり） */
    index: number;
    /** CSV の見出し文字列（そのまま） */
    header: string;
    /** その列の実データ（先頭の空でない値を数件） */
    samples: string[];
    /** 取り込み先の項目キー。'' = 取り込まない */
    fieldKey: string;
    /** 自動判定で当たった列か（手で変えた後も true のまま。表示の並べ分けにだけ使う） */
    auto: boolean;
}
/** 列のサンプル値（先頭の空でないもの）を最大 count 件。 */
export declare function columnSamples(rows: string[][], index: number, count?: number): string[];
/**
 * CSV の各列に取り込み先を自動で当てる。
 * 既存の別名表（csv-header-match の suggestMapping）をそのまま使うので、
 * 他の取込（出荷依頼・入荷）と判定の癖が揃う。
 */
export declare function buildColumnPlan(headers: string[], rows: string[][], fields: MatchField[]): CsvColumnPlanEntry[];
/** 保存済みの対応（{ fieldKey: header }）を、いまのCSVの列へ当て直す。 */
export declare function applyFieldMapping(plan: CsvColumnPlanEntry[], mapping: Record<string, string>): CsvColumnPlanEntry[];
/** 画面の列プランを保存・送信用の { fieldKey: header } へ。 */
export declare function toFieldMapping(plan: CsvColumnPlanEntry[]): Record<string, string>;
/** 同じ取り込み先に 2 列以上あたっている項目キー（赤で警告する）。 */
export declare function duplicateFieldKeys(plan: CsvColumnPlanEntry[]): string[];
/** CSV の 1 行を { fieldKey: 値 } へ。取り込まない列は落とす。 */
export declare function rowToValues(cols: string[], plan: CsvColumnPlanEntry[]): Record<string, string>;
/** 大きなCSVを分割して送るためのチャンク分け。 */
export declare function chunkRows<T>(rows: T[], size?: number): T[][];
//# sourceMappingURL=column-plan.d.ts.map