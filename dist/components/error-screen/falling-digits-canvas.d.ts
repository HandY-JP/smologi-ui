import { type Glyph, type Scene } from './falling-digits-scene';
export interface DigitPalette {
    ink: string;
    accent: string;
    soft: string;
    line: string;
}
/**
 * アプリの色を canvas で使える値にして読む。CSS 変数は color-mix() や "r g b" のままでは塗りに使えないので、
 * error-screen.css が canvas の color と（幅 0 の）枠線の色に当てておき、計算ずみの値を受け取る。
 */
export declare function readPalette(canvas: HTMLCanvasElement): DigitPalette;
/** 文字を 1 つずつ描いて、塗られているマスを拾う。 */
export declare function sampleGlyphs(text: string, width: number, height: number): Glyph[];
export declare function drawScene(ctx: CanvasRenderingContext2D, scene: Scene, palette: DigitPalette): void;
//# sourceMappingURL=falling-digits-canvas.d.ts.map