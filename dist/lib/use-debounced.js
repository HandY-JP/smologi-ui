"use client";
import { useEffect, useMemo, useRef, useState } from "react";
function useDebouncedValue(value, ms) {
  const [debounced, setDebounced] = useState(() => value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(() => value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}
function useDebouncedCallback(fn, ms) {
  const fnRef = useRef(fn);
  const msRef = useRef(ms);
  fnRef.current = fn;
  msRef.current = ms;
  const timerRef = useRef(null);
  const debounced = useMemo(() => {
    const cancel = () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    const run = (...args) => {
      cancel();
      const target = fnRef.current;
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        target(...args);
      }, msRef.current);
    };
    return Object.assign(run, { cancel });
  }, []);
  useEffect(() => debounced.cancel, [debounced]);
  return debounced;
}
export {
  useDebouncedCallback,
  useDebouncedValue
};
//# sourceMappingURL=use-debounced.js.map