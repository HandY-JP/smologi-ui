import { type ReactNode } from 'react';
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
export interface GuideMeta {
    id: string;
    label: string;
}
/** いまの画面で開始できるガイドの一覧（優先度順。ヘルプドロワーが使う）。 */
export declare function useAvailableGuides(): GuideMeta[];
/** 指定 id のガイドを（表示済みでも）最初のステップから開始する。 */
export declare function startGuide(id: string): void;
/** 指定 storageKey のガイドが「表示済み」かどうかを追跡する（終了イベントで再評価）。 */
export declare function useGuideSeen(storageKey: string | null): boolean;
type GuideTone = 'gray' | 'palette';
export declare function GuideTour({ storageKey, introTitle, introBody, steps, active, id, label, priority, showIntroOnMount, startLabel, onStepChange, seenState, onFinish, narrator, tone, }: {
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
}): import("react").ReactPortal | null;
export {};
//# sourceMappingURL=GuideTour.d.ts.map