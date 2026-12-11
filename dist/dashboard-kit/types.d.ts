/** 小=4列・中=6列・大=8列×2倍の高さ・縦長=4列×2倍の高さ・横長=12列（段数は WidgetDef.rows）（12 列グリッド）。 */
export type WidgetSize = 'S' | 'M' | 'L' | 'T' | 'W';
/** 追加シートのカードに描く見本の種類（データは使わず CSS だけで描く）。未指定は 'stats'。 */
export type WidgetPreview = 'chart' | 'bars' | 'list' | 'stats';
export interface WidgetDef {
    id: string;
    title: string;
    /** 追加シートに出す一言説明。 */
    description?: string;
    /** 追加シートの見本。未指定は 'stats'。 */
    preview?: WidgetPreview;
    /** そのウィジェットが取れるサイズ（切り替えはこの並びの順）。 */
    sizes: readonly WidgetSize[];
    defaultSize: WidgetSize;
    defaultOn: boolean;
    /** 横長（W）のときの段数。1=帯（既定）、2=約 220px の高さ。S/M/L/T では無視。 */
    rows?: 1 | 2;
    /**
     * 保存済みのサイズが `sizes` に無いとき、列数の近さより先に使う読み替え（例: 小・中で保存していた人を縦長へ）。
     * `sizes` にあるサイズは読み替えない。
     */
    sizeMap?: Partial<Record<WidgetSize, WidgetSize>>;
    /**
     * 保存済みの並びにこの id が無いとき（＝まだ一度も見ていない新ウィジェット）、末尾ではなく先頭に on で 1 回だけ足す。
     * 保存すると自分の on/off を持つので、隠した人には出し直さない。保存が無い（既定から始める）ときは既定の並びのまま。
     */
    insertAtTopIfMissing?: boolean;
}
export interface LayoutItem<Id extends string = string> {
    id: Id;
    on: boolean;
    size: WidgetSize;
}
//# sourceMappingURL=types.d.ts.map