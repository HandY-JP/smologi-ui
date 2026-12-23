type PieceRole = 'ink' | 'accent';
export type BallRole = 'accent' | 'soft';
/** 1 文字ぶんの形。cells は [列, 行]（1 マス = Scene.cell px）。 */
export interface Glyph {
    width: number;
    cells: readonly (readonly [column: number, row: number])[];
}
interface Digit {
    /** 置き場所からの高さのずれ（0 で着地）。 */
    dy: number;
    v: number;
    state: 'wait' | 'fall' | 'rest' | 'free';
    delay: number;
    centerX: number;
}
interface Piece {
    homeX: number;
    homeY: number;
    x: number;
    y: number;
    prevX: number;
    prevY: number;
    angle: number;
    /** 数字から外れて、ばらばらに動いているか。 */
    free: boolean;
    digit: Digit;
    role: PieceRole;
}
interface Ball {
    x: number;
    y: number;
    prevX: number;
    prevY: number;
    r: number;
    role: BallRole;
}
export interface Scene {
    width: number;
    height: number;
    /** ブロック 1 つの辺（px）。 */
    cell: number;
    floorY: number;
    pieces: Piece[];
    balls: Ball[];
    digits: Digit[];
    queue: {
        at: number;
        x: number;
        r: number;
        role: BallRole;
    }[];
    /** 始まってからの秒。 */
    time: number;
    /** 落ち着いてからのコマ数。 */
    calmFrames: number;
    pointer: {
        x: number;
        y: number;
    } | null;
    random: () => number;
}
/** 絵の大きさから、文字の大きさとブロックの辺を決める。 */
export declare function digitMetrics(width: number, height: number): {
    fontSize: number;
    cell: number;
};
export declare function buildScene(width: number, height: number, glyphs: readonly Glyph[], random?: () => number): Scene;
/** 動きを減らす設定の人に見せる、崩れていない数字と転がったボール。 */
export declare function layStill(scene: Scene): void;
export declare function dropBall(scene: Scene, x: number, r: number, role: BallRole): void;
/** 数字 1 つをばらばらにする。push はぶつかった向きの勢い。 */
export declare function release(scene: Scene, digit: Digit, pushX?: number, pushY?: number): void;
export {};
//# sourceMappingURL=falling-digits-scene.d.ts.map