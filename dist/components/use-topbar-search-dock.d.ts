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
export declare function useTopbarSearchDock(value: string, { alwaysDocked, slotOverrideId }?: TopbarSearchDockOptions): TopbarSearchDockController;
//# sourceMappingURL=use-topbar-search-dock.d.ts.map