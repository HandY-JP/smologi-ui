'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getSmoothDisplayedProgress, getSmoothLoadingProgress } from '../lib/loading-progress';
import { HP_BALL_CSS } from './handy-portal-loader-css';

export type LoaderVariant = 'page' | 'screen' | 'inline';
export type LoaderSize = 'sm' | 'md' | 'lg';
const LOADING_TEXT = 'loading...';

export function DualRingLoader({
  size = 'md',
  className = '',
  label,
}: {
  size?: LoaderSize;
  className?: string;
  label?: string;
}) {
  const accessibilityProps = label
    ? { role: 'status' as const, 'aria-label': label }
    : { 'aria-hidden': true };

  return (
    <span className={`hp-dual-ring hp-dual-ring--${size} ${className}`} {...accessibilityProps}>
      <span className="hp-dual-ring-orbit hp-dual-ring-orbit--outer" />
      <span className="hp-dual-ring-orbit hp-dual-ring-orbit--inner" />
    </span>
  );
}

/**
 * リング + "loading..." の跳ねる文字。
 * `mark` を渡すとリングの代わりにそのノード（アプリ独自のブランドマークなど）を出す。
 */
export function LoadingIndicator({
  size = 'md',
  className = '',
  label,
  mark,
}: {
  size?: LoaderSize;
  className?: string;
  label?: string;
  mark?: ReactNode;
}) {
  const accessibilityProps = label
    ? { role: 'status' as const, 'aria-label': label }
    : { 'aria-hidden': true };
  const ringSize = size === 'sm' ? 'md' : 'lg';

  return (
    <span className={`hp-loading-indicator hp-loading-indicator--${size} ${className}`} {...accessibilityProps}>
      {mark ?? <DualRingLoader size={ringSize} />}
      <span className="hp-loading-text">
        {Array.from(LOADING_TEXT).map((char, index) => (
          <span key={`loading-letter-${index}`} className="hp-loading-letter" style={{ animationDelay: `${index * 70}ms` }}>
            {char}
          </span>
        ))}
      </span>
    </span>
  );
}


function BallStyle() {
  return (
    <style href="hp-ball-loader" precedence="hp-ball-loader">
      {HP_BALL_CSS}
    </style>
  );
}

/**
 * 小さく弾む玉（色は currentColor）。ボタンの中・行の中・一部更新に置く。
 * size: 'sm'（既定・今の輪と同じくらい）/ 'md'（一回り大きい）/ 'lg'（全面の覆い・カードの中央用）。
 */
export function LoadingBall({ className = '', size = 'sm' }: { className?: string; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`hp-ball-hop${size === 'sm' ? '' : ` hp-ball-hop--${size}`} ${className}`.trim()} aria-hidden="true">
      <BallStyle />
      <i />
    </span>
  );
}

const TEXTS = {
  prep: '画面を準備しています',
  load: 'データを読み込んでいます',
  soon: 'もう少しで表示します',
} as const;
const NOTES = {
  none: '',
  slow: 'いつもより時間がかかっています',
  busy: '通信が混み合っています。このままお待ちください',
} as const;
const FAILED_TEXT = '読み込めませんでした';
const STORAGE_PREFIX = 'handy-loading-progress:';

interface Stage {
  text: keyof typeof TEXTS;
  note: keyof typeof NOTES;
  shown: boolean;
}

interface EngineInput {
  actualProgress?: number;
  failed: boolean;
  done: boolean;
}

/**
 * 進みの計算と玉の描画。玉・線は毎フレーム DOM を直接動かし（再描画しない）、
 * 文・注記・「出してよいか」だけが変わったときに state を更新する。
 * sessionStorage に残すのは「進み具合の開始時刻」だけ（同じ場所の再マウントで玉が巻き戻らないように）。
 * 10 秒・30 秒の注記は、この部品がマウントされた時刻から数える。
 * 失敗・完了で消え切った後・reduced-motion（250ms ごと）では回し続けない。幅はマウント時と ResizeObserver で測る。
 */
function useLoaderEngine(input: EngineInput) {
  const ballRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLElement>(null);
  const [stage, setStage] = useState<Stage>({ text: 'prep', note: 'none', shown: false });
  const latest = useRef(input);
  const kick = useRef<() => void>(() => {});
  const resetRequested = useRef(false);
  useEffect(() => {
    latest.current = input;
    kick.current();
  });

  useEffect(() => {
    const key = `${STORAGE_PREFIX}${window.location.pathname}`;
    const mountedAtInit = Date.now();
    let mountedAt = mountedAtInit;
    let startedAt = mountedAtInit;
    try {
      const saved = window.sessionStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved) as { startedAt?: number; savedAt?: number };
        if (typeof parsed.startedAt === 'number' && typeof parsed.savedAt === 'number' && mountedAtInit - parsed.savedAt < 1_500) {
          startedAt = parsed.startedAt;
        }
      }
    } catch {
      // 復元できなくても 1% から始める。
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    // 引き継いだときは、玉が左から走り直さないよう今の位置から始める。
    let cur = startedAt === mountedAtInit ? 1 : getSmoothDisplayedProgress(getSmoothLoadingProgress(mountedAtInit - startedAt));
    let last = performance.now();
    let wasFailed = false;
    let finished = false;
    let running = false;
    let raf = 0;
    let timer = 0;
    let trackWidth = 0;
    let ballSize = 0;

    const measure = () => {
      const ball = ballRef.current;
      trackWidth = ball?.parentElement?.clientWidth ?? 0;
      ballSize = ball?.offsetWidth ?? 0;
    };
    measure();
    const track = ballRef.current?.parentElement;
    const observer = typeof ResizeObserver === 'undefined' || !track ? null : new ResizeObserver(measure);
    if (track) observer?.observe(track);

    const schedule = () => {
      if (reduce) timer = window.setTimeout(() => frame(performance.now()), 250);
      else raf = window.requestAnimationFrame(frame);
    };
    const frame = (t: number) => {
      const { actualProgress, failed, done } = latest.current;
      const dt = Math.min(100, t - last);
      last = t;
      if (failed) {
        // 止める。やり直し（failed が false に戻る）で kick されて再開する。
        wasFailed = true;
        running = false;
        return;
      }
      if (wasFailed || resetRequested.current) {
        // やり直し: 進み具合も注記も最初から数え直す。
        wasFailed = false;
        resetRequested.current = false;
        finished = false;
        mountedAt = Date.now();
        startedAt = mountedAt;
        cur = 1;
      }
      const now = Date.now();
      const progressElapsed = now - startedAt;
      const target = done ? 100 : getSmoothDisplayedProgress(getSmoothLoadingProgress(progressElapsed), actualProgress);
      cur = Math.max(cur, cur + (target - cur) * (reduce ? 1 : 1 - Math.exp(-dt / 70)));
      if (target >= 100 && cur > 99.8) cur = 100;
      if (cur >= 100 && !finished) {
        finished = true;
        try {
          window.sessionStorage.removeItem(key);
        } catch {
          // ストレージ無効環境では削除不要。
        }
      }

      const ball = ballRef.current;
      if (ball && !reduce && ballSize > 0) {
        const holding = !done && cur > 84;
        const rock = holding ? Math.sin(progressElapsed / 420) * 0.6 * Math.min(1, (cur - 84) / 3) : 0;
        const x = ((cur + rock) / 100) * (trackWidth - ballSize) + ballSize / 2;
        ball.style.transform = `translateX(${x.toFixed(1)}px) rotate(${((x / (ballSize / 2)) * 57.3).toFixed(0)}deg)`;
      }
      if (fillRef.current) fillRef.current.style.width = `${cur.toFixed(1)}%`;

      const mountedElapsed = now - mountedAt;
      const text: Stage['text'] = cur < 60 ? 'prep' : cur < 75 ? 'load' : 'soon';
      const note: Stage['note'] = done ? 'none' : mountedElapsed > 30_000 ? 'busy' : mountedElapsed > 10_000 ? 'slow' : 'none';
      const shown = progressElapsed >= 300;
      setStage((prev) => (prev.text === text && prev.note === note && prev.shown === shown ? prev : { text, note, shown }));

      // 消え切ったら止める（done が false に戻れば kick で再開）。
      if (done && cur >= 100 && finished) {
        running = false;
        return;
      }
      schedule();
    };
    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      schedule();
    };
    kick.current = start;
    start();

    return () => {
      kick.current = () => {};
      observer?.disconnect();
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      if (finished || wasFailed) return;
      try {
        window.sessionStorage.setItem(key, JSON.stringify({ startedAt, savedAt: Date.now() }));
      } catch {
        // ストレージ無効環境では進捗引き継ぎを行わない。
      }
    };
  }, []);

  /** 「やり直す」を押したとき、onRetry の前に呼ぶ。進み具合と注記の時計を最初に戻す。 */
  const reset = () => {
    resetRequested.current = true;
    setStage({ text: 'prep', note: 'none', shown: false });
    kick.current();
  };

  return { ballRef, fillRef, stage, reset };
}

/** 文の入れ替え。110ms で薄くなってから替え、位置は動かさない。 */
function FadeText({ text }: { text: string }) {
  const [shownText, setShownText] = useState(text);
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (text === shownText) return undefined;
    setOut(true);
    const timer = window.setTimeout(() => {
      setShownText(text);
      setOut(false);
    }, 110);
    return () => window.clearTimeout(timer);
  }, [text, shownText]);
  return <span className={out ? 'is-out' : undefined}>{shownText}</span>;
}

/**
 * アプリ共通の読み込み表示（線の上を玉が転がる）。進み具合は疑似進捗（最初の2.4秒で60%、その後ゆっくり90%まで）。
 * CSS は部品自身が持つ（`hp-ball-*`、React 19 の `<style href precedence>`）ので、styles.css は要らない。
 *
 * variant: `page`（中央・線＋玉＋文）/ `screen`（全面）/ `inline`（親の幅いっぱいの細い線と小さい玉だけ）。
 * 0.3 秒より短い待ちは何も出さない（場所は先に確保）。`prefers-reduced-motion` では玉を出さず線だけ伸びる。
 */
export function HandyPortalLoader({
  label = '読み込んでいます',
  variant = 'page',
  actualProgress,
  onRetry,
  error,
  done = false,
}: {
  /** 読み上げ用（画面には出さない）。 */
  label?: string;
  variant?: LoaderVariant;
  /** 互換のために受け取るだけで使わない（以前はリングの代わりに出すマーク）。 */
  mark?: ReactNode;
  /** 実処理側で取得できる完了率 (0〜100)。60〜100% の位置に反映する。 */
  actualProgress?: number;
  /** 渡したときだけ、30秒超で「やり直す」、失敗で「もう一度読み込む」を出す。 */
  onRetry?: () => void;
  /** true または文言。玉を止めて灰色にし、失敗の文を出す。 */
  error?: boolean | string;
  /** true で 0.3 秒かけて消える。 */
  done?: boolean;
}) {
  const failed = Boolean(error);
  const { ballRef, fillRef, stage, reset } = useLoaderEngine({ actualProgress, failed, done });
  const inline = variant === 'inline';
  const main = failed ? (typeof error === 'string' ? error : FAILED_TEXT) : TEXTS[stage.text];
  const note = failed ? '' : NOTES[stage.note];
  const retryLabel = failed ? 'もう一度読み込む' : stage.note === 'busy' ? 'やり直す' : '';
  const classes = ['hp-ball', `hp-ball--${variant}`, !stage.shown && !failed && 'is-waiting', failed && 'is-failed', done && 'is-done']
    .filter(Boolean)
    .join(' ');

  return (
    <div role="status" aria-live="polite" aria-busy={!failed && !done} className={classes}>
      <BallStyle />
      <span className="hp-ball__sr">{label}</span>
      <div className="hp-ball__stack hp-ball__late">
        <div className={inline ? 'hp-ball__roll hp-ball__roll--card' : 'hp-ball__roll'} aria-hidden="true">
          <i className="hp-ball__dot" ref={ballRef} />
          <i className="hp-ball__fill" ref={fillRef} />
        </div>
        {inline && !failed ? null : (
          <div className="hp-ball__status">
            <FadeText text={main} />
            <span>{note}</span>
            {onRetry && retryLabel ? (
              <button type="button" className="hp-ball__retry" onClick={() => {
                  reset();
                  onRetry();
                }}>
                {retryLabel}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
