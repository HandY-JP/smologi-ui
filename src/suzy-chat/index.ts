// スージー（サポートチャット）のブラウザ側の小さな部品。入口: `@handy-jp/smologi-ui/suzy-chat`。
// 画面・ブラウザで動くものと、依存のない小さな純関数（回答のマーカー・リンク・画面の情報の検証など。サーバーでも使う）
// だけを置く（文言の表・アプリの API・DB や AI を呼ぶサーバーの処理は各アプリに残す）。
export { fetchHasAsked, readAskedLocal, markAskedLocal, shouldShowSuzyLabel } from './asked';
export {
  SUPPORT_CHAT_FOLLOWUPS_SEEN_KEY,
  readSeenFollowups,
  isFollowupSeen,
  markFollowupSeen,
  remainingFollowups,
} from './followup-seen';
export {
  SUPPORT_CHAT_MAX_IMAGE_BASE64_CHARS,
  SUPPORT_CHAT_MAX_IMAGE_SOURCE_BYTES,
  SUPPORT_CHAT_CSV_SAMPLE_DATA_ROWS,
  SUPPORT_CHAT_CSV_MAX_LINE_CHARS,
  SUPPORT_CHAT_CSV_MAX_TOTAL_CHARS,
  withAttachmentMarker,
} from './attachment-limits';
export {
  SUPPORT_CHAT_MAX_CSV_SOURCE_BYTES,
  decodeCsvBytes,
  detectDelimiter,
  sampleCsvText,
  sampleCsvBytes,
  classifyAttachmentFile,
  type CsvSampleResult,
} from './csv';
export { resizeImageForChat, type ResizedImage } from './image';
export {
  SCREEN_CONTEXT_MAX_ERRORS,
  maskPersonalText,
  cleanScreenText,
  pickSecondBubble,
  buildErrorAskTalk,
  buildErrorAskQuestion,
  type SupportChatScreenContext,
} from './screen-text';
export { SUPPORT_CHAT_PANEL_ATTR, collectScreenContext } from './screen-collect';
export {
  OPEN_SUPPORT_CHAT_EVENT,
  CLOSE_SUPPORT_CHAT_EVENT,
  openSupportChat,
  closeSupportChat,
} from './events';
export { useSuzyPaneHandoff } from './use-suzy-pane-handoff';
export { extractSupportChatMarker, stripSupportChatPseudoTags, type SupportChatMarkerSpec } from './markers';
export { supportChatLinkRegExp } from './link';
export {
  FOLLOWUP_BADGE_POLL_MS,
  parseFollowups,
  fetchFollowups,
  reportFollowupsShown,
  countUnseenFollowups,
  followupBadgeText,
  showFollowupBadge,
  followupBadgeAriaLabel,
  type SupportChatFollowupItem,
  type SupportChatFollowupResult,
} from './followup-fetch';
export { parseSupportChatScreenContext, buildScreenContextLine } from './screen-context';
export {
  IDLE_TIP_INTERVAL_MS,
  IDLE_TIP_NAV_DELAY_MS,
  IDLE_TIP_MAX_PER_OPEN,
  tipsForPath,
  pickIdleTip,
  canSpeakIdleTip,
  initialIdleState,
  stepIdle,
  readIdleTipsOff,
  writeIdleTipsOff,
  readSeenIdleTips,
  markIdleTipSeen,
  type IdleTip,
  type IdleTipGroup,
  type IdleGate,
  type IdleState,
  type IdleEvent,
  type IdleSpeak,
} from './idle';
