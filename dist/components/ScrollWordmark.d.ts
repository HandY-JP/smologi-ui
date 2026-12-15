/**
 * スクロールで塗られる大きな文字（v0.40.0。既定は「Smologi.」）。
 *
 * 輪郭だけの文字が、スクロールで画面に入るにつれて左から塗られる。塗りの割合は要素の CSS 変数 `--wp`（0%〜100%）で、
 * スクロールのたびに requestAnimationFrame で 1 回だけ更新する。見た目は `wordmark.css`（styles.css にも入っている）。
 * モバイル（smologi-mobile の components/mobile/scroll-wordmark/）から移した。動きは同じ。
 *
 * - 書体: パッケージは書体を読み込まない。CSS 変数 `--wordmark-font`（祖先に置いてもよい）か、`className` で当てる。
 *   どちらも無ければ親の書体のまま（太さは 800）。Next なら `Geist({ weight: '800', subsets: ['latin'], variable: '--wordmark-font' })`
 *   の `.variable` を渡す（README「スクロールで塗られるワードマーク」）。
 * - スクロール枠: `scrollRef`（要素の ref）→ `scrollSelector`（祖先のセレクタ）→ 一番近いスクロールする祖先 → window の順。
 * - モーション低減設定（prefers-reduced-motion: reduce）では最初から全部塗る（スクロールを見ない）。
 * - 飾りなので `aria-hidden`。サーバーでは `--wp` 無し（= 0%）で描き、表示後に合わせる。
 */
import { type CSSProperties, type RefObject } from 'react';
/** 画面の下端から文字の上端までの距離を、文字の高さ＋余裕（120px）で割った割合（0〜100）。 */
export declare function scrollWordmarkProgress(top: number, height: number, viewportBottom: number): number;
export interface ScrollWordmarkProps {
    /** 文字（既定「Smologi」）。 */
    text?: string;
    /** 末尾にブランドの青い点を付けるか（既定 true）。 */
    dot?: boolean;
    /** スクロール枠（祖先）のセレクタ。省略すると一番近いスクロールする祖先（無ければ window）。 */
    scrollSelector?: string;
    /** スクロール枠の要素の ref。scrollSelector より先に見る。 */
    scrollRef?: RefObject<HTMLElement | null>;
    /** 外側の要素に足すクラス（書体のクラスなど）。 */
    className?: string;
    style?: CSSProperties;
}
export declare function ScrollWordmark({ text, dot, scrollSelector, scrollRef, className, style, }: ScrollWordmarkProps): import("react").JSX.Element;
//# sourceMappingURL=ScrollWordmark.d.ts.map