const STOP_DRAG = {
  onPointerDown: (e) => e.stopPropagation(),
  onMouseDown: (e) => e.stopPropagation(),
  onTouchStart: (e) => e.stopPropagation()
};
const DEFAULT_CLASSES = {
  frame: "rounded-[18px] border",
  editing: "",
  minus: "bg-black/70 text-white",
  sizeButton: "bg-black/10",
  addTile: "border-2 border-dashed rounded-[18px]",
  ghost: "rounded-[18px] border bg-black/10 backdrop-blur",
  ghostShadow: "shadow-[0_24px_48px_rgba(0,0,0,0.28)]"
};
export {
  DEFAULT_CLASSES,
  STOP_DRAG
};
//# sourceMappingURL=widget-grid-classes.js.map