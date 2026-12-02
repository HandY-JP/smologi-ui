'use client';
// TopbarSearchDock の開閉状態を持つフック（TopbarSearchDock.tsx から機械的に切り出した。中身は同じ）。
// 公開する名前は TopbarSearchDock.tsx から `export *` で出している。
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { topbarDockSlotIds } from '../lib/topbar-slots';

export interface TopbarSearchDockController {
  /** いまトップバーにピルを出しているか（タブ列と排他）。 */
  docked: boolean;
  /** 一覧ヘッダーの虫眼鏡から呼ぶ。出す＋フォーカス／空なら畳む、をひとつのボタンで担う。 */
  toggleFromHeader: () => void;
  /** スクロール判定用の番兵へ渡す callback ref。一覧の直上に置く空要素。 */
  observeSentinel: (node: HTMLElement | null) => void;
  /**
   * 内部用（TopbarSearchDock が使う）。ref オブジェクトは持たせず callback ref だけを配る
   * ＝実際に描画中へ ref.current を読み出す箇所は作らない。
   *
   * ただし react-hooks/refs の lint は「controller という ref 由来の値を JSX の props へ
   * 渡している」だけで警告を出す（呼び出し元5画面で実際に出ている）。設計上そこは通す形なので、
   * この警告は許容する（`next build` は eslint をブロッキングにしていないので落ちない）。
   * 消したい場合は controller を props で配るのをやめて Context 経由にする必要があり、
   * ドックとヘッダーアイコンを別ツリーに置ける今の構成を壊すので、そこまではやっていない。
   */
  internal: {
    slot: HTMLElement | null;
    setDockNode: (node: HTMLDivElement | null) => void;
    setInputNode: (node: HTMLInputElement | null) => void;
    onFocus: () => void;
    onBlur: (event: React.FocusEvent<HTMLDivElement>) => void;
    /** Escape で畳む画面か（常設バーがある画面は Escape を横取りしない）。 */
    handlesEscape: boolean;
    onEscape: () => void;
  };
}

export interface TopbarSearchDockOptions {
  /**
   * 検索が唯一の主操作の画面（商品マスタ）向け。スクロール・虫眼鏡クリックに関係なく、
   * 常にトップバーへ検索ピルを出したままにする。一覧側には常設バーもヘッダーの虫眼鏡も
   * 置かない前提（`observeSentinel` / `toggleFromHeader` は呼ばれない）。
   */
  alwaysDocked?: boolean;
  /**
   * ピルの差し込み先を既定（configureTopbarDockSlots で登録した ID）から差し替える。
   * トップバー再設計（2026-09、入荷・出荷）: 検索ピルを右端固定スロット
   * （ADMIN_TOPBAR_ACTIONS_SLOT_ID）へ出すために使う。未指定なら従来どおり。
   */
  slotOverrideId?: string;
}

/**
 * トップバー検索ドックの出し入れ。`value` は検索語（空かどうかだけを見る）。
 *
 * 既定（常設バー無しの画面）:
 *   出す条件: ヘッダーの虫眼鏡を押した / 一覧をスクロールした / 検索語がある / 入力中
 *   畳む条件: 上のどれでもなくなったとき（＝空のままフォーカスを外す・最上部へ戻る）
 * `alwaysDocked: true`（商品マスタ）:
 *   常に出したまま。スクロール判定・虫眼鏡クリック・Escape はいずれも関与しない。
 */
export function useTopbarSearchDock(
  value: string,
  { alwaysDocked = false, slotOverrideId }: TopbarSearchDockOptions = {},
): TopbarSearchDockController {
  const hasValue = value.length > 0;
  // ヘッダーの虫眼鏡で開いた状態。スクロール由来（pastTop）とは別に持つ。
  const [manualOpen, setManualOpen] = useState(false);
  // 一覧の直上に置いた番兵がトップバーの下へ隠れた＝一覧をスクロールした。
  const [pastTop, setPastTop] = useState(false);
  // 入力中に畳まない（最上部へ戻った瞬間にフォーカスが飛ぶ事故を防ぐ）。
  const [focused, setFocused] = useState(false);
  // 「畳んでよいか」の判定は effect の外から参照するため ref でも持つ（deps に入れると
  // フォーカスのたびに畳み判定が走ってしまう）。
  const focusedRef = useRef(false);
  // ドックの DOM は state で受ける（ref オブジェクトを controller に載せないため。
  // 載せると「描画中に ref を読んだ」と静的解析に見なされる）。
  const [dockNode, setDockNode] = useState<HTMLDivElement | null>(null);
  const [inputNode, setInputNode] = useState<HTMLInputElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  // 出したあとにフォーカスを入れるための合図（ピルは出た後でないと DOM に無い）。
  //
  // ★ 意図（虫眼鏡を押した）は ref、effect を起こすきっかけは state、と役割を分ける。
  //   合図を state だけで持って deps に inputNode を入れると、スクロールでピルが
  //   マウントし直されるたびに focus() が再発火する＝勝手にフォーカスを奪い、
  //   focused が立ったまま docked が降りず、最上部へ戻してもタブ列が戻らなくなる。
  //   ref を「1回だけ消費するフラグ」にして、inputNode の変化では発火させない。
  const focusRequestRef = useRef(false);
  const [focusRequest, setFocusRequest] = useState(0);

  const docked = alwaysDocked ? true : (manualOpen || pastTop || hasValue || focused);

  // 番兵はタブ切替・空状態でマウントし直されるので、effect ではなく callback ref で観測する。
  const observeSentinel = useCallback((node: HTMLElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setPastTop(false);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setPastTop(!(entries[entries.length - 1]?.isIntersecting ?? true)),
      // 高さ64pxのトップバーに隠れている分は「見えていない」と扱う（バーが本文に重なるため）。
      { rootMargin: '-64px 0px 0px 0px', threshold: 0 },
    );
    observer.observe(node);
    observerRef.current = observer;
  }, []);
  useEffect(() => () => observerRef.current?.disconnect(), []);

  // お客様画面（CustomerTopBar）と admin 画面（AdminTopBar）で別スロット id を使う。
  // AdminTopBar は layout 側で <Suspense> に包まれており初回判定時にまだ居ないことがあるため、
  // 見つかるまで数フレーム再試行する（最大 ~1.5s）。
  useLayoutEffect(() => {
    let cancelled = false;
    let attempts = 0;
    const resolve = () => {
      if (cancelled) return;
      const found = (slotOverrideId ? document.getElementById(slotOverrideId) : null)
        ?? topbarDockSlotIds()
          .map((id) => document.getElementById(id))
          .find((el): el is HTMLElement => el != null)
        ?? null;
      setSlot(found);
      if (!found && attempts < 30) {
        attempts += 1;
        window.setTimeout(resolve, 50);
      }
    };
    resolve();
    return () => { cancelled = true; };
  }, [slotOverrideId]);

  // 最上部へ戻って検索語も空なら、ヘッダーから開いた状態も解いてタブ列へ復帰する。
  // 入力中（focusedRef）は畳まない＝打っている最中にピルが消える事故を防ぐ。
  useEffect(() => {
    if (pastTop || hasValue || focusedRef.current) return;
    setManualOpen(false);
  }, [pastTop, hasValue]);

  // ピルが出た直後にフォーカスを入れる（虫眼鏡を押してそのまま打てるように）。
  // 押した回数（focusRequest）と、ピルが生えたこと（inputNode）のどちらでも起きるが、
  // 実際に focus するのは ref が立っている1回だけ。入力欄がまだ無ければフラグは
  // 立てたまま次（＝ピルがマウントされた回）へ持ち越す。
  useLayoutEffect(() => {
    if (!focusRequestRef.current || !inputNode) return;
    focusRequestRef.current = false;
    inputNode.focus();
  }, [focusRequest, inputNode]);

  const blurDock = useCallback(() => {
    const active = typeof document === 'undefined' ? null : document.activeElement;
    if (active instanceof HTMLElement && dockNode?.contains(active)) active.blur();
    // 未消化の「フォーカスを入れたい」予約も捨てる。残しておくと、後でスクロールで
    // ピルが生えた瞬間に消化されて勝手にフォーカスを奪う。
    focusRequestRef.current = false;
    focusedRef.current = false;
    setFocused(false);
  }, [dockNode]);

  // 「押したのでフォーカスを入れたい」を1回ぶんだけ予約する。
  const requestFocus = useCallback(() => {
    focusRequestRef.current = true;
    setFocusRequest((n) => n + 1);
  }, []);

  const toggleFromHeader = useCallback(() => {
    if (!docked) {
      setManualOpen(true);
      requestFocus();
      return;
    }
    // 出ている間に押されたら、入力済み・スクロール由来ならフォーカスを戻すだけ。
    if (hasValue || pastTop) {
      requestFocus();
      return;
    }
    blurDock();
    setManualOpen(false);
  }, [docked, hasValue, pastTop, blurDock, requestFocus]);

  const onFocus = useCallback(() => { focusedRef.current = true; setFocused(true); }, []);
  const onBlur = useCallback((event: React.FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    focusedRef.current = false;
    setFocused(false);
    // 空のままドックから離れたら畳む（語が残っていれば手掛かりとして出したまま）。
    if (!hasValue) setManualOpen(false);
  }, [hasValue]);
  const onEscape = useCallback(() => {
    if (hasValue) return; // 入力済みなら閉じない（Esc は「空で開いた欄を閉じる」だけ）
    blurDock();
    setManualOpen(false);
  }, [hasValue, blurDock]);

  return {
    docked,
    toggleFromHeader,
    observeSentinel,
    internal: { slot, setDockNode, setInputNode, onFocus, onBlur, handlesEscape: !alwaysDocked, onEscape },
  };
}
