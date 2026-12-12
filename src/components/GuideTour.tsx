'use client';
// 初回レクチャーガイドの共通コンポーネント。
// 「案内を読むだけ」のバナーではなく、①ポップアップで開始を促す → ②画面上の実際の場所を
// スポットライトで示しながらステップを順にクリックして進む → ③「ガイドを終了」で完了、という
// 対話型ツアー。
//
// 見た記録の持ち方は 2 通り:
// - 既定（storageKey）: 終了・スキップすると localStorage に記録し、二回目以降は表示しない
//   （何度も出ると迷惑なため。再表示したいときは storageKey を変える）。
// - seenState を渡す: 記録はアプリ側（サーバーなど）が持つ。自動表示は seenState.autoShow かつ
//   未読（seen に id が無い）で、同じ画面の自動表示ガイドのうち優先度（priority）が先頭のときだけ。
//   seenState が null の間（応答前）は自動表示しない。終了時の記録は onFinish で行う。
//
// narrator を渡すと、その案内役（スモロジのスージーなど）が話す形にする（イントロと各ステップに顔、
// 最後に narrator.finalStep を自動で足す）。ただし開いた時点で narrator.presenceSelector の要素が
// 画面に無ければ普通のガイドのまま。
import { type ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface GuideTourStep {
  /** ハイライト対象の CSS セレクタ（例: '[data-tour="save"]'）。省略時は中央にカードのみ表示 */
  target?: string;
  title: string;
  body: ReactNode;
}

/** 案内役（narrator）。顔・名前・最後に足すステップをアプリが渡す。 */
export interface GuideTourNarrator {
  name: string;
  /** 顔の画像。 */
  portraitSrc: string;
  /** この要素が画面にあるときだけ案内役が話す形にする（例: 案内役の起動ボタン）。 */
  presenceSelector: string;
  /** 案内役が話す形のとき、ガイドの最後へ自動で足すステップ。 */
  finalStep?: GuideTourStep;
  /** イントロの見出し（省略時は introTitle）。 */
  greeting?: ReactNode;
}

/** アプリ側が持つ見た記録（seenState）。 */
export interface GuideTourSeenState {
  /** 自動表示してよいアカウントか（新しいアカウントだけ、など）。 */
  autoShow: boolean;
  /** 見たガイドの id。 */
  seen: readonly string[];
}

// ───────── ガイドのレジストリ（ヘルプドロワー・案内役の「ガイドを開始」導線用） ─────────
// 画面に描画中の GuideTour が自分を登録し、ヘルプ側は「いまこの画面で開始できるガイド」を
// 一覧できる。優先度（priority）の小さい順に並べるので、同じ画面に複数あっても先頭が決まる。
// 開始はイベントで通知する（初回表示済みでも何度でも再生できる）。
export interface GuideMeta { id: string; label: string }
interface RegistryEntry extends GuideMeta { priority: number; auto: boolean }
const DEFAULT_GUIDE_PRIORITY = 100;
const START_GUIDE_EVENT = 'smologi:start-guide';
const guideRegistry = new Map<string, RegistryEntry>();
const registryListeners = new Set<() => void>();
function notifyRegistry() { registryListeners.forEach((l) => l()); }

function sortedRegistry(): RegistryEntry[] {
  return Array.from(guideRegistry.values()).sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));
}

/** いまの画面で開始できるガイドの一覧（優先度順。ヘルプドロワーが使う）。 */
export function useAvailableGuides(): GuideMeta[] {
  const [list, setList] = useState<GuideMeta[]>([]);
  useEffect(() => {
    const cb = () => setList(sortedRegistry().map(({ id, label }) => ({ id, label })));
    registryListeners.add(cb);
    cb();
    return () => { registryListeners.delete(cb); };
  }, []);
  return list;
}

/** 指定 id のガイドを（表示済みでも）最初のステップから開始する。 */
export function startGuide(id: string) {
  window.dispatchEvent(new CustomEvent(START_GUIDE_EVENT, { detail: { id } }));
}

const CARD_W = 340; // ステップカードの幅(px)。位置計算で使う

// ガイドが終了（完了・スキップ）したときに飛ばすイベント。
// 同じ画面に複数のガイドがある場合に「前のガイドが終わってから次を出す」判定へ使う
// （localStorage は書き込んでも他のコンポーネントへ通知されないため）。
const GUIDE_FINISHED_EVENT = 'smologi:guide-finished';

// いま開いている（イントロ・ステップ表示中の）ガイド。同時に2つ出さないために使う（seenState のとき）。
let openGuideId: string | null = null;

/** 指定 storageKey のガイドが「表示済み」かどうかを追跡する（終了イベントで再評価）。 */
export function useGuideSeen(storageKey: string | null): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!storageKey) { setSeen(false); return; }
    const check = () => {
      try { setSeen(!!window.localStorage.getItem(storageKey)); } catch { setSeen(false); }
    };
    check();
    window.addEventListener(GUIDE_FINISHED_EVENT, check);
    return () => window.removeEventListener(GUIDE_FINISHED_EVENT, check);
  }, [storageKey]);
  return seen;
}

type GuideTone = 'gray' | 'palette';

/** 色のクラス。gray（既定）は Tailwind の生の色、palette は意味名トークン（text-ink など）。 */
const TONE_CLASSES: Record<GuideTone, {
  cardBg: string; stepCount: string; close: string; stepTitle: string; stepBody: string;
  dotOn: string; dotOff: string; back: string; primarySm: string;
  introBadge: string; introTitle: string; introBody: string; skip: string; start: string;
}> = {
  gray: {
    cardBg: 'bg-white',
    stepCount: 'text-[11px] leading-[16px] font-semibold tracking-wide text-blue-600',
    close: 'text-gray-300 hover:text-gray-500 leading-none',
    stepTitle: 'mt-0.5 text-[14px] leading-[22px] font-semibold text-gray-900',
    stepBody: 'mt-1.5 text-[13px] leading-relaxed text-gray-600',
    dotOn: 'bg-blue-600',
    dotOff: 'bg-gray-200',
    back: 'rounded-md px-2.5 py-1.5 text-[12px] leading-[18px] font-medium text-gray-500 hover:bg-gray-50',
    primarySm: 'rounded-md bg-blue-600 px-3.5 py-1.5 text-[12px] leading-[18px] font-semibold text-white hover:bg-blue-700',
    introBadge: 'inline-flex items-center rounded-full bg-blue-600 px-2 py-0.5 text-[11px] leading-[16px] font-semibold text-white',
    introTitle: 'text-[15px] leading-[22px] font-semibold text-gray-900',
    introBody: 'mt-2 text-[14px] leading-relaxed text-gray-600',
    skip: 'rounded-md px-3 py-2 text-[14px] leading-[22px] font-medium text-gray-500 hover:bg-gray-50',
    start: 'rounded-md bg-blue-600 px-4 py-2 text-[14px] leading-[22px] font-semibold text-white hover:bg-blue-700',
  },
  palette: {
    cardBg: 'bg-surface',
    stepCount: 'text-meta font-semibold tracking-wide text-accent-ink',
    close: 'text-ink-faint hover:text-ink-muted leading-none',
    stepTitle: 'mt-0.5 text-body font-semibold text-ink',
    stepBody: 'mt-1.5 text-[13px] leading-relaxed text-ink-muted',
    dotOn: 'bg-accent',
    dotOff: 'bg-surface-muted',
    back: 'rounded-md px-2.5 py-1.5 text-note font-medium text-ink-muted hover:bg-surface-subtle',
    primarySm: 'rounded-md bg-accent px-3.5 py-1.5 text-note font-semibold text-on-accent hover:bg-accent/90',
    introBadge: 'inline-flex items-center rounded-full bg-accent px-2 py-0.5 text-meta font-semibold text-on-accent',
    introTitle: 'text-item font-semibold text-ink',
    introBody: 'mt-2 text-[14px] leading-relaxed text-ink-muted',
    skip: 'rounded-md px-3 py-2 text-body font-medium text-ink-muted hover:bg-surface-subtle',
    start: 'sm-btn sm-btn-primary',
  },
};

export function GuideTour({
  storageKey, introTitle, introBody, steps, active = true, id, label, priority = DEFAULT_GUIDE_PRIORITY,
  showIntroOnMount = true, startLabel = 'ガイドを開始', onStepChange, seenState, onFinish, narrator, tone = 'gray',
}: {
  /** 表示済み記録（localStorage）のキー。ユーザー/顧客ごとに分けること。seenState を渡すときは不要 */
  storageKey?: string;
  introTitle: string;
  introBody: ReactNode;
  steps: GuideTourStep[];
  /** false の間はガイドを出さない（対象UIがまだ描画されていない画面状態など） */
  active?: boolean;
  /** ヘルプドロワーから再生できるようにする識別子（省略時はヘルプに出ない）。seenState のときは必須 */
  id?: string;
  /** ヘルプドロワーに表示する名前（省略時は introTitle） */
  label?: string;
  /** 同じ画面に複数あるときの優先順（小さいほど先。useAvailableGuides の並びと seenState の自動表示の順に効く） */
  priority?: number;
  /** true のときは初回表示を自動で出す。false なら startGuide(id) など明示開始のみ。 */
  showIntroOnMount?: boolean;
  /** イントロの開始ボタンのラベル（省略時は「ガイドを開始」）。 */
  startLabel?: string;
  /**
   * 表示中のステップ番号が変わるたびに呼ばれる（ガイドを閉じている間は null）。
   * 「このステップの間だけ画面を一時的にその状態にする」（例: 先頭行を選択して
   * 一括操作ピルを出す）ような演出を呼び出し側で行うためのフック。
   */
  onStepChange?: (index: number | null) => void;
  /**
   * 見た記録をアプリ側で持つとき（サーバーなど）。undefined（既定）なら storageKey の localStorage。
   * null は「まだ分からない」（自動表示しない）。
   */
  seenState?: GuideTourSeenState | null;
  /** 終了（完了・スキップ・Esc）したときに呼ばれる（seenState のときの記録用）。 */
  onFinish?: () => void;
  /** 案内役が話す形にする（任意）。 */
  narrator?: GuideTourNarrator;
  /** 色: 'gray'（既定。Tailwind の生の色）/ 'palette'（意味名トークン。最小パレットのアプリ向け）。 */
  tone?: GuideTone;
}) {
  const [phase, setPhase] = useState<'hidden' | 'intro' | 'steps'>('hidden');
  const [idx, setIdx] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [mounted, setMounted] = useState(false);
  // 案内役が話す形か（開いた時点で narrator.presenceSelector の要素が画面にあるか）。
  const [withNarrator, setWithNarrator] = useState(false);
  const [regTick, setRegTick] = useState(0);
  // ステップカードの実高さ。位置計算（下→上→クランプ）に使う。内容が変わるステップ毎に測り直す。
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [cardH, setCardH] = useState(0);
  useLayoutEffect(() => {
    if (phase !== 'steps') return;
    setCardH(cardRef.current?.offsetHeight ?? 0);
  }, [phase, idx, rect]);

  useEffect(() => { setMounted(true); }, []);

  const externalSeen = seenState !== undefined;
  const narratorFinalStep = narrator?.finalStep;
  const allSteps = useMemo(
    () => (withNarrator && narratorFinalStep ? [...steps, narratorFinalStep] : steps),
    [steps, withNarrator, narratorFinalStep],
  );

  const presenceSelector = narrator?.presenceSelector;
  const open = useCallback((next: 'intro' | 'steps') => {
    setWithNarrator(!!presenceSelector && typeof document !== 'undefined' && document.querySelector(presenceSelector) !== null);
    setIdx(0);
    setPhase(next);
  }, [presenceSelector]);

  // 開いている間は「いま開いているガイド」として覚える（同時に2つ出さない）。
  useEffect(() => {
    if (phase === 'hidden' || !id) return;
    openGuideId = id;
    return () => { if (openGuideId === id) openGuideId = null; };
  }, [phase, id]);

  // seenState のとき: 他のガイドの登録・終了があったら、自動表示の判定をやり直す。
  useEffect(() => {
    if (!externalSeen) return;
    const bump = () => setRegTick((n) => n + 1);
    registryListeners.add(bump);
    window.addEventListener(GUIDE_FINISHED_EVENT, bump);
    return () => {
      registryListeners.delete(bump);
      window.removeEventListener(GUIDE_FINISHED_EVENT, bump);
    };
  }, [externalSeen]);

  // 自動表示（localStorage）: まだ記録が無ければ出す。
  useEffect(() => {
    if (externalSeen || !storageKey) return;
    if (!active || !showIntroOnMount || typeof window === 'undefined') return;
    try {
      if (!window.localStorage.getItem(storageKey)) open('intro');
    } catch { /* localStorage 不可の環境では出さない */ }
  }, [externalSeen, active, showIntroOnMount, storageKey, open]);

  // 自動表示（seenState）: autoShow で、まだ見ていなくて、同じ画面の未表示ガイドのうち自分が先頭のとき。
  useEffect(() => {
    if (!externalSeen || !id) return;
    if (!active || !showIntroOnMount || !seenState || !seenState.autoShow || phase !== 'hidden') return;
    if (seenState.seen.includes(id)) return;
    // 同じ画面の他のガイドの登録を待ってから（同じコミットで登録される兄弟の登録後に）判定する。
    const t = window.setTimeout(() => {
      if (openGuideId && openGuideId !== id) return;
      const head = sortedRegistry().find((g) => g.auto && !seenState.seen.includes(g.id));
      if (head?.id === id) open('intro');
    }, 0);
    return () => window.clearTimeout(t);
  }, [externalSeen, active, showIntroOnMount, seenState, id, phase, open, regTick]);

  const onFinishRef = useRef(onFinish);
  useEffect(() => { onFinishRef.current = onFinish; }, [onFinish]);
  const finish = useCallback(() => {
    setPhase('hidden');
    if (storageKey) {
      try { window.localStorage.setItem(storageKey, new Date().toISOString()); } catch { /* ignore */ }
    }
    onFinishRef.current?.();
    // 同じ画面の他のガイド（「前のガイドが終わってから出す」待ち）へ通知する。
    try { window.dispatchEvent(new CustomEvent(GUIDE_FINISHED_EVENT, { detail: { id, storageKey } })); } catch { /* ignore */ }
  }, [id, storageKey]);

  // ステップ番号の変化を呼び出し側へ通知する（ガイドを閉じている間は null）。
  // onStepChange は呼び出し側で毎レンダー新しい関数になりがちなので依存には含めない。
  const onStepChangeRef = useRef(onStepChange);
  useEffect(() => { onStepChangeRef.current = onStepChange; }, [onStepChange]);
  const stepIndex = phase === 'steps' ? idx : null;
  useEffect(() => {
    onStepChangeRef.current?.(stepIndex);
    return () => { if (stepIndex !== null) onStepChangeRef.current?.(null); };
  }, [stepIndex]);

  // ヘルプドロワーへの登録と、「ガイドを開始」イベントでの再生（表示済みでも何度でも）。
  useEffect(() => {
    if (!id || !active) return;
    guideRegistry.set(id, { id, label: label ?? introTitle, priority, auto: showIntroOnMount });
    notifyRegistry();
    const onStart = (e: Event) => {
      const detail = (e as CustomEvent).detail as { id?: string } | undefined;
      if (detail?.id !== id) return;
      open('steps');
    };
    window.addEventListener(START_GUIDE_EVENT, onStart);
    return () => {
      guideRegistry.delete(id);
      notifyRegistry();
      window.removeEventListener(START_GUIDE_EVENT, onStart);
    };
  }, [id, label, introTitle, priority, showIntroOnMount, active, open]);

  // 現在ステップの対象要素の位置を追跡する（スクロール・リサイズ・レイアウト変化に追従）。
  useLayoutEffect(() => {
    if (phase !== 'steps') return;
    const step = allSteps[idx];
    const el = step?.target ? document.querySelector(step.target) : null;
    if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const update = () => setRect(el ? el.getBoundingClientRect() : null);
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    // scrollIntoView のアニメーションや遅延レイアウトに追従するための保険
    const iv = window.setInterval(update, 250);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      window.clearInterval(iv);
    };
  }, [phase, idx, allSteps]);

  // Esc でいつでも終了（終了扱い=以後表示しない）。
  useEffect(() => {
    if (phase === 'hidden') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, finish]);

  if (!mounted || phase === 'hidden' || !active) return null;

  const c = TONE_CLASSES[tone];

  // ステップカードの位置: 実際のカード高さ（ref で計測）を使い、下→上の順で収まる側に置く。
  // どちらにも収まらない大きな対象（一覧全体など）では、画面内に収まるようクランプして
  // 対象に重ねて表示する（カードが画面外に切れるのを防ぐのが最優先）。
  const cardPos = (() => {
    if (!rect) return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 10;
    const h = cardH || 220; // 初回描画前は概算値。描画後に計測値で再配置される
    const left = Math.min(Math.max(rect.left, 12), Math.max(12, vw - CARD_W - 12));
    let top: number;
    if (rect.bottom + margin + h <= vh - 12) top = rect.bottom + margin;       // 下に収まる
    else if (rect.top - margin - h >= 12) top = rect.top - margin - h;          // 上に収まる
    else top = Math.max(12, vh - h - 12);                                       // 収まらない→画面下端に寄せる
    return { left, top };
  })();

  const step = allSteps[idx];
  const isLast = idx === allSteps.length - 1;
  const showNarrator = withNarrator && !!narrator;
  // 案内役の最後のステップ（起動ボタン）は光らせて目立たせる。
  const isNarratorFinal = showNarrator && !!narratorFinalStep && isLast;

  const stepCount = <div className={c.stepCount}>ステップ {idx + 1} / {allSteps.length}</div>;
  const stepCard = phase === 'steps' && step && (
    <div
      ref={cardRef}
      className={`fixed z-[1102] w-[340px] max-w-[calc(100vw-24px)] rounded-lg ${c.cardBg} p-4 shadow-xl ring-1 ring-black/10 row-fade-in`}
      style={cardPos ?? { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
      role="dialog"
      aria-label={step.title}
    >
      <div className="flex items-start justify-between gap-2">
        {narrator ? (
          <div className="flex items-center gap-1.5">
            {showNarrator && (
              <img src={narrator.portraitSrc} alt={narrator.name} width={24} height={24} draggable={false} className="h-6 w-6 rounded-full object-cover ring-1 ring-line" />
            )}
            {stepCount}
          </div>
        ) : stepCount}
        <button type="button" onClick={finish} className={c.close} aria-label="ガイドを終了" title="ガイドを終了（以後表示しません）">×</button>
      </div>
      <h3 className={c.stepTitle}>{step.title}</h3>
      <div className={c.stepBody}>{step.body}</div>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {allSteps.map((_, i) => (
            <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === idx ? c.dotOn : c.dotOff}`} />
          ))}
        </div>
        <div className="flex items-center gap-2">
          {idx > 0 && (
            <button type="button" onClick={() => setIdx(idx - 1)} className={c.back}>戻る</button>
          )}
          {isLast ? (
            <button type="button" onClick={finish} className={c.primarySm}>ガイドを終了</button>
          ) : (
            <button type="button" onClick={() => setIdx(idx + 1)} className={c.primarySm}>次へ</button>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(
    <>
      {phase === 'intro' && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={introTitle}>
          <div className={`w-full max-w-md rounded-xl ${c.cardBg} p-6 shadow-2xl row-fade-in`}>
            {showNarrator && narrator ? (
              <div className="flex items-start gap-3">
                <img src={narrator.portraitSrc} alt={narrator.name} width={56} height={56} draggable={false} className="h-14 w-14 flex-shrink-0 rounded-full object-cover ring-1 ring-line" />
                <div className="min-w-0">
                  <h2 className={c.introTitle}>{narrator.greeting ?? introTitle}</h2>
                  <div className={c.introBody}>{introBody}</div>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span className={c.introBadge}>GUIDE</span>
                  <h2 className={c.introTitle}>{introTitle}</h2>
                </div>
                <div className={c.introBody}>{introBody}</div>
              </>
            )}
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={finish}
                className={c.skip}
                title="以後この案内は表示されません"
              >
                今は見ない
              </button>
              <button
                type="button"
                onClick={() => { setIdx(0); setPhase('steps'); }}
                className={c.start}
              >
                {startLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'steps' && (
        <>
          {/* スポットライト: 対象の周囲だけ明るく残し、他は暗幕。対象が無いステップは全面暗幕 */}
          {rect ? (
            <div
              className="fixed z-[1101] rounded-md transition-all duration-200"
              style={{
                left: rect.left - 6,
                top: rect.top - 6,
                width: rect.width + 12,
                height: rect.height + 12,
                boxShadow: isNarratorFinal
                  ? '0 0 0 9999px rgba(15, 23, 42, 0.5), 0 0 0 3px rgb(var(--accent)), 0 0 18px 6px rgb(var(--accent) / 0.55)'
                  : '0 0 0 9999px rgba(15, 23, 42, 0.5)',
                pointerEvents: 'none',
              }}
              aria-hidden
            />
          ) : (
            <div className="fixed inset-0 z-[1101] bg-slate-900/50" aria-hidden />
          )}
          {/* 誤クリック防止の透明レイヤー（ガイド中の操作はカードのボタンで進める） */}
          <div className="fixed inset-0 z-[1101]" onClick={() => (isLast ? finish() : setIdx(idx + 1))} aria-hidden />
          {stepCard}
        </>
      )}
    </>,
    document.body,
  );
}
