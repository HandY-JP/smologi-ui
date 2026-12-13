/** value が ms のあいだ変わらなかったら、その値を返す（それまでは前の値）。 */
export declare function useDebouncedValue<T>(value: T, ms: number): T;
export interface DebouncedFunction<A extends unknown[]> {
    (...args: A): void;
    /** まだ実行していない待ちを消す（実行しない）。 */
    cancel: () => void;
}
/**
 * 呼ぶたびに待ち直し、最後の呼び出しから ms 後に 1 回だけ fn を実行する関数を返す（描画をまたいで同じ関数）。
 * 実行するのは「最後に呼んだ時点の fn」と、そのときの引数。外したら待ちを消す。
 */
export declare function useDebouncedCallback<A extends unknown[]>(fn: (...args: A) => void, ms: number): DebouncedFunction<A>;
//# sourceMappingURL=use-debounced.d.ts.map