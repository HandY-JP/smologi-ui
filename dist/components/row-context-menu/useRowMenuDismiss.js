"use client";
import { useEffect } from "react";
function useRowMenuDismiss(open, menuRef, close, openKey) {
  useEffect(() => {
    if (!open) return void 0;
    let disposed = false;
    const closeIfOutside = (event) => {
      const target = event.target;
      if (target instanceof Node && menuRef.current?.contains(target)) return;
      close();
    };
    const onResize = () => close();
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    const raf = requestAnimationFrame(() => {
      if (disposed) return;
      document.addEventListener("mousedown", closeIfOutside, true);
      document.addEventListener("contextmenu", closeIfOutside, true);
      document.addEventListener("keydown", onKeyDown, true);
      window.addEventListener("scroll", closeIfOutside, true);
      window.addEventListener("resize", onResize);
      window.addEventListener("blur", onResize);
    });
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("mousedown", closeIfOutside, true);
      document.removeEventListener("contextmenu", closeIfOutside, true);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", closeIfOutside, true);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("blur", onResize);
    };
  }, [open, menuRef, close, openKey]);
}
export {
  useRowMenuDismiss
};
//# sourceMappingURL=useRowMenuDismiss.js.map