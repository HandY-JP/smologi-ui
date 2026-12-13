'use client';
// 入力を少し待ってから使う（debounce）を毎回手書きしていたものの 1 本化。
//
// useDebouncedValue は、各アプリでいちばん多い形
//   const [q, setQ] = useState(初期値);
//   useEffect(() => { const t = setTimeout(() => setQ(value), ms); return () => clearTimeout(t); }, [value]);
// と同じ動き: 値が変わるたびに待ち直し、止まってから ms 後に 1 回だけ反映（後ろ側だけ。先頭では反映しない）。
// 初期値は value そのもの（最初の描画から value と同じ値を返す）。外したとき・値が変わったときは待ちを消す。
//
// useDebouncedCallback は「timerRef を消して setTimeout し直す」手書きと同じ動き: 呼ぶたびに待ち直し、
// 最後に呼んだときの関数と引数で ms 後に 1 回だけ実行する。外したら待ちを消す（実行しない）。cancel() で待ちを消せる。
import { useEffect, useMemo, useRef, useState } from 'react';

/** value が ms のあいだ変わらなかったら、その値を返す（それまでは前の値）。 */
export function useDebouncedValue<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState<T>(() => value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(() => value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

export interface DebouncedFunction<A extends unknown[]> {
  (...args: A): void;
  /** まだ実行していない待ちを消す（実行しない）。 */
  cancel: () => void;
}

/**
 * 呼ぶたびに待ち直し、最後の呼び出しから ms 後に 1 回だけ fn を実行する関数を返す（描画をまたいで同じ関数）。
 * 実行するのは「最後に呼んだ時点の fn」と、そのときの引数。外したら待ちを消す。
 */
export function useDebouncedCallback<A extends unknown[]>(fn: (...args: A) => void, ms: number): DebouncedFunction<A> {
  const fnRef = useRef(fn);
  const msRef = useRef(ms);
  fnRef.current = fn;
  msRef.current = ms;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debounced = useMemo(() => {
    const cancel = () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    const run = (...args: A) => {
      cancel();
      const target = fnRef.current;
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        target(...args);
      }, msRef.current);
    };
    return Object.assign(run, { cancel }) as DebouncedFunction<A>;
  }, []);

  useEffect(() => debounced.cancel, [debounced]);
  return debounced;
}
