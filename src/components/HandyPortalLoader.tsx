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

/** ボタンの中などに置く、小さく弾む玉（色は currentColor）。 */
export function LoadingBall({ className = '' }: { className?: string }) {
  return (
    <span className={`hp-ball-hop ${className}`.trim()} aria-hidden="true">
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
 * 開始時刻は sessionStorage に残し、同じ場所の再マウントで巻き戻らないようにする。
 */
function useLoaderEngine(input: EngineInput) {
  const ballRef = useRef<HTMLElement>(null);
  const fillRef = useRef<HTMLElement>(null);
  const [stage, setStage] = useState<Stage>({ text: 'prep', note: 'none', shown: false });
  const latest = useRef(input);
  useEffect(() => {
    latest.current = input;
  });

  useEffect(() => {
    const key = `${STORAGE_PREFIX}${window.location.pathname}`;
    let startedAt = Date.now();
    try {
      const saved = window.sessionStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved) as { startedAt?: number; savedAt?: number };
        if (typeof parsed.startedAt === 'number' && typeof parsed.savedAt === 'number' && Date.now() - parsed.savedAt < 1_500) {
          startedAt = parsed.startedAt;
        }
      }
    } catch {
      // 復元できなくても 1% から始める。
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let cur = 1;
    let last = performance.now();
    let wasFailed = false;
    let finished = false;
    let raf = 0;

    const frame = (t: number) => {
      raf = window.requestAnimationFrame(frame);
      const { actualProgress, failed, done } = latest.current;
      const dt = Math.min(100, t - last);
      last = t;
      if (failed) {
        wasFailed = true;
        return;
      }
      if (wasFailed) {
        // やり直し: 最初から数え直す。
        wasFailed = false;
        finished = false;
        startedAt = Date.now();
        cur = 1;
      }
      const elapsed = Date.now() - startedAt;
      const target = done ? 100 : getSmoothDisplayedProgress(getSmoothLoadingProgress(elapsed), actualProgress);
      cur = Math.max(cur, cur + (target - cur) * (1 - Math.exp(-dt / 70)));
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
      const track = ball?.parentElement;
      if (ball && track) {
        const holding = !done && cur > 84 && !reduce;
        const rock = holding ? Math.sin(elapsed / 420) * 0.6 * Math.min(1, (cur - 84) / 3) : 0;
        const size = ball.offsetWidth;
        const x = ((cur + rock) / 100) * (track.clientWidth - size) + size / 2;
        ball.style.transform = `translateX(${x.toFixed(1)}px) rotate(${((x / (size / 2)) * 57.3).toFixed(0)}deg)`;
      }
      if (fillRef.current) fillRef.current.style.width = `${cur.toFixed(1)}%`;

      const text: Stage['text'] = cur < 60 ? 'prep' : cur < 75 ? 'load' : 'soon';
      const note: Stage['note'] = done ? 'none' : elapsed > 30_000 ? 'busy' : elapsed > 10_000 ? 'slow' : 'none';
      const shown = elapsed >= 300;
      setStage((prev) => (prev.text === text && prev.note === note && prev.shown === shown ? prev : { text, note, shown }));
    };
    raf = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(raf);
      if (finished || wasFailed) return;
      try {
        window.sessionStorage.setItem(key, JSON.stringify({ startedAt, savedAt: Date.now() }));
      } catch {
        // ストレージ無効環境では進捗引き継ぎを行わない。
      }
    };
  }, []);

  return { ballRef, fillRef, stage };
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
  const { ballRef, fillRef, stage } = useLoaderEngine({ actualProgress, failed, done });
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
        {inline ? null : (
          <div className="hp-ball__status">
            <FadeText text={main} />
            <span>{note}</span>
            {onRetry && retryLabel ? (
              <button type="button" className="hp-ball__retry" onClick={onRetry}>
                {retryLabel}
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
