import { type Scene } from './falling-digits-scene';
/** これより前は、落ち着いて見えても止めない（まだ崩れる途中）。 */
export declare const SETTLE_AFTER_SECONDS = 4.5;
/** 1 コマ（1/60 秒）進める。まだ動かし続けるなら true、落ち着いて止めてよいなら false。 */
export declare function advanceFrame(scene: Scene): boolean;
//# sourceMappingURL=falling-digits-physics.d.ts.map