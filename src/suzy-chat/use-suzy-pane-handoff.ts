'use client';
// 右に詳細ペインを持つ画面（出荷依頼の分割表示など）用。スージーが右ペイン（1440px 以上）で開いたら、詳細ペインは閉じる
// （右に 2 枚並べず、スージーが詳細と入れ替わる）。閉じるのは「スージーが非アクティブ → アクティブに変わった瞬間」だけで、
// マウント時にすでに URL で詳細が選ばれていても消さない。
// shouldClose=false（詳細がポップアップで出ている通常表示）のときは何もしない。
// 逆に詳細を開くときは beforeOpenDetail() を呼ぶと、右ペインのスージーを閉じる。
import { useCallback, useEffect, useRef } from 'react';
import { useSuzyPaneActive } from '../lib/suzy-pane';
import { closeSupportChat } from './events';

export function useSuzyPaneHandoff(closeDetail: () => void, shouldClose = true): { beforeOpenDetail: () => void } {
  const active = useSuzyPaneActive();
  const prevActive = useRef(active);
  const closeRef = useRef(closeDetail);
  const shouldCloseRef = useRef(shouldClose);
  useEffect(() => {
    closeRef.current = closeDetail;
    shouldCloseRef.current = shouldClose;
  }, [closeDetail, shouldClose]);
  useEffect(() => {
    if (active && !prevActive.current && shouldCloseRef.current) closeRef.current();
    prevActive.current = active;
  }, [active]);
  const beforeOpenDetail = useCallback(() => {
    if (active && shouldClose) closeSupportChat();
  }, [active, shouldClose]);
  return { beforeOpenDetail };
}
