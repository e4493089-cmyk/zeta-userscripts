// ==UserScript==
// @name         ZETA Theme Studio · 테마 편집기
// @namespace    zeta-theme-studio
// @version      1.1.59
// @description  제타 안에서 프로필·말풍선·글씨·배경·업로드 폰트·프리셋을 편집하는 카카오톡 기반 통합 테마
// @match        https://zeta-ai.io/*
// @match        https://www.zeta-ai.io/*
// @match        https://frame.pingpong.ai/*
// @run-at       document-idle
// @inject-into  content
// @grant        GM.xmlHttpRequest
// @grant        GM_xmlhttpRequest
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-theme-studio.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-theme-studio.user.js
// ==/UserScript==

(function bootstrap(){
'use strict';
const roots=['https://zeta-ai.io','https://www.zeta-ai.io'],frameOrigin='https://frame.pingpong.ai',channel='zts-frame-ready-v1',frame=location.origin===frameOrigin;
const validPath=p=>/^\/v\d+\/(?:index\.html)?\/?$/.test(p);
if(frame?window===top||!validPath(location.pathname):window!==top||!roots.includes(location.origin))return;
const root=document.documentElement;if(!root){setTimeout(bootstrap,25);return;}
const marker='data-zts-frame-bootstrap';if(root.hasAttribute(marker))return;root.setAttribute(marker,'');
function run(){if(root.getAttribute(marker)==='ready')return;root.setAttribute(marker,'ready');start();}
function start(){


/* 설치: 기존 카톡/커스텀 테마는 끄고 이 파일만 켜세요.
 * iOS: Safari → 확장 프로그램 → Userscripts → 기타 웹사이트 허용.
 * 설정과 파일은 현재 브라우저의 제타 사이트 저장소에만 저장됩니다.
 * 사이트 데이터 삭제 전 설정 탭에서 백업하세요. 외부 서버 전송/원격 코드 로딩 없음.
 */

// Full KakaoTalk theme 3.50.109: original CSS and screen handlers embedded locally.
// Report UI is omitted; the Studio settings button is the only added floating control.
(function bootStudioBase() {
  'use strict';
  if (!document.documentElement) { setTimeout(bootStudioBase,10); return; }
  const sceneFrame = location.origin === 'https://frame.pingpong.ai';
  const STYLE_ID = 'zts-base-theme-style';
  const ACTIVE = 'kt-chat-theme-active';
  const ROOM_LIST_ACTIVE = 'kt-room-list-active';
  const PROFILE_EDIT_ACTIVE = 'kt-profile-edit-active';
  const BOOKMARK_ACTIVE = 'kt-bookmark-active';
  const SAVED_ROOMS_ACTIVE = 'kt-saved-rooms-active';
  const SAVED_ROOM_ACTIVE = 'kt-saved-room-active';
  const DIARY_ACTIVE = 'kt-diary-active';
  const ENDING_ACTIVE = 'kt-ending-active';

  const CSS = `
    /* iOS: limit the profile editor only while the visual viewport shrinks. */
    html.kt-keyboard-open.kt-profile-edit-active main#contents,
    html.kt-keyboard-open .kt-profile-edit-modal { max-height:var(--kt-viewport-height,100dvh)!important; min-height:0!important; overflow-y:auto!important; -webkit-overflow-scrolling:touch; scroll-padding-bottom:80px; }
    html { -webkit-text-size-adjust:100%; }

    :root {
      --kt-yellow: #FEE500;
      --kt-yellow-hover: #F5DC00;
      --kt-chat: #B2C7D9;
      /* 커스텀 테마에서 실제 채팅 배경 대비로 다시 계산됨 */
      --kt-chat-text: #26343C;
      --kt-chat-sub: #56636D;
      --kt-chat-muted: #7B898F;
      --kt-chat-glass: rgba(255,255,255,.62);
      --kt-chat-line: rgba(70,84,94,.18);

      --kt-white: #FFFFFF;
      --kt-soft: #F5F5F5;
      --kt-soft2: #EFEFEF;

      --kt-text: #191919;
      --kt-sub: #666666;
      --kt-muted: #999999;
      --kt-line: #E7E7E7;

      --kt-ai-name: #52606B;
      --kt-ai-dialogue: #202124;
      --kt-ai-action: #67747D;
      --kt-ai-soft: #EEF2F4;
      --kt-ai-line: #D8E0E5;

      --kt-user-name: #645C38;
      --kt-user-dialogue: #191919;
      --kt-user-action: #756C38;
      --kt-user-soft: rgba(255,255,255,.52);
      --kt-user-line: rgba(73,61,8,.18);

      --kt-meta-bg: rgba(255,255,255,.62);
      --kt-meta-title: #46545E;
      --kt-meta-text: #64717A;
    }

    


    /* Use the existing sidebar scrollbar palette throughout themed scroll areas. */
    html:is(.${ACTIVE}, .${ROOM_LIST_ACTIVE}),
    html:is(.${ACTIVE}, .${ROOM_LIST_ACTIVE}) :where(*) {
      scrollbar-color: rgba(70,88,99,.20) transparent !important;
    }
    html:is(.${ACTIVE}, .${ROOM_LIST_ACTIVE})::-webkit-scrollbar-track,
    html:is(.${ACTIVE}, .${ROOM_LIST_ACTIVE}) ::-webkit-scrollbar-track,
    html:is(.${ACTIVE}, .${ROOM_LIST_ACTIVE})::-webkit-scrollbar-corner,
    html:is(.${ACTIVE}, .${ROOM_LIST_ACTIVE}) ::-webkit-scrollbar-corner {
      background: transparent !important;
    }
    html:is(.${ACTIVE}, .${ROOM_LIST_ACTIVE})::-webkit-scrollbar-thumb,
    html:is(.${ACTIVE}, .${ROOM_LIST_ACTIVE}) ::-webkit-scrollbar-thumb {
      background-color: rgba(70,88,99,.20) !important;
      border-radius: 999px !important;
    }

    html.${ROOM_LIST_ACTIVE},
    html.${ROOM_LIST_ACTIVE} :where(*) {
      color-scheme: light !important;
      scrollbar-width: thin;
      scrollbar-color: rgba(70,88,99,.20) #F4F5F6 !important;
    }
    html.${ROOM_LIST_ACTIVE}::-webkit-scrollbar,
    html.${ROOM_LIST_ACTIVE} ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
      background: #F4F5F6 !important;
    }
    html.${ROOM_LIST_ACTIVE}::-webkit-scrollbar-track,
    html.${ROOM_LIST_ACTIVE} ::-webkit-scrollbar-track,
    html.${ROOM_LIST_ACTIVE}::-webkit-scrollbar-corner,
    html.${ROOM_LIST_ACTIVE} ::-webkit-scrollbar-corner {
      background: #F4F5F6 !important;
    }

    /* 홈 상단 APP 출시 배너 숨김 */
    [data-sentry-component="Home"]
      > div:has(> button[data-sentry-element="Banner"]
        img[src*="banner-image.android-web"]) {
      display: none !important;
    }

    /* =========================================================
       중요: 아래 모든 스타일은 채팅방 활성 클래스 안에서만 적용
    ========================================================= */

    html.${ACTIVE},
    html.${ACTIVE} body {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
      color-scheme: light !important;
    }

    html.${ACTIVE} main#contents,
    html.scene-web.${ACTIVE} #zeta > div:has([role="log"]),
    html.scene-web.${ACTIVE} #zeta .top-0.bg-gray-main,
    html.scene-web.${ACTIVE} [data-testid="chat-bottom-dock"] > .bg-linear-to-b,
    html.${ACTIVE} [role="log"][aria-label="Chat messages"] {
      background: var(--kt-chat) !important;
    }

    /* 상단 헤더
       중요: nav에는 흰 배경을 주지 않음.
       nav의 py-4가 header 높이 밖으로 넘치기 때문에
       nav까지 흰색이면 아래쪽에 흰 띠가 생김. */
    html.scene-web.${ACTIVE} header:has([data-testid="chat-header-profile"]),
    html.${ACTIVE} main#contents header {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border-color: var(--kt-line) !important;
    }

    html.${ACTIVE} main#contents header nav {
      background: transparent !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} .kt-chat-header-layer {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
      border-color: var(--kt-line) !important;
    }

    html.${ACTIVE} button[aria-label="Go back"],
    html.${ACTIVE} button[aria-label="Open chat menu"],
    html.${ACTIVE} [data-testid="chat-header-profile"] {
      background: transparent !important;
      color: var(--kt-text) !important;
      border: 0 !important;
    }

    html.${ACTIVE} button[aria-label="Go back"] svg,
    html.${ACTIVE} button[aria-label="Open chat menu"] svg,
    html.${ACTIVE} [data-testid="chat-header-profile"] span {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} [data-testid="chat-header-model"] {
      background: var(--kt-soft) !important;
      color: var(--kt-text) !important;
      border: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} [data-testid="chat-header-model"] :is(svg, span) {
      color: var(--kt-sub) !important;
    }

    html.${ACTIVE} [data-testid="chat-header-model"] img {
      filter: brightness(0) !important;
      opacity: .85 !important;
    }

    /* 안내 문구 */
    html.${ACTIVE} :is([data-sentry-component="FirstGuide"] > div, .scene-web [data-key="first-guide"] .rounded-full) {
      background: var(--kt-soft2) !important;
      color: var(--kt-text) !important;
      border: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="FirstGuide"], .scene-web [data-key="first-guide"]) svg {
      color: var(--kt-text) !important;
    }

    /* 상대 / 유저 이름 */
    html.${ACTIVE} :is([data-sentry-component="LeftTextContent"] .caption1, .scene-web :is([role="log"], [data-capture-page]) .flex-col:has(> .relative .self-start.bg-gray-sub1) > .caption1, .scene-web :is([role="log"], [data-capture-page]) .flex-col:has(> .relative .self-start.bg-gray-sub1) > .flex-row > .caption1) {
      color: var(--kt-ai-name) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="RightTextContent"] .caption1, .scene-web :is([role="log"], [data-capture-page]) .flex-col:has(> .relative .bg-bubble-user) > .caption1) {
      color: var(--kt-user-name) !important;
    }

    html.${ACTIVE} .zeta-capture-user-mask {
      color: inherit !important;
      -webkit-text-fill-color: currentColor !important;
      background: transparent !important;
      text-shadow: none !important;
    }

    /* 상대 말풍선 */
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) {
      background: var(--kt-white) !important;
      color: var(--kt-ai-dialogue) !important;
      border: 0 !important;
      box-shadow: 0 1px 2px rgba(0,0,0,.05) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) p {
      color: var(--kt-ai-dialogue) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) em {
      color: var(--kt-ai-action) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) em [class*="text-primary-"],
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) em [data-placeholder] {
      color: var(--kt-ai-action) !important;
    }

    /* 내 말풍선 */
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) {
      background: var(--kt-yellow) !important;
      color: var(--kt-user-dialogue) !important;
      border: 0 !important;
      box-shadow: 0 1px 2px rgba(0,0,0,.05) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) p {
      color: var(--kt-user-dialogue) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) em {
      color: var(--kt-user-action) !important;
    }

    /* **강조** */
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat strong,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat b,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat .font-bold {
      color: #514A27 !important;
      font-weight: 700 !important;
    }

    /* Zeta 기본 보라색 토큰 제거 */
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) [class*="text-primary-"],
    html.${ACTIVE} [data-sentry-component="RightTextContent"] [data-placeholder] {
      color: inherit !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) em [class*="text-primary-"],
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) em [data-placeholder] {
      color: var(--kt-user-action) !important;
    }

    /* 내레이션
       긴 내레이터가 화면을 큰 박스로 덮지 않도록 배경/테두리 제거 */
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) > div {
      background: transparent !important;
      color: var(--kt-chat-sub) !important;
      border: 0 !important;
      box-shadow: none !important;
      padding-top: 2px !important;
      padding-bottom: 2px !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) .chat,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) p,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) em,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) li,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) strong {
      color: var(--kt-chat-sub) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) strong {
      color: var(--kt-chat-text) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) hr {
      border-color: var(--kt-chat-line) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) svg {
      color: var(--kt-chat-text) !important;
    }

    /* 정보박스 */
    html.${ACTIVE} :is([data-sentry-component="InfoBoxContent"][class*="mx-2"], .scene-web :is([role="log"], [data-capture-page]) .mx-2.my-3.rounded-12.bg-gray-main) {
      background: transparent !important;
      color: var(--kt-chat-sub) !important;
      border: 0 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} :is([data-sentry-component="InfoBoxContent"][class*="mx-2"], .scene-web :is([role="log"], [data-capture-page]) .mx-2.my-3.rounded-12.bg-gray-main) .font-bold,
    html.${ACTIVE} :is([data-sentry-component="InfoBoxContent"][class*="mx-2"], .scene-web :is([role="log"], [data-capture-page]) .mx-2.my-3.rounded-12.bg-gray-main) .font-semibold {
      color: var(--kt-chat-text) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="InfoBoxContent"][class*="mx-2"], .scene-web :is([role="log"], [data-capture-page]) .mx-2.my-3.rounded-12.bg-gray-main) [class*="text-white"],
    html.${ACTIVE} :is([data-sentry-component="InfoBoxContent"][class*="mx-2"], .scene-web :is([role="log"], [data-capture-page]) .mx-2.my-3.rounded-12.bg-gray-main) .chat {
      color: var(--kt-chat-sub) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="InfoBoxContent"][class*="mx-2"], .scene-web :is([role="log"], [data-capture-page]) .mx-2.my-3.rounded-12.bg-gray-main) svg {
      color: var(--kt-chat-text) !important;
    }

    /* 내레이션 마크다운 요소도 채팅 배경 대비를 그대로 사용 */
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) code,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) a,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) del,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) s,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) blockquote,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) blockquote p {
      color: var(--kt-chat-sub) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) code,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) blockquote {
      background: transparent !important;
      border-color: var(--kt-chat-line) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) blockquote > div:first-child {
      background: var(--kt-chat-muted) !important;
    }

    /* =========================================================
       상단바 아래 spacer
       높이는 유지하고 색만 채팅 배경으로 연결
    ========================================================= */
    html.${ACTIVE} .kt-top-spacer {
      background: var(--kt-chat) !important;
    }


    /* =========================================================
       맨 아래로 이동 버튼
    ========================================================= */
    html.${ACTIVE} [data-testid="chat-scroll-to-bottom"] {
      width: 34px !important;
      height: 34px !important;
      background: rgba(255,255,255,.94) !important;
      color: #455761 !important;
      border: 1px solid rgba(69,87,97,.16) !important;
      box-shadow: 0 2px 8px rgba(40,55,65,.18) !important;
      backdrop-filter: blur(6px);
    }

    html.${ACTIVE} [data-testid="chat-scroll-to-bottom"]:hover {
      background: #FFFFFF !important;
      box-shadow: 0 3px 10px rgba(40,55,65,.22) !important;
    }

    html.${ACTIVE} [data-testid="chat-scroll-to-bottom"] svg {
      color: #455761 !important;
    }


    /* =========================================================
       마크다운 - 상대 말풍선
    ========================================================= */

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat strong,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat b,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat .font-bold {
      color: #30414B !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat code {
      color: #30414B !important;
      background: #EEF2F4 !important;
      border: 1px solid rgba(48,65,75,.10) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat blockquote {
      color: #455B68 !important;
      background: rgba(178,199,217,.20) !important;
      border-radius: 6px !important;
      padding-top: 4px !important;
      padding-bottom: 4px !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat blockquote p {
      color: #455B68 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat blockquote > div:first-child {
      background: #8097A6 !important;
      width: 3px !important;
      border-radius: 999px !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat a {
      color: #35617D !important;
      text-decoration: underline !important;
      text-underline-offset: 2px;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat del,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat s {
      color: #87939A !important;
      text-decoration-color: #87939A !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat h1,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat h2,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat h3,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat h4,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat h5,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat h6 {
      color: #2D3C45 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat hr {
      border-color: #CDD6DB !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat li,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-other, :is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.self-start.bg-gray-sub1)) .chat li > span[aria-hidden="true"] {
      color: #3D4E58 !important;
    }


    /* =========================================================
       마크다운 - 내 말풍선
       노란 배경 위에서 명령별 차이가 보이도록 분리
    ========================================================= */

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat strong,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat b,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat .font-bold {
      color: #493D08 !important;
      font-weight: 750 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat code {
      color: #433A13 !important;
      background: rgba(255,255,255,.52) !important;
      border: 1px solid rgba(73,61,8,.12) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat blockquote {
      color: #584D20 !important;
      background: rgba(255,255,255,.28) !important;
      border-radius: 6px !important;
      padding-top: 4px !important;
      padding-bottom: 4px !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat blockquote p {
      color: #584D20 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat blockquote > div:first-child {
      background: #83742D !important;
      width: 3px !important;
      border-radius: 999px !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat a {
      color: #5A4C00 !important;
      text-decoration: underline !important;
      text-underline-offset: 2px;
      font-weight: 600 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat del,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat s {
      color: #857A49 !important;
      text-decoration-color: #756A37 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat h1,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat h2,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat h3,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat h4,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat h5,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat h6 {
      color: #443900 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat hr {
      border-color: rgba(73,61,8,.25) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat li,
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"].kt-me, :is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger.bg-bubble-user)) .chat li > span[aria-hidden="true"] {
      color: #4D431C !important;
    }


    /* =========================================================
       마크다운 - 내레이터
    ========================================================= */

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) code {
      color: #40515B !important;
      background: rgba(255,255,255,.46) !important;
      border: 1px solid rgba(64,81,91,.10) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) blockquote {
      color: #52636C !important;
      background: rgba(255,255,255,.22) !important;
      border-radius: 6px !important;
      padding-top: 4px !important;
      padding-bottom: 4px !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) blockquote > div:first-child {
      background: #8197A4 !important;
      width: 3px !important;
      border-radius: 999px !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) a {
      color: #355E78 !important;
      text-decoration: underline !important;
    }

    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) del,
    html.${ACTIVE} :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) s {
      color: #859199 !important;
    }


    /* =========================================================
       프로필 선택 화면
    ========================================================= */

    html.${ACTIVE} :is([data-sentry-component="PlayerCharacterSelect"], .kt-profile-picker) {
      background: transparent !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlayerCharacterSelect"], .kt-profile-picker) > h4 {
      color: #26343C !important;
    }

    /* 가로 프로필 캐러셀 스크롤바 */
    html.${ACTIVE} :is([data-sentry-component="PlayerCharacterSelect"], .kt-profile-picker) > div[class*="overflow-x-auto"] {
      scrollbar-width: thin !important;
      scrollbar-color: rgba(67,85,96,.20) transparent !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlayerCharacterSelect"], .kt-profile-picker) > div[class*="overflow-x-auto"]::-webkit-scrollbar {
      height: 5px !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlayerCharacterSelect"], .kt-profile-picker) > div[class*="overflow-x-auto"]::-webkit-scrollbar-thumb {
      background: rgba(67,85,96,.20) !important;
      border-radius: 999px !important;
    }

    /* 현재 선택/미리보기 카드 */
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-color: #D8E0E5 !important;
      box-shadow: 0 4px 14px rgba(55,74,84,.12) !important;
    }

    /* 다크용 블러 배경 + 검은 오버레이 제거 */
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) > div.absolute.inset-0 {
      display: none !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) h4 {
      color: #26343C !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .body16,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .caption1 {
      color: #687780 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) button[aria-label="Edit chat profile"] {
      background: #F0F2F3 !important;
      color: #53636C !important;
      border: 1px solid #E0E5E8 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) button[aria-label="Edit chat profile"] svg {
      color: #53636C !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .kt-profile-select-button {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E7D000 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .kt-profile-select-button:hover {
      background: var(--kt-yellow-hover) !important;
    }

    /* 내 프로필 목록 카드 */
    html.${ACTIVE} :is([data-sentry-component="PlayerCharacterSelect"], .kt-profile-picker)
      div:has(> [role="group"][aria-label="My chat profiles"]) {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-color: #D8E0E5 !important;
      box-shadow: 0 4px 14px rgba(55,74,84,.10) !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] > button:first-child {
      color: #394A54 !important;
      background: #F8F9FA !important;
      border-bottom: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] > button:first-child > div {
      background: #EEF1F3 !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] > button:first-child svg {
      color: #53636C !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] > div > div {
      border-bottom: 1px solid #EEF1F3 !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] button {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] button:hover {
      background: #F7F8F9 !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] .body1 {
      color: #26343C !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] .caption1 {
      color: #7A878E !important;
    }

    html.${ACTIVE} [role="group"][aria-label="My chat profiles"] button[aria-label="Edit chat profile"] svg {
      color: #7A878E !important;
    }

    /* 입력 영역 */
    html.${ACTIVE} [data-sentry-component="ChatComposer"] {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"] > div:last-child {
      background: var(--kt-white) !important;
      border-top-color: var(--kt-line) !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"] :is(.kt-composer-box, div:has(> textarea[aria-label="내용 입력하기"])) {
      background: var(--kt-soft) !important;
      border: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} textarea[aria-label="내용 입력하기"] {
      background: transparent !important;
      color: var(--kt-text) !important;
      caret-color: #333 !important;
      border: 0 !important;
    }

    html.${ACTIVE} textarea[aria-label="내용 입력하기"]::placeholder {
      color: var(--kt-muted) !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} button[aria-label="Insert asterisk"] {
      background: transparent !important;
      color: var(--kt-sub) !important;
    }

    html.${ACTIVE} button[aria-label="Insert asterisk"] svg {
      color: var(--kt-sub) !important;
    }

    html.${ACTIVE} button[aria-label="Suggested replies"] {
      background: transparent !important;
    }

    html.${ACTIVE} button[aria-label="Suggested replies"] > span {
      background: var(--kt-soft2) !important;
    }

    html.${ACTIVE} button[aria-label="Suggested replies"] svg,
    html.${ACTIVE} [data-sentry-component="QuickReplyButton"] > span {
      color: var(--kt-sub) !important;
    }

    html.${ACTIVE} [data-testid="chat-send-button"] {
      background: var(--kt-yellow) !important;
      color: var(--kt-text) !important;
      border: 0 !important;
    }

    html.${ACTIVE} [data-testid="chat-send-button"]:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} [data-testid="chat-send-button"] svg {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} [data-testid="chat-send-button"]:disabled {
      background: #EAEAEA !important;
      color: #AAAAAA !important;
    }

    /* 이미지 보호 */
    html.${ACTIVE} img,
    html.${ACTIVE} picture,
    html.${ACTIVE} video,
    html.${ACTIVE} canvas {
      filter: none !important;
    }

    /* 채팅 메시지 스크롤바 숨김
       스크롤 기능 자체는 유지됨 */
    html.${ACTIVE} [role="log"][aria-label="Chat messages"] {
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
    }

    html.${ACTIVE} [role="log"][aria-label="Chat messages"]::-webkit-scrollbar {
      width: 0 !important;
      height: 0 !important;
      display: none !important;
    }

    /* 추천 답변 버튼 아래 '무료' 라벨 제거 */
    html.${ACTIVE} [data-sentry-component="QuickReplyButton"] > span {
      display: none !important;
    }

    /* 스냅샷 버튼 본체에는 배경을 주지 않음 */
    html.${ACTIVE} [data-testid="snapshot-action-button"] {
      background: transparent !important;
      color: var(--kt-text) !important;
    }

    /* 스냅샷 아이콘 원 */
    html.${ACTIVE} [data-testid="snapshot-action-button"] > span:first-child {
      display: flex !important;
      background: #EEF1F3 !important;
      color: #53636C !important;
    }

    html.${ACTIVE} [data-testid="snapshot-action-button"] > span:nth-child(2) {
      display: block !important;
      color: #394A54 !important;
    }

    html.${ACTIVE} [data-testid="snapshot-action-button"] svg {
      color: #53636C !important;
    }

    /* 추천 답변 아이콘 */
    html.${ACTIVE} button[aria-label="Suggested replies"] > span {
      background: var(--kt-soft2) !important;
      color: var(--kt-sub) !important;
    }

    html.${ACTIVE} button[aria-label="Suggested replies"] svg {
      color: var(--kt-sub) !important;
    }

    /* =========================================================
       상단바 아래 흰 띠 완전 제거
       실제 header만 흰색, 그 바깥 레이어는 채팅 배경
    ========================================================= */

    html.${ACTIVE} .kt-chat-header-layer > header,
    html.${ACTIVE} .kt-chat-header-layer > header nav {
      background: var(--kt-white) !important;
    }

    html.${ACTIVE} .kt-top-spacer,
    html.${ACTIVE} div[class*="h-[calc(52px_"] {
      background-color: var(--kt-chat) !important;
    }


    /* =========================================================
       프로필 이미지 하단 그라데이션 제거
       Zeta가 View image 버튼에 inline mask를 넣으므로 강제로 해제
    ========================================================= */

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card)
      button[aria-label="View image"] {
      mask: none !important;
      -webkit-mask: none !important;
    }

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card)
      button[aria-label="View image"] img {
      mask: none !important;
      -webkit-mask: none !important;
    }


    /* =========================================================
       상단 흰 띠 진짜 원인 수정
       nav의 py-4가 header 높이 아래로 넘치므로
       nav 배경은 투명하게 하고 header만 흰색 유지
    ========================================================= */

    html.${ACTIVE} .kt-chat-header-layer {
      background: var(--kt-chat) !important;
    }

    html.${ACTIVE} .kt-chat-header-layer > header {
      background: var(--kt-white) !important;
    }

    html.${ACTIVE} .kt-chat-header-layer > header nav {
      background: transparent !important;
    }

    html.${ACTIVE} .kt-top-spacer,
    html.${ACTIVE} div[class*="h-[calc(52px_"] {
      background: var(--kt-chat) !important;
    }


    /* =========================================================
       프로필 이미지 그라데이션 복구
       Zeta 원래 mask를 그대로 되살림
    ========================================================= */

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card)
      button[aria-label="View image"] {
      mask: linear-gradient(
        rgb(255,255,255) 0%,
        rgb(255,255,255) 80%,
        rgba(255,255,255,0) 100%
      ) !important;

      -webkit-mask: linear-gradient(
        rgb(255,255,255) 0%,
        rgb(255,255,255) 80%,
        rgba(255,255,255,0) 100%
      ) !important;
    }


    /* =========================================================
       상단 AI 모델 선택 버튼
       흰 헤더에서 로고가 묻히지 않게 블루그레이 pill
    ========================================================= */

    html.${ACTIVE} [data-testid="chat-header-model"] {
      background: #667B88 !important;
      border: 1px solid #5D727F !important;
      color: #FFFFFF !important;
      box-shadow: 0 1px 2px rgba(35,52,62,.12) !important;
    }

    html.${ACTIVE} [data-testid="chat-header-model"]:hover {
      background: #5E737F !important;
    }

    html.${ACTIVE} [data-testid="chat-header-model"] svg {
      color: rgba(255,255,255,.88) !important;
    }

    html.${ACTIVE} [data-testid="chat-header-model"] img {
      filter: none !important;
      opacity: 1 !important;
    }


    /* v3.10 safety: #contents가 포함된 기존/사이트 규칙보다 확실히 우선 */
    html.${ACTIVE} main#contents .kt-chat-header-layer > header nav {
      background: transparent !important;
    }

    html.${ACTIVE} main#contents .kt-chat-header-layer {
      background: var(--kt-chat) !important;
    }

    html.${ACTIVE} main#contents .kt-chat-header-layer > header {
      background: var(--kt-white) !important;
    }


    /* =========================================================
       플러그인 바텀시트
       스냅샷 / 메시지 / 이벤트 컷 / 러브라인 / 제타그램 / 웹툰 /
       휴대폰 몰래 보기 등 action-panel-grid 전체
    ========================================================= */

    html.${ACTIVE} #portal-container .kt-action-backdrop {
      background: rgba(31, 43, 50, .34) !important;
    }

    html.${ACTIVE} #portal-container .kt-action-sheet {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-top: 1px solid #E3E8EB !important;
      box-shadow: 0 -8px 24px rgba(39, 55, 64, .12) !important;
    }

    /* 위쪽 드래그 손잡이 */
    html.${ACTIVE} #portal-container .kt-action-sheet > div:first-child svg {
      color: #CBD3D8 !important;
    }

    /* 예전 Chat actions / 현재 플러그인 시트 공통 */
    html.${ACTIVE} #portal-container .kt-action-sheet section[role="dialog"] {
      background: transparent !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} #portal-container .kt-action-sheet
      section[role="dialog"] h2 {
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container .kt-action-sheet
      section[role="dialog"] a {
      color: #75838D !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] {
      background: transparent !important;
    }

    /* 모든 플러그인 버튼 공통 */
    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button {
      background: transparent !important;
      color: #394A54 !important;
      border-radius: 12px !important;
      padding: 8px 4px !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button:hover {
      background: #F7F9FA !important;
    }

    /* 플러그인 아이콘 원 */
    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button > span:first-child {
      background: #EEF1F3 !important;
      color: #53636C !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button > span:first-child svg {
      color: #53636C !important;
    }

    /* 플러그인 이름 */
    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button > span:nth-child(2) {
      color: #394A54 !important;
    }

    /* 피스/보조 문구 */
    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button > span:nth-child(n+3) {
      color: #87949E !important;
    }

    /* 휴대폰 몰래 보기의 메시지 앱 아이콘은 액션 패널 버튼이 아니다. */
    html.${ACTIVE} #portal-container
      [data-testid="phone-peek-panel"]
      button[aria-label="메시지"] > span:first-child {
      background: transparent !important;
    }

    /* 메시지 새 알림 점 */
    html.${ACTIVE} #portal-container
      [data-testid="message-plugin-unread-dot"] {
      background: #FF5C5C !important;
      box-shadow: 0 0 0 2px #FFFFFF !important;
    }


    /* =========================================================
       채팅 우측 사이드 메뉴
    ========================================================= */

    /* 바깥 딤 */
    html.${ACTIVE} [data-sentry-component="ChatSidebar"] {
      background: rgba(43, 57, 66, .30) !important;
    }

    /* 실제 메뉴 패널 */
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-left: 1px solid #DDE4E8 !important;
      box-shadow: -10px 0 28px rgba(38, 52, 61, .14) !important;
    }

    /* 메뉴 스크롤 영역 */
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] > div:first-child {
      background: #FFFFFF !important;
      scrollbar-color: rgba(70, 88, 99, .20) transparent !important;
    }

    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] > div:first-child::-webkit-scrollbar {
      width: 5px !important;
    }

    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] > div:first-child::-webkit-scrollbar-thumb {
      background: rgba(70, 88, 99, .20) !important;
      border-radius: 999px !important;
    }

    /* 피스 잔액 카드 */
    html.${ACTIVE} :is([data-sentry-component="SidebarPieceBalance"], [role="dialog"][aria-label="Chat menu"] > div:first-child > .mx-3.mt-4.rounded-12:has(.heading3)) {
      background: #F3F5F6 !important;
      color: var(--kt-text) !important;
      border: 1px solid #E3E8EB !important;
    }

    html.${ACTIVE} :is([data-sentry-component="SidebarPieceBalance"], [role="dialog"][aria-label="Chat menu"] > div:first-child > .mx-3.mt-4.rounded-12:has(.heading3)) .heading3 {
      color: #26343C !important;
    }

    /* 충전 = 카톡 포인트 */
    html.${ACTIVE} :is([data-sentry-component="SidebarPieceBalance"], [role="dialog"][aria-label="Chat menu"] > div:first-child > .mx-3.mt-4.rounded-12:has(.heading3)) button {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E6D000 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} :is([data-sentry-component="SidebarPieceBalance"], [role="dialog"][aria-label="Chat menu"] > div:first-child > .mx-3.mt-4.rounded-12:has(.heading3)) button:hover {
      background: var(--kt-yellow-hover) !important;
    }

    /* 스냅샷 보관함 제목 */
    html.${ACTIVE} [data-sentry-component="SnapshotArchiveSection"] {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} [data-sentry-component="SnapshotArchiveSection"] > button:first-child {
      color: #26343C !important;
    }

    html.${ACTIVE} [data-sentry-component="SnapshotArchiveSection"] > button:first-child svg {
      color: #7B898F !important;
    }

    /* 썸네일 카드 자체는 이미지 유지, 테두리만 밝게 */
    html.${ACTIVE} [data-sentry-component="SnapshotArchiveSection"]
      button[class*="overflow-hidden"] {
      background: #F1F3F4 !important;
      border: 1px solid #E1E6E9 !important;
    }

    html.${ACTIVE} [data-sentry-component="SnapshotArchiveSection"]
      button[aria-label="Open snapshot archive"] {
      color: #53636C !important;
    }

    html.${ACTIVE} [data-sentry-component="SnapshotArchiveSection"]
      button[aria-label="Open snapshot archive"] svg {
      background: #EEF1F3 !important;
      color: #53636C !important;
      border-radius: 999px !important;
    }

    html.${ACTIVE} [data-sentry-component="SnapshotArchiveSection"]
      button[aria-label="Open snapshot archive"] span {
      color: #687780 !important;
    }

    /* 사이드 메뉴 구분선 */
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] div[class*="border-t-white/5"] {
      border-top-color: #E7EBEE !important;
    }

    /* 일반 메뉴 버튼 */
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] :is(button:is([data-sentry-component="LogRawButton"], .scene-web button), button.zeta-menu-action) {
      color: #26343C !important;
    }

    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] :is(button:is([data-sentry-component="LogRawButton"], .scene-web button), button.zeta-menu-action):hover {
      background: #F6F8F9 !important;
    }

    /* 메뉴의 주 텍스트 */
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] :is(.text-gray-200, .text-white) {
      color: #26343C !important;
    }

    /* 메뉴의 보조 텍스트 */
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] [class*="text-white/50"] {
      color: #7A878E !important;
    }

    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] svg[class*="text-white/50"] {
      color: #8A969C !important;
    }

    /* 새로하기 설명 */
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] .body12[class*="text-white/50"] {
      color: #8A969C !important;
    }

    /* 현재 선택값: 프로필/상태창/선택지 */
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] .body14[class*="text-white/50"] {
      color: #6F7D84 !important;
    }

    /* 클릭 피드백 */
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] button:active {
      background: #EEF2F4 !important;
    }

    /* 위험 액션: 대화 삭제 */
    html.${ACTIVE} :is([data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"])
      .kt-sidebar-danger {
      color: #D94B4B !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"])
      .kt-sidebar-danger:hover {
      background: #FFF1F1 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"])
      .kt-sidebar-danger span,
    html.${ACTIVE} :is([data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"])
      .kt-sidebar-danger svg {
      color: #D94B4B !important;
    }

    /* 하단 '대화방 나가기' 영역 */
    html.${ACTIVE} :is([data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"])
      :is(.kt-sidebar-footer, [role="dialog"][aria-label="Chat menu"] > div:last-child.bg-gray-sub2),
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] :is(.kt-sidebar-footer, [role="dialog"][aria-label="Chat menu"] > div:last-child.bg-gray-sub2) .bg-gray-main,
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] :is(.kt-sidebar-footer, [role="dialog"][aria-label="Chat menu"] > div:last-child.bg-gray-sub2) .bg-gray-sub1 {
      background: #F8F9FA !important;
      border-top: 1px solid #E4E9EC !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"])
      :is(.kt-sidebar-footer, [role="dialog"][aria-label="Chat menu"] > div:last-child.bg-gray-sub2) button,
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] button:is(.kt-sidebar-footer, [role="dialog"][aria-label="Chat menu"] > div:last-child.bg-gray-sub2) {
      color: #D94B4B !important;
      background: transparent !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"])
      :is(.kt-sidebar-footer, [role="dialog"][aria-label="Chat menu"] > div:last-child.bg-gray-sub2) button:hover {
      background: #FFF1F1 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"])
      :is(.kt-sidebar-footer, [role="dialog"][aria-label="Chat menu"] > div:last-child.bg-gray-sub2) svg,
    html.${ACTIVE} :is([data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"])
      :is(.kt-sidebar-footer, [role="dialog"][aria-label="Chat menu"] > div:last-child.bg-gray-sub2) span,
    html.${ACTIVE} [role="dialog"][aria-label="Chat menu"] > div:last-child.bg-gray-sub2 > button > div {
      color: #D94B4B !important;
    }


    /* =========================================================
       스냅샷 보관함
    ========================================================= */

    html.${ACTIVE} .kt-snapshot-archive-modal {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      box-shadow: 0 0 28px rgba(38,52,61,.12) !important;
    }

    /* 모달 뒤쪽 어두운 배경 제거 */
    html.${ACTIVE} .kt-snapshot-archive-wrap > [role="presentation"] {
      background: rgba(43,57,66,.24) !important;
    }

    /* 상단 헤더 */
    html.${ACTIVE} .kt-snapshot-archive-modal
      > div:first-child > div:first-child {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-bottom: 1px solid #E5EAED !important;
    }

    html.${ACTIVE} .kt-snapshot-archive-modal
      button[aria-label="Close"] {
      color: #26343C !important;
      background: transparent !important;
    }

    html.${ACTIVE} .kt-snapshot-archive-modal
      button[aria-label="Close"] svg {
      color: #26343C !important;
    }

    html.${ACTIVE} .kt-snapshot-archive-modal h3 {
      color: #26343C !important;
    }

    /* 그리드 영역 */
    html.${ACTIVE} .kt-snapshot-archive-modal
      [aria-label="Snapshot archive"] {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      scrollbar-width: thin !important;
      scrollbar-color: rgba(65,84,95,.20) transparent !important;
    }

    html.${ACTIVE} .kt-snapshot-archive-modal
      [aria-label="Snapshot archive"]::-webkit-scrollbar {
      width: 5px !important;
    }

    html.${ACTIVE} .kt-snapshot-archive-modal
      [aria-label="Snapshot archive"]::-webkit-scrollbar-thumb {
      background: rgba(65,84,95,.20) !important;
      border-radius: 999px !important;
    }

    html.${ACTIVE} .kt-snapshot-archive-modal
      [aria-label="Snapshot archive"] button {
      color: var(--kt-text) !important;
      border-radius: 10px !important;
      padding: 4px !important;
      transition: background-color .15s ease !important;
    }

    html.${ACTIVE} .kt-snapshot-archive-modal
      [aria-label="Snapshot archive"] button:hover {
      background: #F5F7F8 !important;
    }

    html.${ACTIVE} .kt-snapshot-archive-modal
      [aria-label="Snapshot archive"] button > div:first-child {
      background: #EEF1F3 !important;
      border: 1px solid #E2E7EA !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.06) !important;
    }

    html.${ACTIVE} .kt-snapshot-archive-modal
      [aria-label="Snapshot archive"] button .caption1 {
      color: #7A878E !important;
    }


    /* =========================================================
       스냅샷 상세 보기
    ========================================================= */

    html.${ACTIVE} .kt-snapshot-viewer-modal {
      background: #EEF2F4 !important;
      color: var(--kt-text) !important;
      box-shadow: 0 0 28px rgba(38,52,61,.12) !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-wrap > [role="presentation"] {
      background: rgba(43,57,66,.28) !important;
    }

    /* 이미지가 놓이는 캔버스 */
    html.${ACTIVE} .kt-snapshot-viewer-modal
      [aria-label="Show or hide snapshot controls"] {
      background: #E8EEF1 !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      [aria-label="Show or hide snapshot controls"] img {
      filter: none !important;
    }

    /* 위/아래 컨트롤 바 */
    html.${ACTIVE} .kt-snapshot-viewer-modal
      [class*="bg-gray-main/80"] {
      background: rgba(255,255,255,.96) !important;
      color: var(--kt-text) !important;
      backdrop-filter: blur(10px) !important;
    }

    /* 상단바 */
    html.${ACTIVE} .kt-snapshot-viewer-modal
      [class*="h-header"][class*="justify-between"] {
      border-bottom: 1px solid #E2E7EA !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      button[aria-label="Close"],
    html.${ACTIVE} .kt-snapshot-viewer-modal
      button[aria-label="Save snapshot"] {
      color: #26343C !important;
      background: transparent !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      button[aria-label="Close"] svg,
    html.${ACTIVE} .kt-snapshot-viewer-modal
      button[aria-label="Save snapshot"] svg {
      color: #26343C !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal h3 {
      color: #26343C !important;
    }

    /* 삭제는 의미색 유지 */
    html.${ACTIVE} .kt-snapshot-viewer-modal
      button[aria-label="Delete snapshot"] {
      background: transparent !important;
      color: #D94B4B !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      button[aria-label="Delete snapshot"] svg {
      color: #D94B4B !important;
    }

    /* 하단 액션 영역 */
    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-viewer-footer {
      background: rgba(255,255,255,.97) !important;
      border-top: 1px solid #E2E7EA !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-viewer-actions button {
      color: #50616B !important;
      background: transparent !important;
      border-radius: 10px !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-viewer-actions button:hover {
      background: #F3F6F7 !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-viewer-actions button svg {
      color: #50616B !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-viewer-actions button span {
      color: #687780 !important;
    }

    /* 신고 버튼은 살짝 붉은 의미색 */
    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-report {
      color: #B85B5B !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-report svg,
    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-report span {
      color: #B85B5B !important;
    }

    /* 댓글 공유 = 카카오 노랑 메인 액션 */
    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-share {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-share:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-share span,
    html.${ACTIVE} .kt-snapshot-viewer-modal
      .kt-snapshot-share svg {
      color: #191919 !important;
    }


    /* =========================================================
       메시지/친구 팝업 전체
    ========================================================= */

    html.${ACTIVE} [data-testid="message-phone-backdrop"] {
      background: rgba(43,57,66,.34) !important;
    }

    html.${ACTIVE} .kt-message-panel {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border: 1px solid #DEE5E9 !important;
      box-shadow: 0 18px 44px rgba(35,50,59,.18) !important;
      ring: none !important;
    }

    /* 팝업 상단 헤더 */
    html.${ACTIVE} .kt-message-panel > :is(div:first-child, header, .kt-message-header) {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-bottom-color: #E6EBEE !important;
    }

    html.${ACTIVE} .kt-message-panel > :is(div:first-child, header, .kt-message-header) p,
    html.${ACTIVE} .kt-message-panel > :is(div:first-child, header, .kt-message-header) span {
      color: #26343C !important;
    }

    html.${ACTIVE} .kt-message-panel > :is(div:first-child, header, .kt-message-header) button {
      background: transparent !important;
      color: #26343C !important;
    }

    html.${ACTIVE} .kt-message-panel > :is(div:first-child, header, .kt-message-header) button svg {
      color: #26343C !important;
    }

    /* 아바타 빈 배경 */
    html.${ACTIVE} .kt-message-panel
      [data-sentry-component="Avatar"] {
      background: #E9EEF1 !important;
    }

    /* 친구 목록 / 채팅 목록 */
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ContactList"], .kt-message-list),
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ThreadList"], .kt-message-list) {
      background: #FFFFFF !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ContactList"], .kt-message-list) :is(li > button, .kt-message-list > button),
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ThreadList"], .kt-message-list) :is(li > button, .kt-message-list > button) {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-radius: 10px !important;
      margin-left: 6px !important;
      margin-right: 6px !important;
      width: calc(100% - 12px) !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ContactList"], .kt-message-list) :is(li > button, .kt-message-list > button):hover,
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ThreadList"], .kt-message-list) :is(li > button, .kt-message-list > button):hover {
      background: #F5F7F8 !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ContactList"], .kt-message-list) :is(.body2, .body14, .font-semibold, .font-medium),
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ThreadList"], .kt-message-list) :is(.body2, .body14, .font-semibold, .font-medium) {
      color: #26343C !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ThreadList"], .kt-message-list) :is(.caption1, [class*="text-white/50"]) {
      color: #7D898F !important;
    }

    /* 친구 / 채팅 하단 탭 */
    html.${ACTIVE} .kt-message-tabs {
      background: #FFFFFF !important;
      border-top: 1px solid #E5EAED !important;
    }

    html.${ACTIVE} :is(.kt-message-tabs > button, .kt-message-tab) {
      background: transparent !important;
      color: #9AA4A9 !important;
      border-radius: 0 !important;
    }

    html.${ACTIVE} :is(.kt-message-tabs > button, .kt-message-tab) svg,
    html.${ACTIVE} :is(.kt-message-tabs > button, .kt-message-tab) span {
      color: inherit !important;
    }

    html.${ACTIVE} :is(.kt-message-tabs > button, .kt-message-tab):is([aria-pressed="true"], .kt-message-tab-active) {
      color: #26343C !important;
      box-shadow: inset 0 3px 0 var(--kt-yellow) !important;
      background: #FFFDF0 !important;
    }

    html.${ACTIVE} :is(.kt-message-tabs > button, .kt-message-tab)[aria-pressed="false"]:hover {
      background: #F7F8F9 !important;
    }

    /* 메시지 팝업 안 모델 버튼 */
    html.${ACTIVE} [data-testid="message-phone-model"] {
      background: #667B88 !important;
      color: #FFFFFF !important;
      border: 1px solid #5D727F !important;
      box-shadow: 0 1px 3px rgba(40,55,64,.12) !important;
    }

    html.${ACTIVE} [data-testid="message-phone-model"] svg {
      color: rgba(255,255,255,.90) !important;
    }


    /* =========================================================
       메시지 1:1 채팅
    ========================================================= */

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ThreadView"], .kt-message-thread) {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="ThreadView"], .kt-message-thread)::-webkit-scrollbar {
      width: 0 !important;
      height: 0 !important;
      display: none !important;
    }

    /* 상대 메시지 */
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Bubble"][data-sender="CHARACTER"], .kt-message-other) p {
      background: #FFFFFF !important;
      color: #202124 !important;
      box-shadow: 0 1px 2px rgba(0,0,0,.05) !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Bubble"][data-sender="CHARACTER"], .kt-message-other)
      :is([data-sentry-component="BubbleTail"], .kt-message-tail) {
      fill: #FFFFFF !important;
      color: #FFFFFF !important;
    }

    /* 내 메시지 */
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Bubble"][data-sender="USER"], .kt-message-me) p {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      box-shadow: 0 1px 2px rgba(0,0,0,.05) !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Bubble"][data-sender="USER"], .kt-message-me)
      :is([data-sentry-component="BubbleTail"], .kt-message-tail) {
      fill: var(--kt-yellow) !important;
      color: var(--kt-yellow) !important;
    }

    /* 메시지 입력창 */
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Composer"], .kt-message-composer) {
      background: #FFFFFF !important;
      border-top: 1px solid #E4E9EC !important;
    }

    html.${ACTIVE} .kt-message-panel .kt-message-input-box,
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Composer"], .kt-message-composer) > div > div {
      background: #F5F6F7 !important;
      border: 1px solid #DEE4E8 !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Composer"], .kt-message-composer) input:is([aria-label="메시지 입력"], [data-kt-message-input]) {
      background: transparent !important;
      color: #191919 !important;
      caret-color: #191919 !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Composer"], .kt-message-composer) input:is([aria-label="메시지 입력"], [data-kt-message-input])::placeholder {
      color: #999FA3 !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Composer"], .kt-message-composer) button:is([aria-label="보내기"], .kt-message-send) {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E6D000 !important;
    }

    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Composer"], .kt-message-composer) button:is([aria-label="보내기"], .kt-message-send) svg {
      color: #191919 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CaptureModeBottom"], .scene-web #zeta:not(:has([data-testid="delete-mode-header-back"])) [data-testid="chat-bottom-dock"] > div.flex.bg-gray-main.px-4[class~="py-[14px]"]:has(> button.w-full)) > button:disabled,
    html.${ACTIVE} .kt-message-panel
      :is([data-sentry-component="Composer"], .kt-message-composer) button:is([aria-label="보내기"], .kt-message-send):disabled {
      background: #E7EAEC !important;
      color: #A7AFB3 !important;
      border-color: #E0E4E6 !important;
    }

    /* =========================================================
       추천 답변 패널
    ========================================================= */

    html.${ACTIVE} :is([data-sentry-component="QuickReplyPanel"], .scene-web [data-testid="bottom-panel-slot"] > div) {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-top: 1px solid #DEE5E9 !important;
      box-shadow: 0 -8px 22px rgba(42,57,66,.10) !important;
    }

    /* 추천 답변 카드 */
    html.${ACTIVE} :is([data-sentry-component="QuickReplySetSlide"], .scene-web [data-testid="bottom-panel-slot"] [data-paused].overflow-y-auto) > button {
      background: #F4F6F7 !important;
      color: #191919 !important;
      border: 1px solid #E4E9EC !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} :is([data-sentry-component="QuickReplySetSlide"], .scene-web [data-testid="bottom-panel-slot"] [data-paused].overflow-y-auto) > button:hover {
      background: #FFF9C8 !important;
      border-color: #E8D85B !important;
    }

    html.${ACTIVE} :is([data-sentry-component="QuickReplySetSlide"], .scene-web [data-testid="bottom-panel-slot"] [data-paused].overflow-y-auto) > button .body14,
    html.${ACTIVE} :is([data-sentry-component="QuickReplySetSlide"], .scene-web [data-testid="bottom-panel-slot"] [data-paused].overflow-y-auto) > button p {
      color: #202124 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="QuickReplySetSlide"], .scene-web [data-testid="bottom-panel-slot"] [data-paused].overflow-y-auto) > button em {
      color: #68777F !important;
    }

    /* 로딩 카드 */
    html.${ACTIVE} :is([data-sentry-component="QuickReplySetSlide"], .scene-web [data-testid="bottom-panel-slot"] [data-paused].overflow-y-auto)
      [aria-label="Loading suggestions"] {
      background: #F4F6F7 !important;
      border: 1px solid #E4E9EC !important;
    }

    html.${ACTIVE} :is([data-sentry-component="QuickReplySetSlide"], .scene-web [data-testid="bottom-panel-slot"] [data-paused].overflow-y-auto)
      [aria-label="Loading suggestions"] svg {
      color: #7B898F !important;
    }

    /* 하단 사용량/재생성 바 */
    html.${ACTIVE} :is([data-sentry-component="QuickReplyRegenControlBar"], .scene-web [data-testid="bottom-panel-slot"] div:has(> [data-remain-count])) {
      background: #FFFFFF !important;
      border-top-color: #E3E8EB !important;
    }

    html.${ACTIVE} :is([data-sentry-component="QuickReplyQuota"], .scene-web [data-testid="bottom-panel-slot"] [data-remain-count]) {
      color: #7B878D !important;
    }

    html.${ACTIVE} :is([data-sentry-component="QuickReplyQuota"], .scene-web [data-testid="bottom-panel-slot"] [data-remain-count]) > span {
      color: #7B878D !important;
    }

    html.${ACTIVE} :is([data-sentry-component="QuickReplyQuota"], .scene-web [data-testid="bottom-panel-slot"] [data-remain-count])
      [data-sentry-component="renderWhite"] {
      color: #26343C !important;
    }

    html.${ACTIVE} button[aria-label="Free usage info"] {
      color: #7B878D !important;
    }

    html.${ACTIVE} button[aria-label="Free usage info"] svg {
      color: #7B878D !important;
    }

    /* 다른 추천 보기 */
    html.${ACTIVE} button[aria-label="See other suggestions"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E6D000 !important;
    }

    html.${ACTIVE} button[aria-label="See other suggestions"]:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} button[aria-label="See other suggestions"] svg {
      color: #191919 !important;
    }


    /* =========================================================
       메인 + 버튼
    ========================================================= */

    html.${ACTIVE} [data-testid="action-panel-button"] {
      background: rgba(255,255,255,.92) !important;
      color: #40515A !important;
      border: 1px solid rgba(64,81,90,.16) !important;
      box-shadow: 0 1px 4px rgba(39,55,64,.10) !important;
    }

    html.${ACTIVE} [data-testid="action-panel-button"]:hover {
      background: #FFFFFF !important;
      border-color: rgba(64,81,90,.22) !important;
    }

    html.${ACTIVE} [data-testid="action-panel-button"] svg {
      color: #40515A !important;
    }


    
    /* =========================================================
       이어하기 / 삭제 모드 / 확인 팝업 전체 정리
    ========================================================= */

    html.${ACTIVE}.kt-continue-open,
    html.${ACTIVE}.kt-continue-open body,
    html.${ACTIVE}.kt-continue-open main#contents {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE}.kt-continue-open [role="log"][aria-label="Chat messages"] {
      background: transparent !important;
    }

    html.${ACTIVE}.kt-continue-open .kt-continue-screen,
    html.${ACTIVE}.kt-continue-open .kt-continue-empty,
    html.${ACTIVE} .kt-continue-panel,
    html.${ACTIVE} .kt-continue-empty-wrap {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE}.kt-continue-open .kt-continue-screen *,
    html.${ACTIVE} .kt-continue-panel * {
      color: inherit !important;
    }

    html.${ACTIVE} .kt-continue-panel,
    html.${ACTIVE} .kt-continue-panel [class*="bg-gray-main"],
    html.${ACTIVE} .kt-continue-panel [class*="bg-black"],
    html.${ACTIVE} .kt-continue-panel [class*="bg-zinc"],
    html.${ACTIVE} .kt-continue-panel [class*="bg-neutral"] {
      background: #FFFFFF !important;
    }

    html.${ACTIVE} .kt-continue-panel [class*="text-white"],
    html.${ACTIVE} .kt-continue-panel .caption1,
    html.${ACTIVE}.kt-continue-open .kt-continue-screen .caption1,
    html.${ACTIVE}.kt-continue-open .kt-continue-screen [class*="text-white/"] {
      color: #6F7C83 !important;
    }

    html.${ACTIVE} .kt-continue-panel [class*="font-bold"],
    html.${ACTIVE} .kt-continue-panel h1,
    html.${ACTIVE} .kt-continue-panel h2,
    html.${ACTIVE} .kt-continue-panel h3,
    html.${ACTIVE} .kt-continue-panel strong {
      color: #28363E !important;
    }

    html.${ACTIVE} .kt-continue-panel button,
    html.${ACTIVE} .kt-continue-panel svg {
      color: #4E5D66 !important;
    }

    html.${ACTIVE}.kt-continue-open .kt-continue-screen [class*="border-b-white/"],
    html.${ACTIVE}.kt-continue-open .kt-continue-screen [class*="border-white/"],
    html.${ACTIVE} .kt-continue-panel [class*="border-b-white/"],
    html.${ACTIVE} .kt-continue-panel [class*="border-white/"],
    html.${ACTIVE} .kt-continue-panel [class*="border-gray"] {
      border-color: #E6EBEE !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) {
      background: var(--kt-chat) !important;
      border-bottom: 0 !important;
      backdrop-filter: none !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) > header {
      background: var(--kt-white) !important;
      border-bottom: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) nav {
      background: transparent !important;
      border-color: transparent !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) h1,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) h2,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) h3,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) span,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) button {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) button svg {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} [data-testid="delete-mode-header-clear"] {
      color: #7B6740 !important;
    }

    /* The scene renderer no longer emits DeleteStartNotice component metadata. */
    html.${ACTIVE} [data-sentry-component="DeleteStartNotice"],
    html.scene-web.${ACTIVE} #zeta:has([data-testid="delete-mode-header-back"], [data-testid="delete-mode-header-clear"])
      div.shrink-0.bg-gray-main.px-4.pb-6.title20:not([role="log"] *) {
      display: none !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatMessageDeleteSelector"]:hover {
      background: rgba(254,229,0,.16) !important;
    }

    /* 삭제 시작점 선택 UI의 보라색 선택선 제거 */
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] {
      border-color: rgba(84,103,114,.18) !important;
      outline: none !important;
      box-shadow: none !important;
    }

    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="border-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="border-primary-"],
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][class*="border-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][class*="border-primary-"] {
      border-color: #D8E1E6 !important;
    }

    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="ring-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="ring-primary-"],
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="outline-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="outline-primary-"] {
      --tw-ring-color: rgba(216,225,230,.95) !important;
      outline-color: #D8E1E6 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="text-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="text-primary-"] {
      color: #62717A !important;
    }

    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="bg-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="bg-primary-"] {
      background: rgba(254,229,0,.16) !important;
    }

    html.${ACTIVE} .kt-delete-mode-button-row,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeBottom"], #zeta:has([data-testid="delete-mode-header-clear"]) [data-testid="chat-bottom-dock"] > div:has(> button)) {
      background: var(--kt-chat) !important;
      border-top: 0 !important;
      box-shadow: none !important;
      backdrop-filter: none !important;
      padding-top: 10px !important;
      padding-bottom: calc(10px + var(--safe-area-inset-bottom,0px)) !important;
    }

    html.${ACTIVE} .kt-delete-mode-button {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #DFC900 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} .kt-delete-mode-button:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} .kt-delete-mode-button:disabled {
      background: #E7EAEC !important;
      color: #A7AFB3 !important;
      border-color: #E0E4E6 !important;
    }

    html.${ACTIVE} .kt-theme-dialog-layer {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(8px) !important;
    }

    /* Popup.tsx의 전체 화면 backdrop은 카드의 너비/패딩 규칙에서 분리한다. */
    html.${ACTIVE} .kt-theme-delete-popup-backdrop {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(4px) !important;
    }

    html.${ACTIVE} .kt-theme-dialog {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border: 1px solid #DEE5E9 !important;
      border-radius: 20px !important;
      box-shadow: 0 18px 44px rgba(35,50,59,.22) !important;
    }

    html.${ACTIVE} .kt-theme-dialog *,
    html.${ACTIVE} .kt-theme-dialog svg {
      color: inherit !important;
    }

    html.${ACTIVE} .kt-theme-dialog p,
    html.${ACTIVE} .kt-theme-dialog span,
    html.${ACTIVE} .kt-theme-dialog h1,
    html.${ACTIVE} .kt-theme-dialog h2,
    html.${ACTIVE} .kt-theme-dialog h3,
    html.${ACTIVE} .kt-theme-dialog h4 {
      color: #28363E !important;
    }

    html.${ACTIVE} .kt-theme-dialog [class*="text-white/"],
    html.${ACTIVE} .kt-theme-dialog .caption1,
    html.${ACTIVE} .kt-theme-dialog .body14,
    html.${ACTIVE} .kt-theme-dialog .body16 {
      color: #67757D !important;
    }

    html.${ACTIVE} .kt-dialog-checkrow {
      color: #46545E !important;
    }

    html.${ACTIVE} .kt-dialog-checkrow svg {
      color: #46545E !important;
    }

    html.${ACTIVE} .kt-dialog-confirm {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E2CB00 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} .kt-dialog-confirm:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} .kt-dialog-cancel {
      background: #ECEFF1 !important;
      color: #46545E !important;
      border: 1px solid #E0E5E8 !important;
      box-shadow: none !important;
    }



    /* 커스텀 테마 배경색과 무관하게 보이는 무채색 이중 대비 표시. */
    html.${ACTIVE}.kt-delete-mode-screen
      [data-sentry-component="ChatMessageDeleteSelector"][class*="border-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen
      [data-sentry-component="ChatMessageDeleteSelector"][class*="border-primary-"] {
      background: rgba(255,255,255,.18) !important;
      border-color: rgba(35,45,52,.78) !important;
      box-shadow:
        inset 2px 0 0 rgba(255,255,255,.96),
        inset 4px 0 0 rgba(35,45,52,.78),
        inset -2px 0 0 rgba(255,255,255,.96),
        inset -4px 0 0 rgba(35,45,52,.78) !important;
    }


    html.${ACTIVE} .kt-theme-dialog input[type="checkbox"] {
      accent-color: #FEE500 !important;
    }

    html.${ACTIVE} .kt-theme-dialog input[type="text"],
    html.${ACTIVE} .kt-theme-dialog textarea {
      background: #F7F9FA !important;
      color: #27343D !important;
      border: 1px solid #E0E6EA !important;
    }

    html.${ACTIVE} .kt-theme-dialog [class*="bg-black"],
    html.${ACTIVE} .kt-theme-dialog [class*="bg-gray-main"] {
      background: transparent !important;
    }

    html.${ACTIVE} .kt-dialog-danger {
      background: #FDECEC !important;
      color: #C84343 !important;
      border: 1px solid #F6C9C9 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} .kt-dialog-danger:hover {
      background: #F9E2E2 !important;
    }


    /* =========================================================
       팝업 레이아웃 안정화
       원래 343px 박스 구조/여백을 보존하고 색만 변경
    ========================================================= */

    html.${ACTIVE} .kt-theme-dialog {
      /* Native popup owns its size, padding, positioning and transform. */
      box-sizing: border-box !important;
      background: #FFFFFF !important;
      border: 1px solid #DEE5E9 !important;
      border-radius: 16px !important;
      color: #28363E !important;
    }

    html.${ACTIVE} .kt-theme-dialog > h1,
    html.${ACTIVE} .kt-theme-dialog > h2,
    html.${ACTIVE} .kt-theme-dialog > h3,
    html.${ACTIVE} .kt-theme-dialog > h4,
    html.${ACTIVE} .kt-theme-dialog > h5,
    html.${ACTIVE} .kt-theme-dialog > p,
    html.${ACTIVE} .kt-theme-dialog > span {
      max-width: 100% !important;
      box-sizing: border-box !important;
    }

    html.${ACTIVE} .kt-theme-dialog > p {
      color: #66757D !important;
    }

    /* 원래 버튼 행의 w-full/flex 구조 유지 */
    html.${ACTIVE} .kt-theme-dialog > div:has(> button) {
      width: 100% !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
      gap: 8px !important;
    }

    html.${ACTIVE} .kt-theme-dialog > div:has(> button) > button {
      min-width: 0 !important;
      max-width: 100% !important;
      flex: 1 1 0 !important;
      box-sizing: border-box !important;
      height: 40px !important;
      padding-left: 12px !important;
      padding-right: 12px !important;
      border-radius: 8px !important;
      white-space: nowrap !important;
    }

    /* 체크행도 폭 밖으로 나가지 않게 */
    html.${ACTIVE} .kt-theme-dialog .kt-dialog-checkrow {
      max-width: 100% !important;
      box-sizing: border-box !important;
      color: #46545E !important;
    }

    html.${ACTIVE} .kt-theme-dialog .kt-dialog-checkrow span {
      color: #46545E !important;
    }

    /* 보라색 체크박스도 카카오 노랑으로 */
    html.${ACTIVE} .kt-theme-dialog .kt-dialog-checkrow svg path:first-child {
      fill: var(--kt-yellow) !important;
      stroke: #D8C400 !important;
    }

    html.${ACTIVE} .kt-theme-dialog .kt-dialog-checkrow svg path:last-child {
      stroke: #3A3515 !important;
    }


    /* =========================================================
       대화 프로필 바텀시트
    ========================================================= */

    html.${ACTIVE} .kt-profile-hub-backdrop {
      background: rgba(43,57,66,.28) !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-top: 1px solid #E2E8EB !important;
      box-shadow: 0 -10px 28px rgba(42,57,66,.14) !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet > div:first-child {
      background: #FFFFFF !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet > div:first-child svg {
      color: #C2CBD0 !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet
      [role="dialog"][aria-label="대화 프로필"] {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet
      [role="dialog"][aria-label="대화 프로필"] > div {
      background: #FFFFFF !important;
    }

    /* 섹션 제목 */
    html.${ACTIVE} .kt-profile-hub-sheet
      [role="dialog"][aria-label="대화 프로필"] h3 {
      color: #67757D !important;
      font-weight: 600 !important;
    }

    /* 추천 프로필 / 내 프로필 카드 */
    html.${ACTIVE} .kt-profile-hub-sheet
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)) {
      background: #F5F7F8 !important;
      color: #26343C !important;
      border-color: #E5EAED !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)):hover {
      background: #F0F3F5 !important;
    }

    /* 프로필명 */
    html.${ACTIVE} .kt-profile-hub-sheet
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)) .body1,
    html.${ACTIVE} .kt-profile-hub-sheet
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)) [class*="text-gray-200"] {
      color: #26343C !important;
    }

    /* 설명 */
    html.${ACTIVE} .kt-profile-hub-sheet
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)) .caption1,
    html.${ACTIVE} .kt-profile-hub-sheet
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)) [class*="text-white/50"] {
      color: #748188 !important;
    }

    /* 편집 아이콘 */
    html.${ACTIVE} .kt-profile-hub-sheet
      button[aria-label^="edit-"] {
      background: transparent !important;
      color: #75838A !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet
      button[aria-label^="edit-"] svg {
      color: #75838A !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet
      button[aria-label^="edit-"]:hover {
      background: rgba(86,103,113,.07) !important;
      border-radius: 999px !important;
    }

    /* 선택 체크 = 카카오 노랑 */
    html.${ACTIVE} .kt-profile-hub-sheet
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)) .kt-profile-hub-selected {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      box-shadow: 0 0 0 1px rgba(170,148,0,.12) !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)) .kt-profile-hub-selected svg {
      color: #191919 !important;
    }

    /* 대화 프로필 추가 */
    html.${ACTIVE} .kt-profile-hub-sheet .kt-profile-add-button {
      background: #F5F7F8 !important;
      color: #26343C !important;
      border: 1px solid #E5EAED !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet .kt-profile-add-button:hover {
      background: #F0F3F5 !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet .kt-profile-add-button > div:first-child {
      background: #E8EDF0 !important;
      color: #50616B !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet .kt-profile-add-button svg,
    html.${ACTIVE} .kt-profile-hub-sheet .kt-profile-add-button span {
      color: #50616B !important;
    }

    /* 내 프로필 목록 */
    html.${ACTIVE} .kt-profile-hub-sheet
      [role="group"][aria-label="My chat profiles"] {
      background: #FFFFFF !important;
      border: 1px solid #E6EBEE !important;
      border-radius: 12px !important;
      overflow: hidden !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet
      [role="group"][aria-label="My chat profiles"]
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)) {
      background: #FFFFFF !important;
      border-radius: 0 !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet
      [role="group"][aria-label="My chat profiles"]
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)):hover {
      background: #F7F9FA !important;
    }

    /* 원래 다크용 구분선 */
    html.${ACTIVE} .kt-profile-hub-sheet
      [role="group"][aria-label="My chat profiles"] > div[class*="bg-white/5"] {
      background: #FFFFFF !important;
    }

    html.${ACTIVE} .kt-profile-hub-sheet
      [role="group"][aria-label="My chat profiles"] > div[class*="bg-white/5"] > div {
      background: #E9EDF0 !important;
    }

    /* 바텀시트 스크롤 */
    html.${ACTIVE} .kt-profile-hub-sheet
      [role="dialog"][aria-label="대화 프로필"]
      :is(div,section) {
      scrollbar-color: rgba(70,88,99,.18) transparent !important;
    }


    /* =========================================================
       대화 프로필 편집 페이지
       /my-plot-chat-profile/.../.../edit
    ========================================================= */

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) {
      background: var(--kt-chat) !important;
      color-scheme: light !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) body {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) header {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-bottom-color: #E7EAEC !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) header h3 {
      color: #202124 !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) header button {
      color: #26343C !important;
      background: transparent !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) header button svg {
      color: #26343C !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) main#contents,
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      [data-sentry-component="MyPlotChatProfileEditPage"],
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      [data-sentry-component="MyPlotChatProfileEdit"],
    html.${ACTIVE} .kt-profile-edit-modal {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    /* 프로필 미리보기 */
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      [data-sentry-component="MyPlotChatProfileEdit"]
      [data-sentry-source-file="ChatProfilePreview.tsx"] {
      color: var(--kt-text) !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      :is([data-sentry-component="MyPlotChatProfileEdit"], .kt-profile-edit-modal) .title18 {
      color: #202124 !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) .kt-profile-edit-badge {
      background: var(--kt-yellow) !important;
      color: #303030 !important;
      border: 2px solid #FFFFFF !important;
      box-shadow: 0 1px 3px rgba(0,0,0,.12) !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) .kt-profile-edit-badge svg {
      color: #303030 !important;
    }

    /* 섹션 제목 / 설명 */
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      :is(.heading3, .title18),
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      .body16 {
      color: #2B3439 !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      .body12 {
      color: #858F94 !important;
    }

    /* 이름 입력칸 */
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      :is(label[data-sentry-component="Input"], label:has(> input[name="name"])) {
      background: #F5F6F7 !important;
      color: #202124 !important;
      border-color: #DFE4E7 !important;
      box-shadow: none !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      :is(label[data-sentry-component="Input"], label:has(> input[name="name"])):focus-within {
      background: #FFFFFF !important;
      border-color: #C7CED2 !important;
      box-shadow: 0 0 0 3px rgba(254,229,0,.20) !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      :is(input[data-sentry-component="Input"], input[name="name"]) {
      background: transparent !important;
      color: #202124 !important;
      caret-color: #4A4A4A !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      :is(input[data-sentry-component="Input"], input[name="name"])::placeholder {
      color: #9AA2A6 !important;
      opacity: 1 !important;
    }

    /* 설명 입력칸 */
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      textarea {
      background: #F5F6F7 !important;
      color: #202124 !important;
      caret-color: #4A4A4A !important;
      border-color: #DFE4E7 !important;
      box-shadow: none !important;
      scrollbar-width: thin !important;
      scrollbar-color: rgba(75,90,100,.22) transparent !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      textarea:focus {
      background: #FFFFFF !important;
      border-color: #C7CED2 !important;
      box-shadow: 0 0 0 3px rgba(254,229,0,.20) !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      textarea::placeholder {
      color: #9AA2A6 !important;
      opacity: 1 !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      textarea::-webkit-scrollbar {
      width: 5px !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      textarea::-webkit-scrollbar-thumb {
      background: rgba(75,90,100,.22) !important;
      border-radius: 999px !important;
    }

    /* 글자 수 - 보라색 제거 */
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      .text-primary-300,
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal)
      .caption12 {
      color: #6F7D84 !important;
    }

    /* 하단 선택 버튼 */
    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) .kt-profile-edit-footer {
      background: rgba(255,255,255,.97) !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) .kt-profile-edit-submit {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
      box-shadow: none !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) .kt-profile-edit-submit:hover {
      background: var(--kt-yellow-hover) !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) .kt-profile-edit-submit:active {
      background: #EED800 !important;
    }

    :is(html.kt-profile-edit-active, html.${ACTIVE} .kt-profile-edit-modal) .kt-profile-edit-submit:disabled {
      background: #E8EAEB !important;
      border-color: #E0E3E5 !important;
      color: #A0A7AB !important;
    }


    /* =========================================================
       대화 프로필 이미지 메뉴
       프로필 사진 클릭 시: 이미지 가져오기 / 되돌리기
       별도 dialog 라벨이 없어 JS로 현재 시트만 마킹
    ========================================================= */

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container .kt-profile-image-backdrop {
      background: rgba(43,57,66,.30) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container .kt-profile-image-sheet {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-top: 1px solid var(--kt-line) !important;
      box-shadow: 0 -10px 28px rgba(38,52,61,.14) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      .kt-profile-image-sheet > div:first-child svg {
      color: #C2C9CF !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      .kt-profile-image-sheet .kt-profile-image-action {
      background: var(--kt-yellow) !important;
      color: var(--kt-user-dialogue, var(--kt-text)) !important;
      border-color: var(--kt-user-line, rgba(0,0,0,.08)) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      .kt-profile-image-sheet .kt-profile-image-action:hover,
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      .kt-profile-image-sheet .kt-profile-image-action:active {
      background: var(--kt-yellow-hover) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      .kt-profile-image-sheet .kt-profile-image-action span,
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      .kt-profile-image-sheet .kt-profile-image-action svg {
      color: var(--kt-user-dialogue, var(--kt-text)) !important;
      opacity: 1 !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      .kt-profile-image-sheet .kt-profile-image-action:disabled {
      background: var(--kt-soft2) !important;
      color: var(--kt-muted) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      .kt-profile-image-sheet .kt-profile-image-action:disabled span,
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      .kt-profile-image-sheet .kt-profile-image-action:disabled svg {
      color: var(--kt-muted) !important;
    }


    /* =========================================================
       상태창 보기 팝업
       JS 마커 없이 실제 dialog 구조를 직접 타겟팅
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="상태창 보기"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.30) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="상태창 보기"]
      ) > div[class*="bg-gray-sub1"] {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-top: 1px solid #E1E7EA !important;
      box-shadow: 0 -10px 26px rgba(38,52,61,.14) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="상태창 보기"]
      ) > div[class*="bg-gray-sub1"] > div:first-child svg {
      color: #C1CBD0 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"] > div:first-child {
      background: #F5F7F8 !important;
      border: 1px solid #E5EAED !important;
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"] > div:first-child > div {
      background: transparent !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"] .text-gray-200,
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"] .body2 {
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"] > span.caption1 {
      color: #718087 !important;
    }

    /* 토글 ON */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"]
      button[aria-label="상태창 보기"] > div[class*="bg-primary-"] {
      background: var(--kt-yellow) !important;
      box-shadow: inset 0 0 0 1px rgba(168,149,0,.15) !important;
    }

    /* 토글 OFF */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"]
      button[aria-label="상태창 보기"] > div:not([class*="bg-primary-"]) {
      background: #CDD4D8 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"]
      button[aria-label="상태창 보기"] > div > div {
      background: #FFFFFF !important;
      box-shadow: 0 1px 3px rgba(45,55,61,.20) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"] > button:last-child {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"] > button:last-child:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="상태창 보기"] > button:last-child span {
      color: #191919 !important;
    }


    /* =========================================================
       엔딩 자동 제안 바텀시트
       대화방 목록 고정색과 달리 현재 카카오톡 테마 변수에 연동
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="엔딩 자동 제안"]
      ) > [role="presentation"] {
      background: rgba(31,43,50,.30) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="엔딩 자동 제안"]
      ) > div[class*="bg-gray-sub1"] {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border-top: 1px solid var(--kt-line) !important;
      box-shadow: 0 -10px 28px rgba(38,52,61,.14) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="엔딩 자동 제안"]
      ) > div[class*="bg-gray-sub1"] > div:first-child svg {
      color: var(--kt-muted) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"] {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
    }

    /* 설정 카드 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"] > div:first-child {
      background: var(--kt-soft) !important;
      border: 1px solid var(--kt-line) !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"] > div:first-child
      span.body2 {
      color: var(--kt-text) !important;
    }

    /* 설명 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"] > span.caption1 {
      color: var(--kt-sub) !important;
    }

    /* 토글 OFF */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"]
      button[aria-label="엔딩 자동 제안"] > div {
      background: var(--kt-soft2) !important;
      border: 1px solid var(--kt-line) !important;
    }

    /* 토글 ON: 사이트에서 설정한 카톡 테마 메인색 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"]
      button[aria-label="엔딩 자동 제안"] > div[class*="bg-primary-"] {
      background: var(--kt-yellow) !important;
      border-color: var(--kt-yellow) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"]
      button[aria-label="엔딩 자동 제안"] > div > div {
      background: var(--kt-white) !important;
    }

    /* 확인 버튼도 현재 테마의 사용자 말풍선 색을 사용 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"] > button:last-child {
      background: var(--kt-yellow) !important;
      color: var(--kt-user-dialogue) !important;
      border: 1px solid var(--kt-user-line) !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.08) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"] > button:last-child:hover,
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"] > button:last-child:active {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="엔딩 자동 제안"] > button:last-child span {
      color: var(--kt-user-dialogue) !important;
    }


    /* =========================================================
       추천 대화 프로필 상세 바텀시트
       현재 카카오톡 테마 변수에 연동
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="추천 대화 프로필"]
      ) > [role="presentation"] {
      background: rgba(31,43,50,.30) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="추천 대화 프로필"]
      ) > div[class*="bg-gray-sub1"] {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border-top: 1px solid var(--kt-line) !important;
      box-shadow: 0 -10px 28px rgba(38,52,61,.14) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"] {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      > div:first-child {
      background: var(--kt-white) !important;
      border-bottom: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"] h3 {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      button[aria-label="Close"],
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      button[aria-label="Close"] svg {
      color: var(--kt-text) !important;
    }

    /* 프로필 카드 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border-color: var(--kt-line) !important;
      box-shadow: 0 4px 14px rgba(55,74,84,.10) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) h4 {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .body16 {
      color: var(--kt-sub) !important;
    }

    /* 상세 펼치기 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      button[aria-label="Show profile details"],
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      button[aria-label="Show profile details"] svg {
      color: var(--kt-sub) !important;
    }

    /* 수정 버튼 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      button[aria-label="Edit chat profile"] {
      background: var(--kt-soft) !important;
      color: var(--kt-sub) !important;
      border: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      button[aria-label="Edit chat profile"] svg {
      color: var(--kt-sub) !important;
    }

    /* 마지막 선택 버튼은 현재 테마 메인색 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card)
      > div:last-child > div:last-child > button:last-child {
      background: var(--kt-yellow) !important;
      color: var(--kt-user-dialogue) !important;
      border: 1px solid var(--kt-user-line) !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card)
      > div:last-child > div:last-child > button:last-child:hover,
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="추천 대화 프로필"]
      :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card)
      > div:last-child > div:last-child > button:last-child:active {
      background: var(--kt-yellow-hover) !important;
    }


    /* =========================================================
       대화 프로필 선택창
       기존 kt-profile-hub-sheet 마커가 안 붙어도 작동하도록
       실제 dialog/KeyboardAvoidingView 구조를 직접 타겟팅
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="대화 프로필"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.28) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="대화 프로필"]
      ) > div[class*="bg-gray-sub1"] {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-top: 1px solid #E1E7EA !important;
      box-shadow: 0 -10px 28px rgba(38,52,61,.14) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="대화 프로필"]
      ) > div[class*="bg-gray-sub1"] > div:first-child svg {
      color: #C1CBD0 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="대화 프로필"]
      ) > div[class*="bg-gray-sub1"] > div:nth-child(2) {
      background: #FFFFFF !important;
      scrollbar-color: rgba(70,88,99,.18) transparent !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"],
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"] > div {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    /* 섹션 제목 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"] h3 {
      color: #65747C !important;
      font-weight: 600 !important;
    }

    /* 추천 카드: 내부 컴포넌트 표식이 없는 화면도 수정 버튼으로 식별한다. */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      :is([data-sentry-component="ProfileHubHeader"] [data-sentry-component="ChatProfileListItem"], div:has(> button[aria-label="Edit chat profile"])):not([role="group"][aria-label="My chat profiles"] *) {
      background: #F4F6F7 !important;
      color: #26343C !important;
      border: 1px solid #E4E9EC !important;
      border-radius: 12px !important;
      box-sizing: border-box !important;
    }

    /* 내 프로필 카드 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      [role="group"][aria-label="My chat profiles"] {
      background: #FFFFFF !important;
      border: 1px solid #E4E9EC !important;
      border-radius: 12px !important;
      overflow: hidden !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      [role="group"][aria-label="My chat profiles"]
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)) {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-radius: 0 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      [role="group"][aria-label="My chat profiles"]
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button)):hover {
      background: #F7F9FA !important;
    }

    /* 카드 텍스트 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      :is(.body1, .body16, .body14.font-semibold),
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      [class*="text-gray-200"] {
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      :is(.caption1, .body12),
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      [class*="text-white/50"] {
      color: #748188 !important;
    }

    /* 추천 카드 선택 체크: 보라 -> 카카오 노랑 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button))
      div[class*="bg-primary-400"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      box-shadow: 0 0 0 1px rgba(168,149,0,.14) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      :is([data-sentry-component="ChatProfileListItem"], .kt-profile-hub-sheet [role="group"][aria-label="My chat profiles"] > div:has(> button))
      div[class*="bg-primary-400"] svg {
      color: #191919 !important;
    }

    /* 편집 펜 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      button[aria-label^="edit-"] {
      background: transparent !important;
      color: #6F7E86 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      button[aria-label^="edit-"] svg {
      color: #6F7E86 !important;
    }

    /* 대화 프로필 추가 버튼 - 두 번째 섹션의 첫 버튼 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:nth-child(2) > button:is([data-sentry-component="LogRawButton"], .scene-web button) {
      background: #F4F6F7 !important;
      color: #26343C !important;
      border: 1px solid #E4E9EC !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:nth-child(2) > button:is([data-sentry-component="LogRawButton"], .scene-web button) > div:first-child {
      background: #E8EDF0 !important;
      color: #50616B !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:nth-child(2) > button:is([data-sentry-component="LogRawButton"], .scene-web button) span,
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:nth-child(2) > button:is([data-sentry-component="LogRawButton"], .scene-web button) svg {
      color: #50616B !important;
    }

    /* 다크용 구분선 제거 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      [role="group"][aria-label="My chat profiles"] > div[class*="bg-white/5"] {
      background: #FFFFFF !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      [role="group"][aria-label="My chat profiles"] > div[class*="bg-white/5"] > div {
      background: #E8EDF0 !important;
    }


    /* =========================================================
       선택지 설정 바텀시트
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="선택지로 플레이하기"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.28) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="선택지로 플레이하기"]
      ) > div[class*="bg-gray-sub1"] {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-top: 1px solid #E1E7EA !important;
      box-shadow: 0 -10px 28px rgba(38,52,61,.14) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="선택지로 플레이하기"]
      ) > div[class*="bg-gray-sub1"] > div:first-child svg {
      color: #C1CBD0 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"] > div:first-child {
      background: #F5F7F8 !important;
      border: 1px solid #E5EAED !important;
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"] > div:first-child > div {
      background: transparent !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"] .text-gray-200,
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"] .body2 {
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"] > span.caption1 {
      color: #718087 !important;
    }

    /* 선택지 토글 ON */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"]
      button[aria-label="선택지로 플레이하기"] > div[class*="bg-primary-"] {
      background: var(--kt-yellow) !important;
      box-shadow: inset 0 0 0 1px rgba(168,149,0,.15) !important;
    }

    /* 선택지 토글 OFF */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"]
      button[aria-label="선택지로 플레이하기"] > div:not([class*="bg-primary-"]) {
      background: #CDD4D8 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"]
      button[aria-label="선택지로 플레이하기"] > div > div {
      background: #FFFFFF !important;
      box-shadow: 0 1px 3px rgba(45,55,61,.20) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"] > button:last-child {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"] > button:last-child:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="선택지로 플레이하기"] > button:last-child span {
      color: #191919 !important;
    }


    /* =========================================================
       책갈피 목록 / 편집 페이지
       /rooms/.../bookmarks
    ========================================================= */

    html.kt-bookmark-active,
    html.kt-bookmark-active body {
      background: var(--kt-chat) !important;
      color-scheme: light !important;
    }

    html.kt-bookmark-active main#contents,
    html.kt-bookmark-active [data-sentry-component="BookmarkList"] {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    html.kt-bookmark-active [data-sentry-component="BookmarkList"] > header {
      background: #FFFFFF !important;
      color: #191919 !important;
      border-bottom: 1px solid #E6EAED !important;
      box-shadow: 0 1px 0 rgba(0,0,0,.02) !important;
    }

    html.kt-bookmark-active [data-sentry-component="BookmarkList"] > header nav {
      background: transparent !important;
    }

    html.kt-bookmark-active [data-sentry-component="BookmarkList"] > header h3 {
      color: #202124 !important;
    }

    html.kt-bookmark-active [data-sentry-component="BookmarkList"] > header button {
      background: transparent !important;
      color: #4D5B63 !important;
    }

    html.kt-bookmark-active [data-sentry-component="BookmarkList"] > header button svg {
      color: #26343C !important;
    }

    /* 편집 / 완료 같은 우측 액션: 보라색 제거 */
    html.kt-bookmark-active [data-sentry-component="BookmarkList"] > header
      button[class*="text-primary-"] {
      color: #6B5F24 !important;
      font-weight: 600 !important;
    }

    /* 목록 스크롤 영역 */
    html.kt-bookmark-active [data-sentry-component="BookmarkList"]
      [data-sentry-component="WrappedDiv"] {
      background: #FFFFFF !important;
      scrollbar-width: thin !important;
      scrollbar-color: rgba(70,88,99,.18) transparent !important;
    }

    html.kt-bookmark-active [data-sentry-component="BookmarkList"]
      [data-sentry-component="WrappedDiv"]::-webkit-scrollbar {
      width: 5px !important;
    }

    html.kt-bookmark-active [data-sentry-component="BookmarkList"]
      [data-sentry-component="WrappedDiv"]::-webkit-scrollbar-thumb {
      background: rgba(70,88,99,.18) !important;
      border-radius: 999px !important;
    }

    /* 각 책갈피 행 */
    html.kt-bookmark-active [data-testid^="bookmark-item-"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    html.kt-bookmark-active [data-testid^="bookmark-item-"] > div {
      border-bottom-color: #E8ECEF !important;
    }

    html.kt-bookmark-active [data-testid^="bookmark-item-"] .body14 {
      color: #35434B !important;
    }

    html.kt-bookmark-active [data-testid^="bookmark-item-"]
      [class*="text-white/70"],
    html.kt-bookmark-active [data-testid^="bookmark-item-"] .body12 {
      color: #6C7A82 !important;
    }

    /* 편집모드 수정/해제 */
    html.kt-bookmark-active [data-testid^="bookmark-item-"] button {
      box-shadow: none !important;
      border: 1px solid #DFE5E8 !important;
    }

    html.kt-bookmark-active [data-testid^="bookmark-item-"]
      .kt-bookmark-edit-button {
      background: #F2F4F5 !important;
      color: #3F4E57 !important;
    }

    html.kt-bookmark-active [data-testid^="bookmark-item-"]
      .kt-bookmark-remove-button {
      background: #FFF1F1 !important;
      color: #C75151 !important;
      border-color: #F2D6D6 !important;
    }

    html.kt-bookmark-active [data-testid^="bookmark-item-"]
      .kt-bookmark-edit-button:hover {
      background: #E9EDEF !important;
    }

    html.kt-bookmark-active [data-testid^="bookmark-item-"]
      .kt-bookmark-remove-button:hover {
      background: #FBE6E6 !important;
    }


    /* =========================================================
       AI 모델 선택 바텀시트
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="AI 모델 선택"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.28) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="AI 모델 선택"]
      ) > div[class*="bg-gray-sub1"] {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-top: 1px solid #E1E7EA !important;
      box-shadow: 0 -10px 28px rgba(38,52,61,.14) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="AI 모델 선택"]
      ) > div[class*="bg-gray-sub1"] > div:first-child svg {
      color: #C1CBD0 !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"] h2 {
      color: #26343C !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"] p {
      color: #748188 !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"] p a {
      color: #53646D !important;
      text-decoration-color: #8A979D !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child > span {
      color: #4D5C64 !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child > div {
      background: #D8DEE1 !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child button {
      background: #FFF5AA !important;
      color: #5E541B !important;
      border-radius: 999px !important;
      padding: 4px 8px !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child button span,
    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child button svg {
      color: #5E541B !important;
    }

    /* 모델 카드 */
    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) {
      background: #F5F7F8 !important;
      border: 1px solid #E1E6E9 !important;
      color: #26343C !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.05) !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]):hover {
      background: #F0F3F5 !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"])[aria-checked="true"] {
      background: #FFF9C9 !important;
      border-color: #D9C84D !important;
      box-shadow: 0 0 0 1px rgba(217,200,77,.10) !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) .text-gray-200 {
      color: #2E3A40 !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) [class*="text-primary-"] {
      color: #6C6124 !important;
    }

    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) > svg {
      color: #5B6870 !important;
    }

    /* 모델 로고 원본이 흰색 PNG라 라이트 카드에서는 검게 반전 */
    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) img[alt="zeta"],
    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) img[alt="koji"],
    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) img[alt="luca"] {
      filter: invert(1) !important;
    }

    /* 선택창도 로고 자체 크기는 건드리지 않고 좌우 빈 캔버스만 줄인다. */
    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) img[alt="zeta"] {
      width: 104px !important;
      height: 24px !important;
      object-fit: contain !important;
      object-position: center !important;
      clip-path: inset(0 20% 0 20%) !important;
      margin-left: -21px !important;
      margin-right: -21px !important;
    }


    /* =========================================================
       이어하기 목록
       /plots/.../saved-rooms
    ========================================================= */

    html.kt-saved-rooms-active main {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Header"] {
      background: #FFFFFF !important;
      color: #202124 !important;
      border-bottom-color: #E5EAED !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Header"] nav {
      background: transparent !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Header"] h3 {
      color: #202124 !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Header"] button,
    html.kt-saved-rooms-active [data-sentry-component="Header"] svg {
      color: #26343C !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListPage"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"])),
    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListPage"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"]))
      [data-sentry-component="WrappedDiv"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListHeader"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"]) > header) {
      background: #FAFBFB !important;
      color: #7A878E !important;
      border-bottom-color: #E7EBEE !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListPage"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"])) a {
      background: #FFFFFF !important;
      border-color: #E7EBEE !important;
      border-radius: 10px !important;
      color: #26343C !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-source-file="SavedRoomItem.tsx"], html.scene-web [data-testid="saved-room-list-scroll"])
      .text-gray-50 {
      color: #28363E !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-source-file="SavedRoomItem.tsx"], html.scene-web [data-testid="saved-room-list-scroll"])
      [class*="text-white/50"] {
      color: #7B888F !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-source-file="SavedRoomItem.tsx"], html.scene-web [data-testid="saved-room-list-scroll"])
      [class*="text-white/[16%]"] {
      color: #C0C7CB !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListPage"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"])) a > button,
    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListPage"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"])) a > button svg {
      color: #66757D !important;
    }


    /* =========================================================
       저장된 대화 제목 수정 팝업
    ========================================================= */

    html.kt-saved-rooms-active [data-sentry-component="Popup"] {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(8px) !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Popup"] > div {
      background: #FFFFFF !important;
      color: #26343C !important;
      border: 1px solid #E1E6E9 !important;
      box-shadow: 0 16px 40px rgba(38,52,61,.18) !important;

      /* 원래 레이아웃 보존 */
      box-sizing: border-box !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Popup"] h5 {
      color: #202124 !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Popup"]
      label[data-sentry-component="Input"] {
      background: #F5F7F8 !important;
      color: #202124 !important;
      border-color: #DCE3E7 !important;
      box-shadow: none !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Popup"]
      label[data-sentry-component="Input"]:focus-within {
      background: #FFFFFF !important;
      border-color: #D2C24C !important;
      box-shadow: 0 0 0 3px rgba(254,229,0,.18) !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Popup"]
      input[data-sentry-component="Input"] {
      background: transparent !important;
      color: #202124 !important;
      caret-color: #3D474C !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Popup"]
      input[data-sentry-component="Input"]::placeholder {
      color: #99A2A7 !important;
      opacity: 1 !important;
    }

    /* 입력창 X */
    html.kt-saved-rooms-active [data-sentry-component="Popup"]
      label[data-sentry-component="Input"] > button {
      background: #D9DEE1 !important;
      color: #66757D !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Popup"]
      label[data-sentry-component="Input"] > button svg {
      color: #66757D !important;
    }

    /* 하단 버튼 */
    html.kt-saved-rooms-active [data-sentry-component="Popup"]
      [data-sentry-source-file="Popup.tsx"] > button:first-child {
      background: #ECEFF1 !important;
      color: #46545E !important;
      border: 1px solid #E0E5E8 !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Popup"]
      [data-sentry-source-file="Popup.tsx"] > button:last-child {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Popup"]
      [data-sentry-source-file="Popup.tsx"] > button:last-child:hover {
      background: var(--kt-yellow-hover) !important;
    }


    /* =========================================================
       저장된 대화 상세
       /plots/.../saved-rooms/...
    ========================================================= */

    html.kt-saved-room-active,
    html.kt-saved-room-active body {
      background: var(--kt-chat) !important;
      color-scheme: light !important;
    }

    html.kt-saved-room-active main {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
    }

    html.kt-saved-room-active [data-sentry-component="SavedRoomHeader"]
      [data-sentry-component="Header"] {
      background: #FFFFFF !important;
      color: #202124 !important;
      border-bottom-color: #E3E8EB !important;
    }

    html.kt-saved-room-active [data-sentry-component="SavedRoomHeader"] h3 {
      color: #202124 !important;
    }

    html.kt-saved-room-active [data-sentry-component="SavedRoomHeader"] button,
    html.kt-saved-room-active [data-sentry-component="SavedRoomHeader"] svg {
      color: #26343C !important;
    }

    html.kt-saved-room-active [data-sentry-component="ChatMessageList"] {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
      scrollbar-width: thin !important;
      scrollbar-color: rgba(65,84,95,.18) transparent !important;
    }

    /* 상대 이름 / 말풍선 */
    html.kt-saved-room-active [data-sentry-component="LeftContentView"]
      .caption1 {
      color: var(--kt-ai-name) !important;
    }

    html.kt-saved-room-active [data-sentry-component="LeftContentView"]
      [data-sentry-component="ChatBubbleContainer"] {
      background: #FFFFFF !important;
      color: var(--kt-ai-dialogue) !important;
      border: 0 !important;
      box-shadow: 0 1px 2px rgba(0,0,0,.05) !important;
    }

    html.kt-saved-room-active [data-sentry-component="LeftContentView"]
      [data-sentry-component="ChatBubbleContainer"] .chat,
    html.kt-saved-room-active [data-sentry-component="LeftContentView"]
      [data-sentry-component="ChatBubbleContainer"] p {
      color: var(--kt-ai-dialogue) !important;
    }

    html.kt-saved-room-active [data-sentry-component="LeftContentView"]
      [data-sentry-component="ChatBubbleContainer"] em {
      color: #61717A !important;
    }

    /* 내 이름 / 말풍선 */
    html.kt-saved-room-active [data-sentry-component="RightContentView"]
      .caption1,
    html.kt-saved-room-active [data-sentry-component="RightContentView"]
      > div > div:first-child {
      color: var(--kt-user-name) !important;
    }

    html.kt-saved-room-active [data-sentry-component="RightContentView"]
      [data-sentry-component="ChatBubbleContainer"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 0 !important;
      box-shadow: 0 1px 2px rgba(0,0,0,.05) !important;
    }

    html.kt-saved-room-active [data-sentry-component="RightContentView"]
      [data-sentry-component="ChatBubbleContainer"] .chat,
    html.kt-saved-room-active [data-sentry-component="RightContentView"]
      [data-sentry-component="ChatBubbleContainer"] p {
      color: #191919 !important;
    }

    html.kt-saved-room-active [data-sentry-component="RightContentView"]
      [data-sentry-component="ChatBubbleContainer"] em,
    html.kt-saved-room-active [data-sentry-component="RightContentView"]
      [data-sentry-component="ChatBubbleContainer"] [class*="text-primary-"] {
      color: var(--kt-user-action) !important;
    }

    /* 내레이터: 박스 제거 + 글씨만 진하게 */
    html.kt-saved-room-active :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) > div {
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
    }

    html.kt-saved-room-active :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) .chat,
    html.kt-saved-room-active :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) p,
    html.kt-saved-room-active :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) em,
    html.kt-saved-room-active :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) li {
      color: #4E5C64 !important;
    }

    html.kt-saved-room-active :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) strong,
    html.kt-saved-room-active :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) svg {
      color: #36464F !important;
    }

    /* 상태창: 배경 제거 */
    html.kt-saved-room-active [data-sentry-component="InfoBoxContentView"] {
      background: transparent !important;
      color: #4B5961 !important;
      border: 0 !important;
      box-shadow: none !important;
    }

    html.kt-saved-room-active [data-sentry-component="InfoBoxContentView"]
      [data-sentry-component="InfoBoxContent"],
    html.kt-saved-room-active [data-sentry-component="InfoBoxContentView"]
      .chat,
    html.kt-saved-room-active [data-sentry-component="InfoBoxContentView"]
      [class*="text-white/"] {
      color: #4B5961 !important;
    }

    html.kt-saved-room-active [data-sentry-component="InfoBoxContentView"]
      .font-bold,
    html.kt-saved-room-active [data-sentry-component="InfoBoxContentView"]
      .font-semibold {
      color: #34434C !important;
    }

    html.kt-saved-room-active [data-sentry-component="InfoBoxContentView"] svg {
      color: #52616A !important;
    }

    /* 하단 이어하기 버튼 */
    html.kt-saved-room-active main
      > div > div:last-child > button:last-child,
    html.kt-saved-room-active button.kt-saved-room-continue {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
      box-shadow: none !important;
    }

    html.kt-saved-room-active main
      > div > div:last-child > button:last-child:hover,
    html.kt-saved-room-active button.kt-saved-room-continue:hover {
      background: var(--kt-yellow-hover) !important;
    }


    /* =========================================================
       구조 기반 fallback
       저장 페이지/팝업은 경로 클래스가 늦게 붙어도 바로 적용
    ========================================================= */

    html:has(textarea[aria-label="내용 입력하기"]) [data-testid="action-panel-button"] {
      background: rgba(255,255,255,.94) !important;
      color: #40515A !important;
      border: 1px solid rgba(64,81,90,.16) !important;
      box-shadow: 0 1px 4px rgba(39,55,64,.10) !important;
    }

    html:has(textarea[aria-label="내용 입력하기"]) [data-testid="action-panel-button"]:hover {
      background: #FFFFFF !important;
      border-color: rgba(64,81,90,.22) !important;
    }

    html:has(textarea[aria-label="내용 입력하기"]) [data-testid="action-panel-button"] svg {
      color: #40515A !important;
    }

    html:has(textarea[aria-label="내용 입력하기"]) [data-testid="chat-header-model"],
    html:has(textarea[aria-label="내용 입력하기"]) button[aria-label="Select AI model"] {
      background: #F5F6F7 !important;
      color: #26343C !important;
      border: 1px solid #E1E6E9 !important;
      box-shadow: none !important;
    }

    html:has(textarea[aria-label="내용 입력하기"]) [data-testid="chat-header-model"] svg,
    html:has(textarea[aria-label="내용 입력하기"]) button[aria-label="Select AI model"] svg {
      color: #5F6D75 !important;
    }

    html:has(#portal-container section[role="dialog"][aria-label="AI 모델 선택"]) #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="AI 모델 선택"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.28) !important;
    }

    html:has(#portal-container section[role="dialog"][aria-label="AI 모델 선택"]) #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="AI 모델 선택"]
      ) > div[class*="bg-gray-sub1"] {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-top: 1px solid #E1E7EA !important;
      box-shadow: 0 -10px 28px rgba(38,52,61,.14) !important;
    }

    html:has(#portal-container section[role="dialog"][aria-label="AI 모델 선택"]) #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="AI 모델 선택"]
      ) > div[class*="bg-gray-sub1"] > div:first-child svg {
      color: #C1CBD0 !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"] h2 {
      color: #26343C !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"] p {
      color: #748188 !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"] p a {
      color: #53646D !important;
      text-decoration-color: #8A979D !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child > span {
      color: #4D5C64 !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child > div {
      background: #D8DEE1 !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child button {
      background: #FFF5AA !important;
      color: #5E541B !important;
      border-radius: 999px !important;
      padding: 4px 8px !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child button span,
    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      > div:first-child > div:last-child button svg {
      color: #5E541B !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) {
      background: #F5F7F8 !important;
      border: 1px solid #E1E6E9 !important;
      color: #26343C !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.05) !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]):hover {
      background: #F0F3F5 !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"])[aria-checked="true"] {
      background: #FFF9C9 !important;
      border-color: #D9C84D !important;
      box-shadow: 0 0 0 1px rgba(217,200,77,.10) !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) .text-gray-200 {
      color: #2E3A40 !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) [class*="text-primary-"] {
      color: #6C6124 !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) > svg {
      color: #5B6870 !important;
    }

    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) img[alt="zeta"],
    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) img[alt="koji"],
    html:has(section[role="dialog"][aria-label="AI 모델 선택"]) section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) img[alt="luca"] {
      filter: invert(1) !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]),
    html:has([data-sentry-component="SavedRoomHeader"]) {
      background: var(--kt-chat) !important;
      color-scheme: light !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) body,
    html:has([data-sentry-component="SavedRoomHeader"]) body {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) main,
    html:has([data-sentry-component="SavedRoomHeader"]) main {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Header"],
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="SavedRoomHeader"] [data-sentry-component="Header"] {
      background: #FFFFFF !important;
      color: #202124 !important;
      border-bottom-color: #E5EAED !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Header"] nav,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="SavedRoomHeader"] [data-sentry-component="Header"] nav {
      background: transparent !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Header"] h3,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="SavedRoomHeader"] h3 {
      color: #202124 !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Header"] button,
    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Header"] svg,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="SavedRoomHeader"] button,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="SavedRoomHeader"] svg {
      color: #26343C !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="SavedRoomListPage"],
    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="SavedRoomListPage"] [data-sentry-component="WrappedDiv"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="SavedRoomListHeader"] {
      background: #FAFBFB !important;
      color: #7A878E !important;
      border-bottom-color: #E7EBEE !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="SavedRoomListPage"] a {
      background: #FFFFFF !important;
      border-color: #E7EBEE !important;
      border-radius: 10px !important;
      color: #26343C !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="SavedRoomListPage"] a:hover {
      background: #F6F8F9 !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-source-file="SavedRoomItem.tsx"] .text-gray-50 {
      color: #28363E !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-source-file="SavedRoomItem.tsx"] [class*="text-white/50"] {
      color: #7B888F !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-source-file="SavedRoomItem.tsx"] [class*="text-white/[16%]"] {
      color: #C0C7CB !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="SavedRoomListPage"] a > button,
    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="SavedRoomListPage"] a > button svg {
      color: #66757D !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) main {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="ChatMessageList"] {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
      scrollbar-width: thin !important;
      scrollbar-color: rgba(65,84,95,.18) transparent !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="LeftContentView"] .caption1 {
      color: var(--kt-ai-name) !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="LeftContentView"]
      [data-sentry-component="ChatBubbleContainer"] {
      background: #FFFFFF !important;
      color: var(--kt-ai-dialogue) !important;
      border: 0 !important;
      box-shadow: 0 1px 2px rgba(0,0,0,.05) !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="LeftContentView"]
      [data-sentry-component="ChatBubbleContainer"] .chat,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="LeftContentView"]
      [data-sentry-component="ChatBubbleContainer"] p {
      color: var(--kt-ai-dialogue) !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="RightContentView"] .caption1,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="RightContentView"] > div > div:first-child {
      color: var(--kt-user-name) !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="RightContentView"]
      [data-sentry-component="ChatBubbleContainer"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 0 !important;
      box-shadow: 0 1px 2px rgba(0,0,0,.05) !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="RightContentView"]
      [data-sentry-component="ChatBubbleContainer"] .chat,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="RightContentView"]
      [data-sentry-component="ChatBubbleContainer"] p {
      color: #191919 !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) > div,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="InfoBoxContentView"] {
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) .chat,
    html:has([data-sentry-component="SavedRoomHeader"]) :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) p,
    html:has([data-sentry-component="SavedRoomHeader"]) :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) em,
    html:has([data-sentry-component="SavedRoomHeader"]) :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) li,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="InfoBoxContentView"],
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="InfoBoxContentView"] [data-sentry-component="InfoBoxContent"],
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="InfoBoxContentView"] .chat,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="InfoBoxContentView"] [class*="text-white/"] {
      color: #4B5961 !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) strong,
    html:has([data-sentry-component="SavedRoomHeader"]) :is([data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) div:has(> .message-context-menu-trigger.bg-gray-main)) svg,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="InfoBoxContentView"] .font-bold,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="InfoBoxContentView"] .font-semibold {
      color: #34434C !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="InfoBoxContentView"] svg {
      color: #52616A !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) main > div > div:last-child > button:last-child,
    html:has([data-sentry-component="SavedRoomHeader"]) button.kt-saved-room-continue {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
      box-shadow: none !important;
    }

    html:has([data-sentry-component="SavedRoomHeader"]) main > div > div:last-child > button:last-child:hover,
    html:has([data-sentry-component="SavedRoomHeader"]) button.kt-saved-room-continue:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"],
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"] {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(8px) !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"] > div,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"] > div {
      background: #FFFFFF !important;
      color: #26343C !important;
      border: 1px solid #E1E6E9 !important;
      box-shadow: 0 16px 40px rgba(38,52,61,.18) !important;
      box-sizing: border-box !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"] h5,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"] h5 {
      color: #202124 !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"]
      label[data-sentry-component="Input"],
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"]
      label[data-sentry-component="Input"] {
      background: #F5F7F8 !important;
      color: #202124 !important;
      border-color: #DCE3E7 !important;
      box-shadow: none !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"]
      label[data-sentry-component="Input"]:focus-within,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"]
      label[data-sentry-component="Input"]:focus-within {
      background: #FFFFFF !important;
      border-color: #D2C24C !important;
      box-shadow: 0 0 0 3px rgba(254,229,0,.18) !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"]
      input[data-sentry-component="Input"],
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"]
      input[data-sentry-component="Input"] {
      background: transparent !important;
      color: #202124 !important;
      caret-color: #3D474C !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"]
      input[data-sentry-component="Input"]::placeholder,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"]
      input[data-sentry-component="Input"]::placeholder {
      color: #99A2A7 !important;
      opacity: 1 !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"]
      label[data-sentry-component="Input"] > button,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"]
      label[data-sentry-component="Input"] > button {
      background: #D9DEE1 !important;
      color: #66757D !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"]
      label[data-sentry-component="Input"] > button svg,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"]
      label[data-sentry-component="Input"] > button svg {
      color: #66757D !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"]
      [data-sentry-source-file="Popup.tsx"] > button:first-child,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"]
      [data-sentry-source-file="Popup.tsx"] > button:first-child {
      background: #ECEFF1 !important;
      color: #46545E !important;
      border: 1px solid #E0E5E8 !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"]
      [data-sentry-source-file="Popup.tsx"] > button:last-child,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"]
      [data-sentry-source-file="Popup.tsx"] > button:last-child {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
    }

    html:has([data-sentry-component="SavedRoomListPage"]) [data-sentry-component="Popup"]
      [data-sentry-source-file="Popup.tsx"] > button:last-child:hover,
    html:has([data-sentry-component="SavedRoomHeader"]) [data-sentry-component="Popup"]
      [data-sentry-source-file="Popup.tsx"] > button:last-child:hover {
      background: var(--kt-yellow-hover) !important;
    }

    /* =========================================================
       1번: 상단 AI 모델(플러그인) 버튼
       "zeta / koji / luca" 버튼 자체 보정
    ========================================================= */

    html.${ACTIVE} [data-testid="chat-header-model"] {
      background: #F3F5F6 !important;
      color: #2E3A40 !important;
      border: 1px solid #DDE3E6 !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.08) !important;
    }

    html.${ACTIVE} [data-testid="chat-header-model"]:hover {
      background: #FFF8C7 !important;
      border-color: #E5D45B !important;
    }

    html.${ACTIVE} [data-testid="chat-header-model"] span,
    html.${ACTIVE} [data-testid="chat-header-model"] strong {
      color: #2E3A40 !important;
    }

    html.${ACTIVE} [data-testid="chat-header-model"] svg {
      color: #69777F !important;
    }


    /* =========================================================
       1번: AI 모델 선택 바텀시트 최종 보정
       레이아웃은 그대로, 색만 카톡 라이트 톤
    ========================================================= */

    html.scene-web.${ACTIVE} .bg-gray-sub1:has(section[role="dialog"] > [role="radiogroup"]) {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border-color: var(--kt-line) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="AI 모델 선택"]
      ) {
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="AI 모델 선택"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.30) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        section[role="dialog"][aria-label="AI 모델 선택"]
      ) > div[class*="bg-gray-sub1"] {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-top: 1px solid #DFE5E8 !important;
      box-shadow: 0 -12px 30px rgba(38,52,61,.14) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"] h2 {
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"] p,
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"] [class*="text-white/"] {
      color: #748188 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) {
      background: #F5F7F8 !important;
      color: #26343C !important;
      border: 1px solid #E1E6E9 !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.05) !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]):hover {
      background: #F0F3F5 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"])[aria-checked="true"],
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"])[class*="border-primary-"] {
      background: #FFF8BF !important;
      border-color: #D8C94D !important;
      color: #2E3A40 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) .text-gray-200,
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) [class*="text-white"] {
      color: #2F3B42 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) [class*="text-primary-"] {
      color: #6E6323 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) > svg {
      color: #55646D !important;
    }

    /* 보유 피스 / 충전 링크도 보라색 대신 노랑 포인트 */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="AI 모델 선택"]
      button:has(span):not(:is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"])) {
      color: #5F5520 !important;
    }


    /* =========================================================
       2번: 이어하기 목록
    ========================================================= */

    html.kt-saved-rooms-active,
    html.kt-saved-rooms-active body {
      background: var(--kt-chat) !important;
      color-scheme: light !important;
    }

    html.kt-saved-rooms-active main,
    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListPage"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"])),
    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListPage"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"]))
      [data-sentry-component="WrappedDiv"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Header"] {
      background: #FFFFFF !important;
      color: #202124 !important;
      border-bottom: 1px solid #E5EAED !important;
    }

    html.kt-saved-rooms-active [data-sentry-component="Header"] h3,
    html.kt-saved-rooms-active [data-sentry-component="Header"] button,
    html.kt-saved-rooms-active [data-sentry-component="Header"] svg {
      color: #26343C !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListHeader"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"]) > header) {
      background: #FAFBFB !important;
      color: #7A878E !important;
      border-bottom: 1px solid #E6EBEE !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListPage"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"])) a {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-color: #E7EBEE !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-component="SavedRoomListPage"], html.scene-web section:has(> [data-testid="saved-room-list-scroll"])) a:hover {
      background: #F6F8F9 !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-source-file="SavedRoomItem.tsx"], html.scene-web [data-testid="saved-room-list-scroll"])
      .text-gray-50 {
      color: #2C3940 !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-source-file="SavedRoomItem.tsx"], html.scene-web [data-testid="saved-room-list-scroll"])
      [class*="text-white/50"] {
      color: #77858C !important;
    }

    :is(html.kt-saved-rooms-active [data-sentry-source-file="SavedRoomItem.tsx"], html.scene-web [data-testid="saved-room-list-scroll"])
      button,
    :is(html.kt-saved-rooms-active [data-sentry-source-file="SavedRoomItem.tsx"], html.scene-web [data-testid="saved-room-list-scroll"])
      button svg {
      color: #69777F !important;
      background: transparent !important;
    }


    /* =========================================================
       3번: 저장 대화 제목 수정 팝업
       원래 343px 레이아웃/패딩은 절대 건드리지 않음
    ========================================================= */

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup) {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(8px) !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container .kt-saved-title-surface,
    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup) > :is(div[data-sentry-source-file="Popup.tsx"], .kt-saved-title-surface) {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-color: #E1E6E9 !important;
      box-shadow: 0 16px 40px rgba(38,52,61,.18) !important;
      box-sizing: border-box !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup) h5 {
      color: #202124 !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup)
      label:is([data-sentry-component="Input"], :has(input)) {
      background: #F5F7F8 !important;
      color: #202124 !important;
      border: 1px solid #DCE3E7 !important;
      box-shadow: none !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup)
      label:is([data-sentry-component="Input"], :has(input)):focus-within {
      background: #FFFFFF !important;
      border-color: #D2C24C !important;
      box-shadow: 0 0 0 3px rgba(254,229,0,.18) !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup)
      input {
      background: transparent !important;
      color: #202124 !important;
      caret-color: #3D474C !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup)
      input::placeholder {
      color: #98A1A6 !important;
      opacity: 1 !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup)
      label:is([data-sentry-component="Input"], :has(input)) > button {
      background: #DCE1E4 !important;
      color: #65747C !important;
      border: 0 !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup)
      label:is([data-sentry-component="Input"], :has(input)) > button svg {
      color: #65747C !important;
    }

    /* 팝업 하단 취소/완료 */
    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup)
      button.kt-saved-title-cancel {
      background: #ECEFF1 !important;
      color: #46545E !important;
      border: 1px solid #E0E5E8 !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup)
      button.kt-saved-title-submit {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
    }

    html:is(.kt-saved-rooms-active, .kt-saved-room-active, .kt-bookmark-active, .${ACTIVE}:has([data-testid="saved-room-list-scroll"]), .${ACTIVE}:has([data-testid="saved-room-messages"]), .${ACTIVE}:has([data-testid^="bookmark-item-"])) #portal-container
      :is([data-sentry-component="Popup"], .kt-saved-title-popup)
      button.kt-saved-title-submit:hover {
      background: var(--kt-yellow-hover) !important;
    }


    /* =========================================================
       1/2 저장 대화 제목 수정 / 대화 삭제 드롭다운
       저장 목록과 저장 대화 상세에서 공통 적용
    ========================================================= */

    html [data-sentry-source-file="DropdownMenu.tsx"]:has(#edit-title):has(#delete-room) {
      background: #FFFFFF !important;
      border: 1px solid #DDE4E8 !important;
      border-radius: 12px !important;
      box-shadow: 0 8px 22px rgba(38,52,61,.16) !important;
      overflow: hidden !important;
    }

    html [data-sentry-source-file="DropdownMenu.tsx"]:has(#edit-title):has(#delete-room)
      [data-sentry-component="DropdownMenuItem"] {
      background: #FFFFFF !important;
      border-color: #E7EBEE !important;
    }

    html [data-sentry-source-file="DropdownMenu.tsx"]:has(#edit-title):has(#delete-room)
      [data-sentry-component="DropdownMenuItem"]:hover {
      background: #F6F8F9 !important;
    }

    html #edit-title,
    html #delete-room {
      background: transparent !important;
      box-shadow: none !important;
    }

    html #edit-title span {
      color: #34434C !important;
    }

    html #delete-room span {
      color: #C94F4F !important;
    }

    html #delete-room:hover {
      background: #FFF3F3 !important;
    }


    /* =========================================================
       3 스냅샷 15피스 확인 팝업
    ========================================================= */

    html .kt-snapshot-confirm-layer {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(8px) !important;
    }

    html .kt-snapshot-confirm-dialog {
      background: #FFFFFF !important;
      color: #26343C !important;
      border: 1px solid #DEE5E9 !important;
      border-radius: 16px !important;
      box-shadow: 0 18px 44px rgba(35,50,59,.22) !important;
    }

    html .kt-snapshot-confirm-dialog h1,
    html .kt-snapshot-confirm-dialog h2,
    html .kt-snapshot-confirm-dialog h3,
    html .kt-snapshot-confirm-dialog h4,
    html .kt-snapshot-confirm-dialog h5,
    html .kt-snapshot-confirm-dialog p,
    html .kt-snapshot-confirm-dialog span {
      color: #34434C !important;
    }

    html .kt-snapshot-confirm-dialog [class*="text-white/"],
    html .kt-snapshot-confirm-dialog [class*="text-gray-"],
    html .kt-snapshot-confirm-dialog .caption1,
    html .kt-snapshot-confirm-dialog .body14,
    html .kt-snapshot-confirm-dialog .body16 {
      color: #66757D !important;
    }

    html .kt-snapshot-confirm-dialog [class*="text-primary-"] {
      color: #6A5F20 !important;
    }

    html .kt-snapshot-confirm-dialog a {
      color: #53646D !important;
      text-decoration-color: #8A979D !important;
    }

    html .kt-snapshot-confirm-dialog .kt-dialog-confirm {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E2CB00 !important;
    }

    html .kt-snapshot-confirm-dialog .kt-dialog-cancel {
      background: #ECEFF1 !important;
      color: #46545E !important;
      border: 1px solid #E0E5E8 !important;
    }

    html .kt-snapshot-confirm-dialog .kt-dialog-checkrow,
    html .kt-snapshot-confirm-dialog .kt-dialog-checkrow span,
    html .kt-snapshot-confirm-dialog .kt-dialog-checkrow svg {
      color: #46545E !important;
    }

    html .kt-snapshot-confirm-dialog .kt-dialog-checkrow input[type="checkbox"] {
      accent-color: var(--kt-yellow) !important;
    }


    /* =========================================================
       4 스냅샷 버튼
       Zeta 신형 DOM은 아이콘 wrapper span 없이 SVG가 바로 들어옴
    ========================================================= */

    html.${ACTIVE} [data-testid="snapshot-action-button"] {
      width: 32px !important;
      height: 32px !important;
      min-width: 32px !important;
      min-height: 32px !important;
      border-radius: 999px !important;
      background: #EEF1F3 !important;
      color: #53636C !important;
      border: 1px solid #E0E6E9 !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.08) !important;
    }

    html.${ACTIVE} [data-testid="snapshot-action-button"]:hover {
      background: #E7ECEF !important;
    }

    html.${ACTIVE} [data-testid="snapshot-action-button"] > svg,
    html.${ACTIVE} [data-testid="snapshot-action-button"] svg {
      color: #53636C !important;
    }

    /* 가격 텍스트는 DOM 구조가 바뀌어도 마지막 span이면 무조건 숨김 */
    html.${ACTIVE} [data-testid="snapshot-action-button"] > span:last-child {
      display: none !important;
    }


    /* =========================================================
       5 스냅샷 생성 중 카드
    ========================================================= */

    html .kt-snapshot-loading-card {
      background: rgba(255,255,255,.94) !important;
      color: #34434C !important;
      border: 1px solid #DDE5E9 !important;
      box-shadow: 0 5px 16px rgba(45,61,71,.10) !important;
    }

    html .kt-snapshot-loading-card p,
    html .kt-snapshot-loading-card span,
    html .kt-snapshot-loading-card div {
      color: #66757D !important;
    }

    html .kt-snapshot-loading-card strong,
    html .kt-snapshot-loading-card [class*="font-bold"],
    html .kt-snapshot-loading-card [class*="font-semibold"] {
      color: #34434C !important;
    }

    html .kt-snapshot-loading-card svg,
    html .kt-snapshot-loading-card [class*="text-primary-"] {
      color: #6F818B !important;
    }


    /* =========================================================
       6 AI 모델 카드 설명 흰 글씨 보정
       선택 안 된 zeta/luca는 text-white/70을 사용함
    ========================================================= */

    html:has(section[role="dialog"][aria-label="AI 모델 선택"])
      section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) > div > span.mt-1,
    html.${ACTIVE} section[role="dialog"][aria-label="AI 모델 선택"]
      :is([data-sentry-component="ModelItem"], [role="radiogroup"] > button[role="radio"]) > div > span.mt-1 {
      color: #2E3A40 !important;
      opacity: 1 !important;
    }


    /* =========================================================
       하단 액션 패널 아이콘/레이아웃 재보정
       v3.24에서 snapshot-action-button 자체를 32px 원으로 만든 규칙 취소.
       실제 DOM은 버튼 안 첫 span이 48px 원형 아이콘 wrapper임.
    ========================================================= */

    /* 액션 버튼 본체는 그리드 칸 전체를 정상 사용 */
    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button,
    html.${ACTIVE} #portal-container
      [data-testid="snapshot-action-button"] {
      width: auto !important;
      height: auto !important;
      min-width: 0 !important;
      min-height: 0 !important;
      border-radius: 12px !important;
      background: transparent !important;
      color: #394A54 !important;
      border: 0 !important;
      box-shadow: none !important;
      overflow: visible !important;
      padding: 8px 4px !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button:hover,
    html.${ACTIVE} #portal-container
      [data-testid="snapshot-action-button"]:hover {
      background: #F7F9FA !important;
    }

    /* 스냅샷/일기 등 첫 span이 실제 원형 아이콘 배경 */
    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button > span:first-child {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 48px !important;
      height: 48px !important;
      min-width: 48px !important;
      min-height: 48px !important;
      flex: 0 0 48px !important;
      border-radius: 999px !important;
      background: #EEF1F3 !important;
      color: #53636C !important;
      border: 1px solid #E0E6E9 !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.08) !important;
      overflow: hidden !important;
    }

    /* 원 안 아이콘: 흰색 클래스보다 강하게 덮어써서 보이게 */
    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button > span:first-child svg,
    html.${ACTIVE} #portal-container
      [data-testid="snapshot-action-button"] svg {
      display: block !important;
      width: 24px !important;
      height: 24px !important;
      color: #53636C !important;
      opacity: 1 !important;
      visibility: visible !important;
    }

    /* 버튼 라벨은 라이트 테마에서 읽히게 */
    html.${ACTIVE} #portal-container
      [data-testid="action-panel-grid"] > button > span:nth-child(2) {
      display: block !important;
      color: var(--kt-chat-text) !important;
      opacity: 1 !important;
    }

    /* 스냅샷의 세 번째 span만 가격(15피스)이므로 숨김 */
    html.${ACTIVE} #portal-container
      [data-testid="snapshot-action-button"] > span:nth-child(3) {
      display: none !important;
    }


    /* =========================================================
       일기 목록 / 일기 본문
       채팅 화면의 하늘색, 흰색, 카카오 노랑 팔레트를 그대로 사용
    ========================================================= */

    html.${DIARY_ACTIVE} {
      background: var(--kt-chat) !important;
      color-scheme: light !important;
    }

    html.${DIARY_ACTIVE} body {
      background: #FFFFFF !important;
      color-scheme: light !important;
    }

    html.${DIARY_ACTIVE} [role="dialog"][aria-label="일기"],
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryPanel"], .scene-web div:has(> [data-testid="character-diary-safe-area"])),
    html.${ACTIVE} .kt-dream-panel,
    html.${DIARY_ACTIVE} [data-testid="character-diary-safe-area"] {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    /* 공통 상단바 */
    html.${ACTIVE} :is(.kt-dream-header, .kt-dream-footer),
    html.${DIARY_ACTIVE} [data-testid="character-diary-safe-area"] :is(header, .kt-plugin-header, .kt-plugin-footer),
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryPanel"], .scene-web div:has(> [data-testid="character-diary-safe-area"])) >
      [data-testid="character-diary-safe-area"] > header {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border-bottom: 1px solid var(--kt-line) !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.06) !important;
    }

    html.${ACTIVE} :is(.kt-dream-header, .kt-dream-footer) :is(h2, h3, p, span, button, svg),
    html.${DIARY_ACTIVE} :is(.kt-plugin-header, .kt-plugin-footer) :is(h2, h3, p, span, button, svg),
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryPanel"], .scene-web div:has(> [data-testid="character-diary-safe-area"])) header h2,
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryPanel"], .scene-web div:has(> [data-testid="character-diary-safe-area"])) header button,
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryPanel"], .scene-web div:has(> [data-testid="character-diary-safe-area"])) header svg {
      color: var(--kt-text) !important;
    }

    /* 목록 화면 */
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8) {
      color: var(--kt-text) !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8) > p,
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8)
      > div > span,
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryHistoryList"], .scene-web [data-testid="character-diary-safe-area"] .mt-4:has(button.rounded-16)) > p {
      color: #62727C !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8) h3,
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8)
      button[aria-current] > span:last-child {
      color: #26343C !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8)
      button[aria-current="true"] img {
      border-color: var(--kt-yellow) !important;
      --tw-ring-color: var(--kt-yellow) !important;
      --tw-ring-offset-color: #FFFFFF !important;
      box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 4px var(--kt-yellow) !important;
    }

    /* 새 일기 열기 */
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8)
      > :is(button[data-sentry-component="Button"], button.w-full) {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
      box-shadow: 0 2px 5px rgba(91,82,16,.12) !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8)
      > :is(button[data-sentry-component="Button"], button.w-full):hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8)
      > :is(button[data-sentry-component="Button"], button.w-full) span {
      color: #191919 !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryCharacterList"], .scene-web [data-testid="character-diary-safe-area"] .px-4.pt-5.pb-8)
      > :is(button[data-sentry-component="Button"], button.w-full) span:last-child {
      color: #776B19 !important;
    }

    /* 새 일기 구매 확인 팝업 */
    html.${DIARY_ACTIVE}
      [data-sentry-component="Popup"]:has([data-sentry-component="DiaryPurchasePopupContent"]) {
      background: rgba(38,52,60,.36) !important;
    }

    html.${DIARY_ACTIVE}
      [data-sentry-component="Popup"]:has([data-sentry-component="DiaryPurchasePopupContent"])
      > div {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border: 1px solid var(--kt-line) !important;
      box-shadow: 0 12px 32px rgba(38,52,60,.18) !important;
    }

    html.${DIARY_ACTIVE} [data-sentry-component="DiaryPurchasePopupContent"]
      > span:first-child {
      color: var(--kt-text) !important;
    }

    html.${DIARY_ACTIVE} [data-sentry-component="DiaryPurchasePopupContent"]
      > p {
      color: var(--kt-sub) !important;
    }

    html.${DIARY_ACTIVE} [data-sentry-component="DiaryPurchasePopupContent"]
      [role="checkbox"] {
      color: var(--kt-sub) !important;
    }

    html.${DIARY_ACTIVE} [data-sentry-component="DiaryPurchasePopupContent"]
      [role="checkbox"] svg {
      color: var(--kt-muted) !important;
    }

    html.${DIARY_ACTIVE} [data-sentry-component="DiaryPurchasePopupContent"]
      [role="checkbox"] span {
      color: var(--kt-sub) !important;
    }

    html.${DIARY_ACTIVE} [data-sentry-component="DiaryPurchasePopupContent"]
      + div > button:first-child {
      background: var(--kt-soft) !important;
      color: var(--kt-text) !important;
      border: 1px solid var(--kt-line) !important;
    }

    html.${DIARY_ACTIVE} [data-sentry-component="DiaryPurchasePopupContent"]
      + div > button:first-child:hover {
      background: var(--kt-soft2) !important;
    }

    html.${DIARY_ACTIVE} [data-sentry-component="DiaryPurchasePopupContent"]
      + div > button:last-child {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
    }

    html.${DIARY_ACTIVE} [data-sentry-component="DiaryPurchasePopupContent"]
      + div > button:last-child:hover {
      background: var(--kt-yellow-hover) !important;
    }

    /* 보유 일기 카드 */
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryHistoryList"], .scene-web [data-testid="character-diary-safe-area"] .mt-4:has(button.rounded-16)) :is(li > button, button.rounded-16) {
      background: rgba(255,255,255,.94) !important;
      color: #26343C !important;
      border: 1px solid rgba(69,87,97,.10) !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.07) !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryHistoryList"], .scene-web [data-testid="character-diary-safe-area"] .mt-4:has(button.rounded-16)) :is(li > button, button.rounded-16):hover {
      background: #FFFFFF !important;
      border-color: rgba(69,87,97,.18) !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryHistoryList"], .scene-web [data-testid="character-diary-safe-area"] .mt-4:has(button.rounded-16))
      :is(li > button, button.rounded-16) > span:first-child {
      color: #75691D !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryHistoryList"], .scene-web [data-testid="character-diary-safe-area"] .mt-4:has(button.rounded-16))
      :is(li > button, button.rounded-16) > span:nth-child(2) {
      color: #26343C !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryHistoryList"], .scene-web [data-testid="character-diary-safe-area"] .mt-4:has(button.rounded-16)) svg {
      color: #7A8991 !important;
    }

    /* 본문: 채팅 배경 위에 흰 종이 한 장 */
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryPanel"], .scene-web div:has(> [data-testid="character-diary-safe-area"]))
      section[data-sentry-component="HorizontalScroll"] {
      background: #FFFFFF !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryReaderSlide"], .scene-web [data-testid="character-diary-safe-area"] [class~="px-[22px]"].pt-6.pb-10) {
      margin: 12px 12px 16px !important;
      padding: 24px 22px 32px !important;
      width: calc(100% - 24px) !important;
      min-height: calc(100% - 28px) !important;
      box-sizing: border-box !important;
      background: rgba(255,255,255,.96) !important;
      color: var(--kt-text) !important;
      border: 1px solid rgba(69,87,97,.10) !important;
      border-radius: 14px !important;
      box-shadow: 0 3px 10px rgba(45,61,71,.10) !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryReaderSlide"], .scene-web [data-testid="character-diary-safe-area"] [class~="px-[22px]"].pt-6.pb-10)
      > p:first-child,
    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryReaderSlide"], .scene-web [data-testid="character-diary-safe-area"] [class~="px-[22px]"].pt-6.pb-10)
      > p:first-child span {
      color: #667780 !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryReaderSlide"], .scene-web [data-testid="character-diary-safe-area"] [class~="px-[22px]"].pt-6.pb-10)
      > p:first-child span:last-child {
      color: #75691D !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryReaderSlide"], .scene-web [data-testid="character-diary-safe-area"] [class~="px-[22px]"].pt-6.pb-10) h3 {
      color: #202124 !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryReaderSlide"], .scene-web [data-testid="character-diary-safe-area"] [class~="px-[22px]"].pt-6.pb-10)
      > div.h-px {
      background: #DDE4E8 !important;
    }

    html.${DIARY_ACTIVE} :is([data-sentry-component="DiaryReaderSlide"], .scene-web [data-testid="character-diary-safe-area"] [class~="px-[22px]"].pt-6.pb-10)
      > div:last-child p {
      color: #34434C !important;
    }

    /* 페이지 표시 */
    html.${DIARY_ACTIVE} [data-testid="diary-pager-dots"] {
      background: #FFFFFF !important;
    }

    html.${DIARY_ACTIVE} [data-testid="diary-pager-dots"] > span {
      background: rgba(69,87,97,.28) !important;
    }

    html.${DIARY_ACTIVE} [data-testid="diary-pager-dots"]
      > span[class*="bg-primary-200"] {
      background: var(--kt-yellow) !important;
      box-shadow: 0 0 0 1px rgba(91,82,16,.10) !important;
    }


    /* =========================================================
       엔딩 홈 / 보관 목록
    ========================================================= */

    html.${ENDING_ACTIVE},
    html.${ENDING_ACTIVE} body,
    html.${ENDING_ACTIVE} [role="dialog"][aria-label="엔딩"],
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingPanel"], [data-slot="ending-panel"]),
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingPanel"], [data-slot="ending-panel"]) > div,
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingHome"], [data-slot="ending-panel"] [class~="bg-[#0c0c10]"]) {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
      color-scheme: light !important;
    }

    /* 상단바 */
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingHome"], [data-slot="ending-panel"] [class~="bg-[#0c0c10]"])
      > div:first-child {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border-bottom: 1px solid var(--kt-line) !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.06) !important;
    }

    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingHome"], [data-slot="ending-panel"] [class~="bg-[#0c0c10]"])
      > div:first-child h2,
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingHome"], [data-slot="ending-panel"] [class~="bg-[#0c0c10]"])
      > div:first-child button,
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingHome"], [data-slot="ending-panel"] [class~="bg-[#0c0c10]"])
      > div:first-child svg {
      color: var(--kt-text) !important;
    }

    /* 이야기 마무리하기 */
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingHome"], [data-slot="ending-panel"] [class~="bg-[#0c0c10]"])
      > div:nth-child(2) > div:first-child > button {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
      box-shadow: 0 2px 5px rgba(91,82,16,.12) !important;
    }

    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingHome"], [data-slot="ending-panel"] [class~="bg-[#0c0c10]"])
      > div:nth-child(2) > div:first-child > button:hover {
      background: var(--kt-yellow-hover) !important;
    }

    /* 엔딩 모음 제목과 보관 수 */
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      > div:first-child {
      margin: 0 16px !important;
      padding-left: 0 !important;
      padding-right: 0 !important;
      border-bottom: 1px solid rgba(69,87,97,.12) !important;
    }

    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto) h3 {
      color: #26343C !important;
    }

    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      > div:first-child > span {
      color: #667780 !important;
    }

    /* 빈 상태 */
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      > p:last-child:not(.sr-only) {
      margin: 0 16px 16px !important;
      color: #61727C !important;
      background: rgba(255,255,255,.48) !important;
      border: 1px dashed rgba(69,87,97,.18) !important;
      border-radius: 14px !important;
    }

    /* 엔딩이 생긴 뒤 표시되는 보관 카드도 같은 톤으로 처리 */
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      ul {
      padding: 0 16px 16px !important;
    }

    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      li > button,
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      a {
      background: rgba(255,255,255,.94) !important;
      color: #26343C !important;
      border-color: rgba(69,87,97,.10) !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.07) !important;
    }

    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      li > button:hover,
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      a:hover {
      background: #FFFFFF !important;
    }

    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      [class*="text-white"],
    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      [class*="text-gray-"] {
      color: #53646D !important;
    }

    html.${ENDING_ACTIVE} :is([data-sentry-component="EndingArchiveList"], [data-slot="ending-panel"] .overflow-y-auto)
      [class*="text-primary-"] {
      color: #75691D !important;
    }


    /* =========================================================
       채팅 선택지
       채팅 배경에서 확실히 분리되는 연노랑 인터랙션 카드
    ========================================================= */

    html.${ACTIVE} [data-sentry-component="CyoaChoiceList"]
      > div:first-child {
      background: linear-gradient(
        to bottom,
        rgba(255,255,255,0),
        rgba(255,255,255,.22) 28%,
        rgba(255,255,255,.34)
      ) !important;
      border-top-color: rgba(69,87,97,.14) !important;
    }

    /* 위쪽 드래그 손잡이 */
    html.${ACTIVE} [data-sentry-component="CyoaDraggablePanel"]
      > div:first-child > div:first-child {
      background: #60727C !important;
      box-shadow: 0 1px 2px rgba(45,61,71,.12) !important;
    }

    html.${ACTIVE} [data-sentry-component="CyoaDraggablePanel"]
      > div:first-child > div:last-child {
      color: #52636D !important;
    }

    /* 개별 선택지 */
    html.${ACTIVE} :is([data-sentry-component="CyoaChoiceItem"], .scene-web div.rounded-12:has(> button[aria-label="Edit choice"])) {
      background: #FFF8BF !important;
      color: #302D1B !important;
      border: 1px solid #DFCA31 !important;
      box-shadow: 0 2px 6px rgba(91,82,16,.14) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CyoaChoiceItem"], .scene-web div.rounded-12:has(> button[aria-label="Edit choice"])):hover {
      background: #FFF3A0 !important;
      border-color: #CBB622 !important;
      box-shadow: 0 3px 8px rgba(91,82,16,.18) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CyoaChoiceItem"], .scene-web div.rounded-12:has(> button[aria-label="Edit choice"]))
      .chat,
    html.${ACTIVE} :is([data-sentry-component="CyoaChoiceItem"], .scene-web div.rounded-12:has(> button[aria-label="Edit choice"]))
      .chat p,
    html.${ACTIVE} :is([data-sentry-component="CyoaChoiceItem"], .scene-web div.rounded-12:has(> button[aria-label="Edit choice"]))
      .chat span,
    html.${ACTIVE} :is([data-sentry-component="CyoaChoiceItem"], .scene-web div.rounded-12:has(> button[aria-label="Edit choice"]))
      .chat em {
      color: #302D1B !important;
    }

    /* 선택지 편집 */
    html.${ACTIVE} :is([data-sentry-component="CyoaChoiceItem"], .scene-web div.rounded-12:has(> button[aria-label="Edit choice"]))
      button[aria-label="Edit choice"] {
      min-width: 30px !important;
      min-height: 30px !important;
      padding: 7px !important;
      border-radius: 999px !important;
      background: rgba(206,183,22,.18) !important;
      color: #665B16 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CyoaChoiceItem"], .scene-web div.rounded-12:has(> button[aria-label="Edit choice"]))
      button[aria-label="Edit choice"]:hover {
      background: rgba(206,183,22,.30) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CyoaChoiceItem"], .scene-web div.rounded-12:has(> button[aria-label="Edit choice"]))
      button[aria-label="Edit choice"] svg {
      color: #665B16 !important;
      opacity: 1 !important;
    }

    /* 직접 입력 */
    html.${ACTIVE} [data-sentry-component="CyoaDraggablePanel"]
      > div:last-child > button:last-child {
      margin-top: 3px !important;
      padding: 5px 12px !important;
      color: #455761 !important;
      background: rgba(255,255,255,.82) !important;
      border: 1px solid rgba(69,87,97,.14) !important;
      border-radius: 999px !important;
      text-decoration: none !important;
    }

    html.${ACTIVE} [data-sentry-component="CyoaDraggablePanel"]
      > div:last-child > button:last-child:hover {
      background: #FFFFFF !important;
      color: #26343C !important;
    }


    /* =========================================================
       선택지에서 직접 입력으로 전환한 상태
       전체 폭 흰 바를 없애고 채팅 위에 뜨는 입력 카드로 정리
    ========================================================= */

    html.${ACTIVE} [data-sentry-component="ChatComposer"]:has(
      button[aria-label="Back to choices"]
    ) {
      background: transparent !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"]
      > div:last-child:has(button[aria-label="Back to choices"]) {
      margin: 0 8px 8px !important;
      padding: 7px !important;
      width: auto !important;
      box-sizing: border-box !important;
      background: rgba(255,255,255,.88) !important;
      border: 1px solid rgba(69,87,97,.14) !important;
      border-radius: 16px !important;
      box-shadow: 0 4px 14px rgba(45,61,71,.14) !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"]
      button[aria-label="Back to choices"] {
      display: flex !important;
      background: #EEF1F3 !important;
      color: #53636C !important;
      border: 1px solid #E0E6E9 !important;
      border-radius: 999px !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"]
      button[aria-label="Back to choices"]:hover {
      background: #E4EAED !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"]
      button[aria-label="Back to choices"] svg {
      color: #53636C !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"]
      > div:last-child:has(button[aria-label="Back to choices"])
      :is(.kt-composer-box, div:has(> textarea[aria-label="내용 입력하기"])) {
      min-width: 0 !important;
      background: #F5F5F5 !important;
      border: 1px solid #E2E5E7 !important;
      box-shadow: inset 0 1px 2px rgba(0,0,0,.025) !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"]
      > div:last-child:has(button[aria-label="Back to choices"])
      textarea[aria-label="내용 입력하기"] {
      color: #26343C !important;
      line-height: 1.45 !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"]
      > div:last-child:has(button[aria-label="Back to choices"])
      button[aria-label="Insert asterisk"] svg {
      color: #687780 !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"]
      > div:last-child:has(button[aria-label="Back to choices"])
      [data-testid="chat-send-button"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      box-shadow: 0 1px 3px rgba(91,82,16,.14) !important;
    }

    html.${ACTIVE} [data-sentry-component="ChatComposer"]
      > div:last-child:has(button[aria-label="Back to choices"])
      [data-testid="chat-send-button"] svg {
      color: #191919 !important;
    }


    /* 신고 완료 시트: 원래 높이/닫기/스크롤 구조를 유지한다. */
    html.${ACTIVE} .kt-snapshot-report-complete > div.absolute.inset-0 {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(7px) !important;
    }
    html.${ACTIVE} .kt-snapshot-report-complete > div[class*="rounded-t-"] {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border-color: var(--kt-line) !important;
    }
    html.${ACTIVE} .kt-snapshot-report-complete :is(h3,h4,button[aria-label="Close"],svg) {
      color: var(--kt-text) !important;
    }
    html.${ACTIVE} .kt-snapshot-report-complete span[class*="text-white/"] {
      color: var(--kt-sub) !important;
    }
    html.${ACTIVE} .kt-snapshot-report-complete [class*="border-b-white/"] {
      border-color: var(--kt-line) !important;
    }
    html.${ACTIVE} .kt-snapshot-report-complete button[class*="bg-primary-"] {
      background: var(--kt-yellow) !important;
      color: var(--kt-user-dialogue) !important;
    }
    html.${ACTIVE} .kt-snapshot-report-complete button[class*="bg-primary-"]:hover {
      background: var(--kt-yellow-hover) !important;
    }

    /* =========================================================
       스냅샷 이미지 신고 바텀시트
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      > div.absolute.inset-0 {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(7px) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      > div[class*="rounded-t-"] {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-top: 1px solid #DDE4E8 !important;
      box-shadow: 0 -10px 30px rgba(38,52,61,.18) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      > div[class*="rounded-t-"] > div:first-child > div:first-child {
      border-bottom-color: #E5EAED !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      h3,
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      h4 {
      color: #26343C !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      button[aria-label="Close"],
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      button[aria-label="Close"] svg {
      color: #53636C !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      button[class*="bg-gray-800"] {
      background: #F1F4F5 !important;
      color: #46545E !important;
      border: 1px solid #DDE4E8 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      button[class*="bg-primary-"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border-color: #E2CB00 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      label[data-sentry-component="Input"] {
      background: #F5F7F8 !important;
      color: #26343C !important;
      border-color: #DCE3E7 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      input[name="reason"] {
      background: transparent !important;
      color: #26343C !important;
      caret-color: #5C5425 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      input[name="reason"]::placeholder {
      color: #929DA3 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      button:is([data-sentry-component="LogRawButton"], .scene-web button) {
      color: #716600 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(input[name="reason"])
      button:is([data-sentry-component="LogRawButton"], .scene-web button):disabled {
      color: #A8B0B4 !important;
    }


    /* =========================================================
       메시지 신고 및 오류제보 바텀시트
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(7px) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) > div[class*="rounded-t-"] {
      background: #FFFFFF !important;
      color: #26343C !important;
      border: 1px solid #DDE4E8 !important;
      border-bottom: 0 !important;
      box-shadow: 0 -10px 30px rgba(38,52,61,.18) !important;
    }

    /* 드래그 손잡이 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) > div[class*="rounded-t-"] > div:first-child svg {
      color: #9AA6AC !important;
    }

    /* 제목 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) span.heading1 {
      color: #202124 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) .body2 {
      color: #2E3B42 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) .caption1 {
      color: #7B888F !important;
    }

    /* 문제 선택 행 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) [role="button"]:has(> [role="checkbox"]) {
      margin: 0 -8px !important;
      padding-left: 8px !important;
      padding-right: 8px !important;
      border-bottom-color: #E8ECEE !important;
      border-radius: 8px !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) [role="button"]:has(> [role="checkbox"]):hover {
      background: #F7F9FA !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) [role="button"]:has(> [role="checkbox"])
      .body2 {
      color: #2E3B42 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) [role="button"]:has(> [role="checkbox"])
      .caption1 {
      color: #7B888F !important;
    }

    /* 체크박스 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) [role="checkbox"] {
      width: 20px !important;
      height: 20px !important;
      align-items: center !important;
      justify-content: center !important;
      border-radius: 5px !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) [role="checkbox"] svg {
      color: #8C989E !important;
      width: 18px !important;
      height: 18px !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) [role="checkbox"][aria-checked="true"] {
      background: var(--kt-yellow) !important;
      box-shadow: inset 0 0 0 1px #D7C200 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) [role="checkbox"][aria-checked="true"] svg {
      color: #332F18 !important;
    }

    /* 기타 직접 입력 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) label[data-sentry-component="Input"] {
      background: #F5F7F8 !important;
      color: #26343C !important;
      border: 1px solid #DCE3E7 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) label[data-sentry-component="Input"]:focus-within {
      background: #FFFFFF !important;
      border-color: #D2C24C !important;
      box-shadow: 0 0 0 3px rgba(254,229,0,.18) !important;
    }

    html.${ACTIVE} #portal-container
      input[name="message-report-description"] {
      background: transparent !important;
      color: #26343C !important;
      caret-color: #3D474C !important;
    }

    html.${ACTIVE} #portal-container
      input[name="message-report-description"]::placeholder {
      color: #929DA3 !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) button[type="submit"],
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) button:last-of-type:not([role]) {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        input[name="message-report-description"]
      ) button:disabled {
      background: #ECEFF1 !important;
      color: #A2AAAE !important;
      border-color: #E1E5E7 !important;
      opacity: 1 !important;
    }


    /* =========================================================
       메시지 수정 화면
    ========================================================= */

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"])),
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      > section {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
    }

    /* 본문 편집지 */
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      > section > div:first-child {
      background: rgba(255,255,255,.97) !important;
      color: #26343C !important;
      border-color: rgba(69,87,97,.14) !important;
      box-shadow: 0 -6px 18px rgba(45,61,71,.12) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      [aria-label="Resize edit area"] > div {
      background: #98A4AA !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      textarea[name="message"] {
      background: transparent !important;
      color: #26343C !important;
      caret-color: #5C5425 !important;
      padding: 6px 16px 18px !important;
      line-height: 1.65 !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      textarea[name="message"]::placeholder {
      color: #929DA3 !important;
      opacity: 1 !important;
    }

    /* 하단 수정 도구 */
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      > section > div:last-child {
      background: rgba(255,255,255,.97) !important;
      border-color: rgba(69,87,97,.14) !important;
      box-shadow: 0 -1px 5px rgba(45,61,71,.07) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Cancel editing"],
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Insert asterisk"] {
      background: #E9EDF0 !important;
      color: #53636C !important;
      border: 1px solid #DDE4E8 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Cancel editing"]:hover,
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Insert asterisk"]:hover {
      background: #DFE5E8 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Cancel editing"] svg,
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Insert asterisk"] svg {
      color: #53636C !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Save edit"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E2CB00 !important;
      box-shadow: 0 1px 3px rgba(91,82,16,.14) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Save edit"]:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Save edit"] svg {
      color: #191919 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Save edit"]:disabled {
      background: #E8EBED !important;
      color: #A2AAAE !important;
      border-color: #DDE2E5 !important;
      box-shadow: none !important;
    }


    /* =========================================================
       메시지 요술봉/수정 입력창: 어두운 배경 + 어두운 글씨 충돌 보완
       Zeta의 내부 래퍼 구조가 바뀌어도 textarea와 편집 버튼으로 한정
    ========================================================= */

    /* 변경된 래퍼의 기본 다크 배경을 기존 테마의 흰 편집지로 교체 */
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      :is(div,section)[class*="bg-gray-sub"],
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      :is(div,section)[class*="bg-gray-main"],
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      :is(div,section)[class*="bg-black"],
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      :is(div,section)[class*="bg-neutral"] {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    /* 편집 영역이 section > div가 아닌 다른 깊이에 있을 때도 대응 */
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      :is(div,section):has(> textarea[name="message"]),
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      :is(div,section)[class*="rounded"]:has(textarea[name="message"]):not([class*="rounded-full"]) {
      background: #FFFFFF !important;
      color: #26343C !important;
    }

    /* 본문 자체를 밝게: 상위 카드색이 바뀌어도 글자가 보이도록 */
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      textarea[name="message"] {
      background: #FFFFFF !important;
      color: #26343C !important;
      -webkit-text-fill-color: #26343C !important;
      caret-color: #5C5425 !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      textarea[name="message"]::placeholder {
      color: #929DA3 !important;
      -webkit-text-fill-color: #929DA3 !important;
      opacity: 1 !important;
    }

    /* 취소/별표/확인 버튼은 원래 카카오톡 회색·노랑 유지 */
    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button:is([aria-label="Cancel editing"],[aria-label="Insert asterisk"]) {
      background: #E9EDF0 !important;
      color: #53636C !important;
      border: 1px solid #DDE4E8 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Save edit"]:not(:disabled) {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E2CB00 !important;
    }

    html.${ACTIVE} :is([data-sentry-component="EditModeInputPanelContent"], .scene-web section[data-expanded]:has(textarea[name="message"]))
      button[aria-label="Save edit"]:not(:disabled) svg {
      color: #191919 !important;
    }


    /* =========================================================
       맞춤 재생성 팝업
    ========================================================= */

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) {
      background: rgba(43,57,66,.42) !important;
      backdrop-filter: blur(7px) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) > div {
      background: #FFFFFF !important;
      color: #26343C !important;
      border: 1px solid #DDE4E8 !important;
      box-shadow: 0 18px 44px rgba(35,50,59,.22) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) h5 {
      color: #202124 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) > div > p {
      color: #66757D !important;
    }

    /* 요청 입력칸 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) label[data-sentry-component="Input"] {
      background: #F5F7F8 !important;
      color: #26343C !important;
      border: 1px solid #DCE3E7 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) label[data-sentry-component="Input"]:focus-within {
      background: #FFFFFF !important;
      border-color: #D2C24C !important;
      box-shadow: 0 0 0 3px rgba(254,229,0,.18) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) input[data-sentry-component="Input"] {
      background: transparent !important;
      color: #26343C !important;
      caret-color: #3D474C !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]
      [data-sentry-component="InputMultiPlaceholder"] span {
      color: #929DA3 !important;
    }

    /* 취소 / 수정 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) > div > div:last-child > button:first-child {
      background: #ECEFF1 !important;
      color: #46545E !important;
      border: 1px solid #E0E5E8 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) > div > div:last-child > button:first-child:hover {
      background: #E3E8EB !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) > div > div:last-child > button:last-child {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E2CB00 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) > div > div:last-child > button:last-child:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        label[data-sentry-component="Input"] input[data-sentry-component="Input"]
      ) > div > div:last-child > button:last-child:disabled {
      background: #ECEFF1 !important;
      color: #A2AAAE !important;
      border-color: #E1E5E7 !important;
      opacity: 1 !important;
    }


    /* =========================================================
       상단 현재 AI 모델 버튼 최종 우선순위 보정
    ========================================================= */

    html.${ACTIVE} main#contents
      button[data-testid="chat-header-model"][aria-label="Select AI model"] {
      min-height: 30px !important;
      padding: 6px 10px 6px 12px !important;
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #DFC900 !important;
      border-radius: 999px !important;
      box-shadow: 0 1px 3px rgba(91,82,16,.15) !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} main#contents
      button[data-testid="chat-header-model"][aria-label="Select AI model"]:hover {
      background: var(--kt-yellow-hover) !important;
      border-color: #CDB900 !important;
    }

    html.${ACTIVE} main#contents
      button[data-testid="chat-header-model"][aria-label="Select AI model"] img {
      filter: brightness(0) saturate(100%) !important;
      opacity: .82 !important;
    }

    /* zeta 이미지는 원본 캔버스 좌우 여백이 커서 버튼 폭만 넓어진다.
       cover로 박스를 줄이면 로고가 확대되어 보이므로 원본 크기는 유지하고,
       좌우 빈 영역만 clip + 음수 margin으로 레이아웃에서 덜 차지하게 한다. */
    html.${ACTIVE} main#contents
      button[data-testid="chat-header-model"][aria-label="Select AI model"]
      img[alt="zeta"] {
      width: 69.3333333333px !important;
      height: 16px !important;
      object-fit: contain !important;
      object-position: center !important;
      clip-path: inset(0 20% 0 20%) !important;
      margin-left: -14px !important;
      margin-right: -14px !important;
    }

    html.${ACTIVE} main#contents
      button[data-testid="chat-header-model"][aria-label="Select AI model"] svg {
      color: #4B451E !important;
      opacity: 1 !important;
    }


    /* =========================================================
       대화 프로필 추가 버튼 / 새 대화 프로필 생성 페이지
    ========================================================= */

    /* 현재 DOM은 '대화 프로필 추가'가 첫 번째 섹션의 직접 버튼이다.
       예전 > div:nth-child(2) 규칙은 더 이상 매칭되지 않아 최종 구조로 보정. */
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:first-child > button:is([data-sentry-component="LogRawButton"], .scene-web button):first-of-type {
      background: #F4F6F7 !important;
      color: #26343C !important;
      border: 1px solid #E4E9EC !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:first-child > button:is([data-sentry-component="LogRawButton"], .scene-web button):first-of-type:hover,
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:first-child > button:is([data-sentry-component="LogRawButton"], .scene-web button):first-of-type:active {
      background: #EEF2F4 !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:first-child > button:is([data-sentry-component="LogRawButton"], .scene-web button):first-of-type
      > div:first-child {
      background: #E8EDF0 !important;
      color: #50616B !important;
    }

    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:first-child > button:is([data-sentry-component="LogRawButton"], .scene-web button):first-of-type
      > span,
    html.${ACTIVE} #portal-container
      section[role="dialog"][aria-label="대화 프로필"]
      > div:first-child > button:is([data-sentry-component="LogRawButton"], .scene-web button):first-of-type
      svg {
      color: #50616B !important;
      opacity: 1 !important;
      visibility: visible !important;
    }

    /* 새 대화 프로필 페이지 본체 */
    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"],
    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-component="ChatProfileForm"],
    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"] form {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    /* 상단 프로필 미리보기 */
    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-source-file="ChatProfilePreview.tsx"] .title18 {
      color: #202124 !important;
      opacity: 1 !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-source-file="ChatProfilePreview.tsx"]
      div.absolute.right-0.bottom-0 {
      background: var(--kt-yellow) !important;
      color: #3B3514 !important;
      border: 2px solid #FFFFFF !important;
      box-shadow: 0 1px 3px rgba(0,0,0,.12) !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-source-file="ChatProfilePreview.tsx"]
      div.absolute.right-0.bottom-0 svg {
      color: #3B3514 !important;
    }

    /* 섹션 라벨 / 보조문구 */
    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-component="EditFormSectionContainer"]
      [class*="text-white/50"] {
      color: #858F94 !important;
      opacity: 1 !important;
    }

    /* 기본 대화 프로필 카드 */
    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-component="EditFormSectionContainer"]
      > div[data-sentry-source-file="ChatProfileSetDefaultField.tsx"] {
      background: #F5F7F8 !important;
      color: #26343C !important;
      border: 1px solid #E3E8EB !important;
      box-shadow: none !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"] .body14 {
      color: #26343C !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"] .body12 {
      color: #7B888F !important;
    }

    /* 토글 OFF / ON */
    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"]
      button > div[class*="h-5"][class*="w-9"] {
      background: #CDD4D8 !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"]
      button > div[class*="bg-primary-"] {
      background: var(--kt-yellow) !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileCreatePage"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"]
      button > div > div {
      background: #FFFFFF !important;
      box-shadow: 0 1px 3px rgba(45,55,61,.20) !important;
    }

    /* 하단 추가하기 버튼 */
    html.kt-profile-edit-active:has(
      [data-sentry-component="ChatProfileCreatePage"]
    ) #portal-container
      > div[class*="bottom-0"][class*="absolute"]
      > button[data-sentry-component="Button"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #E4CF00 !important;
      box-shadow: 0 2px 5px rgba(91,82,16,.12) !important;
      opacity: 1 !important;
    }

    html.kt-profile-edit-active:has(
      [data-sentry-component="ChatProfileCreatePage"]
    ) #portal-container
      > div[class*="bottom-0"][class*="absolute"]
      > button[data-sentry-component="Button"]:hover:not(:disabled) {
      background: var(--kt-yellow-hover) !important;
    }

    html.kt-profile-edit-active:has(
      [data-sentry-component="ChatProfileCreatePage"]
    ) #portal-container
      > div[class*="bottom-0"][class*="absolute"]
      > button[data-sentry-component="Button"]:disabled {
      background: #E8EBED !important;
      color: #A2AAAE !important;
      border-color: #DDE2E5 !important;
      box-shadow: none !important;
      opacity: 1 !important;
    }


    /* =========================================================
       제타그램: Instagram light UI
       기능/DOM은 유지하고 시각만 인스타그램 웹/앱 느낌으로 변경
    ========================================================= */

    /* 바깥 딤 */
    html.${ACTIVE} #portal-container
      [data-testid="zetagram-backdrop"] {
      background: rgba(0,0,0,.48) !important;
      backdrop-filter: blur(1.5px) !important;
    }

    /* 제타그램 본체 */
    html.${ACTIVE} #portal-container [data-testid="zetagram-panel"].kt-zetagram-surface,
    html.${ACTIVE} #portal-container
      [data-testid="zetagram-panel"]
      :is(.kt-zetagram-surface, div:has(> :is(header[data-sentry-component="TopBar"], [data-testid="zetagram-panel"] header:not([data-testid="zetagram-feed"] header), .kt-zetagram-header)):has(> [data-testid="zetagram-feed"])) {
      background: #FFFFFF !important;
      color: #262626 !important;
      color-scheme: light !important;
      border: 1px solid #DBDBDB !important;
      border-radius: 14px !important;
      box-shadow: 0 18px 50px rgba(0,0,0,.24) !important;
    }

    /* 상단 Instagram식 흰 헤더 */
    html.${ACTIVE} #portal-container
      [data-testid="zetagram-panel"]
      :is(header[data-sentry-component="TopBar"], [data-testid="zetagram-panel"] header:not([data-testid="zetagram-feed"] header), .kt-zetagram-header) {
      min-height: 50px !important;
      padding: 8px 12px 7px 14px !important;
      background: #FFFFFF !important;
      color: #000000 !important;
      border-bottom: 1px solid #DBDBDB !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-panel"]
      :is([data-sentry-component="ZetagramWordmark"], header:has(+ [data-testid="zetagram-feed"]) > svg) {
      height: 30px !important;
      color: #000000 !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-panel"]
      :is(header[data-sentry-component="TopBar"], [data-testid="zetagram-panel"] header:not([data-testid="zetagram-feed"] header), .kt-zetagram-header) button:is([aria-label="닫기"], [aria-label="Close"]) {
      background: transparent !important;
      color: #262626 !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-panel"]
      :is(header[data-sentry-component="TopBar"], [data-testid="zetagram-panel"] header:not([data-testid="zetagram-feed"] header), .kt-zetagram-header) button:is([aria-label="닫기"], [aria-label="Close"]):hover {
      background: #F2F2F2 !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-panel"]
      :is(header[data-sentry-component="TopBar"], [data-testid="zetagram-panel"] header:not([data-testid="zetagram-feed"] header), .kt-zetagram-header) button:is([aria-label="닫기"], [aria-label="Close"]) svg {
      color: #262626 !important;
    }

    /* 피드 */
    html.${ACTIVE} #portal-container
      :is([data-testid="zetagram-feed"], .kt-zetagram-footer) {
      background: #FFFFFF !important;
      color: #262626 !important;
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]::-webkit-scrollbar {
      width: 0 !important;
      height: 0 !important;
      display: none !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"] > div.h-px {
      background: #FFFFFF !important;
    }

    /* 당겨서 새로고침 */
    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      [data-sentry-component="PullToRefreshIndicator"] {
      background: #FAFAFA !important;
      color: #737373 !important;
      border-bottom: 1px solid #EFEFEF !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      [data-sentry-component="PullToRefreshIndicator"] > span:first-child {
      border-color: #D8D8D8 !important;
      border-top-color: #0095F6 !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      [data-sentry-component="PullToRefreshIndicator"] > span:last-child {
      color: #737373 !important;
    }

    /* 게시물 없음 */
    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      > div:has(> svg[data-sentry-component="CameraIcon"]) {
      background: #FFFFFF !important;
      color: #262626 !important;
      padding-top: 62px !important;
      padding-bottom: 62px !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      > div:has(> svg[data-sentry-component="CameraIcon"])
      svg {
      width: 46px !important;
      height: 46px !important;
      color: #262626 !important;
      border: 2px solid #262626 !important;
      border-radius: 999px !important;
      padding: 8px !important;
      box-sizing: content-box !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      > div:has(> svg[data-sentry-component="CameraIcon"])
      p:first-of-type {
      margin-top: 8px !important;
      color: #262626 !important;
      font-size: 16px !important;
      line-height: 20px !important;
      font-weight: 600 !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      > div:has(> svg[data-sentry-component="CameraIcon"])
      p:last-of-type {
      max-width: 280px !important;
      color: #737373 !important;
      font-size: 13px !important;
      line-height: 18px !important;
    }

    /* 게시물 카드 */
    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img)) {
      padding-bottom: 14px !important;
      background: #FFFFFF !important;
      color: #262626 !important;
      border-bottom: 1px solid #DBDBDB !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img)) > header {
      padding: 10px 12px !important;
      background: #FFFFFF !important;
    }

    /* 스토리 링은 Instagram gradient 유지, 안쪽은 흰색 */
    html.${ACTIVE} #portal-container
      [data-testid="zetagram-story-ring"] > span {
      background: #FFFFFF !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-story-ring"] > span > span {
      background: #EFEFEF !important;
    }

    /* 아이디/표시명 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img)) > header
      > div > span:first-child {
      color: #262626 !important;
      font-weight: 600 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img)) > header
      > div > span:last-child {
      color: #737373 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      button[aria-label="게시물 메뉴"],
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      button[aria-label="게시물 메뉴"] svg {
      color: #262626 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      button[aria-label="게시물 메뉴"]:hover {
      background: #F5F5F5 !important;
      border-radius: 999px !important;
    }

    /* 사진 영역 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      [data-sentry-component="Square"] {
      background: #EFEFEF !important;
    }

    /* 좋아요/댓글/공유 아이콘 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img)) > div:nth-of-type(2) {
      padding: 9px 12px 7px !important;
      gap: 16px !important;
      background: #FFFFFF !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      :is([data-sentry-component="HeartIcon"], button[aria-label="좋아요"] svg),
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      :is([data-sentry-component="CommentIcon"], button[aria-label="댓글"] svg),
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      :is([data-sentry-component="ShareIcon"], button[aria-label="게시물 공유"] svg),
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      :is([data-sentry-component="ShareSheetIcon"], button[aria-label="공유"] svg) {
      color: #262626 !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      button[aria-label="좋아요"]:hover svg,
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img))
      button[aria-label="게시물 공유"]:hover svg {
      color: #737373 !important;
    }

    /* 좋아요/캡션/댓글 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostCard"], [data-testid="zetagram-feed"] article, [data-testid="zetagram-feed"] div:has(> header):has(img)) > div:last-of-type {
      padding-left: 12px !important;
      padding-right: 12px !important;
      gap: 5px !important;
      color: #262626 !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      :is([class*="text-[#F8F9F9]"], .text-white, .text-gray-200) {
      color: #262626 !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-feed"]
      :is([class*="text-[#B79BFF]"], .text-primary-200, .text-primary-300) {
      color: #00376B !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostComments"], [data-testid="zetagram-feed"] article ul, [data-testid="zetagram-feed"] div:has(> header):has(img) ul) {
      color: #262626 !important;
      gap: 4px !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="PostComments"], [data-testid="zetagram-feed"] article ul, [data-testid="zetagram-feed"] div:has(> header):has(img) ul) li.pl-7 {
      padding-left: 18px !important;
      border-left: 2px solid #EFEFEF !important;
      margin-left: 4px !important;
    }

    /* 게시물 메뉴: Instagram 흰 액션 모달 */
    html.${ACTIVE} #portal-container
      [data-testid="zetagram-post-sheet"] > div[aria-hidden="true"] {
      background: rgba(0,0,0,.42) !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-post-sheet"]
      [role="dialog"][aria-label="게시물 메뉴"] {
      width: 270px !important;
      background: #FFFFFF !important;
      color: #262626 !important;
      border: 1px solid #DBDBDB !important;
      border-radius: 12px !important;
      box-shadow: 0 12px 35px rgba(0,0,0,.20) !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-post-sheet"]
      [role="dialog"][aria-label="게시물 메뉴"] button {
      min-height: 48px !important;
      background: #FFFFFF !important;
      border-color: #DBDBDB !important;
      color: #262626 !important;
      font-weight: 400 !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-post-sheet"]
      [role="dialog"][aria-label="게시물 메뉴"] button:first-child,
    html.${ACTIVE} #portal-container
      [data-testid="zetagram-post-sheet"]
      [role="dialog"][aria-label="게시물 메뉴"] button:first-child span {
      color: #ED4956 !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      [data-testid="zetagram-post-sheet"]
      [role="dialog"][aria-label="게시물 메뉴"] button:hover {
      background: #FAFAFA !important;
    }

    /* 새로고침 확인 팝업 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [data-sentry-component="RefreshConfirmContent"]
      ) {
      background: rgba(0,0,0,.48) !important;
      backdrop-filter: blur(1.5px) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [data-sentry-component="RefreshConfirmContent"]
      ) > div {
      width: 340px !important;
      background: #FFFFFF !important;
      color: #262626 !important;
      border: 1px solid #DBDBDB !important;
      border-radius: 14px !important;
      box-shadow: 0 16px 38px rgba(0,0,0,.22) !important;
      padding: 28px 20px 18px !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="RefreshConfirmContent"]
      .title16 {
      color: #262626 !important;
      font-size: 16px !important;
      line-height: 21px !important;
      font-weight: 600 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="RefreshConfirmContent"] p {
      color: #737373 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="RefreshConfirmContent"]
      [data-sentry-component="CheckBox"],
    html.${ACTIVE} #portal-container
      [data-sentry-component="RefreshConfirmContent"]
      [data-sentry-component="CheckBox"] span {
      color: #262626 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="RefreshConfirmContent"]
      [data-sentry-component="CheckBox"] svg {
      color: #A8A8A8 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [data-sentry-component="RefreshConfirmContent"]
      ) > div > div:last-child {
      gap: 8px !important;
      margin-top: 22px !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [data-sentry-component="RefreshConfirmContent"]
      ) > div > div:last-child > button:first-child {
      background: #FFFFFF !important;
      color: #262626 !important;
      border: 1px solid #DBDBDB !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [data-sentry-component="RefreshConfirmContent"]
      ) > div > div:last-child > button:first-child:hover {
      background: #FAFAFA !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [data-sentry-component="RefreshConfirmContent"]
      ) > div > div:last-child > button:last-child {
      background: #0095F6 !important;
      color: #FFFFFF !important;
      border: 1px solid #0095F6 !important;
      box-shadow: none !important;
      font-weight: 600 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [data-sentry-component="RefreshConfirmContent"]
      ) > div > div:last-child > button:last-child:hover {
      background: #1877F2 !important;
      border-color: #1877F2 !important;
    }


    /* 플러그인 대화 삭제 확인 팝업 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [data-sentry-component="PluginDeleteNoticePopupContent"]
      ) {
      background: rgba(0,0,0,.48) !important;
      backdrop-filter: blur(1.5px) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [data-sentry-component="PluginDeleteNoticePopupContent"]
      ) > div {
      width: 343px !important;
      background: #FFFFFF !important;
      color: #262626 !important;
      border: 1px solid #DBDBDB !important;
      border-radius: 14px !important;
      box-shadow: 0 16px 38px rgba(0,0,0,.22) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PluginDeleteNoticePopupContent"] h5 {
      color: #262626 !important;
      font-weight: 600 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PluginDeleteNoticePopupContent"]
      li > span:first-child {
      color: #8E8E8E !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PluginDeleteNoticePopupContent"]
      li > span:last-child {
      color: #525252 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PluginDeleteNoticePopupContent"]
      + div > button:first-child {
      background: #F2F3F5 !important;
      color: #4E5963 !important;
      border: 1px solid #E1E5E9 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PluginDeleteNoticePopupContent"]
      + div > button:first-child:hover {
      background: #ECEFF1 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PluginDeleteNoticePopupContent"]
      + div > button:last-child {
      background: var(--kt-yellow) !important;
      color: var(--kt-user-dialogue) !important;
      border: 1px solid var(--kt-user-line) !important;
      box-shadow: none !important;
      font-weight: 600 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PluginDeleteNoticePopupContent"]
      + div > button:last-child:hover {
      background: var(--kt-yellow-hover) !important;
      border-color: var(--kt-user-line) !important;
    }

    /* Zetagram 토스트도 Instagram식 */
    html.${ACTIVE}:has([data-testid="zetagram-panel"]) #portal-container
      [data-sentry-source-file="ToastItem.tsx"][role="presentation"] {
      background: #262626 !important;
      color: #FFFFFF !important;
      border-radius: 8px !important;
      box-shadow: 0 4px 16px rgba(0,0,0,.18) !important;
    }

    html.${ACTIVE}:has([data-testid="zetagram-panel"]) #portal-container
      [data-sentry-source-file="ToastItem.tsx"][role="presentation"] span {
      color: #FFFFFF !important;
    }


    /* =========================================================
       프로필 선택 카드 가독성 보정
       흰 카드 위에 남아 있던 Zeta 다크용 text-white 계열 제거
    ========================================================= */

    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) {
      color: #26343C !important;
    }

    /* 카드의 주 텍스트 */
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) h1,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) h2,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) h3,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) h4,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) h5,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) strong,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .body1,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .body14,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .body16,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) [class*="text-white"]:not(button):not(svg) {
      color: #26343C !important;
      opacity: 1 !important;
    }

    /* 카드 설명 / 메타데이터 */
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .caption1,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .caption2,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .body12,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) [class*="text-gray-"],
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) [class*="opacity-"] {
      color: #63737C !important;
      opacity: 1 !important;
    }

    /* 선택 버튼 안 글씨는 기존 카카오 노랑 버튼 색 유지 */
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .kt-profile-select-button,
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card) .kt-profile-select-button span {
      color: #191919 !important;
      opacity: 1 !important;
    }

    /* 수정 아이콘 */
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card)
      button[aria-label="Edit chat profile"],
    html.${ACTIVE} :is([data-sentry-component="PlotProfileCard"], .kt-plot-profile-card)
      button[aria-label="Edit chat profile"] svg {
      color: #53636C !important;
      opacity: 1 !important;
    }


    /* =========================================================
       익명 게시판: 흰색 커뮤니티 UI
       카톡 느낌이 아니라 일반 커뮤니티/게시판 계열의
       white + gray + muted navy 톤
    ========================================================= */

    /* ---------- 게시판 전체 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel),
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardPanel"], .kt-board-content),
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="anonymous-board-safe-area"] {
      background: #FFFFFF !important;
      color: #20242A !important;
      color-scheme: light !important;
    }

    /* 다크 테마 잔재 공통 제거 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardPanel"], .kt-board-content) :is(.text-white, .text-gray-50, .text-gray-100, .text-gray-200) {
      color: #20242A !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardPanel"], .kt-board-content) :is([class*="text-white/"], .text-gray-300, .text-gray-400) {
      color: #7B858F !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardPanel"], .kt-board-content) [class*="border-white/"] {
      border-color: #E6E9ED !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardPanel"], .kt-board-content) [class*="bg-white/10"],
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardPanel"], .kt-board-content) [class*="bg-white/15"] {
      background: #F1F3F5 !important;
    }

    /* ---------- 상단 헤더 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(header, .kt-board-header) {
      background: #FFFFFF !important;
      color: #20242A !important;
      border-bottom: 1px solid #E6E9ED !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(header, .kt-board-header) h2 {
      color: #20242A !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(header, .kt-board-header)
      button[aria-label="닫기"],
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(header, .kt-board-header)
      button[aria-label="뒤로"] {
      color: #303841 !important;
      background: transparent !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(header, .kt-board-header)
      button[aria-label="닫기"] svg,
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(header, .kt-board-header)
      button[aria-label="뒤로"] svg {
      color: #303841 !important;
    }

    /* 글쓰기 헤더: 취소 / 등록 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(header, .kt-board-header) nav
      > button:first-child:not([aria-label]) {
      color: #6F7882 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(header, .kt-board-header) nav
      > button:last-child:not([aria-label]) {
      color: #355E7A !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(header, .kt-board-header) nav
      > button:last-child:not([aria-label]):disabled {
      color: #B9C0C7 !important;
    }

    /* ---------- 탭 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardTabs"], [role="tablist"], .kt-board-tabs) {
      background: #FFFFFF !important;
      border-bottom: 1px solid #E6E9ED !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardTabs"], [role="tablist"], .kt-board-tabs)
      [role="tab"] {
      color: #8A939C !important;
      background: transparent !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardTabs"], [role="tablist"], .kt-board-tabs)
      [role="tab"][aria-selected="true"] {
      color: #263746 !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardTabs"], [role="tablist"], .kt-board-tabs)
      [role="tab"][aria-selected="true"]
      > span:last-child {
      background: #486A84 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-tab-unread-dot"],
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-unread-dot"] {
      background: #EF5350 !important;
      box-shadow: none !important;
    }

    /* 새 글 불러오기 10피스 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardTabs"], [role="tablist"], .kt-board-tabs)
      button[aria-label^="새 글 불러오기"] {
      background: #FFFFFF !important;
      color: #66727D !important;
      border: 1px solid #DDE2E7 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardTabs"], [role="tablist"], .kt-board-tabs)
      button[aria-label^="새 글 불러오기"]:hover {
      background: #F7F8FA !important;
      border-color: #CDD4DA !important;
    }

    /* ---------- 목록 / 스크롤 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardList"], [data-testid="board-scroll"]),
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-scroll"],
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-pull-content"] {
      background: #FFFFFF !important;
      color: #20242A !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-scroll"] {
      scrollbar-width: thin !important;
      scrollbar-color: #CDD3D9 transparent !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-scroll"]::-webkit-scrollbar {
      width: 5px !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-scroll"]::-webkit-scrollbar-thumb {
      background: #CDD3D9 !important;
      border-radius: 999px !important;
    }

    /* 당겨서 새 글 보기 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-pull-indicator"] {
      background: #F7F8FA !important;
      color: #7A848E !important;
      border-bottom: 1px solid #ECEFF2 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-pull-spinner"] {
      border-color: #D8DDE2 !important;
      border-top-color: #486A84 !important;
    }

    /* ---------- 빈 게시판 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="EmptyBoard"], .kt-board-empty) {
      background: #FFFFFF !important;
      color: #20242A !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="EmptyBoard"], .kt-board-empty) p:first-of-type {
      color: #39424C !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="EmptyBoard"], .kt-board-empty) p:last-of-type {
      color: #8A949E !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="EmptyBoard"], .kt-board-empty) button {
      background: #486A84 !important;
      color: #FFFFFF !important;
      border: 1px solid #486A84 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="EmptyBoard"], .kt-board-empty) button:hover {
      background: #3E5E75 !important;
      border-color: #3E5E75 !important;
    }

    /* ---------- 글 목록 카드 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardList"], [data-testid="board-scroll"])
      :is([data-sentry-component="PostCard"], .kt-board-post-card) {
      background: #FFFFFF !important;
      color: #20242A !important;
      border-bottom: 1px solid #ECEFF2 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardList"], [data-testid="board-scroll"])
      :is([data-sentry-component="PostCard"], .kt-board-post-card):hover {
      background: #FAFBFC !important;
    }

    /* 익명 아바타 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="AnonymousAvatar"], .kt-board-avatar) {
      background: #EEF1F4 !important;
      color: #89939D !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="AnonymousAvatar"], .kt-board-avatar) svg {
      color: #89939D !important;
    }

    /* 작성자 / 시간 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostCard"], .kt-board-post-card)
      > button > div:first-child
      > span:nth-child(2) {
      color: #65717C !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostCard"], .kt-board-post-card)
      > button > div:first-child
      > span[class*="ml-auto"] {
      color: #A0A7AE !important;
    }

    /* 내가 쓴 글의 작성자 강조색 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostCard"], .kt-board-post-card)
      [class*="text-primary-"] {
      color: #355E7A !important;
    }

    /* 제목 / 미리보기 본문 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostCard"], .kt-board-post-card)
      > button > span[class*="font-semibold"] {
      color: #20242A !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostCard"], .kt-board-post-card)
      > button > p {
      color: #6F7983 !important;
    }

    /* 좋아요 / 댓글 수 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostStats"], .kt-board-stats),
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostStats"], .kt-board-stats)
      :is([data-sentry-component="Stat"], .kt-board-stat) {
      color: #8A949D !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostStats"], .kt-board-stats) svg {
      color: #8A949D !important;
    }

    /* ---------- 투표 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PollOptions"], .kt-board-poll) > button,
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PollOptions"], .kt-board-poll) > div {
      background: #FFFFFF !important;
      color: #303840 !important;
      border-color: #DDE2E7 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PollOptions"], .kt-board-poll) > button:hover {
      background: #F7F9FB !important;
      border-color: #C9D2D9 !important;
    }

    /* 결과 게이지 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PollOptions"], .kt-board-poll)
      span[class*="bg-primary-"] {
      background: #E8F0F5 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PollOptions"], .kt-board-poll)
      > div[class*="border-primary-"] {
      border-color: #5B7A91 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PollOptions"], .kt-board-poll)
      span[class*="text-primary-"] {
      color: #355E7A !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PollOptions"], .kt-board-poll)
      + div > span:first-child {
      color: #9099A2 !important;
    }

    /* ---------- 글쓰기 플로팅 버튼 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="글쓰기"] {
      background: #486A84 !important;
      color: #FFFFFF !important;
      border: 1px solid #486A84 !important;
      box-shadow: 0 5px 16px rgba(44,69,87,.22) !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="글쓰기"]:hover {
      background: #3E5E75 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="글쓰기"] svg {
      color: #FFFFFF !important;
    }

    /* ---------- 게시글 상세 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-block"] {
      background: #FFFFFF !important;
      color: #20242A !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-block"] h3 {
      color: #20242A !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-block"] > p {
      color: #3F4851 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-block"]
      > div:first-child > span:nth-child(2) {
      color: #65717C !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-block"]
      > div:first-child > span[class*="ml-auto"] {
      color: #A0A7AE !important;
    }

    /* 글 / 댓글 사이 구분띠 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-block"] + div {
      background: #F4F6F8 !important;
      border-top: 1px solid #ECEFF2 !important;
      border-bottom: 1px solid #ECEFF2 !important;
    }

    /* ---------- 댓글 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-comments-block"] {
      background: #FFFFFF !important;
      color: #20242A !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-comments-block"] > p:first-child {
      color: #313A43 !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentList"], [data-testid="board-comments-block"] ul) > li {
      background: #FFFFFF !important;
      border-bottom: 1px solid #EEF1F3 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentList"], [data-testid="board-comments-block"] ul)
      > li > div > div:first-child {
      color: #929BA4 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentList"], [data-testid="board-comments-block"] ul)
      > li > div > div:first-child > span:first-child {
      color: #56636E !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentList"], [data-testid="board-comments-block"] ul)
      > li > div > div:first-child button {
      color: #7A8791 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentList"], [data-testid="board-comments-block"] ul)
      > li > div > p {
      color: #343D45 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentList"], [data-testid="board-comments-block"] ul)
      [class*="text-primary-"] {
      color: #355E7A !important;
    }

    /* 상세 하단 입력 바 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is(:is([data-sentry-component="BoardPanel"], .kt-board-content)
      > [data-testid="anonymous-board-safe-area"]
      > div:last-of-type, .kt-board-footer) {
      border-top-color: #E5E9ED !important;
      background: #FFFFFF !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"] {
      color: #77838D !important;
      background: transparent !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="true"] {
      color: #E0525C !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"] svg {
      color: currentColor !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentComposer"], .kt-board-composer) {
      background: #F1F3F5 !important;
      border: 1px solid #E1E5E8 !important;
      color: #20242A !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentComposer"], .kt-board-composer)
      textarea {
      color: #28313A !important;
      caret-color: #486A84 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentComposer"], .kt-board-composer)
      textarea::placeholder {
      color: #9AA2AA !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentComposer"], .kt-board-composer)
      button[aria-label="등록"] {
      color: #486A84 !important;
      background: transparent !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentComposer"], .kt-board-composer)
      button[aria-label="등록"] svg {
      color: #486A84 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentComposer"], .kt-board-composer)
      button[aria-label="등록"]:disabled svg {
      color: #B8C0C7 !important;
    }

    /* ---------- 글쓰기 ---------- */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      input[aria-label="제목"],
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      textarea[aria-label="내용을 입력하세요"] {
      background: #FFFFFF !important;
      color: #20242A !important;
      border-color: #E5E9ED !important;
      caret-color: #486A84 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      input[aria-label="제목"]::placeholder,
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      textarea[aria-label="내용을 입력하세요"]::placeholder {
      color: #A0A8B0 !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      textarea[aria-label="내용을 입력하세요"] + span {
      color: #9AA2AA !important;
    }

    /* 작성자 선택 영역 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      div:has(> [role="radiogroup"][aria-label="작성자"]) {
      border-top-color: #E5E9ED !important;
      background: #FFFFFF !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      div:has(> [role="radiogroup"][aria-label="작성자"])
      > span:first-child {
      color: #7D8790 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [role="radiogroup"][aria-label="작성자"]
      button[role="radio"] {
      border: 1px solid #DDE2E6 !important;
      background: #F2F4F6 !important;
      color: #626E78 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [role="radiogroup"][aria-label="작성자"]
      button[role="radio"][aria-checked="true"] {
      background: #486A84 !important;
      color: #FFFFFF !important;
      border-color: #486A84 !important;
    }

    /* 이름 지정 시 나타나는 추가 입력칸도 흰 커뮤 톤 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardPanel"], .kt-board-content)
      input:not([aria-label="제목"]) {
      background: #FFFFFF !important;
      color: #20242A !important;
      border-color: #DDE2E7 !important;
      caret-color: #486A84 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardPanel"], .kt-board-content)
      input:not([aria-label="제목"])::placeholder {
      color: #A0A8B0 !important;
    }

    /* ---------- 10피스 새 글 확인 팝업 ---------- */
    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [aria-label="이번 게시판에서는 다시 묻지 않기"]
      ) {
      background: rgba(25,31,36,.38) !important;
      backdrop-filter: blur(1.5px) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [aria-label="이번 게시판에서는 다시 묻지 않기"]
      )
      > div[class*="absolute"] {
      background: #FFFFFF !important;
      color: #20242A !important;
      border: 1px solid #E1E5E9 !important;
      border-radius: 12px !important;
      box-shadow: 0 14px 38px rgba(28,38,46,.18) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PurchasePopupContent"]
      .title16 {
      color: #20242A !important;
      font-weight: 700 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PurchasePopupContent"]
      p {
      color: #7A858F !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PurchasePopupContent"]
      [data-sentry-component="CheckBox"] span {
      color: #4F5A64 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PurchasePopupContent"]
      [data-sentry-component="CheckBox"] svg {
      color: #8B969F !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [aria-label="이번 게시판에서는 다시 묻지 않기"]
      )
      > div[class*="absolute"] > div:last-child
      > button:first-child {
      background: #F1F3F5 !important;
      color: #4E5963 !important;
      border: 1px solid #E1E5E9 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [aria-label="이번 게시판에서는 다시 묻지 않기"]
      )
      > div[class*="absolute"] > div:last-child
      > button:last-child {
      background: #486A84 !important;
      color: #FFFFFF !important;
      border: 1px solid #486A84 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(
        [aria-label="이번 게시판에서는 다시 묻지 않기"]
      )
      > div[class*="absolute"] > div:last-child
      > button:last-child:hover {
      background: #3E5E75 !important;
    }


    /* =========================================================
       익명 게시판 공감 하트 상태 복구
       false = 회색 빈 하트 / true = 빨간 꽉 찬 하트
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"] {
      appearance: none !important;
      -webkit-appearance: none !important;
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
      cursor: pointer !important;
      pointer-events: auto !important;
      color: #7B8791 !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="false"],
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="false"] svg {
      color: #7B8791 !important;
      fill: none !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="false"] svg path {
      fill: none !important;
      stroke: currentColor !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="true"],
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="true"] svg {
      color: #F04452 !important;
      fill: #F04452 !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="true"] svg path {
      color: #F04452 !important;
      fill: currentColor !important;
      stroke: none !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"]:hover {
      color: #5F6B75 !important;
      background: #F3F5F7 !important;
      border-radius: 999px !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="true"]:hover {
      color: #E73545 !important;
      background: #FFF1F3 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"]:active {
      transform: scale(.90) !important;
    }


    /* =========================================================
       익명 게시판: 내가 쓴 글 배경 강조
       작성자명에 Zeta의 primary 색이 붙는 내 글만 연회색 처리
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardList"], [data-testid="board-scroll"])
      :is([data-sentry-component="PostCard"], .kt-board-post-card):has(
        > button > div:first-child > .caption1[class*="text-primary-"]
      ) {
      background: #F5F6F7 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardList"], [data-testid="board-scroll"])
      :is([data-sentry-component="PostCard"], .kt-board-post-card):has(
        > button > div:first-child > .caption1[class*="text-primary-"]
      ):hover {
      background: #EEF1F3 !important;
    }

    /* 내 글 작성자명도 배경 위에서 조금 더 선명하게 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="BoardList"], [data-testid="board-scroll"])
      :is([data-sentry-component="PostCard"], .kt-board-post-card)
      > button > div:first-child > .caption1[class*="text-primary-"] {
      color: #355E7A !important;
      font-weight: 700 !important;
    }


    /* =========================================================
       익명 게시판 공감 버튼 재수정
       제타 원본이 SVG path를 교체하는 방식을 그대로 보존.
       테마는 색/클릭영역만 담당한다.
    ========================================================= */

    /* 하단 공감+댓글 바 자체를 클릭 가능한 최상단 레이어로 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      div:has(> button[aria-label="공감"]):has(
        :is([data-sentry-component="CommentComposer"], .kt-board-composer)
      ) {
      position: relative !important;
      z-index: 20 !important;
      background: #FFFFFF !important;
    }

    /* 공감 버튼 클릭 영역 보장 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"] {
      position: relative !important;
      z-index: 3 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      flex: 0 0 36px !important;
      width: 36px !important;
      height: 36px !important;
      padding: 6px !important;
      margin: 0 !important;
      appearance: auto !important;
      -webkit-appearance: auto !important;
      pointer-events: auto !important;
      touch-action: manipulation !important;
      cursor: pointer !important;
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
      opacity: 1 !important;
      transform: none !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"] svg {
      position: relative !important;
      z-index: 1 !important;
      width: 20px !important;
      height: 20px !important;
      pointer-events: none !important;
      opacity: 1 !important;
    }

    /*
      중요:
      이전 v3.39의 aria-pressed 기준 fill/stroke 강제값을
      실제 SVG path 속성 기준으로 다시 덮는다.
      - 빈 하트 path: fill 속성 없음 + stroke 속성 있음
      - 채운 하트 path: fill="currentColor"
    */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"] svg path[stroke] {
      fill: none !important;
      stroke: currentColor !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"] svg path[fill="currentColor"] {
      fill: currentColor !important;
      stroke: none !important;
    }

    /* 기본: 회색 빈 하트 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"] {
      color: #7B8791 !important;
    }

    /* 제타가 눌림 상태로 바꾼 모든 신호를 인정 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="true"],
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"].text-error-light,
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"]:has(svg path[fill="currentColor"]) {
      color: #F04452 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"]:hover {
      background: #F3F5F7 !important;
      border-radius: 999px !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"][aria-pressed="true"]:hover,
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"].text-error-light:hover,
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      button[aria-label="공감"]:has(svg path[fill="currentColor"]):hover {
      background: #FFF1F3 !important;
      color: #E73545 !important;
    }

    /* 댓글 입력 폼이 하트 위를 덮지 않도록 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="CommentComposer"], .kt-board-composer) {
      position: relative !important;
      z-index: 1 !important;
    }


    /* =========================================================
       익명 게시판 공감 표시/클릭 보정
       PostStats의 "내가 공감함" 상태는 반드시 빨간 하트.
       상세 화면의 통계 하트도 실제 하단 공감 버튼으로 연결.
    ========================================================= */

    /* 일반 통계 하트 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostStats"], .kt-board-stats)
      :is([data-sentry-component="Stat"], .kt-board-stat)[aria-label^="공감"] {
      color: #8A949D !important;
      opacity: 1 !important;
    }

    /* 공감 완료 상태: 기존 회색 !important보다 뒤에서 강제 우선 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostStats"], .kt-board-stats)
      :is([data-sentry-component="Stat"], .kt-board-stat)[aria-label*="내가 공감함"] {
      color: #F04452 !important;
      font-weight: 700 !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostStats"], .kt-board-stats)
      :is([data-sentry-component="Stat"], .kt-board-stat)[aria-label*="내가 공감함"] svg {
      color: #F04452 !important;
      fill: none !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      :is([data-sentry-component="PostStats"], .kt-board-stats)
      :is([data-sentry-component="Stat"], .kt-board-stat)[aria-label*="내가 공감함"] svg path[fill="currentColor"] {
      color: #F04452 !important;
      fill: currentColor !important;
      stroke: none !important;
    }

    /* 상세 페이지의 상단 공감 통계도 클릭 가능한 것처럼 표시 */
    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-block"]
      :is([data-sentry-component="PostStats"], .kt-board-stats)
      :is([data-sentry-component="Stat"], .kt-board-stat)[aria-label^="공감"] {
      cursor: pointer !important;
      user-select: none !important;
      border-radius: 6px !important;
      padding: 3px 5px !important;
      margin: -3px -5px !important;
      transition: background-color .12s ease, color .12s ease !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-block"]
      :is([data-sentry-component="PostStats"], .kt-board-stats)
      :is([data-sentry-component="Stat"], .kt-board-stat)[aria-label^="공감"]:hover {
      background: #F2F4F6 !important;
    }

    html.${ACTIVE} #portal-container
      :is([role="dialog"][aria-label="익명 게시판"], .kt-board-panel)
      [data-testid="board-post-block"]
      :is([data-sentry-component="PostStats"], .kt-board-stats)
      :is([data-sentry-component="Stat"], .kt-board-stat)[aria-label*="내가 공감함"]:hover {
      background: #FFF0F2 !important;
    }


    /* =========================================================
       신형 대화 프로필 편집 페이지
       /chat-profile/edit/...
    ========================================================= */

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"],
    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"] form {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"]
      [data-sentry-source-file="ChatProfilePreview.tsx"] .title18 {
      color: #202124 !important;
      opacity: 1 !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"]
      [data-sentry-source-file="ChatProfilePreview.tsx"]
      div.absolute.right-0.bottom-0 {
      background: var(--kt-yellow) !important;
      color: #3B3514 !important;
      border: 2px solid #FFFFFF !important;
      box-shadow: 0 1px 3px rgba(0,0,0,.12) !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"]
      [data-sentry-source-file="ChatProfilePreview.tsx"]
      div.absolute.right-0.bottom-0 svg {
      color: #3B3514 !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"]
      [data-sentry-component="EditFormSectionContainer"]
      > div[data-sentry-source-file="ChatProfileSetDefaultField.tsx"] {
      background: #F5F7F8 !important;
      color: #26343C !important;
      border: 1px solid #E3E8EB !important;
      box-shadow: none !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"] .body14 {
      color: #26343C !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"] .body12 {
      color: #7B888F !important;
      opacity: 1 !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"]
      button > div[class*="h-5"][class*="w-9"] {
      background: #CDD4D8 !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"]
      button > div[class*="bg-primary-"] {
      background: var(--kt-yellow) !important;
    }

    html.kt-profile-edit-active
      [data-sentry-component="ChatProfileForm"]
      [data-sentry-source-file="ChatProfileSetDefaultField.tsx"]
      button > div > div {
      background: #FFFFFF !important;
      box-shadow: 0 1px 3px rgba(45,55,61,.20) !important;
    }


    /* =========================================================
       채팅 프로필 이미지 / 캐릭터 설명 팝업
       접힌 상태와 더보기 상태 공통
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-component="CharacterImageCarousel"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.28) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-component="CharacterImageCarousel"]
      ) > div[class*="bg-gray-main"] {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
      box-shadow: 0 0 28px rgba(38,52,61,.16) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterImageCarousel"] {
      background: #FFFFFF !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterImageCarousel"]
      [data-sentry-component="ZoomableContainer"] {
      background: #FFFFFF !important;
    }

    /* 사진 위 프로필 정보 레이어 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterImageCarousel"]
      + div[aria-hidden] {
      background: rgba(255,255,255,.94) !important;
      color: var(--kt-text) !important;
      backdrop-filter: blur(8px) !important;
    }

    /* 상단 닫기 / 이름 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterImageCarousel"]
      + div[aria-hidden] > div:first-child {
      background: rgba(255,255,255,.96) !important;
      border-bottom: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterImageCarousel"]
      + div[aria-hidden] > div:first-child h3,
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterImageCarousel"]
      + div[aria-hidden] > div:first-child button,
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterImageCarousel"]
      + div[aria-hidden] > div:first-child svg {
      color: #202124 !important;
    }

    /* 설명 본문 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] {
      background: transparent !important;
      color: #394A54 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"]
      [data-sentry-component="HeaderBottomMasked"] {
      mask: none !important;
      -webkit-mask: none !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"]
      .body1,
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] p,
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] li,
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] li > span[aria-hidden="true"] {
      color: #53636C !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] h1,
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] h2,
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] h3,
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] strong {
      color: #26343C !important;
    }

    /* 흰 설명창에서 원본 text-white/60 기울임 문구 대비 보정 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] em,
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] i {
      color: #3F4D56 !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] blockquote > div:first-child {
      background: #C7D0D5 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] hr {
      border-color: #DDE4E8 !important;
    }

    /* 접힌 상태의 더보기 버튼 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] button {
      background: var(--kt-yellow) !important;
      color: #3B3514 !important;
      border: 1px solid #E2CC00 !important;
      border-radius: 999px !important;
      padding: 5px 10px !important;
      text-decoration: none !important;
      box-shadow: 0 1px 3px rgba(91,82,16,.14) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"] button:hover {
      background: var(--kt-yellow-hover) !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="CharacterDescription"]
      div[class*="overflow-y-auto"] {
      scrollbar-width: thin !important;
      scrollbar-color: rgba(70,88,99,.22) transparent !important;
    }


    /* =========================================================
       대화 캡처 선택 / 미리보기
    ========================================================= */

    /* 선택 화면 상단바 */
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])),
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) > header,
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) nav {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-color: var(--kt-line) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) {
      border-bottom: 1px solid var(--kt-line) !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.06) !important;
    }

    /* Zeta 원본 헤더가 text-white를 쓰므로 제목/선택 해제까지 전부 밝은 헤더용 색으로 고정 */
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) h1,
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) h2,
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) h3,
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) h4,
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) button,
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) span,
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) svg,
    html.${ACTIVE} :is([data-sentry-component="CaptureModeHeader"], header:has(:is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), .scene-web #zeta div.absolute.inset-x-0.top-0:has([data-testid="capture-mode-header-back"])) [class*="text-white"] {
      color: #26343C !important;
    }

    /*
       모든 메시지 위에 CaptureSelector 버튼이 하나씩 덮여 있다.
       기본 상태에 노란 배경을 주면 캡처 모드에 들어간 순간 화면 전체가 노랗게 보이므로
       평상시 선택 레이어는 완전 투명하게 둔다.
    */
    html.${ACTIVE} [data-sentry-component="ChatMessageCaptureSelector"] {
      background: transparent !important;
      border-color: transparent !important;
      outline: none !important;
      box-shadow: none !important;
    }

    /* 마우스를 올린 후보만 아주 약하게 표시 */
    html.${ACTIVE} [data-sentry-component="ChatMessageCaptureSelector"]:hover {
      background: rgba(254,229,0,.055) !important;
    }

    /*
       선택 상태는 Zeta가 붙이는 상태값/primary 클래스를 따라가서 그때만 카카오 노랑으로 표시.
       (상태 구현이 바뀌어도 흔한 aria/data-state/class 형태를 모두 대응)
    */
    html.${ACTIVE} [data-sentry-component="ChatMessageCaptureSelector"][aria-pressed="true"],
    html.${ACTIVE} [data-sentry-component="ChatMessageCaptureSelector"][aria-selected="true"],
    html.${ACTIVE} [data-sentry-component="ChatMessageCaptureSelector"][data-state="selected"],
    html.${ACTIVE} [data-sentry-component="ChatMessageCaptureSelector"][data-selected="true"],
    html.${ACTIVE} [data-sentry-component="ChatMessageCaptureSelector"][class*="bg-primary-"],
    html.${ACTIVE} [data-sentry-component="ChatMessageCaptureSelector"][class*="border-primary-"] {
      background: rgba(254,229,0,.10) !important;
      border-color: #D9C300 !important;
      box-shadow: inset 0 0 0 1px rgba(217,195,0,.24) !important;
    }

    /* 선택 상태가 버튼의 부모(메시지 컨테이너)에 붙는 버전도 대응 */
    html.${ACTIVE} [data-sentry-component="BodyView"]:has(
      [data-sentry-component="ChatMessageCaptureSelector"][aria-pressed="true"]
    ),
    html.${ACTIVE} [data-sentry-component="BodyView"]:has(
      [data-sentry-component="ChatMessageCaptureSelector"][aria-selected="true"]
    ),
    html.${ACTIVE} [data-sentry-component="BodyView"]:has(
      [data-sentry-component="ChatMessageCaptureSelector"][data-state="selected"]
    ),
    html.${ACTIVE} [data-sentry-component="BodyView"]:has(
      [data-sentry-component="ChatMessageCaptureSelector"][data-selected="true"]
    ) {
      box-shadow: inset 0 0 0 1px rgba(217,195,0,.24) !important;
      background: rgba(254,229,0,.06) !important;
    }

    /* 선택 완료 하단바 */
    html.${ACTIVE} :is([data-sentry-component="CaptureModeBottom"], .scene-web #zeta:not(:has([data-testid="delete-mode-header-back"])) [data-testid="chat-bottom-dock"] > div.flex.bg-gray-main.px-4[class~="py-[14px]"]:has(> button.w-full)) {
      background: rgba(255,255,255,.97) !important;
      border-top: 1px solid var(--kt-line) !important;
      box-shadow: 0 -4px 12px rgba(45,61,71,.08) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CaptureModeBottom"], .scene-web #zeta:not(:has([data-testid="delete-mode-header-back"])) [data-testid="chat-bottom-dock"] > div.flex.bg-gray-main.px-4[class~="py-[14px]"]:has(> button.w-full)) > button:not(:disabled) {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      border: 1px solid #DFC900 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CaptureModeBottom"], .scene-web #zeta:not(:has([data-testid="delete-mode-header-back"])) [data-testid="chat-bottom-dock"] > div.flex.bg-gray-main.px-4[class~="py-[14px]"]:has(> button.w-full)) > button:not(:disabled):hover {
      background: var(--kt-yellow-hover) !important;
    }

    /* 완성된 캡처 미리보기 */
    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"])) {
      background: var(--kt-chat) !important;
      color: var(--kt-text) !important;
      color-scheme: light !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"])) > :is(header, div:has(> header), div.flex.flex-row.justify-between:has(h3):has(button)) {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-bottom: 1px solid var(--kt-line) !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.06) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"])) > :is(header, div:has(> header), div.flex.flex-row.justify-between:has(h3):has(button)) h3,
    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"])) > :is(header, div:has(> header), div.flex.flex-row.justify-between:has(h3):has(button)) button,
    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"])) > :is(header, div:has(> header), div.flex.flex-row.justify-between:has(h3):has(button)) svg {
      color: #26343C !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"]))
      > div[class*="overflow-y-auto"] {
      background: var(--kt-chat) !important;
      scrollbar-width: thin !important;
      scrollbar-color: rgba(70,88,99,.22) transparent !important;
    }

    /* 캡처 페이지 사이에 래퍼가 추가되어도 저장 대상 배경에 직접 적용한다. */
    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"])) [data-capture-page="true"],
    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"]))
      > div[class*="overflow-y-auto"] > div
      > div[class*="bg-gray-main"] {
      background: var(--kt-chat) !important;
      color: var(--kt-chat-text) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"]))
      > div:last-child:not([class*="overflow-y-auto"]) {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-top: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="CapturePreview"], .scene-web div.absolute.inset-0:has([data-capture-page="true"]))
      > div:last-child:not([class*="overflow-y-auto"]) > span {
      color: var(--kt-text) !important;
    }


    /* =========================================================
       대화 삭제 선택 UI를 대화 캡처 선택 UI와 통일
    ========================================================= */

    /* 삭제 선택 상단바 = 캡처 선택 상단바 */
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))),
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) > header,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) nav {
      background: #FFFFFF !important;
      color: var(--kt-text) !important;
      border-color: var(--kt-line) !important;
      backdrop-filter: none !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) {
      border-bottom: 1px solid var(--kt-line) !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.06) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) h1,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) h2,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) h3,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) h4,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) button,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) span,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) svg,
    html.${ACTIVE} :is([data-sentry-component="DeleteModeHeader"], :is(header:has([data-testid="delete-mode-header-clear"]), .scene-web div.absolute.inset-x-0.top-0:has([data-testid="delete-mode-header-back"]))) [class*="text-white"] {
      color: #26343C !important;
    }

    /* 기본 삭제 선택 레이어 = 캡처처럼 완전 투명 */
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] {
      background: transparent !important;
      border-color: transparent !important;
      outline: none !important;
      box-shadow: none !important;
    }

    /* hover도 캡처와 동일 */
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"]:hover,
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"]:hover {
      background: rgba(254,229,0,.055) !important;
    }

    /* 선택 상태 = 캡처 선택 상태와 동일 */
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][aria-pressed="true"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][aria-pressed="true"],
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][aria-selected="true"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][aria-selected="true"],
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][data-state="selected"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][data-state="selected"],
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][data-selected="true"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][data-selected="true"],
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][class*="bg-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][class*="bg-primary-"],
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][class*="border-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"][class*="border-primary-"] {
      background: rgba(254,229,0,.10) !important;
      border-color: #D9C300 !important;
      outline: none !important;
      box-shadow: inset 0 0 0 1px rgba(217,195,0,.24) !important;
    }

    /* 선택선/아이콘 내부에 남는 Zeta 기본 보라색도 캡처 톤으로 제거 */
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="border-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="border-primary-"] {
      border-color: #D9C300 !important;
    }

    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="ring-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="ring-primary-"],
    html.${ACTIVE}.kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="outline-primary-"],
    html.${ACTIVE} .kt-delete-mode-screen [data-sentry-component="ChatMessageDeleteSelector"] [class*="outline-primary-"] {
      --tw-ring-color: rgba(217,195,0,.24) !important;
      outline-color: #D9C300 !important;
      box-shadow: none !important;
    }

     /* =========================================================
       마지막 메시지 컨트롤 4버튼 + 메시지 액션 바텀시트
       제타그램은 건드리지 않고 채팅 화면에만 적용
    ========================================================= */

    /* 신고 / 수정 / 요청 재생성 / 답변 재생성: 한 톤으로 통일 */
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Report message"],
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Edit message"],
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Regenerate with a request"],
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Regenerate answers"] {
      background: #EEF1F3 !important;
      color: #53636C !important;
      border: 1px solid #DDE4E8 !important;
      box-shadow: 0 1px 3px rgba(45,61,71,.08) !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Report message"]:hover:not(:disabled),
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Edit message"]:hover:not(:disabled),
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Regenerate with a request"]:hover:not(:disabled),
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Regenerate answers"]:hover:not(:disabled) {
      background: #E4EAED !important;
      border-color: #D4DDE2 !important;
    }

    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Report message"] svg,
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Edit message"] svg,
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Regenerate with a request"] svg,
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button[aria-label="Regenerate answers"] svg {
      color: #53636C !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button:disabled {
      background: #E7EAEC !important;
      color: #A4ADB2 !important;
      border-color: #DEE3E6 !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"]
      button:disabled svg {
      color: #A4ADB2 !important;
    }

    /* 메시지 길게누르기/메뉴 바텀시트 (책갈피 설정/해제 공통) */
    html.${ACTIVE} #portal-container .kt-message-actions-backdrop {
      background: rgba(43,57,66,.34) !important;
      backdrop-filter: blur(7px) !important;
    }

    /* 바깥 시트: 기존 카카오톡 테마의 흰 배경 */
    html.${ACTIVE} #portal-container .kt-message-actions-sheet {
      background: #FFFFFF !important;
      color: #26343C !important;
      border-top: 1px solid #DDE4E8 !important;
      box-shadow: 0 -10px 30px rgba(38,52,61,.18) !important;
      color-scheme: light !important;
    }

    /* 위쪽 드래그 손잡이는 SVG가 아닌 일반 막대일 수도 있다. */
    html.${ACTIVE} #portal-container .kt-message-actions-sheet > div:first-child svg {
      color: #AAB4BA !important;
    }
    /* 어두운 제타 기본색으로 남던 메뉴 그룹/행의 배경 */
    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      :is(div,section,ul)[class*="bg-gray-sub"],
    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      :is(div,section,ul)[class*="bg-gray-main"] {
      background: #F6F8F9 !important;
      color: #26343C !important;
    }

    /* 기본 메뉴 버튼은 Sentry 속성이 제거된 버전에서도 적용 */
    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      button:not(#zeta-full-chat-export-button) {
      background: #F6F8F9 !important;
      color: #34434C !important;
      border-color: #E2E7EA !important;
      box-shadow: none !important;
    }

    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      button:not(#zeta-full-chat-export-button):is(:hover,:active):not(:disabled) {
      background: #EEF2F4 !important;
    }

    /* 진한 글씨/아이콘: 기존 .text-white 유틸리티까지 덮는다. */
    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      button:not(#zeta-full-chat-export-button) :is(div,span,p,svg) {
      color: inherit !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      button:not(#zeta-full-chat-export-button):disabled {
      color: #A5AEB3 !important;
      background: #F1F3F4 !important;
    }

    /* 그룹 내부 구분선 */
    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      :is([class*="border-white/"],[class*="border-gray"],[class*="divide-white/"]) {
      border-color: #E2E7EA !important;
    }

    /* 삭제만 경고색. 별도 내보내기 버튼의 카카오 노랑은 유지한다. */
    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      button.kt-message-action-danger {
      color: #b66c70 !important;
      background: #F6F8F9 !important;
    }
    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      button.kt-message-action-danger :is(div,span,p,svg) {
      color: #b66c70 !important;
    }
    html.${ACTIVE} #portal-container .kt-message-actions-sheet
      button.kt-message-action-danger:is(:hover,:active):not(:disabled) {
      background: #f5eded !important;
    }

    /* =========================================================
       대화방 안의 대화 프로필 편집 모달
       ChatProfileEditForm.tsx / portal-container Modal.tsx
    ========================================================= */

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-component="ChatProfileEditForm"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.28) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-component="ChatProfileEditForm"]
      ) > div[class*="bg-gray-main"]:not([role="presentation"]) {
      background: #FFFFFF !important;
      color: #202124 !important;
      box-shadow: 0 10px 32px rgba(32,42,48,.16) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-component="ChatProfileEditForm"]
      ) > div[class*="bg-gray-main"]:not([role="presentation"]) > div:first-child {
      background: #FFFFFF !important;
      color: #202124 !important;
      border-bottom-color: #E7EAEC !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-component="ChatProfileEditForm"]
      ) > div[class*="bg-gray-main"]:not([role="presentation"]) > div:first-child h3,
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-component="ChatProfileEditForm"]
      ) > div[class*="bg-gray-main"]:not([role="presentation"]) > div:first-child button,
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-component="ChatProfileEditForm"]
      ) > div[class*="bg-gray-main"]:not([role="presentation"]) > div:first-child svg {
      color: #26343C !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"],
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"] > div {
      background: #FFFFFF !important;
      color: #202124 !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      [data-sentry-component="Preview"] .title18,
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      [data-sentry-component="FormSection"] :is(.heading3,.body16) {
      color: #2B3439 !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      [data-sentry-component="FormSection"] :is(.body12,[class~="text-white/50"]),
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      [data-sentry-component="TextareaField"] :is(.caption12,.text-primary-300) {
      color: #77848A !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      label[data-sentry-component="Input"] {
      background: #F5F6F7 !important;
      color: #202124 !important;
      border-color: #DFE4E7 !important;
      box-shadow: none !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      label[data-sentry-component="Input"]:focus-within,
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      textarea[data-sentry-component="Textarea"]:focus {
      background: #FFFFFF !important;
      border-color: #C7CED2 !important;
      box-shadow: 0 0 0 3px rgba(254,229,0,.20) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      input[data-sentry-component="Input"],
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      textarea[data-sentry-component="Textarea"] {
      background: #F5F6F7 !important;
      color: #202124 !important;
      caret-color: #4A4A4A !important;
      border-color: #DFE4E7 !important;
      box-shadow: none !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      :is(input,textarea)::placeholder {
      color: #9AA2A6 !important;
      opacity: 1 !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      [data-sentry-component="Preview"] div[class*="bg-primary-400"] {
      background: var(--kt-yellow) !important;
      color: #303030 !important;
      border: 2px solid #FFFFFF !important;
      box-shadow: 0 1px 3px rgba(0,0,0,.12) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      [data-sentry-component="Preview"] div[class*="bg-primary-400"] svg {
      color: #303030 !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      .kt-profile-edit-submit,
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      > button[data-sentry-component="Button"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
      box-shadow: none !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      .kt-profile-edit-submit:hover:not(:disabled),
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      .kt-profile-edit-submit:active:not(:disabled),
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      > button[data-sentry-component="Button"]:hover:not(:disabled),
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      > button[data-sentry-component="Button"]:active:not(:disabled) {
      background: var(--kt-yellow-hover) !important;
    }

    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      .kt-profile-edit-submit:disabled,
    html:is(.${ACTIVE}, .${PROFILE_EDIT_ACTIVE}) #portal-container
      [data-sentry-component="ChatProfileEditForm"]
      > button[data-sentry-component="Button"]:disabled {
      background: #E7EAEC !important;
      color: #A0A8AC !important;
    }


    /* =========================================================
       피스 충전 / 결제 바텀시트
       PiecePurchaseBottomSheet.tsx
    ========================================================= */

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"]
      ) > [role="presentation"] {
      background: rgba(43,57,66,.28) !important;
      backdrop-filter: blur(6px) !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"]
      ) > div[class*="bg-gray-sub1"] {
      background: #FFFFFF !important;
      color: #202124 !important;
      box-shadow: 0 -8px 24px rgba(39,55,64,.12) !important;
    }

    /* 위쪽 드래그 손잡이 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"]
      ) > div[class*="bg-gray-sub1"] > div:first-child svg {
      color: #CBD3D8 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"],
    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"] > div {
      background: transparent !important;
      color: #202124 !important;
    }

    /* 어두운 배경을 전제로 한 흰 계열 글자를 밝은 시트용으로 낮춘다 */
    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"] [class*="text-white"],
    html.${ACTIVE} #portal-container
      [data-sentry-component="PieceChargeItemList"] [class*="text-white"],
    html.${ACTIVE} #portal-container
      [data-sentry-component="PieceChargeItem"] [class*="text-white"] {
      color: #53636C !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"] :is(span,div,p,li,h1,h2,h3,h4) {
      color: inherit;
    }

    /* 구분선 */
    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"] [class*="border-white"],
    html.${ACTIVE} #portal-container
      [data-sentry-component="PieceChargeItem"] {
      border-color: #E7EAEC !important;
    }

    /* 금액 버튼 */
    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"] button[class*="bg-primary-400"],
    html.${ACTIVE} #portal-container
      [data-sentry-component="PieceChargeItem"] button[class*="bg-primary-400"] {
      background: var(--kt-yellow) !important;
      color: #191919 !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"] button[class*="bg-primary-400"]:hover,
    html.${ACTIVE} #portal-container
      [data-sentry-component="PieceChargeItem"] button[class*="bg-primary-400"]:hover {
      background: var(--kt-yellow-hover) !important;
    }

    /* 결제 안내 문구 */
    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"] [class*="text-white/50"],
    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"] [class*="text-gray-"] {
      color: #6B7A82 !important;
    }



    /* 목록 줄이 시트 끝에 붙어 보이지 않게 안쪽 여백을 준다 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="PieceChargeItem"] {
      padding-left: 14px !important;
      padding-right: 14px !important;
      border-radius: 12px !important;
      background: #F7F9FA !important;
      border-bottom-color: transparent !important;
      margin-bottom: 6px !important;
    }

    html.${ACTIVE} #portal-container
      [data-sentry-component="PieceChargeItem"]:hover {
      background: #EFF3F5 !important;
    }

    /* 금액 버튼이 줄 끝에 닿지 않게 살짝 띄운다 */
    html.${ACTIVE} #portal-container
      [data-sentry-component="PieceChargeItem"] button[class*="bg-primary-400"] {
      margin-left: 8px !important;
      padding-left: 12px !important;
      padding-right: 12px !important;
      border-radius: 9px !important;
    }

    /* 스크롤 막대도 밝은 시트에 맞춘다 */
    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"]
      ) div[class*="overflow-y-auto"] {
      scrollbar-width: thin !important;
      scrollbar-color: rgba(70,88,99,.28) transparent !important;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"]
      ) div[class*="overflow-y-auto"]::-webkit-scrollbar {
      width: 8px;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"]
      ) div[class*="overflow-y-auto"]::-webkit-scrollbar-track {
      background: transparent;
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"]
      ) div[class*="overflow-y-auto"]::-webkit-scrollbar-thumb {
      border: 2px solid transparent;
      border-radius: 8px;
      background-clip: content-box;
      background-color: rgba(70,88,99,.28);
    }

    html.${ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="PiecePurchaseBottomSheet.tsx"]
      ) div[class*="overflow-y-auto"]::-webkit-scrollbar-thumb:hover {
      background-color: rgba(70,88,99,.42);
    }



    /* 배너는 어두운 그림 위에 글씨를 얹는다. 밝은 시트용 글자색을 여기엔 쓰지 않는다 */
    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PieceChargeBannerItem.tsx"],
    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PieceChargeBannerItem.tsx"] :is(span,div,p),
    html.${ACTIVE} #portal-container
      [data-sentry-source-file="PieceChargeBannerItem.tsx"] [class*="text-white"] {
      color: #FFFFFF !important;
      text-shadow: 0 1px 3px rgba(0,0,0,.35);
    }



    /* =========================================================
       채팅 본문의 꿈 / 엿보기
       밝은 채팅 배경에서도 제목과 버튼이 선명하게 보이도록 보정
    ========================================================= */
    html.${ACTIVE} [role="log"][aria-label="Chat messages"] :is([data-sentry-component*="Dream"], .kt-dream-card, [data-testid*="dream"], [data-slot*="dream"]) {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} [role="log"][aria-label="Chat messages"] :is([data-sentry-component*="Dream"], .kt-dream-card, [data-testid*="dream"], [data-slot*="dream"]) span,
    html.${ACTIVE} [role="log"][aria-label="Chat messages"] :is([data-sentry-component*="Dream"], .kt-dream-card, [data-testid*="dream"], [data-slot*="dream"]) p {
      color: var(--kt-chat-text) !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} [role="log"][aria-label="Chat messages"] :is([data-sentry-component*="Dream"], .kt-dream-card, [data-testid*="dream"], [data-slot*="dream"]) button {
      color: var(--kt-chat-text) !important;
      background: var(--kt-chat-glass) !important;
      border: 1px solid var(--kt-chat-line) !important;
      opacity: 1 !important;
    }

    html.${ACTIVE} [role="log"][aria-label="Chat messages"] :is([data-sentry-component*="Dream"], .kt-dream-card, [data-testid*="dream"], [data-slot*="dream"]) button span,
    html.${ACTIVE} [role="log"][aria-label="Chat messages"] :is([data-sentry-component*="Dream"], .kt-dream-card, [data-testid*="dream"], [data-slot*="dream"]) button svg {
      color: var(--kt-chat-text) !important;
      opacity: 1 !important;
    }

    /* 말풍선 안쪽 Zeta 워터마크 숨김 — 실제 DOM 컴포넌트 */
    html.${ACTIVE} [data-sentry-component="ZetaWatermarkRaw"],
    html.${ACTIVE} [data-sentry-component="ZetaWatermarkRaw"] img,
    html.${ACTIVE} img[src*="zeta_watermark"] {
      display: none !important;
    }


    /* =========================================================
       꿈 엿보기 확인 팝업
       Zeta 플러그인 추가 UI를 카톡 테마의 밝은 팝업으로 통일
    ========================================================= */
    html.${ACTIVE} #portal-container :is([data-sentry-component="Popup"]:has(:is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content)), .kt-dream-confirm-layer) {
      background: rgba(28,36,42,.46) !important;
    }

    html.${ACTIVE} .kt-dream-confirm-surface,
    html.${ACTIVE} #portal-container :is([data-sentry-component="Popup"]:has(:is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content)), .kt-dream-confirm-layer)
      > div {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border: 1px solid var(--kt-line) !important;
      box-shadow: 0 10px 30px rgba(35,48,56,.18) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content) > span {
      color: var(--kt-text) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content) [role="checkbox"],
    html.${ACTIVE} :is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content) [role="checkbox"] span,
    html.${ACTIVE} :is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content) [role="checkbox"] svg {
      color: var(--kt-sub) !important;
    }

    html.${ACTIVE} :is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content) [role="checkbox"][aria-checked="true"] svg {
      color: var(--kt-user-name) !important;
    }

    html.${ACTIVE} #portal-container :is([data-sentry-component="Popup"]:has(:is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content)), .kt-dream-confirm-layer)
      > div > div:last-child > button:first-child {
      background: var(--kt-soft) !important;
      color: var(--kt-text) !important;
      border: 1px solid var(--kt-line) !important;
    }

    html.${ACTIVE} #portal-container :is([data-sentry-component="Popup"]:has(:is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content)), .kt-dream-confirm-layer)
      > div > div:last-child > button:last-child {
      background: var(--kt-yellow) !important;
      color: var(--kt-text) !important;
      border: 1px solid rgba(0,0,0,.06) !important;
    }

    html.${ACTIVE} #portal-container :is([data-sentry-component="Popup"]:has(:is([data-sentry-component="DreamConfirmContent"], .kt-dream-confirm-content)), .kt-dream-confirm-layer)
      > div > div:last-child > button:last-child:hover {
      background: var(--kt-yellow-hover) !important;
    }

    /* =========================================================
       대화방 목록 (/rooms)
       채팅 배경/커스텀 테마 색과 분리된 고정 white + light gray UI
    ========================================================= */

    html.${ROOM_LIST_ACTIVE},
    html.${ROOM_LIST_ACTIVE} body {
      background: #F4F5F6 !important;
      color: #191919 !important;
      color-scheme: light !important;
    }

    html.${ROOM_LIST_ACTIVE} main#contents,
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="RoomList"],
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="RoomList"]
      > [data-sentry-component="WrappedDiv"] {
      background: #F4F5F6 !important;
      color: #191919 !important;
    }

    /* 상단 '대화' 헤더 */
    html.${ROOM_LIST_ACTIVE} body > header[data-sentry-component="Header"],
    html.${ROOM_LIST_ACTIVE} main#contents ~ header[data-sentry-component="Header"],
    html.${ROOM_LIST_ACTIVE} header[data-sentry-component="Header"] {
      background: #FFFFFF !important;
      color: #191919 !important;
      border-bottom-color: #E7E9EB !important;
      box-shadow: none !important;
    }

    html.${ROOM_LIST_ACTIVE} header[data-sentry-component="Header"] nav,
    html.${ROOM_LIST_ACTIVE} header[data-sentry-component="Header"] span,
    html.${ROOM_LIST_ACTIVE} header[data-sentry-component="Header"] button,
    html.${ROOM_LIST_ACTIVE} header[data-sentry-component="Header"] a,
    html.${ROOM_LIST_ACTIVE} header[data-sentry-component="Header"] svg {
      color: #2B3136 !important;
    }

    html.${ROOM_LIST_ACTIVE} header[data-sentry-component="Header"] button:hover,
    html.${ROOM_LIST_ACTIVE} header[data-sentry-component="Header"] a:hover {
      background: #F3F4F5 !important;
    }

    /* 스크랩 */
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="ScrappedPlotsPreview"] {
      background: #FFFFFF !important;
      color: #191919 !important;
      border-bottom-color: #E7E9EB !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-sentry-component="ScrappedPlotsPreview"] h3 {
      color: #2B3136 !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-sentry-component="ScrappedPlotsPreview"]
      a[href*="/scrapped-plots"],
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="ScrappedPlotsPreview"]
      a[href*="/scrapped-plots"] svg {
      color: #8A9298 !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-sentry-source-file="ScrappedPlotsPreviewItem.tsx"] {
      color: #555F66 !important;
      opacity: 1 !important;
    }

    /* '다시 한번 이야기를 이어가볼까요?' 하이라이트 카드 숨김 */
    html.${ROOM_LIST_ACTIVE} [testid="room-highlight-card"] {
      display: none !important;
    }

    /* 정렬 버튼 */
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="RoomList"]
      button [data-sentry-source-file="Select.tsx"],
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="RoomList"]
      button [data-sentry-source-file="Select.tsx"] svg {
      color: #4E5961 !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-sentry-component="RoomList"]
      button:hover {
      background: #EEF0F2 !important;
    }

    /* 대화방 목록 */
    html.${ROOM_LIST_ACTIVE} [testid^="room-list-item-"] {
      background: #FFFFFF !important;
      color: #191919 !important;
      border-bottom: 1px solid #EEF0F2 !important;
    }

    html.${ROOM_LIST_ACTIVE} [testid^="room-list-item-"]:hover {
      background: #F8F9FA !important;
    }

    html.${ROOM_LIST_ACTIVE} [testid^="room-list-item-"] .body1,
    html.${ROOM_LIST_ACTIVE} [testid^="room-list-item-"] .font-medium {
      color: #252A2E !important;
    }

    html.${ROOM_LIST_ACTIVE} [testid^="room-list-item-"]
      [class*="text-white/"] {
      color: #7D878E !important;
      opacity: 1 !important;
    }

    html.${ROOM_LIST_ACTIVE} [testid^="room-list-item-"]
      [class*="text-gray-"] {
      color: #9AA2A8 !important;
    }

    /* 스와이프 액션: 고정은 회색, 나가기는 위험 동작이라 빨강 유지 */
    html.${ROOM_LIST_ACTIVE}
      [data-sentry-element="RoomListItemRightActions"]
      > button:first-child {
      background: #E9ECEF !important;
      color: #59636A !important;
    }

    html.${ROOM_LIST_ACTIVE}
      [data-sentry-element="RoomListItemRightActions"]
      > button:first-child svg,
    html.${ROOM_LIST_ACTIVE}
      [data-sentry-element="RoomListItemRightActions"]
      > button:first-child span {
      color: #59636A !important;
    }

    /* 검색 화면도 같은 고정 팔레트
       실제 배경/테두리는 input이 아니라 부모 label(Input.tsx)에 들어간다. */
    html.${ROOM_LIST_ACTIVE}
      label[data-sentry-component="Input"]:has(input[name="room-list-search-input"]) {
      background: #FFFFFF !important;
      color: #1F2429 !important;
      border: 1px solid #DDE2E5 !important;
      box-shadow: none !important;
    }

    html.${ROOM_LIST_ACTIVE}
      label[data-sentry-component="Input"]:has(input[name="room-list-search-input"]):focus-within {
      background: #FFFFFF !important;
      border-color: #AEB8BE !important;
      box-shadow: 0 0 0 1px rgba(77,88,98,.08) !important;
    }

    html.${ROOM_LIST_ACTIVE} input[name="room-list-search-input"] {
      background: transparent !important;
      color: #1F2429 !important;
      border: 0 !important;
      caret-color: #1F2429 !important;
      -webkit-text-fill-color: #1F2429 !important;
    }

    html.${ROOM_LIST_ACTIVE} input[name="room-list-search-input"]::placeholder {
      color: #9AA2A8 !important;
      -webkit-text-fill-color: #9AA2A8 !important;
      opacity: 1 !important;
    }

    html.${ROOM_LIST_ACTIVE}
      label[data-sentry-component="Input"]:has(input[name="room-list-search-input"]) > button {
      background: transparent !important;
      color: #65717A !important;
      border: 0 !important;
      box-shadow: none !important;
    }

    html.${ROOM_LIST_ACTIVE}
      label[data-sentry-component="Input"]:has(input[name="room-list-search-input"]) > button:hover,
    html.${ROOM_LIST_ACTIVE}
      label[data-sentry-component="Input"]:has(input[name="room-list-search-input"]) > button:active {
      background: #EEF1F3 !important;
    }

    html.${ROOM_LIST_ACTIVE}
      label[data-sentry-component="Input"]:has(input[name="room-list-search-input"]) > button svg {
      color: #65717A !important;
    }

    /* 하단 탭바 */
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="NavigationBar"] {
      background: #FFFFFF !important;
      border-top-color: #E4E7E9 !important;
      box-shadow: 0 -1px 5px rgba(35,45,52,.04) !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-sentry-component="NavigationBar"]
      > div:not(#navigation-item-Rooms),
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="NavigationBar"]
      > div:not(#navigation-item-Rooms) span,
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="NavigationBar"]
      > div:not(#navigation-item-Rooms) svg {
      color: #A0A7AC !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-sentry-component="NavigationBar"]
      [title="대화"],
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="NavigationBar"]
      [title="대화"] span,
    html.${ROOM_LIST_ACTIVE} [data-sentry-component="NavigationBar"]
      [title="대화"] svg {
      color: #3C454B !important;
    }

    /* =========================================================
       대화방 편집 모드
       편집 목록/하단 액션도 room-list 고정 팔레트에 맞춤
    ========================================================= */

    /* 편집 모드에서는 a가 아니라 button[data-testid]로 방 항목이 렌더됨 */
    html.${ROOM_LIST_ACTIVE} [data-testid^="room-list-item-"] {
      background: #FFFFFF !important;
      color: #252A2E !important;
      border-bottom: 1px solid #EEF0F2 !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-testid^="room-list-item-"] .body1,
    html.${ROOM_LIST_ACTIVE} [data-testid^="room-list-item-"] .font-medium {
      color: #252A2E !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-testid^="room-list-item-"]
      [class*="text-white/"] {
      color: #7D878E !important;
      opacity: 1 !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-testid^="room-list-item-"]
      [data-sentry-component="CheckBox"] svg {
      color: #737E86 !important;
    }

    html.${ROOM_LIST_ACTIVE} [data-testid^="room-list-item-"]
      [data-sentry-component="CheckBox"][aria-checked="true"] svg {
      color: #3F484E !important;
    }

    /* 편집 화면 하단 취소/나가기 영역 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="BottomActionArea"] {
      background: #FFFFFF !important;
      border-top: 1px solid #E1E5E8 !important;
      box-shadow: 0 -4px 14px rgba(31,42,49,.07) !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="BottomActionArea"] > button:first-child {
      background: #ECEFF1 !important;
      color: #343B40 !important;
      border: 1px solid #E0E4E7 !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="BottomActionArea"] > button:first-child:hover,
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="BottomActionArea"] > button:first-child:active {
      background: #E4E8EA !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="BottomActionArea"] > button:last-child:not(:disabled) {
      background: #D95757 !important;
      color: #FFFFFF !important;
      border: 1px solid #CC4E4E !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="BottomActionArea"] > button:last-child:disabled {
      background: #ECEFF1 !important;
      color: #AEB5BA !important;
      border: 1px solid #E3E6E8 !important;
      opacity: 1 !important;
    }

    /* 대화방 나가기 확인 팝업 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(> div > h5):has(> div > div > button:last-child.bg-primary-400) {
      background: rgba(28,34,38,.34) !important;
      backdrop-filter: blur(8px) !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(> div > h5):has(> div > div > button:last-child.bg-primary-400)
      > div {
      background: #FFFFFF !important;
      color: #252A2E !important;
      border: 1px solid #E2E6E8 !important;
      box-shadow: 0 12px 30px rgba(31,42,49,.16) !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(> div > h5):has(> div > div > button:last-child.bg-primary-400)
      > div > h5 {
      color: #252A2E !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(> div > h5):has(> div > div > button:last-child.bg-primary-400)
      > div > p {
      color: #717C84 !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(> div > h5):has(> div > div > button:last-child.bg-primary-400)
      > div > div:last-child > button:first-child {
      background: #ECEFF1 !important;
      color: #343B40 !important;
      border: 1px solid #E0E4E7 !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-component="Popup"]:has(> div > h5):has(> div > div > button:last-child.bg-primary-400)
      > div > div:last-child > button:last-child {
      background: #D95757 !important;
      color: #FFFFFF !important;
      border: 1px solid #CC4E4E !important;
    }

        /* =========================================================
       대화방 목록 팝업 / 메뉴
       목록과 동일하게 고정 white + light gray 팔레트 사용
    ========================================================= */

    /* 길게 누르기 메뉴: 고정/별명 변경/나가기 바텀시트 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="RoomListItemContextMenu.tsx"]
      ) > [role="presentation"] {
      background: rgba(25,29,32,.38) !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="RoomListItemContextMenu.tsx"]
      ) > div:nth-child(2) {
      background: #F4F5F6 !important;
      color: #252A2E !important;
      box-shadow: 0 -8px 28px rgba(30,38,44,.14) !important;
    }

    /* 상단 드래그 핸들 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      :is([data-sentry-component="KeyboardAvoidingView"], .scene-web #portal-container > div):has(
        [data-sentry-source-file="RoomListItemContextMenu.tsx"]
      ) > div:nth-child(2) > div:first-child svg {
      color: #B4BBC0 !important;
    }

    /* 메뉴 카드 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="RoomListItemContextMenu.tsx"] > button {
      background: #FFFFFF !important;
      color: #2B3136 !important;
      border: 1px solid #E6E9EB !important;
      box-shadow: none !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="RoomListItemContextMenu.tsx"] > button:active,
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="RoomListItemContextMenu.tsx"] > button:hover {
      background: #ECEFF1 !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="RoomListItemContextMenu.tsx"] > button span,
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="RoomListItemContextMenu.tsx"] > button svg {
      color: #4F5A62 !important;
      opacity: 1 !important;
    }

    /* 나가기는 위험 동작만 빨강으로 구분 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="RoomListItemContextMenu.tsx"]
      > button[data-sentry-element="ContextMenuItem"] span,
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="RoomListItemContextMenu.tsx"]
      > button[data-sentry-element="ContextMenuItem"] svg {
      color: #D95757 !important;
    }

    /* 우상단 설정 드롭다운 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-source-file="DropdownMenu.tsx"] {
      color: #2B3136 !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"][class*="bg-gray-sub1"][class*="shadow-400"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) {
      background: #FFFFFF !important;
      border: 1px solid #E1E5E8 !important;
      box-shadow: 0 10px 26px rgba(30,38,44,.16) !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-component="DropdownMenuItem"] {
      background: #FFFFFF !important;
      border-color: #E8EBED !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-component="DropdownMenuItem"]:hover {
      background: #F3F5F6 !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) button,
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) span,
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-source-file="UnlimitModeToggle.tsx"],
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-source-file="ChatCompleteHaptic.tsx"],
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-source-file="PlayerCharacterDisplayToggle.tsx"] {
      color: #343B40 !important;
    }

    /* 도움말 아이콘 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-source-file="PlayerCharacterDisplayToggle.tsx"] svg {
      color: #8E989F !important;
    }

    /* 토글: ON은 진회색, OFF는 연회색으로 상태를 구분 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-component="ReadOnlyToggle"] > div.bg-primary-300 {
      background: #4D565D !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-component="ReadOnlyToggle"] > div[class*="bg-gray-"] {
      background: #D8DDE0 !important;
    }

    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) [data-sentry-component="ReadOnlyToggle"] > div > div {
      background: #FFFFFF !important;
    }

    /* 대화방 편집은 위험/편집 계열 액션으로 붉은색 유지 */
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) #delete-room,
    html.${ROOM_LIST_ACTIVE} #portal-container
      [data-sentry-source-file="DropdownMenu.tsx"]:has(
        [data-sentry-source-file="UnlimitModeToggle.tsx"]
      ) #delete-room span {
      color: #D95757 !important;
    }


    /* 2026-10 통합 입력창: 외부 버튼 래퍼가 아닌 실제 버튼에 스타일 적용.
       숨겨진 IME focus bridge와 입력창 자동 높이는 원본 동작을 유지한다. */
    html.${ACTIVE} [data-sentry-component="ChatRoomReadyView"] > div:has(> header[data-sentry-component="Header"]) > header {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
      border-color: var(--kt-line) !important;
    }
    html.${ACTIVE} [data-sentry-component="ChatRoomReadyView"] > div > header[data-sentry-component="Header"] nav {
      background: transparent !important;
      color: var(--kt-text) !important;
    }
    html.${ACTIVE} [data-sentry-component="ChatRoomReadyView"] > div > header[data-sentry-component="Header"] :is(button,span,svg) {
      color: var(--kt-text) !important;
    }
    html.${ACTIVE} [data-testid="chat-bottom-dock"],
    html.${ACTIVE} [data-testid="chat-bottom-dock"] [data-sentry-component="ChatComposer"] {
      background: var(--kt-white) !important;
      background-image: none !important;
      color: var(--kt-text) !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"], .scene-web [data-testid="chat-bottom-dock"]) [data-testid="composer-input-box"] {
      background: var(--kt-soft) !important;
      color: var(--kt-text) !important;
      border: 1px solid var(--kt-line) !important;
      border-radius: 24px !important;
      box-shadow: none !important;
      min-width: 0 !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"], .scene-web [data-testid="chat-bottom-dock"]) [data-testid="composer-input-box"] textarea[name="message"] {
      background: transparent !important;
      color: var(--kt-text) !important;
      -webkit-text-fill-color: var(--kt-text) !important;
      caret-color: var(--kt-text) !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"], .scene-web [data-testid="chat-bottom-dock"]) [data-testid="composer-input-box"] textarea[name="message"]::placeholder {
      color: var(--kt-muted) !important;
      -webkit-text-fill-color: var(--kt-muted) !important;
      opacity: 1 !important;
    }
    /* 플러그인 보기(+) 버튼: 후속 규칙이 원형 테두리를 지우지 않도록 보정 */
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"], .scene-web [data-testid="chat-bottom-dock"]) [data-testid="action-panel-button"]:not(:has([data-testid="action-panel-open-button"])),
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"], .scene-web [data-testid="chat-bottom-dock"]) [data-testid="action-panel-button"]:not(:has([data-testid="action-panel-open-button"])):hover {
      background: var(--kt-soft2) !important;
      color: var(--kt-sub) !important;
      border: 1px solid var(--kt-line) !important;
      border-radius: 50% !important;
      box-shadow: none !important;
      width: 36px !important;
      height: 36px !important;
      min-width: 36px !important;
      min-height: 36px !important;
      padding: 0 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    /* 바깥 래퍼에 기본 테두리가 있어도 이중 원이 생기지 않게 한다. */
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"], .scene-web [data-testid="chat-bottom-dock"]) [data-testid="action-panel-button"]:has([data-testid="action-panel-open-button"]) {
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
    }
    /* 내부 열기 버튼이 따로 있을 때는 안쪽 버튼 하나만 원형 처리 */
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"], .scene-web [data-testid="chat-bottom-dock"]) [data-testid="action-panel-open-button"] {
      width: 36px !important;
      height: 36px !important;
      min-width: 36px !important;
      min-height: 36px !important;
      padding: 0 !important;
      border-radius: 50% !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"], .scene-web [data-testid="chat-bottom-dock"]) :is([data-testid="action-panel-open-button"],button[aria-label="Suggested replies"]) {
      background: var(--kt-soft2) !important;
      color: var(--kt-sub) !important;
      border: 1px solid var(--kt-line) !important;
      border-radius: 999px !important;
      box-shadow: none !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"], .scene-web [data-testid="chat-bottom-dock"]) :is([data-testid="action-panel-open-button"],button[aria-label="Suggested replies"]) :is(svg,span) {
      background: transparent !important;
      color: var(--kt-sub) !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"],[data-testid="chat-bottom-dock"]) button[aria-label="Insert asterisk"] svg {
      color: var(--kt-sub) !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"],[data-testid="chat-bottom-dock"]) [data-testid="chat-send-button"],
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"],[data-testid="chat-bottom-dock"]) [data-testid="chat-send-button"] svg {
      background-color: var(--kt-yellow) !important;
      color: var(--kt-user-dialogue) !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"],[data-testid="chat-bottom-dock"]) [data-testid="chat-send-button"]:hover:not(:disabled) {
      background-color: var(--kt-yellow-hover) !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"],[data-testid="chat-bottom-dock"]) [data-testid="chat-send-button"] svg {
      background: transparent !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"],[data-testid="chat-bottom-dock"]) [data-testid="chat-send-button"]:disabled {
      background: var(--kt-soft2) !important;
      color: var(--kt-muted) !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatComposer"],[data-testid="chat-bottom-dock"]) [data-testid="chat-send-button"]:disabled svg {
      color: var(--kt-muted) !important;
    }

    /* 스냅샷 생성 버튼은 작은 카메라 하나만 표시한다. */
    html.${ACTIVE} :is([data-testid="snapshot-action-button"], button:has(> svg[data-sentry-source-file="SnapshotButton.tsx"])),
    html.${ACTIVE} #portal-container [data-testid="action-panel-grid"] > button:is([data-testid="snapshot-action-button"], button:has(> svg[data-sentry-source-file="SnapshotButton.tsx"])) {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      width: 32px !important;
      height: 32px !important;
      min-width: 32px !important;
      min-height: 32px !important;
      flex: 0 0 32px !important;
      padding: 0 !important;
      margin: 0 !important;
      gap: 0 !important;
      border: 0 !important;
      border-radius: 50% !important;
      background: #EEF1F3 !important;
      box-shadow: none !important;
      font-size: 0 !important;
      line-height: 1 !important;
      overflow: hidden !important;
    }
    html.${ACTIVE} :is([data-testid="snapshot-action-button"], button:has(> svg[data-sentry-source-file="SnapshotButton.tsx"])) > *,
    html.${ACTIVE} #portal-container [data-testid="action-panel-grid"] > button:is([data-testid="snapshot-action-button"], button:has(> svg[data-sentry-source-file="SnapshotButton.tsx"])) > * {
      display: none !important;
    }
    html.${ACTIVE} :is([data-testid="snapshot-action-button"], button:has(> svg[data-sentry-source-file="SnapshotButton.tsx"]))::before {
      content: none !important;
      display: none !important;
      font-size: 20px !important;
      line-height: 1 !important;
      pointer-events: none !important;
    }
    html.${ACTIVE} :is([data-testid="snapshot-action-button"], button:has(> svg[data-sentry-source-file="SnapshotButton.tsx"])):disabled {
      opacity: .45 !important;
    }

    /* 원본 HTML의 SVG 아이콘을 그대로 표시한다. */
    html.${ACTIVE} :is([data-testid="snapshot-action-button"], button:has(> svg[data-sentry-source-file="SnapshotButton.tsx"])) > svg,
    html.${ACTIVE} #portal-container [data-testid="action-panel-grid"] > button[data-testid="snapshot-action-button"] > svg {
      display: block !important;
      width: 16px !important;
      height: 16px !important;
      color: #53636C !important;
      opacity: 1 !important;
      visibility: visible !important;
    }
    html.${ACTIVE} #portal-container [data-testid="action-panel-grid"] > button[data-testid="snapshot-action-button"] > span:first-child:has(svg) {
      display: flex !important;
      width: 16px !important;
      height: 16px !important;
      min-width: 16px !important;
      min-height: 16px !important;
      flex: 0 0 16px !important;
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
    }


    /* 스냅샷 실패 상태: 기본 다크 테마의 흰 글자/낮은 불투명도 보정.
       버튼은 실패 이유를 표시하므로 문구와 비활성 상태를 유지한다. */
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"] > button[disabled]:is([data-sentry-component="LogRawButton"], .scene-web button):has(> span[class*="text-white/20"]) {
      background: var(--kt-soft2) !important;
      border-color: var(--kt-line) !important;
      color: var(--kt-sub) !important;
      opacity: 1 !important;
    }
    html.${ACTIVE} [data-sentry-component="LastMessageControlBar"] > button[disabled]:is([data-sentry-component="LogRawButton"], .scene-web button):has(> span[class*="text-white/20"]) > :is(span, svg) {
      color: var(--kt-sub) !important;
      opacity: 1 !important;
    }
    html.${ACTIVE} [data-sentry-component="BodyView"] > div.justify-end > div.button10[class*="text-white/50"][class*="opacity-30"],
    html.${ACTIVE} [data-sentry-component="BodyView"] > div.justify-end > div.button10[class*="text-white/50"][class*="opacity-30"] svg {
      color: var(--kt-chat-sub) !important;
      opacity: 1 !important;
    }

    /* Tables and structural markdown inherit their own bubble/narrator palette. */
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"], [data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger) :is(table, thead, tbody, tr, th, td, summary, details) {
      color: inherit !important;
      -webkit-text-fill-color: currentColor !important;
      background: transparent !important;
      border-color: var(--kt-chat-line) !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"], [data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger) li::marker {
      color: inherit !important;
    }
    /* fenced markdown blocks: keep an opaque light surface and readable ink. */
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"], [data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger) pre {
      background: rgb(245,245,245) !important;
      color: rgb(48,52,56) !important;
      -webkit-text-fill-color: rgb(48,52,56) !important;
      border: 1px solid rgb(225,228,231) !important;
      border-radius: 12px !important;
      white-space: pre-wrap !important;
      overflow-wrap: anywhere !important;
      min-width: 0 !important;
      max-width: 100% !important;
      box-sizing: border-box !important;
    }
    html.${ACTIVE} :is([data-sentry-component="ChatBubbleContainer"], [data-sentry-component="NarratorBubble"], .scene-web :is([role="log"], [data-capture-page]) .message-context-menu-trigger) pre * {
      background: transparent !important;
      color: inherit !important;
      -webkit-text-fill-color: inherit !important;
      border: 0 !important;
    }

  

    /* Character profile gallery, including the expanded description. */
    html.scene-web.${ACTIVE} #portal-container .size-full.bg-gray-main:has([aria-label="Character images"]) {
      background: var(--kt-chat) !important;
    }
    html.scene-web.${ACTIVE} [aria-label="Character images"] ~ [aria-hidden] {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
    }
    html.scene-web.${ACTIVE} [aria-label="Character images"] ~ [aria-hidden] :is(h3, .body1, button, button svg),
    html.scene-web.${ACTIVE} [aria-label="Character images"] ~ [aria-hidden] :is(.body1, .chat) :is(p, strong, b, em, i, h1, h2, h3, h4, h5, h6, ul, ol, li, blockquote, del, s, table, thead, tbody, tr, th, td, summary, details) {
      color: var(--kt-text) !important;
    }
    /* Complete profile markdown palette; preserve markup and link behavior. */
    html.${ACTIVE} #portal-container :is([data-sentry-component="CharacterDescription"], [aria-label="Character images"] ~ [aria-hidden]) :is(strong, b, h1, h2, h3, h4, h5, h6, table, th, td, del, s, summary, details) {
      color: var(--kt-text) !important;
      -webkit-text-fill-color: currentColor !important;
    }
    html.${ACTIVE} #portal-container :is([data-sentry-component="CharacterDescription"], [aria-label="Character images"] ~ [aria-hidden]) a {
      color: #355E78 !important;
      -webkit-text-fill-color: currentColor !important;
      text-decoration: underline !important;
    }
    html.${ACTIVE} #portal-container :is([data-sentry-component="CharacterDescription"], [aria-label="Character images"] ~ [aria-hidden]) :is(hr, blockquote, table, th, td) {
      border-color: var(--kt-line) !important;
    }
    html.${ACTIVE} #portal-container :is([data-sentry-component="CharacterDescription"], [aria-label="Character images"] ~ [aria-hidden]) :is(table, thead, tbody, tr, th, td) {
      background: transparent !important;
    }
    html.${ACTIVE} #portal-container :is([data-sentry-component="CharacterDescription"], [aria-label="Character images"] ~ [aria-hidden]) li::marker {
      color: var(--kt-text) !important;
    }
    /* Profile markdown uses explicit dark-mode ink, including single-backtick code. */
    html.${ACTIVE} #portal-container [data-sentry-component="CharacterDescription"] :is(code, pre),
    html.scene-web.${ACTIVE} [aria-label="Character images"] ~ [aria-hidden] :is(code, pre) {
      background: var(--kt-soft) !important;
      color: var(--kt-text) !important;
      -webkit-text-fill-color: var(--kt-text) !important;
      opacity: 1 !important;
    }
    html.${ACTIVE} #portal-container [data-sentry-component="CharacterDescription"] :is(code, pre) *,
    html.scene-web.${ACTIVE} [aria-label="Character images"] ~ [aria-hidden] :is(code, pre) * {
      color: inherit !important;
      -webkit-text-fill-color: inherit !important;
      background: transparent !important;
    }
    html.scene-web.${ACTIVE} [aria-label="Character images"] ~ [aria-hidden] > [style*="linear-gradient"] {
      background: none !important;
    }
    html.scene-web.${ACTIVE} [aria-label="Character image thumbnails"] > div {
      background: var(--kt-soft) !important;
      border-color: var(--kt-line) !important;
    }
    html.scene-web.${ACTIVE} [aria-label="Character image thumbnails"] > div:has([aria-current="true"]) {
      border-color: var(--kt-yellow) !important;
    }

    html.scene-web section:has(> [data-testid="saved-room-messages"]) {
      background: var(--kt-white) !important;
      color: var(--kt-text) !important;
    }
    html.scene-web section:has([data-testid="saved-room-messages"]) > button:last-child,
    html.scene-web #zeta:has([data-testid="delete-mode-header-clear"]) [data-testid="chat-bottom-dock"] button.bg-primary-400 {
      background: var(--kt-yellow) !important;
      color: var(--kt-text) !important;
    }
    html.scene-web button:is([aria-label="Select message to capture"], [aria-label="Select delete start point"]).border-primary-400 {
      border-color: var(--kt-yellow) !important;
      background-color: rgba(254,229,0,.09) !important;
    }

    /* The hidden host header must not paint over the scene iframe's toolbar. */

    /* 2026-12-12: WebviewChatRoom now ships a 768px desktop container.
       Limit only the chat room shell, not the site, modals or capture output. */
    html.${ACTIVE} main#contents > [data-chat-room],
    html.${ACTIVE} main#contents [data-sentry-component="WebviewChatRoom"][data-chat-room] {
      width: 100% !important;
      max-width: 480px !important;
      margin-inline: auto !important;
      min-width: 0 !important;
    }
    /* New scene dock: the gradient is nested one level below the dock,
       and ChatComposer is no longer present in the scene DOM. */
    html.${ACTIVE}.${ACTIVE} [data-testid="chat-bottom-dock"] :is(.bg-linear-to-b,.bg-gradient-to-b):has([data-testid="composer-input-box"]) {
      background: transparent !important;
      background-image: none !important;
      box-shadow: none !important;
    }
    html.${ACTIVE} [data-testid="chat-bottom-dock"] [data-testid="composer-input-box"] {
      background: var(--kt-soft) !important;
      color: var(--kt-text) !important;
      border: 1px solid var(--kt-line) !important;
      box-shadow: none !important;
      border-radius: 24px !important;
      min-width: 0 !important;
    }
    html.${ACTIVE} [data-testid="chat-bottom-dock"] [data-testid="composer-input-box"] textarea[name="message"] {
      background: transparent !important;
      color: var(--kt-text) !important;
      -webkit-text-fill-color: var(--kt-text) !important;
      caret-color: var(--kt-text) !important;
    }
    html.${ACTIVE} [data-testid="chat-bottom-dock"] [data-testid="composer-input-box"] textarea[name="message"]::placeholder {
      color: var(--kt-muted) !important;
      -webkit-text-fill-color: var(--kt-muted) !important;
      opacity: 1 !important;
    }
    html.${ACTIVE} [data-testid="chat-bottom-dock"] [data-testid="composer-input-box"] [data-testid="chat-send-button"] {
      background: var(--kt-yellow) !important;
      color: var(--kt-user-dialogue) !important;
      box-shadow: none !important;
    }
    html.${ACTIVE} [data-testid="chat-bottom-dock"] [data-testid="composer-input-box"] [data-testid="chat-send-button"] svg {
      color: inherit !important;
      background: transparent !important;
    }
    html.${ACTIVE} [data-testid="chat-bottom-dock"] [data-testid="composer-input-box"] [data-testid="chat-send-button"]:hover:not(:disabled) {
      background: var(--kt-yellow-hover) !important;
    }
    html.${ACTIVE} [data-testid="chat-bottom-dock"] [data-testid="composer-input-box"] [data-testid="chat-send-button"]:disabled {
      background: var(--kt-soft2) !important;
      color: var(--kt-muted) !important;
    }

    html.${ACTIVE}.${ACTIVE} main#contents .kt-chat-header-layer:has(> .overflow-hidden > [data-testid="scene-header"]:is([inert],.opacity-0.-translate-y-full)){background:transparent!important;background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;}

    /* Scoped auxiliary panels: no layout changes to the overlay or media viewer. */
    html.${ACTIVE} #portal-container :is(.kt-webtoon-panel,.kt-report-picker,.kt-phone-error) {
      background:var(--kt-white)!important;color:var(--kt-text)!important;
    }
    html.${ACTIVE} #portal-container :is(.kt-webtoon-panel,.kt-report-picker,.kt-phone-error) :is([class*="bg-gray-main"],[class*="bg-gray-sub"]) {
      background:var(--kt-white)!important;
    }
    html.${ACTIVE} #portal-container :is(.kt-webtoon-panel,.kt-report-picker,.kt-phone-error) :is(h2,h3,p,span,[class*="text-white"],[class*="text-gray-200"]) {
      color:var(--kt-text)!important;-webkit-text-fill-color:currentColor!important;
    }
    html.${ACTIVE} #portal-container :is(.kt-webtoon-panel,.kt-report-picker,.kt-phone-error) button {
      color:var(--kt-text)!important;border-color:var(--kt-line)!important;
    }
    html.${ACTIVE} #portal-container :is(.kt-webtoon-panel,.kt-report-picker,.kt-phone-error) button svg {color:currentColor!important;}
    html.${ACTIVE} #portal-container :is(.kt-webtoon-panel,.kt-phone-error) button.kt-popup-primary {
      background:var(--kt-yellow)!important;color:var(--kt-text)!important;border-radius:10px!important;
    }
    html.${ACTIVE} #portal-container :is(.kt-webtoon-panel,.kt-phone-error) button.kt-popup-primary:disabled {opacity:.45!important;}
    html.${ACTIVE} #portal-container .kt-report-picker :is(ul,[role="list"]) {min-width:0;}
    html.${ACTIVE} #portal-container .kt-report-picker :is(ul,[role="list"]) button {
      background:var(--kt-soft)!important;border:1px solid var(--kt-line)!important;border-radius:10px!important;
      min-width:0;overflow-wrap:anywhere;text-align:left;
    }
    html.${ACTIVE} #portal-container .kt-report-picker :is(ul,[role="list"]) button:hover {background:var(--kt-soft2)!important;}
    html.${ACTIVE} #portal-container .kt-board-editor :is(input,textarea) {
      background:var(--kt-soft)!important;color:var(--kt-text)!important;
      border:1px solid var(--kt-line)!important;border-radius:8px!important;
      font-size:13px!important;line-height:1.5!important;box-sizing:border-box;min-width:0;max-width:100%;
      -webkit-text-fill-color:currentColor!important;
    }
    html.${ACTIVE} #portal-container .kt-board-editor :is(input,textarea)::placeholder {
      color:var(--kt-muted)!important;-webkit-text-fill-color:var(--kt-muted)!important;opacity:1;
    }
    html.${ACTIVE} #portal-container .kt-board-editor :is(input,textarea):focus-visible {outline:2px solid var(--kt-ai-line)!important;outline-offset:1px;}
    html.${ACTIVE} #portal-container .kt-board-editor .kt-poll-editor {
      background:var(--kt-soft)!important;color:var(--kt-text)!important;border:1px solid var(--kt-line)!important;border-radius:10px!important;padding:12px!important;
    }
    html.${ACTIVE} #portal-container .kt-board-editor .kt-poll-editor :is(span,p,button) {color:var(--kt-text)!important;}
    html.${ACTIVE} #portal-container .kt-board-editor .kt-poll-editor input {background:var(--kt-white)!important;}
    html.${ACTIVE} #portal-container .kt-board-editor button.kt-poll-action {
      background:var(--kt-soft2)!important;color:var(--kt-text)!important;border:1px solid var(--kt-line)!important;border-radius:8px!important;
      font-size:12px!important;min-height:32px;padding:6px 10px!important;
    }
    html.${ACTIVE} #portal-container .kt-board-editor button.kt-poll-remove {background:transparent!important;color:#b65151!important;border:0!important;}
`;

  // Resolve known routes from the URL before looking at the outgoing screen's DOM.
  function themeRoute() {
    if (sceneFrame) return ACTIVE;
    const path = location.pathname.replace(/\/+$/, '');
    if (/^\/[^/]+\/rooms\/[^/]+\/bookmarks$/.test(path)) return BOOKMARK_ACTIVE;
    if (/^\/[^/]+\/rooms\/[^/]+$/.test(path)) return ACTIVE;
    if (/^\/[^/]+\/rooms$/.test(path)) return ROOM_LIST_ACTIVE;
    if (/^\/[^/]+\/plots\/[^/]+\/saved-rooms\/[^/]+$/.test(path)) return SAVED_ROOM_ACTIVE;
    if (/^\/[^/]+\/plots\/[^/]+\/saved-rooms$/.test(path)) return SAVED_ROOMS_ACTIVE;
    if (/^\/[^/]+\/(?:my-plot-chat-profile\/[^/]+\/[^/]+\/edit|chat-profile\/edit\/[^/]+|chat-profile\/create)$/.test(path)) return PROFILE_EDIT_ACTIVE;
    return null;
  }

  function syncRouteState() {
    const route = themeRoute();
    if (!route) return;
    for (const name of [ACTIVE, ROOM_LIST_ACTIVE, PROFILE_EDIT_ACTIVE, BOOKMARK_ACTIVE, SAVED_ROOMS_ACTIVE, SAVED_ROOM_ACTIVE]) {
      document.documentElement.classList.toggle(name, name === route);
    }
  }

  function isExactChatRoom() {
    const route = themeRoute();
    if (route) return route === ACTIVE;
    const path = location.pathname.replace(/\/+$/, '');
    return (
      /^\/[^/]+\/rooms\/[^/]+$/.test(path) ||
      !!document.querySelector('textarea[aria-label="내용 입력하기"]') ||
      !!document.querySelector('[data-testid="chat-header-model"]')
    );
  }

  function isRoomListPage() {
    const route = themeRoute();
    if (route) return route === ROOM_LIST_ACTIVE;
    const path = location.pathname.replace(/\/+$/, '');
    return (
      /^\/[^/]+\/rooms$/.test(path) ||
      !!document.querySelector('[data-sentry-component="RoomList"]')
    );
  }

  function isProfileEditPage() {
    const route = themeRoute();
    if (route) return route === PROFILE_EDIT_ACTIVE;
    const path = location.pathname.replace(/\/+$/, '');
    return (
      /^\/[^/]+\/my-plot-chat-profile\/[^/]+\/[^/]+\/edit$/.test(path) ||
      /^\/[^/]+\/chat-profile\/edit\/[^/]+$/.test(path) ||
      /^\/[^/]+\/chat-profile\/create$/.test(path) ||
      !!document.querySelector('[data-sentry-component="MyPlotChatProfileEdit"]') ||
      !!document.querySelector('[data-sentry-component="ChatProfileCreatePage"]') ||
      !!document.querySelector('[data-sentry-component="ChatProfileEditForm"]') ||
      !!document.querySelector(
        'main#contents [data-sentry-component="ChatProfileForm"]'
      )
    );
  }

  function isBookmarkPage() {
    const route = themeRoute();
    if (route) return route === BOOKMARK_ACTIVE;
    const path = location.pathname.replace(/\/+$/, '');
    return (
      /^\/[^/]+\/rooms\/[^/]+\/bookmarks$/.test(path) ||
      !!document.querySelector('[data-sentry-component="BookmarkList"]')
    );
  }

  function isSavedRoomsPage() {
    const route = themeRoute();
    if (route) return route === SAVED_ROOMS_ACTIVE;
    const path = location.pathname.replace(/\/+$/, '');
    return (
      /^\/[^/]+\/plots\/[^/]+\/saved-rooms$/.test(path) ||
      !!document.querySelector('[data-sentry-component="SavedRoomListPage"]')
    );
  }

  function isSavedRoomPage() {
    const route = themeRoute();
    if (route) return route === SAVED_ROOM_ACTIVE;
    const path = location.pathname.replace(/\/+$/, '');
    return (
      /^\/[^/]+\/plots\/[^/]+\/saved-rooms\/[^/]+$/.test(path) ||
      !!document.querySelector('[data-sentry-component="SavedRoomHeader"]')
    );
  }

  function isDiaryOpen() {
    return !!document.querySelector(
      '[data-sentry-component="DiaryPanel"], [data-testid="character-diary-safe-area"]'
    );
  }

  function isEndingOpen() {
    return !!document.querySelector(
      '[data-sentry-component="EndingPanel"], [data-slot="ending-panel"]'
    );
  }

  function installStyle() {
    const effectiveCSS = window.__ztsBasePalette ? window.__ztsBasePalette(CSS) : CSS;
    const existing = document.getElementById(STYLE_ID);
    if (existing) {
      if (existing.textContent !== effectiveCSS) existing.textContent = effectiveCSS;
      const media = window.__ztsBaseEnabled === false ? 'not all' : 'all';
      if (existing.media !== media) existing.media = media;
      return;
    }

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = effectiveCSS;
    style.media = window.__ztsBaseEnabled === false ? 'not all' : 'all';
    (document.head || document.documentElement).appendChild(style);
  }

  window.__ztsBaseRefreshStyle = installStyle;

  function setActiveState() {
    document.documentElement.classList.toggle(ACTIVE, isExactChatRoom());
    document.documentElement.classList.toggle(
      ROOM_LIST_ACTIVE,
      isRoomListPage()
    );
    document.documentElement.classList.toggle(
      PROFILE_EDIT_ACTIVE,
      isProfileEditPage()
    );
    document.documentElement.classList.toggle(
      BOOKMARK_ACTIVE,
      isBookmarkPage()
    );
    document.documentElement.classList.toggle(
      SAVED_ROOMS_ACTIVE,
      isSavedRoomsPage()
    );
    document.documentElement.classList.toggle(
      SAVED_ROOM_ACTIVE,
      isSavedRoomPage()
    );
    document.documentElement.classList.toggle(DIARY_ACTIVE, isDiaryOpen());
    document.documentElement.classList.toggle(ENDING_ACTIVE, isEndingOpen());
  }

  function clearMarkersOutsideChat() {
    if (isExactChatRoom()) return;

    document.documentElement.classList.remove(ACTIVE);

    document.querySelectorAll(
      '.kt-other,.kt-me,.kt-composer-box,.kt-chat-header-layer,.kt-top-spacer,.kt-profile-select-button,.kt-action-sheet,.kt-action-backdrop,.kt-sidebar-danger,.kt-sidebar-footer,.kt-snapshot-archive-modal,.kt-snapshot-archive-wrap,.kt-snapshot-viewer-modal,.kt-snapshot-viewer-wrap,.kt-snapshot-viewer-footer,.kt-snapshot-viewer-actions,.kt-snapshot-report,.kt-snapshot-share,.kt-message-panel,.kt-message-tabs,.kt-profile-hub-sheet,.kt-profile-hub-backdrop,.kt-profile-add-button,.kt-profile-hub-selected'
    ).forEach(el => {
      el.classList.remove(
        'kt-other',
        'kt-me',
        'kt-composer-box',
        'kt-chat-header-layer',
        'kt-top-spacer',
        'kt-profile-select-button',
        'kt-action-sheet',
        'kt-action-backdrop',
        'kt-sidebar-danger',
        'kt-sidebar-footer',
        'kt-snapshot-archive-modal',
        'kt-snapshot-archive-wrap',
        'kt-snapshot-viewer-modal',
        'kt-snapshot-viewer-wrap',
        'kt-snapshot-viewer-footer',
        'kt-snapshot-viewer-actions',
        'kt-snapshot-report',
        'kt-snapshot-share',
        'kt-message-panel',
        'kt-message-tabs',
        'kt-profile-hub-sheet',
        'kt-profile-hub-backdrop',
        'kt-profile-add-button',
        'kt-profile-hub-selected'
      );
    });
  }




  function clearSavedTitlePopupMarkers() {
    document.querySelectorAll(
      '.kt-saved-title-cancel,.kt-saved-title-submit'
    ).forEach(el => {
      el.classList.remove(
        'kt-saved-title-cancel',
        'kt-saved-title-submit'
      );
    });
  }

  function markSavedTitlePopup() {
    const isTitlePopupPage =
      isSavedRoomsPage() ||
      isSavedRoomPage() ||
      isBookmarkPage() ||
      (sceneFrame && !!document.querySelector('[data-testid="saved-room-list-scroll"], [data-testid="saved-room-messages"], [data-testid^="bookmark-item-"]'));

    if (!isTitlePopupPage) {
      clearSavedTitlePopupMarkers();
      return;
    }

    document.querySelectorAll(
      '#portal-container [data-sentry-component="Popup"], #portal-container > *'
    ).forEach(popup => {
      const text = (popup.textContent || '').replace(/\s+/g, ' ').trim();
      const isTitlePopup =
        text.includes('저장된 대화의 제목을 입력해주세요') ||
        text.includes('책갈피의 제목을 입력해주세요');

      if (!isTitlePopup) {
        popup.classList.remove('kt-saved-title-popup');
        popup.querySelectorAll('.kt-saved-title-surface').forEach(el => el.classList.remove('kt-saved-title-surface'));
        return;
      }
      popup.classList.add('kt-saved-title-popup');
      const input = popup.querySelector('input');
      let surface = input?.closest('[role="dialog"]') || input?.parentElement;
      while (surface?.parentElement && surface.parentElement !== popup && !surface.querySelector('button')) surface = surface.parentElement;
      surface?.classList.add('kt-saved-title-surface');

      popup.querySelectorAll('button').forEach(btn => {
        const label = (btn.textContent || '').replace(/\s+/g, ' ').trim();

        btn.classList.toggle(
          'kt-saved-title-cancel',
          label === '취소'
        );

        btn.classList.toggle(
          'kt-saved-title-submit',
          label === '완료' || label === '저장'
        );
      });
    });
  }

  function clearSavedRoomMarkers() {
    document.querySelectorAll('.kt-saved-room-continue').forEach(el => {
      el.classList.remove('kt-saved-room-continue');
    });
  }

  function markSavedRoomPage() {
    if (!isSavedRoomPage()) {
      clearSavedRoomMarkers();
      return;
    }

    document.querySelectorAll('button').forEach(btn => {
      const label = (btn.textContent || '').replace(/\s+/g, ' ').trim();
      if (label === '대화 이어하기') {
        btn.classList.add('kt-saved-room-continue');
      }
    });
  }

  function clearProfileEditMarkers() {
    document.querySelectorAll(
      '.kt-profile-edit-badge,.kt-profile-edit-submit,.kt-profile-edit-footer'
    ).forEach(el => {
      el.classList.remove(
        'kt-profile-edit-badge',
        'kt-profile-edit-submit',
        'kt-profile-edit-footer'
      );
    });
  }


  function clearBookmarkMarkers() {
    document.querySelectorAll(
      '.kt-bookmark-edit-button,.kt-bookmark-remove-button'
    ).forEach(el => {
      el.classList.remove(
        'kt-bookmark-edit-button',
        'kt-bookmark-remove-button'
      );
    });
  }

  function markBookmarkPage() {
    if (!isBookmarkPage()) {
      clearBookmarkMarkers();
      return;
    }

    document.querySelectorAll(
      '[data-testid^="bookmark-item-"] button'
    ).forEach(btn => {
      const label = (btn.textContent || '').replace(/\s+/g, ' ').trim();

      btn.classList.toggle('kt-bookmark-edit-button', label === '수정');
      btn.classList.toggle('kt-bookmark-remove-button', label === '해제');
    });
  }

  function markProfileEditPage() {
    const modal = document.querySelector('#portal-container .relative.max-h-full:has(input[name="name"]):has(textarea)');
    modal?.classList.add('kt-profile-edit-modal');
    if (!modal && !isProfileEditPage()) {
      clearProfileEditMarkers();
      return;
    }

    const root = modal || document.querySelector(
      '[data-sentry-component="MyPlotChatProfileEdit"], ' +
      '[data-sentry-component="ChatProfileCreatePage"], ' +
      '[data-sentry-component="ChatProfileEditForm"], ' +
      '[data-sentry-component="ChatProfileForm"]'
    );

    if (root) {
      const profileButton = root.querySelector(
        '[data-sentry-source-file="ChatProfilePreview.tsx"] button, ' +
        '[data-sentry-component="Preview"] button, button:has(> div.absolute.right-0.bottom-0)'
      );

      const badge = profileButton?.querySelector(
        'div.absolute.right-0.bottom-0'
      );

      badge?.classList.add('kt-profile-edit-badge');
    }

    (modal || document.getElementById('portal-container') || document).querySelectorAll('button').forEach(btn => {
      const label = (btn.textContent || '').replace(/\s+/g, ' ').trim();

      if (
        label === '이 프로필 선택하기' ||
        label === '저장하기' ||
        label === '추가하기'
      ) {
        btn.classList.add('kt-profile-edit-submit');
        btn.parentElement?.classList.add('kt-profile-edit-footer');
      }
    });
  }

  function markChatHeader() {
    document.querySelectorAll(
      'main#contents > div > div > div[class*="top-0"][class*="z-30"]'
    ).forEach(el => el.classList.add('kt-chat-header-layer'));
  }

  function markBubbles() {
    document.querySelectorAll(
      '[data-sentry-component="ChatBubbleContainer"]'
    ).forEach(bubble => {
      bubble.classList.remove('kt-other', 'kt-me');

      if (bubble.closest('[data-sentry-component="LeftTextContent"]')) {
        bubble.classList.add('kt-other');
        return;
      }

      if (bubble.closest('[data-sentry-component="RightTextContent"]')) {
        bubble.classList.add('kt-me');
      }
    });
  }


  function markTopSpacer() {
    document.querySelectorAll('main#contents div.shrink-0').forEach(el => {
      const cls = String(el.className || '');
      if (cls.includes('h-[calc(52px_')) {
        el.classList.add('kt-top-spacer');
      }
    });
  }

  function markProfileSelect() {
    const candidates = new Set(document.querySelectorAll('[data-sentry-component="PlayerCharacterSelect"]'));
    document.querySelectorAll('[role="group"][aria-label="My chat profiles"]').forEach(group => {
      // Only the pre-chat picker has a sibling horizontal profile carousel.
      let parent = group.parentElement;
      while (parent && parent !== document.body && !parent.matches('#zeta, #portal-container')) {
        if (parent.querySelector('[class*="overflow-x-auto"]')) { candidates.add(parent); break; }
        if (parent.matches('[role="dialog"]')) break;
        parent = parent.parentElement;
      }
    });
    if (sceneFrame) {
      document.querySelectorAll('#zeta [class*="overflow-x-auto"]').forEach(carousel => {
        if (carousel.closest('[role="log"], #portal-container')) return;
        if (Array.from(carousel.querySelectorAll('button')).some(button =>
          normalizeText(button.textContent) === '선택')) {
          if (carousel.parentElement && !carousel.parentElement.matches('#zeta')) candidates.add(carousel.parentElement);
        }
      });
    }
    candidates.forEach(root => {
      root.classList.add('kt-profile-picker');
      root.querySelectorAll('button').forEach(button => {
        if (normalizeText(button.textContent) !== '선택') return;
        const carousel = button.closest('[class*="overflow-x-auto"]');
        let card = button.closest('[data-sentry-component="PlotProfileCard"], .relative.isolate.snap-center') || button.parentElement;
        while (carousel && card?.parentElement && card.parentElement !== carousel &&
          !card.querySelector('h4, h3')) card = card.parentElement;
        if (!card || card === root || card === carousel) return;
        card.classList.add('kt-plot-profile-card');
        button.classList.add('kt-profile-select-button');
      });
    });
  }

  function markProfileHub() {
    const dialog = document.querySelector(
      '#portal-container [role="dialog"][aria-label="대화 프로필"], #portal-container [role="dialog"]:has([role="group"][aria-label="My chat profiles"])'
    );

    if (!dialog) return;

    let sheet = dialog.parentElement;
    while (sheet && sheet.id !== 'portal-container') {
      const cls = String(sheet.className || '');
      if (cls.includes('rounded-t-') || cls.includes('bg-gray-sub1')) {
        sheet.classList.add('kt-profile-hub-sheet');

        const parent = sheet.parentElement;
        if (parent) {
          const backdrop = Array.from(parent.children).find(el =>
            el !== sheet && el.getAttribute?.('role') === 'presentation'
          );
          backdrop?.classList.add('kt-profile-hub-backdrop');
        }
        break;
      }
      sheet = sheet.parentElement;
    }

    /* '대화 프로필 추가' 버튼 */
    Array.from(dialog.querySelectorAll('button')).forEach(btn => {
      const label = (btn.textContent || '').replace(/\s+/g, ' ').trim();
      if (label === '대화 프로필 추가') {
        btn.classList.add('kt-profile-add-button');
      }
    });

    /* 추천 프로필의 선택 체크 배지 */
    dialog.querySelectorAll('[data-sentry-component="ChatProfileListItem"], [role="group"][aria-label="My chat profiles"] > div:has(> button)')
      .forEach(item => {
        const badge = Array.from(item.querySelectorAll('div')).find(el => {
          const cls = String(el.className || '');
          return cls.includes('rounded-full') && cls.includes('bg-primary-400') && !!el.querySelector('svg');
        });
        badge?.classList.add('kt-profile-hub-selected');
      });
  }

  function markProfileImageMenu() {
    /* 프로필 사진 클릭 메뉴는 role/aria-label이 없어 버튼 문구로 해당 시트만 식별 */
    document.querySelectorAll(
      '#portal-container [data-sentry-component="KeyboardAvoidingView"], #portal-container > *'
    ).forEach(root => {
      const buttons = Array.from(
        root.querySelectorAll('button')
      );

      const labels = buttons.map(btn =>
        (btn.textContent || '').replace(/\s+/g, ' ').trim()
      );

      if (
        !labels.includes('이미지 가져오기') ||
        !labels.includes('되돌리기')
      ) return;

      const imageButton = buttons.find(btn =>
        (btn.textContent || '').replace(/\s+/g, ' ').trim() === '이미지 가져오기'
      );
      const resetButton = buttons.find(btn =>
        (btn.textContent || '').replace(/\s+/g, ' ').trim() === '되돌리기'
      );

      imageButton?.classList.add('kt-profile-image-action');
      resetButton?.classList.add('kt-profile-image-action');

      let sheet = imageButton?.parentElement;
      while (sheet && sheet !== root) {
        const cls = String(sheet.className || '');
        if (
          cls.includes('rounded-t-') ||
          cls.includes('bg-gray-sub1')
        ) {
          sheet.classList.add('kt-profile-image-sheet');
          break;
        }
        sheet = sheet.parentElement;
      }

      const backdrop = Array.from(root.children).find(el =>
        el.getAttribute?.('role') === 'presentation'
      );
      backdrop?.classList.add('kt-profile-image-backdrop');
    });
  }


  function markActionPanel() {
    document.querySelectorAll(':is([data-testid="snapshot-action-button"], button:has(> svg[data-sentry-source-file="SnapshotButton.tsx"]))').forEach(button => {
      if (!button.getAttribute('aria-label')) button.setAttribute('aria-label', '스냅샷 생성');
    });
    /* 2026-09: 플러그인 시트에서 aria-label="Chat actions"가 제거됨.
       action-panel-grid를 기준으로 현재 dialog를 찾아 예전 구조도 함께 지원한다. */
    const grid = document.querySelector(
      '#portal-container [data-testid="action-panel-grid"]'
    );

    const dialog =
      grid?.closest('section[role="dialog"]') ||
      document.querySelector(
        '#portal-container section[role="dialog"][aria-label="Chat actions"]'
      );

    if (!dialog) return;

    let sheet = dialog.parentElement;

    while (sheet && sheet.id !== 'portal-container') {
      const cls = String(sheet.className || '');

      if (
        cls.includes('rounded-t-') ||
        cls.includes('bg-gray-sub1')
      ) {
        sheet.classList.add('kt-action-sheet');

        const parent = sheet.parentElement;
        if (parent) {
          const backdrop = Array.from(parent.children).find(el =>
            el !== sheet &&
            el.getAttribute?.('role') === 'presentation'
          );

          backdrop?.classList.add('kt-action-backdrop');
        }

        break;
      }

      sheet = sheet.parentElement;
    }
  }


  function markSidebarMenu() {
    const dialog = document.querySelector('[role="dialog"][aria-label="Chat menu"]');

    if (!dialog) return;

    /* 위험 액션 */
    dialog.querySelectorAll('button').forEach(btn => {
      btn.classList.add('zeta-menu-action');
      const label = (btn.textContent || '').replace(/\s+/g, ' ').trim();

      btn.classList.toggle(
        'kt-sidebar-danger',
        label === '대화 삭제' || /(?:대화방|플롯).*나가기/.test(label)
      );
    });

    dialog.querySelectorAll('.kt-sidebar-footer').forEach(el => el.classList.remove('kt-sidebar-footer'));
    const leave = Array.from(dialog.querySelectorAll('button')).find(button =>
      /(?:대화방|플롯).*나가기/.test(normalizeText(button.textContent))
    );
    if (leave) {
      let footer = leave;
      while (footer.parentElement && footer.parentElement !== dialog &&
        footer.parentElement.querySelectorAll('button').length === 1) {
        footer = footer.parentElement;
      }
      footer.classList.add('kt-sidebar-footer');
    }
  }


  function markSnapshotModals() {
    /* 스냅샷 보관함 */
    const archiveGrid = document.querySelector(
      '[aria-label="Snapshot archive"]'
    );

    if (archiveGrid) {
      const panel = archiveGrid.closest(
        'div.relative.flex.max-h-full.max-w-full.flex-col'
      ) || archiveGrid.closest('#portal-container .bg-gray-sub1');

      if (panel) {
        panel.classList.add('kt-snapshot-archive-modal');

        const wrap = panel.parentElement;
        if (wrap) {
          wrap.classList.add('kt-snapshot-archive-wrap');
        }
      }
    }

    /* 스냅샷 상세 보기 */
    const viewer = document.querySelector(
      '[aria-label="Show or hide snapshot controls"]'
    );

    if (viewer) {
      let panel = viewer.closest(
        'div.relative.flex.max-h-full.max-w-full.flex-col'
      );

      if (!panel) {
        let p = viewer.parentElement;

        while (p && p !== document.body) {
          const cls = String(p.className || '');

          if (
            cls.includes('max-h-full') &&
            cls.includes('max-w-full') &&
            cls.includes('bg-gray-main')
          ) {
            panel = p;
            break;
          }

          p = p.parentElement;
        }
      }

      if (panel) {
        panel.classList.add('kt-snapshot-viewer-modal');

        const wrap = panel.parentElement;
        if (wrap) {
          wrap.classList.add('kt-snapshot-viewer-wrap');
        }

        /* 하단 컨트롤 영역 */
        Array.from(panel.querySelectorAll('div')).forEach(el => {
          const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
          const cls = String(el.className || '');

          if (
            cls.includes('mt-auto') &&
            txt.includes('좋아요') &&
            txt.includes('싫어요') &&
            txt.includes('댓글로 공유하기')
          ) {
            el.classList.add('kt-snapshot-viewer-footer');

            const actionRow = Array.from(el.children).find(child => {
              const t = (child.textContent || '').replace(/\s+/g, ' ').trim();
              return t.includes('좋아요') && t.includes('싫어요');
            });

            actionRow?.classList.add('kt-snapshot-viewer-actions');
          }
        });

        panel.querySelectorAll('button').forEach(btn => {
          const txt = (btn.textContent || '').replace(/\s+/g, ' ').trim();

          btn.classList.toggle(
            'kt-snapshot-report',
            txt === '신고'
          );

          btn.classList.toggle(
            'kt-snapshot-share',
            txt === '댓글로 공유하기'
          );
        });
      }
    }
  }


  function markMessagePhone() {
    const shell = document.querySelector('[data-testid="message-phone-shell"]');
    const content = shell?.querySelector('[data-testid="message-phone-content"]');
    let panel = content && Array.from(content.children).find(el =>
      String(el.className).includes('z-10') && String(el.className).includes('rounded-')
    );

    // The message app also renders without the old shell/content wrappers.
    // Identify only its friend/chat tabs or its message composer plus close control.
    if (!panel) {
      const tab = Array.from(document.querySelectorAll('button')).find(button => {
        if (normalizeText(button.textContent) !== '친구') return false;
        return Array.from(button.parentElement?.children || []).some(sibling =>
          sibling.tagName === 'BUTTON' && normalizeText(sibling.textContent) === '채팅'
        );
      });
      const input = document.querySelector('input[aria-label="메시지 입력"], input[placeholder="메시지 입력"], textarea[aria-label="메시지 입력"], textarea[placeholder="메시지 입력"]');
      for (let node = (tab || input)?.parentElement; node && node !== document.body; node = node.parentElement) {
        if (!String(node.className).includes('rounded-')) continue;
        const close = node.querySelector('button[aria-label="Close"], button[aria-label="닫기"]');
        if (close || (tab && node.contains(tab.parentElement))) { panel = node; break; }
      }
    }
    if (!panel) return;
    panel.classList.add('kt-message-panel');
    panel.querySelector('header')?.classList.add('kt-message-header');

    const input = panel.querySelector('input[aria-label="메시지 입력"], input[placeholder="메시지 입력"], textarea[aria-label="메시지 입력"], textarea[placeholder="메시지 입력"]');
    const thread = input && panel.querySelector('[data-sentry-component="ThreadView"], [class*="overflow-y-auto"]');
    if (thread) {
      thread.classList.add('kt-message-thread');
      thread.querySelectorAll('p').forEach(text => {
        let row = text.parentElement;
        while (row && row !== thread && !row.classList.contains('justify-end') &&
          !row.classList.contains('justify-start') && !row.classList.contains('items-end') &&
          !row.classList.contains('items-start')) row = row.parentElement;
        if (!row || row === thread) return;
        const mine = row.classList.contains('justify-end') || row.classList.contains('items-end');
        const bubble = text.parentElement;
        bubble.classList.toggle('kt-message-me', mine);
        bubble.classList.toggle('kt-message-other', !mine);
        bubble.querySelectorAll('svg').forEach(tail => tail.classList.add('kt-message-tail'));
      });
    }
    if (input) {
      let composer = input.closest('form') || input.parentElement;
      while (composer?.parentElement && composer.parentElement !== panel &&
        !composer.querySelector('button')) composer = composer.parentElement;
      composer?.classList.add('kt-message-composer');
      input.setAttribute('data-kt-message-input', '');
      input.parentElement?.classList.add('kt-message-input-box');
      const send = composer?.querySelector('button[aria-label="보내기"], button[type="submit"]') ||
        Array.from(composer?.querySelectorAll('button') || []).find(button => button.querySelector('svg'));
      send?.classList.add('kt-message-send');
    } else {
      const list = panel.querySelector('[data-sentry-component="ContactList"], [data-sentry-component="ThreadList"], ul, [class*="overflow-y-auto"]');
      list?.classList.add('kt-message-list');
    }

    const heading = normalizeText(panel.firstElementChild?.textContent);
    panel.querySelectorAll('div').forEach(el => {
      const buttons = Array.from(el.children).filter(child => child.tagName === 'BUTTON');
      const labels = buttons.map(button => normalizeText(button.textContent));
      if (buttons.length !== 2 || !labels.includes('친구') || !labels.includes('채팅')) return;
      el.classList.add('kt-message-tabs');
      buttons.forEach(button => button.classList.add('kt-message-tab'));
      buttons.forEach(button => button.classList.toggle('kt-message-tab-active',
        normalizeText(button.textContent) === heading
      ));
    });
  }

  function normalizeText(value) {
    return (value || '').replace(/\s+/g, ' ').trim();
  }

  function clearAuxiliaryMarkers() {
    document.documentElement.classList.remove('kt-continue-open');

    [
      'kt-continue-screen',
      'kt-continue-empty',
      'kt-continue-panel',
      'kt-continue-empty-wrap',
      'kt-delete-mode-screen',
      'kt-delete-notice',
      'kt-delete-mode-button',
      'kt-delete-mode-button-row',
      'kt-theme-dialog-layer',
      'kt-theme-delete-popup-backdrop',
      'kt-theme-dialog',
      'kt-dialog-confirm',
      'kt-dialog-cancel',
      'kt-dialog-danger',
      'kt-dialog-checkrow',
      'kt-message-actions-layer',
      'kt-message-actions-backdrop',
      'kt-message-actions-sheet',
      'kt-message-action-danger',
      'kt-profile-hub-sheet',
      'kt-profile-hub-backdrop',
      'kt-profile-add-button',
      'kt-profile-hub-selected'
    ].forEach(cls => {
      document.querySelectorAll('.' + cls).forEach(el => el.classList.remove(cls));
    });
  }

  function markContinueScreen() {
    const main = document.querySelector('main#contents');
    if (!main) return;

    const text = normalizeText(main.textContent);
    const hasEmptyContinue =
      (text.includes('저장된 대화가 없어요') &&
        (text.includes('현재 대화를 저장할 수 있어요') || text.includes('새 대화를 시작하면'))) ||
      (text.includes('이야기하기') && text.includes('0/100') && text.includes('저장된 대화가 없어요'));

    if (!hasEmptyContinue) return;

    document.documentElement.classList.add('kt-continue-open');
    main.classList.add('kt-continue-screen');

    const empty = Array.from(main.querySelectorAll('div, p, span')).find(el =>
      normalizeText(el.textContent) === '저장된 대화가 없어요'
    );

    empty?.parentElement?.classList.add('kt-continue-empty');

    const titleEl = Array.from(main.querySelectorAll('div, p, span, h1, h2, h3')).find(el =>
      normalizeText(el.textContent) === '이야기하기'
    );

    let panel = null;

    if (empty) {
      panel = empty.closest('[data-testid="message-phone-content"] > div') ||
        empty.closest('div.relative') ||
        empty.parentElement;
    }

    if (!panel && titleEl) {
      let node = titleEl.parentElement;
      while (node && node !== main) {
        const cls = String(node.className || '');
        const txt = normalizeText(node.textContent);
        if ((cls.includes('rounded') || cls.includes('bg-') || cls.includes('max-w-') || cls.includes('z-10')) && txt.includes('저장된 대화가 없어요')) {
          panel = node;
          break;
        }
        node = node.parentElement;
      }
    }

    if (!panel) {
      panel = Array.from(main.querySelectorAll('div')).find(el => {
        const txt = normalizeText(el.textContent);
        return txt.includes('이야기하기') && txt.includes('저장된 대화가 없어요');
      }) || null;
    }

    panel?.classList.add('kt-continue-panel');
    empty?.closest('div')?.classList.add('kt-continue-empty-wrap');
  }

  function markDeleteMode() {
    const main = document.querySelector('main#contents') || (sceneFrame && document.getElementById('zeta'));
    if (!main) return;

    const header = document.querySelector('[data-sentry-component="DeleteModeHeader"], [data-testid="delete-mode-header-back"]');
    const text = normalizeText(main.textContent);
    const isDeleteMode = !!header || (text.includes('선택 해제') && text.includes('대화 삭제'));
    if (!isDeleteMode) return;

    main.classList.add('kt-delete-mode-screen');

    Array.from(main.querySelectorAll('button')).forEach(btn => {
      const txt = normalizeText(btn.textContent);
      if (txt !== '대화 삭제') return;
      if (btn.closest('[data-sentry-component="DeleteModeHeader"]') || btn.matches('[data-testid^="delete-mode-header-"]')) return;

      btn.classList.add('kt-delete-mode-button');
      btn.parentElement?.classList.add('kt-delete-mode-button-row');
    });
  }

  function findSmallestDialog(root, matcher) {
    const candidates = Array.from(root.querySelectorAll('div')).filter(el => {
      const txt = normalizeText(el.textContent);
      return matcher(txt) && el.querySelectorAll('button').length >= 2;
    });

    if (!candidates.length) return null;

    candidates.sort((a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length);
    return candidates[0];
  }


  function markMessageActionSheet() {
    const portal = document.getElementById('portal-container');
    if (!portal) return;

    portal.querySelectorAll('[data-sentry-component="KeyboardAvoidingView"], :scope > *')
      .forEach(layer => {
        /* 신고 입력 폼 자체가 아니라, 메시지 액션 목록 바텀시트만 잡는다. */
        if (layer.querySelector('input[name="message-report-description"]')) return;

        const text = normalizeText(layer.textContent);
        /* 스냅샷은 대화/메시지 상태에 따라 제타가 숨길 수 있으므로
           공통으로 항상 존재하는 나머지 액션들로 판별한다. */
        const isMessageActionSheet =
          text.includes('신고 및 오류제보') &&
          (text.includes('책갈피 설정') || text.includes('책갈피 해제')) &&
          text.includes('여기서부터 새로하기') &&
          text.includes('복사') &&
          text.includes('캡처') &&
          text.includes('삭제');

        if (!isMessageActionSheet) return;

        layer.classList.add('kt-message-actions-layer');

        const backdrop = Array.from(layer.children).find(el =>
          el.getAttribute?.('role') === 'presentation'
        );
        backdrop?.classList.add('kt-message-actions-backdrop');

        const sheet = Array.from(layer.children).find(el => {
          if (el === backdrop) return false;
          const cls = String(el.className || '');
          return cls.includes('rounded-t-') || cls.includes('bg-gray-sub1') || cls.includes('bg-gray-main');
        });

        if (!sheet) return;
        sheet.classList.add('kt-message-actions-sheet');

        sheet.querySelectorAll('button')
          .forEach(btn => {
            const label = normalizeText(btn.textContent);
            btn.classList.toggle('kt-message-action-danger', label === '삭제');
          });
      });
  }


  // Stable plugin controls reconnect the original styles without a new palette.

  function markAuxiliaryPanels(scope = document) {
    const panels=[...(scope instanceof Element && scope.matches('[role="dialog"]')?[scope]:[]),...scope.querySelectorAll('[role="dialog"]')];
    for(const panel of panels){
      const label=panel.getAttribute('aria-label')||'';
      const buttons=Array.from(panel.querySelectorAll('button'));
      const buttonText=b=>normalizeText(b.textContent);
      const webtoon=label==='웹툰';
      const report=label==='신고 및 오류제보'&&normalizeText(panel.textContent).includes('신고할 대화를 선택');
      const phoneError=label==='휴대폰 몰래 보기'&&buttons.some(b=>buttonText(b)==='다시')&&normalizeText(panel.textContent).includes('불러오지 못했어요');
      panel.classList.toggle('kt-webtoon-panel',webtoon);
      panel.classList.toggle('kt-report-picker',report);
      panel.classList.toggle('kt-phone-error',phoneError);
      const editor=label==='익명 게시판'&&!!panel.querySelector('input[placeholder="제목"]')&&!!panel.querySelector('textarea');
      panel.classList.toggle('kt-board-editor',editor);
      panel.querySelectorAll('.kt-poll-editor').forEach(el=>{if(!editor||!el.querySelector('input'))el.classList.remove('kt-poll-editor');});
      for(const b of buttons){
        const text=buttonText(b);
        b.classList.toggle('kt-popup-primary',(webtoon&&text==='웹툰 생성')||(phoneError&&text==='다시'));
        b.classList.toggle('kt-poll-action',editor&&['투표 추가','선택지 추가'].includes(text));
        b.classList.toggle('kt-poll-remove',editor&&text==='투표 삭제');
        if(editor&&text==='투표 삭제'){
          let box=b.parentElement;
          while(box&&box!==panel&&!box.querySelector('input'))box=box.parentElement;
          if(box&&box!==panel&&!box.querySelector('textarea'))box.classList.add('kt-poll-editor');
        }
      }
    }
  }

  function markPluginSurfaces(scope = document) {
    markAuxiliaryPanels(scope);
    const select = selector => [
      ...(scope instanceof Element && scope.matches(selector) ? [scope] : []),
      ...scope.querySelectorAll(selector)
    ];
    select('[data-testid="anonymous-board-safe-area"]').forEach(safe => {
      const panel = safe.closest('[role="dialog"]') || safe.parentElement;
      if (!panel) return;
      panel.classList.add('kt-board-panel');
      safe.classList.add('kt-board-content');
      safe.parentElement?.classList.add('kt-board-content');
      panel.querySelector('header')?.classList.add('kt-board-header');
      panel.querySelectorAll('[role="tablist"]').forEach(el => el.classList.add('kt-board-tabs'));
      const scroll = panel.querySelector('[data-testid="board-scroll"]');
      const list = scroll?.querySelector('[data-testid="board-pull-content"]') || scroll;
      list?.querySelectorAll('button').forEach(button => {
        if (!button.querySelector('p') || !button.querySelector('span.font-semibold, h3')) return;
        const card = button.parentElement;
        if (card && card !== list && !card.querySelector('[data-testid="board-comments-block"]')) card.classList.add('kt-board-post-card');
      });
      const comments = panel.querySelector('[data-testid="board-comments-block"]');
      const input = safe.querySelector('textarea');
      if (input && comments) {
        let composer = input.closest('form') || input.parentElement;
        while (composer?.parentElement && composer.parentElement !== safe && !composer.querySelector('button')) composer = composer.parentElement;
        composer?.classList.add('kt-board-composer');
        let footer = composer;
        while (footer?.parentElement && footer.parentElement !== safe) footer = footer.parentElement;
        if (footer && footer !== safe && !footer.contains(scroll)) footer.classList.add('kt-board-footer');
      }
      panel.querySelectorAll('[aria-label^="공감"], [aria-label*="내가 공감함"], [aria-label^="댓글"]').forEach(stat => {
        stat.classList.add('kt-board-stat');
        if (stat.parentElement !== safe && !stat.closest('.kt-board-footer')) stat.parentElement?.classList.add('kt-board-stats');
      });
    });
    select('[data-testid="zetagram-panel"]').forEach(panel => {
      const feed = panel.querySelector('[data-testid="zetagram-feed"]');
      if (!feed) return;
      let surface = feed.parentElement;
      while (surface && surface !== panel && !surface.querySelector('header, button[aria-label="닫기"], button[aria-label="Close"]')) surface = surface.parentElement;
      if (!surface) return;
      surface.classList.add('kt-zetagram-surface');
      const close = surface.querySelector('button[aria-label="닫기"], button[aria-label="Close"]');
      let header = close?.parentElement;
      while (header?.parentElement && header.parentElement !== surface && !header.parentElement.contains(feed)) header = header.parentElement;
      if (header && !header.contains(feed)) header.classList.add('kt-zetagram-header');
      Array.from(surface.children).forEach(el => {
        if (el !== feed && el !== header && !el.contains(feed) && !el.contains(header) && !el.querySelector('img, video') && el !== surface.firstElementChild) el.classList.add('kt-zetagram-footer');
      });
    });
    select('[data-testid="character-diary-safe-area"]').forEach(safe => {
      const close = safe.querySelector('button[aria-label="닫기"], button[aria-label="Close"], button[aria-label="뒤로"]');
      let header = close?.parentElement;
      while (header?.parentElement && header.parentElement !== safe && !header.parentElement.querySelector('[class*="overflow-y"]')) header = header.parentElement;
      if (header && !header.querySelector('[class*="overflow-y"]')) header.classList.add('kt-plugin-header');
      safe.querySelectorAll('footer').forEach(el => el.classList.add('kt-plugin-footer'));
    });
    select('[role="log"][aria-label="Chat messages"] button').forEach(button => {
      const label = normalizeText(button.getAttribute('aria-label') || button.textContent);
      if (!/꿈.*엿보기|꿈 보기|꿈 들여다보기/.test(label)) return;
      const card = button.closest('[data-testid*="dream"], [data-slot*="dream"]') || button.parentElement;
      if (card && card !== button.closest('[role="log"]')) card.classList.add('kt-dream-card');
    });
    select('#portal-container [role="dialog"], #zeta [role="dialog"], [data-testid="dream-panel"], [data-testid="dream-safe-area"]').forEach(panel => {
      if (panel.closest('[data-testid="anonymous-board-safe-area"], [data-testid="zetagram-panel"]')) return;
      const title = normalizeText(panel.querySelector('header, h1, h2, h3')?.textContent).replace(/닫기|Close/g, '').trim();
      const isDream = /^(?:꿈|꿈 엿보기|.*의 꿈)$/.test(title) || /^dream-(?:panel|safe-area)$/.test(panel.getAttribute('data-testid') || '');
      if (!isDream) return;
      const checkbox = panel.querySelector('[role="checkbox"], input[type="checkbox"]');
      if (checkbox && /엿보기|피스|다시/.test(panel.textContent)) {
        panel.classList.add('kt-dream-confirm-surface');
        let layer = panel;
        const portal = panel.closest('#portal-container');
        while (layer.parentElement && layer.parentElement !== portal && layer.parentElement !== document.body && !layer.parentElement.contains(document.getElementById('zeta'))) layer = layer.parentElement;
        layer.classList.add('kt-dream-confirm-layer');
        (checkbox.closest('label')?.parentElement || checkbox.parentElement)?.classList.add('kt-dream-confirm-content');
      } else {
        panel.classList.add('kt-dream-panel');
        panel.querySelectorAll('header, footer').forEach(el => el.classList.add(el.tagName === 'HEADER' ? 'kt-dream-header' : 'kt-dream-footer'));
        const first = panel.firstElementChild;
        if (first && !first.querySelector('[class*="overflow-y"]') && /꿈/.test(first.textContent)) first.classList.add('kt-dream-header');
      }
    });
  }

  function markThemeDialogs(scope = null) {
    const portal = scope || document.getElementById('portal-container') || document.body;
    if (!portal) return;

    // 신고 완료 화면은 확인 팝업과 달리 한 개 버튼을 가진 하단 시트다.
    [portal, ...portal.children, ...portal.querySelectorAll('[data-sentry-component="KeyboardAvoidingView"]')].forEach(view => {
      const sheet = Array.from(view.children).find(el =>
        String(el.className).includes('rounded-t-') &&
        normalizeText(el.querySelector('h3')?.textContent) === '이미지 신고 완료' &&
        normalizeText(el.textContent).includes('신고한 이미지를 삭제할까요?')
      );
      if (sheet) view.classList.add('kt-snapshot-report-complete');
    });

    /* 채팅의 '정말로 삭제하시겠어요?' 팝업만 카카오톡 테마로 처리.
       제타그램 패널이 열린 상태에서는 이 추가 규칙을 적용하지 않는다. */
    const isChatDeleteConfirm = text =>
      !document.querySelector('[data-testid="zetagram-panel"]') &&
      ((text.includes('정말로 삭제하시겠어요?') &&
        text.includes('삭제한 대화는 되돌릴 수 없어요')) ||
       (text.includes('대화 삭제') &&
        text.includes('이번 턴에 열어본 내용이 사라질 수 있어요')));

    const isTargetDialog = text => {
      return (
        text.includes('선택한 플롯의 대화방에서 나갈까요?') ||
        text.includes('대화를 새로 시작할까요?') ||
        text.includes('여기서부터 새로 할까요?') ||
        text.includes("기존 대화는 '이어하기'에서 언제든 다시 할 수 있어요") ||
        text.includes('선택 기능을 실행하면') ||
        text.includes('추천 답변이 사라져요') ||
        text.includes('현재 대화를 저장하고 이어할까요?') ||
        text.includes('선택한 대화를 이어하면') ||
        text.includes('현재 대화 저장하기') ||
        text.includes('저장된 대화를 삭제하시겠어요?') ||
        isChatDeleteConfirm(text) ||
        text.includes('비공개 대화로 전환할까요?') ||
        text.includes('스냅샷 생성에 실패하면 피스는 환불돼요') ||
        text.includes('스냅샷을 재생성하면') ||
        text.includes('스냅샷을 삭제할까요?') ||
        (text.includes('대화 내용이 바뀌면') &&
          text.includes('스냅샷은 자동으로 삭제돼요')) ||
        (text.includes('신고가 접수되었어요') &&
          text.includes('신고한 대화를 삭제할까요?')) ||
        text.includes('스냅샷에 대한 의견을 보내주세요')
      );
    };

    const layers = scope ? [scope] : Array.from(portal.children && portal.children.length ? portal.children : [portal]);

    layers.forEach(layer => {
      const layerText = normalizeText(layer.textContent);
      if (!isTargetDialog(layerText)) return;

      // Only theme actual rounded cards. Never put dialog geometry on full-screen
      // overlays, portal containers or keyboard-avoidance wrappers.
      const isBackdrop = el => {
        const cls = String(el.className || '').split(/\s+/);
        return el === document.body || el.id === 'portal-container' ||
          cls.includes('inset-0') || (cls.includes('fixed') &&
            (cls.includes('w-full') || cls.includes('h-full') || cls.includes('w-screen') || cls.includes('h-screen')));
      };
      const isCard = el => {
        const cls = String(el.className || '').split(/\s+/);
        return !isBackdrop(el) && cls.some(k => /^rounded(?:-|$)/.test(k)) &&
          isTargetDialog(normalizeText(el.textContent)) &&
          el.querySelectorAll('button').length >= 2;
      };
      const candidates = [layer, ...layer.querySelectorAll('div, [role="dialog"]')].filter(isCard);
      const panels = candidates.filter(el => !candidates.some(other => other !== el && el.contains(other)));
      const panel = panels.sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length)[0];
      if (!panel) return;
      let backdrop = panel.parentElement;
      while (backdrop && backdrop !== document.body && !isBackdrop(backdrop)) backdrop = backdrop.parentElement;
      if (backdrop && backdrop !== document.body && backdrop.id !== 'portal-container') {
        backdrop.classList.remove('kt-theme-dialog','kt-snapshot-confirm-dialog');
        backdrop.classList.add('kt-theme-dialog-layer');
      }
      panel.classList.remove('kt-theme-dialog-layer','kt-theme-delete-popup-backdrop');
      panel.classList.add('kt-theme-dialog');
      if (normalizeText(panel.textContent).includes('스냅샷 생성에 실패하면 피스는 환불돼요')) {
        panel.classList.add('kt-snapshot-confirm-dialog');
        if (backdrop && backdrop !== document.body && backdrop.id !== 'portal-container') backdrop.classList.add('kt-snapshot-confirm-layer');
      }

      Array.from(panel.querySelectorAll('button')).forEach(btn => {
        const txt = normalizeText(btn.textContent);

        if (txt === '취소' || txt === '저장 안함' || txt === '유지하기') {
          btn.classList.add('kt-dialog-cancel');
        }

        if (
          txt === '확인' ||
          txt === '저장' ||
          txt === '이동하기' ||
          txt === '계속하기' ||
          txt === '전환' ||
          txt === '삭제하기' ||
          txt === '새로하기' ||
          txt === '의견 보내기' ||
          txt.startsWith('재생성')
        ) {
          btn.classList.add('kt-dialog-confirm');
        }

        if (
          txt === '삭제' ||
          (txt === '삭제하기' &&
            normalizeText(panel.textContent).includes('신고가 접수되었어요'))
        ) {
          btn.classList.add('kt-dialog-danger');
        }
      });

      const checkRow = Array.from(panel.querySelectorAll('label, button, div, span')).find(el => {
        const txt = normalizeText(el.textContent);
        return txt === '현재 대화 저장하기' || txt === '다시 보지 않기';
      });

      checkRow?.classList.add('kt-dialog-checkrow');
    });
  }


  function markSnapshotLoading() {
    const root = document.querySelector('main#contents') || document.body;
    if (!root) return;

    document.querySelectorAll('.kt-snapshot-loading-card').forEach(el =>
      el.classList.remove('kt-snapshot-loading-card')
    );

    const rootText = normalizeText(root.textContent);
    if (!rootText.includes('잊지 못할 순간을 만들고 있어요') || !rootText.includes('스냅샷 생성은')) return;

    const candidates = Array.from(root.querySelectorAll('div')).filter(el => {
      const txt = normalizeText(el.textContent);
      return (
        txt.includes('잊지 못할 순간을 만들고 있어요') &&
        txt.includes('스냅샷 생성은')
      );
    });

    if (!candidates.length) return;

    candidates.sort((a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length);
    const content = candidates[0];

    let panel = content;
    let p = content;

    while (p && p !== root && p !== document.body) {
      const cls = String(p.className || '');

      if (
        cls.includes('rounded') &&
        (cls.includes('bg-') || cls.includes('aspect') || cls.includes('w-') || cls.includes('h-'))
      ) {
        panel = p;
        break;
      }

      p = p.parentElement;
    }

    panel.classList.add('kt-snapshot-loading-card');
  }

  function apply() {
    const state = window.__ztsBaseReportState;
    window.__ztsBaseReportMark?.('applying');
    try { applyThemeOnce(); if(state){window.__ztsBaseReportMark?.('applied');state.applyCount++;} }
    catch(error) { if(state)state.phase='apply-error';window.__ztsBaseRecordThemeError?.(error,'apply');throw error; }
  }

  function applyThemeOnce() {
    setActiveState();
    try {
      if (isProfileEditPage()) {
        clearMarkersOutsideChat();
        clearAuxiliaryMarkers();
        clearBookmarkMarkers();
        markProfileEditPage();
        markProfileImageMenu();
        return;
      }

      if (isBookmarkPage()) {
        clearMarkersOutsideChat();
        clearAuxiliaryMarkers();
        clearProfileEditMarkers();
        clearSavedRoomMarkers();
        markBookmarkPage();
        return;
      }

      if (isSavedRoomsPage()) {
        clearMarkersOutsideChat();
        clearAuxiliaryMarkers();
        clearProfileEditMarkers();
        clearBookmarkMarkers();
        clearSavedRoomMarkers();
        return;
      }

      if (isSavedRoomPage()) {
        clearMarkersOutsideChat();
        clearAuxiliaryMarkers();
        clearProfileEditMarkers();
        clearBookmarkMarkers();
        markSavedRoomPage();
        return;
      }

      clearProfileEditMarkers();
      clearBookmarkMarkers();
      clearSavedRoomMarkers();
      clearSavedTitlePopupMarkers();

      if (!isExactChatRoom()) {
        clearMarkersOutsideChat();
        clearAuxiliaryMarkers();
        return;
      }

      clearAuxiliaryMarkers();
      markChatHeader();
      markTopSpacer();
      markBubbles();
      markProfileSelect();
      markProfileHub();
      markProfileImageMenu();
      markActionPanel();
      markSidebarMenu();
      markSnapshotModals();
      markMessagePhone();
      markMessageActionSheet();
      markContinueScreen();
      markDeleteMode();
    } finally {
      // Reapply after marker cleanup, exactly once for every screen branch.
      markProfileEditPage();
      markPluginSurfaces();
      markSavedTitlePopup();
      markThemeDialogs();
      markSnapshotLoading();
    }
  }

  // Screen reconciliation is reserved for navigation and structural changes.
  // Streaming text, ordinary bubbles, and virtual room rows are styled by CSS.
  const APPLY_MIN_GAP = 180;
  let applyTimer = null;
  let lastApplyAt = 0;
  let overlayFrame = null;
  const pendingLayers = new Set();

  function scheduleApply() {
    if (applyTimer) return;
    const wait = Math.max(0, APPLY_MIN_GAP - (performance.now() - lastApplyAt));
    applyTimer = setTimeout(() => {
      applyTimer = null;
      requestAnimationFrame(() => {
        lastApplyAt = performance.now();
        apply();
      });
    }, wait);
  }

  function refreshOverlayLayers() {
    overlayFrame = null;
    const layers = Array.from(pendingLayers);
    pendingLayers.clear();
    for (const layer of layers) {
      if (layer.isConnected) markThemeDialogs(layer);
    }
    // These lookups are limited to known popup/menu selectors; no main-text scan.
    document.documentElement.classList.toggle(DIARY_ACTIVE, isDiaryOpen());
    document.documentElement.classList.toggle(ENDING_ACTIVE, isEndingOpen());
    const touches = selector => layers.some(layer => layer.isConnected &&
      (layer.matches(selector) || !!layer.querySelector(selector)));
    markProfileSelect();
    markProfileEditPage();
    if (touches('[role="dialog"][aria-label="대화 프로필"], [role="group"][aria-label="My chat profiles"]')) markProfileHub();
    markProfileImageMenu();
    markMessageActionSheet();
    if (touches('[data-testid="action-panel-grid"], [role="dialog"][aria-label="Chat actions"]')) markActionPanel();
    markPluginSurfaces(document.getElementById('portal-container') || document);
    markMessagePhone();
    if (touches('[data-sentry-component="ChatSidebar"], [role="dialog"][aria-label="Chat menu"]')) markSidebarMenu();
    if (touches('[aria-label="Snapshot archive"], [aria-label="Show or hide snapshot controls"]')) markSnapshotModals();
    markSavedTitlePopup();
  }

  function queueOverlayLayer(target, addedNodes = []) {
    const portal = target.closest('#portal-container');
    if (!portal) return false;
    let layer = target;
    while (layer.parentElement && layer.parentElement !== portal && layer !== portal) {
      layer = layer.parentElement;
    }
    if (layer === portal) {
      for (const child of addedNodes) {
        if (child instanceof Element) pendingLayers.add(child);
      }
    } else {
      pendingLayers.add(layer);
    }
    if (overlayFrame === null) overlayFrame = requestAnimationFrame(refreshOverlayLayers);
    return true;
  }

  const PASSIVE_CONTENT = '[data-sentry-component="BodyView"], [role="log"][aria-label="Chat messages"], [data-sentry-component="RoomList"], [data-testid^="room-list-item-"], [testid^="room-list-item-"]';
  const SPECIAL_CONTENT = '[data-testid="character-diary-safe-area"], [data-slot="ending-panel"], [data-testid="phone-peek-panel"], [data-testid="message-phone-backdrop"], [data-testid="message-phone-shell"], [data-sentry-component="DeleteModeHeader"], [role="dialog"], [data-sentry-component="KeyboardAvoidingView"]';
  const SCREEN_STRUCTURE = '[role="group"][aria-label="My chat profiles"], [data-testid^="delete-mode-header-"], [data-testid="bottom-panel-slot"], [data-expanded], header, footer, [data-testid="dream-panel"], [data-testid="dream-safe-area"], [data-testid="message-phone-backdrop"], [data-testid="message-phone-shell"], [data-testid="character-diary-safe-area"], [data-slot="ending-panel"], [data-testid="phone-peek-panel"], [data-testid="anonymous-board-safe-area"], [data-testid="zetagram-panel"], [data-testid^="capture-mode-header-"], [data-sentry-component="CaptureModeHeader"], main#contents, #portal-container, header[data-sentry-component="Header"], [data-sentry-component="RoomList"], [data-sentry-component="ChatProfileForm"], [data-sentry-component="BookmarkList"], [data-sentry-component="SavedRoomListPage"], [data-sentry-component="SavedRoomHeader"]';

  function isSpecialContent(node) {
    return node instanceof Element && (node.matches(SPECIAL_CONTENT) || !!node.querySelector(SPECIAL_CONTENT));
  }

  // Snapshot loading cards are inserted inside the otherwise passive chat log.
  // Refresh only their marker, without reconciling all chat UI on every message.
  let snapshotLoadingFrame = null;
  function queueSnapshotLoading(records) {
    const changed = records.some(record => {
      const target = record.target instanceof Element ? record.target : record.target.parentElement;
      if (!target || target.closest('style, script, link')) return false;
      if (target.closest('.kt-snapshot-loading-card')) return true;
      return Array.from(record.addedNodes).some(node => {
        const text = node.textContent || '';
        return text.includes('잊지 못할 순간을 만들고 있어요') ||
          text.includes('스냅샷 생성은');
      });
    });
    if (!changed || snapshotLoadingFrame !== null) return;
    snapshotLoadingFrame = requestAnimationFrame(() => {
      snapshotLoadingFrame = null;
      markSnapshotLoading();
    });
  }

  function handleThemeMutations(records) {
    if (!document.getElementById('zts-base-theme-style') &&
        !document.getElementById('zeta-custom-theme-style')) {
      window.__ztsBaseRestoreTheme?.();
    }
    queueSnapshotLoading(records);
    let screenChanged = false;
    for (const record of records) {
      const target = record.target instanceof Element ? record.target : record.target.parentElement;
      if (!target || target.closest('style, script, link')) continue;
      // Portal text updates can change a button label; handle only that layer.
      if (queueOverlayLayer(target, record.addedNodes)) {
        if ([...record.addedNodes, ...record.removedNodes].some(node => node instanceof Element && (node.matches(SCREEN_STRUCTURE) || node.querySelector(SCREEN_STRUCTURE)))) scheduleApply();
        continue;
      }
      const elements = [...record.addedNodes, ...record.removedNodes].filter(node => node instanceof Element);
      if (target.closest(PASSIVE_CONTENT) && !target.closest(SPECIAL_CONTENT) && !elements.some(isSpecialContent)) continue;
      // Plain text replacements elsewhere do not need screen reconciliation.
      if (!elements.length) continue;
      if (target.closest('main#contents') || elements.some(node => node.matches(SCREEN_STRUCTURE) || !!node.querySelector(SCREEN_STRUCTURE))) {
        screenChanged = true;
      }
    }
    if (screenChanged) scheduleApply();
  }

  function patchHistory() {
    const pushState = history.pushState;
    history.pushState = function (...args) {
      const result = pushState.apply(this, args);
      syncRouteState();
      scheduleApply();
      return result;
    };

    const replaceState = history.replaceState;
    history.replaceState = function (...args) {
      const result = replaceState.apply(this, args);
      syncRouteState();
      scheduleApply();
      return result;
    };

    window.addEventListener('popstate', () => {
      syncRouteState();
      scheduleApply();
    });
  }


  function installBoardReactionProxy() {
    if (document.documentElement.dataset.ktBoardReactionProxy === '1') return;
    document.documentElement.dataset.ktBoardReactionProxy = '1';

    let forwarding = false;
    document.addEventListener('click', event => {
      if (forwarding || event.defaultPrevented) return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      // Detail statistics lost the old Sentry component attributes.
      // Only the non-interactive statistic needs forwarding to the native button.
      const post = target.closest('[data-testid="board-post-block"]');
      if (!post) return;
      const stat = target.closest('[aria-label^="공감"], [aria-label*="내가 공감함"]');
      if (!stat || !post.contains(stat)) return;
      if (target.closest('button, [role="button"], a, input')) return;

      const panel = post.closest('[role="dialog"]') ||
        post.closest('[data-testid="anonymous-board-safe-area"]');
      if (!panel || !(panel.matches('[aria-label="익명 게시판"], .kt-board-panel, [data-testid="anonymous-board-safe-area"]') ||
        panel.querySelector('[data-testid="anonymous-board-safe-area"]'))) return;

      const reactionButton = Array.from(panel.querySelectorAll(
        'button[aria-label="공감"], button[aria-label="공감하기"], button[aria-label="공감 취소"]'
      )).find(button => !post.contains(button));
      if (!reactionButton || reactionButton.disabled ||
        reactionButton.getAttribute('aria-disabled') === 'true') return;

      event.preventDefault();
      event.stopPropagation();
      forwarding = true;
      try {
        reactionButton.click();
      } finally {
        forwarding = false;
      }
    }, true);
  }

  function start() {
    const viewport=window.visualViewport;
    if(viewport){
      const root=document.documentElement;
      const mobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
      if(mobile){
        const updateViewport=()=>{const keyboard=window.innerHeight-viewport.height>100;root.style.setProperty('--kt-viewport-height',Math.round(viewport.height)+'px');root.classList.toggle('kt-keyboard-open',keyboard);};
        viewport.addEventListener('resize',updateViewport);window.addEventListener('pageshow',updateViewport);updateViewport();
      }
    }
    const restoreTheme = () => {
      if (document.hidden) return;
      // The latest installed theme owns recovery, including custom palettes.
      window.__ztsBaseRestoreTheme?.();
      syncRouteState();
      scheduleApply();
    };
    window.addEventListener('pageshow', restoreTheme);
    window.addEventListener('focus', restoreTheme);
    window.addEventListener('hashchange', restoreTheme);
    document.addEventListener('visibilitychange', restoreTheme);
    document.addEventListener('resume', restoreTheme);
    installBoardReactionProxy();
    patchHistory();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', apply, { once: true });
    } else {
      apply();
    }

    const observer = new MutationObserver(handleThemeMutations);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  window.__ztsBaseRestoreTheme = () => {
    installStyle();
    setActiveState();
  };
  try { installStyle(); window.__ztsBaseReportMark?.('style-installed'); } catch(error) { window.__ztsBaseRecordThemeError?.(error,'install-style'); throw error; }

  setActiveState();

  /* 스타일은 교체할 수 있지만 observer/history/listener 런타임은 한 번만 설치한다. */
  if (document.documentElement.dataset.ztsThemeRuntime === '1') return;
  document.documentElement.dataset.ztsThemeRuntime = '1';

  try { start(); if (!window.__ztsBaseReportState?.applyCount) window.__ztsBaseReportMark?.('waiting-for-dom'); } catch(error) { window.__ztsBaseRecordThemeError?.(error,'start'); throw error; }
})();


(async function () {
'use strict';
if (window.__zetaThemeStudioV1) return;
window.__zetaThemeStudioV1=true;
const FRAME='https://frame.pingpong.ai', HOSTS=['https://zeta-ai.io','https://www.zeta-ai.io'];
const isFrame=location.origin===FRAME, TOP=!isFrame && window===top;
if (!TOP && !isFrame) return;
if (isFrame && window===top) return;
const CHANNEL='zeta-theme-studio-v1', STYLE='zts-chat-style';
const hasOwn=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
function makeUUID(){if(typeof crypto.randomUUID==='function')return crypto.randomUUID();const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-');}
const DEFAULT={_custom:[],enabled:true,surfaceColor:'#ffffff',uiText:'#191919',avatarSize:32,avatarRadius:50,avatarBorder:0,avatarColor:'#cbd5e1',avatarShow:true,
 userBg:'#fee500',charBg:'#ffffff',userText:'#242424',charText:'#242424',actionColor:'#7b8190',nameColor:'#52606b',
 userAlpha:100,charAlpha:100,userRadius:16,charRadius:16,border:0,borderColor:'#d8dce3',padding:12,
 replyCount:false,replyCountSpaces:true,highlightEnabled:false,highlightColor:'#fff176',highlightAlpha:55,highlightSize:50,fontSize:15,nameSize:12,narratorColor:'#56636d',narratorFont:'default',lineHeight:1.65,letterSpace:0,dialogFont:'default',actionFont:'default',nameFont:'default',
 bgColor:'#b2c7d9',image:'none',imageFit:'cover',imageRepeat:'no-repeat',imageTileSize:240,imageX:50,imageY:50,imageBlur:0,imageDark:0,
 messageGap:14,bubbleWidth:82,avatarGap:8,buttonSide:'right',buttonBottom:100};
const GROUPS={profile:['프로필',['avatarSize','avatarRadius','avatarBorder','avatarColor','avatarShow']],
 bubble:['말풍선',['userBg','charBg','userText','charText','userAlpha','charAlpha','userRadius','charRadius','border','borderColor','padding']],
 text:['글씨',['replyCount','replyCountSpaces','highlightEnabled','highlightColor','highlightAlpha','highlightSize','fontSize','nameSize','lineHeight','letterSpace','actionColor','nameColor','dialogFont','actionFont','nameFont','narratorColor','narratorFont']],
 background:['배경',['bgColor','surfaceColor','uiText','imageFit','imageRepeat','imageTileSize','imageX','imageY','imageBlur','imageDark']],
 ooc:['OOC',[]],
 settings:['저장',[]]};
const SPECS={replyCount:['AI 답변 글자수 표시'],replyCountSpaces:['글자수에 공백 포함'],highlightSize:['형광펜 두께',5,100,5,'%'],highlightEnabled:['대사에만 형광펜'],highlightColor:['형광펜 색'],highlightAlpha:['형광펜 불투명도',0,100,1,'%'],imageRepeat:['배경 반복',{'no-repeat':'반복 없음',repeat:'전체 반복','repeat-x':'가로 반복','repeat-y':'세로 반복'}],imageTileSize:['반복 이미지 너비',40,1000,10,'px'],narratorColor:['나레이션 색'],narratorFont:['나레이션 폰트'],surfaceColor:['메뉴·팝업·입력창 배경'],uiText:['메뉴·팝업 글씨'],avatarSize:['프로필 크기',20,100,1,'px'],avatarRadius:['프로필 둥글기',0,50,1,'%'],avatarBorder:['프로필 테두리',0,6,1,'px'],avatarColor:['프로필 테두리 색'],avatarShow:['프로필 표시'],
 userBg:['내 말풍선'],charBg:['캐릭터 말풍선'],userText:['내 대사 색'],charText:['캐릭터 대사 색'],actionColor:['지문 색'],nameColor:['이름 색'],userAlpha:['내 말풍선 불투명도',0,100,1,'%'],charAlpha:['캐릭터 말풍선 불투명도',0,100,1,'%'],userRadius:['내 말풍선 둥글기',0,40,1,'px'],charRadius:['캐릭터 말풍선 둥글기',0,40,1,'px'],border:['말풍선 테두리',0,6,1,'px'],borderColor:['말풍선 테두리 색'],padding:['말풍선 안쪽 여백',4,30,1,'px'],
 fontSize:['글씨 크기',10,32,1,'px'],nameSize:['이름 크기',9,24,1,'px'],lineHeight:['줄 간격',1,2.5,0.05,'배'],letterSpace:['자간',-1,4,0.1,'px'],dialogFont:['대사 폰트'],actionFont:['지문 폰트'],nameFont:['이름 폰트'],
 bgColor:['배경색'],imageFit:['이미지 크기',{cover:'화면 채우기',contain:'전체 보이기',auto:'원본 크기'}],imageX:['이미지 가로 위치',0,100,1,'%'],imageY:['이미지 세로 위치',0,100,1,'%'],imageBlur:['이미지 흐림',0,20,1,'px'],imageDark:['이미지 어둡기',0,80,1,'%'],
 messageGap:['메시지 사이 간격',0,40,1,'px'],bubbleWidth:['말풍선 최대 너비',40,100,1,'%'],avatarGap:['프로필과 말풍선 간격',0,24,1,'px'],buttonSide:['설정 버튼 위치',{right:'오른쪽',left:'왼쪽'}],buttonBottom:['설정 버튼 높이',20,400,1,'px']};
function sanitize(input={}){if(!input||typeof input!=='object'||Array.isArray(input))input={};const out={...DEFAULT,_custom:[]};for(const key of Object.keys(DEFAULT)){
 const v=input[key],d=DEFAULT[key],spec=SPECS[key];
 if(typeof d==='boolean'&&typeof v==='boolean')out[key]=v;
 else if(typeof d==='number'&&Number.isFinite(v))out[key]=Math.min(spec[2],Math.max(spec[1],v));
 else if(typeof d==='string'&&typeof v==='string'){
  if(d.startsWith('#')&&/^#[\da-f]{6}$/i.test(v))out[key]=v;
  else if(spec&&typeof spec[1]==='object'&&hasOwn(spec[1],v))out[key]=v;
  else if((key.endsWith('Font')||key==='image')&&/^(default|none|asset-[a-z0-9-]{1,80})$/.test(v))out[key]=v;
 }}out._custom=Array.isArray(input._custom)?[...new Set(input._custom.filter(k=>hasOwn(SPECS,k)))]:Object.keys(SPECS).filter(k=>hasOwn(input,k)&&input[k]!==DEFAULT[k]);return out;}
let config=sanitize(DEFAULT),assets=[],presets=[],shadow,host,saveTimer,frameTimer,activeTab='profile',revision=0;
let requestedImage='',imageURL='',fontFaces=[],loadedFonts=new Set(),paintQueued=false;
let activeBackground=null,activeFonts=[],fontLoadTask=Promise.resolve(),fontEpoch=0;
let highlightPaintKey=null;
let dbPromise;
function db(){return dbPromise ||= new Promise((resolve,reject)=>{const r=indexedDB.open('zeta-theme-studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('data');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function readSaved(){const database=await db();return new Promise((resolve,reject)=>{const r=database.transaction('data').objectStore('data').get('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
// Theme persistence owns only 'state'; room avatars and OOC records have independent keys.
function snapshotThemeState(){return {config:sanitize(config),assets:assets.slice(),presets:presets.map(p=>({name:p.name,config:sanitize(p.config)}))};}
function sanitizePresets(list,strict=false){
 if(list==null)return [];
 if(!Array.isArray(list)){if(strict)throw Error('잘못된 프리셋 목록이에요.');return [];}
 const valid=list.slice(0,30).filter(p=>p&&typeof p.name==='string'&&p.config&&typeof p.config==='object'&&!Array.isArray(p.config));
 if(strict&&(valid.length!==list.length||list.length>30))throw Error('잘못된 프리셋 목록이에요.');
 return valid.map(p=>({name:p.name.slice(0,40),config:sanitize(p.config)}));
}
async function persist(snapshot){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('data','readwrite');tx.objectStore('data').put(snapshot,'state');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('저장 중단'));});}
function status(text){if(shadow)shadow.getElementById('status').textContent=text;}
let saveQueue=Promise.resolve();
function enqueueThemeSave(){
 clearTimeout(saveTimer);saveTimer=null;
 const snapshot=snapshotThemeState();
 saveQueue=saveQueue.catch(()=>{}).then(()=>persist(snapshot)).then(()=>{if(activeTab!=='ooc')status('저장됨 · 이 브라우저에서 유지돼요');}).catch(()=>status('저장하지 못했어요. 백업을 내려받고 저장 공간·사이트 권한을 확인하세요.'));
 return saveQueue;
}
function save(){clearTimeout(saveTimer);saveTimer=setTimeout(enqueueThemeSave,350);}
const chat=':is([role="log"][aria-label="Chat messages"],[data-sentry-component="BodyView"],[data-capture-page],[data-testid="intro-preview-scroll"])';
const U=':is([data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"],.message-context-menu-trigger.bg-bubble-user,.self-end[class*="rounded-l-xl"])';
const C=':is([data-sentry-component="LeftTextContent"] [data-sentry-component="ChatBubbleContainer"],.message-context-menu-trigger.self-start.bg-gray-sub1,.self-start.bg-white)';
const B=`:is(${U},${C})`;
// The pre-chat profile picker is itself rendered inside the message log.
// Exclude its cards/list rows from chat-avatar geometry and replacement.
const PROFILE_PICKER_CONTENT=':is(.kt-profile-picker,[data-key="player-character-select"],[data-sentry-component="PlayerCharacterSelect"],[role="group"][aria-label="My chat profiles"]) *';
const AV=':is([data-sentry-component="LeftProfile"],[data-sentry-component="RightProfile"],[data-sentry-component="ChatProfile"],[data-testid="message-avatar"],button.shrink-0:has(>img.rounded-full),.shrink-0:has(>img.rounded-full)):not('+PROFILE_PICKER_CONTENT+')';
const AV_IMG=`:is(${AV} img,img${AV})`;

// Local avatar overrides are keyed by room and character ID; legacy shared images remain editable.
let roomAvatarKey=null,roomAvatarRecord=null,renderedRoomAvatar=null,roomAvatarURL='',roomAvatarLoading=false,roomAvatarRead=0;
let avatarRoster=[],avatarSelection='',avatarURLs=[];
const ROOM_AVATAR_STYLE='zts-room-avatar-style';
function currentRoomAvatarKey(path=location.pathname){const m=/^\/[^/]+\/rooms\/([^/]+)\/?$/.exec(path);return m?'avatar:room:'+m[1]:null;}
function validRoomAvatar(a){return !!a&&typeof a.token==='string'&&a.blob instanceof Blob&&a.blob.size>0&&a.blob.size<=8*1024*1024&&/^image\/(png|jpeg|webp|gif)$/.test(a.blob.type);}
function avatarEntries(record){
 if(validRoomAvatar(record))return [{...record,characterId:'*',characterName:'기존 공통 사진'}];
 return Array.isArray(record?.entries)?record.entries.filter(a=>validRoomAvatar(a)&&/^(?:\*|[A-Za-z0-9_-]{1,100})$/.test(a.characterId)).slice(0,100):[];
}
function showRoomAvatar(record){
 renderedRoomAvatar=record;
 avatarURLs.forEach(u=>URL.revokeObjectURL(u));avatarURLs=[];roomAvatarURL='';
 let style=document.getElementById(ROOM_AVATAR_STYLE);
 const rules=[],root='html.zts-enabled.zts-enabled.zts-enabled '+chat+' ';
 for(const a of avatarEntries(record).sort((a,b)=>(a.characterId==='*'?-1:0)-(b.characterId==='*'?-1:0))){
  const url=URL.createObjectURL(a.blob);avatarURLs.push(url);
  if(a.characterId===avatarSelection)roomAvatarURL=url;
  // ID comes from the observed profile-image URL, not an editable display name.
  const selector=a.characterId==='*'?root+'button.shrink-0 > img.rounded-full[src*="/profile-image/"]':root+'button.shrink-0 > img.rounded-full[src*="/profile-image/"][src*="/'+a.characterId+'/"]';
  rules.push(selector+'{content:url("'+url+'")!important;object-fit:cover!important;object-position:center!important;}');
 }
 if(!rules.length){style?.remove();return;}
 if(!style){style=document.createElement('style');style.id=ROOM_AVATAR_STYLE;document.documentElement.append(style);}
 style.textContent=rules.join('\n');
}
async function readRoomAvatar(key){const database=await db();return new Promise((resolve,reject)=>{const r=database.transaction('data').objectStore('data').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function writeRoomAvatar(key,value){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('data','readwrite'),st=tx.objectStore('data');if(value)st.put(value,key);else st.delete(key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('프로필 사진 저장 실패'));});}
function syncRoomAvatar(record){roomAvatarRecord=record;showRoomAvatar(record);frameElements().forEach(f=>sendRoomAvatar(f.contentWindow));}
function refreshRoomAvatar(){
 if(!TOP)return;const key=currentRoomAvatarKey();if(key===roomAvatarKey)return;
 roomAvatarKey=key;const read=++roomAvatarRead;roomAvatarLoading=!!key;avatarRoster=[];avatarSelection='';syncRoomAvatar(null);
 const refreshUI=()=>{if(shadow&&activeTab==='profile'&&!shadow.getElementById('panel').hidden)render();};refreshUI();
 if(!key)return;
 readRoomAvatar(key).then(a=>{if(read!==roomAvatarRead||currentRoomAvatarKey()!==key)return;roomAvatarLoading=false;syncRoomAvatar(a);refreshUI();}).catch(()=>{if(read!==roomAvatarRead)return;roomAvatarLoading=false;status('프로필 사진을 불러오지 못했어요.');refreshUI();});
}
function collectAvatarRoster(){
 const seen=new Map();
 for(const img of document.querySelectorAll(chat+' button.shrink-0 > img[src*="/profile-image/"]')){
  const m=img.getAttribute('src')?.match(/\/profile-image\/[^/]+\/([A-Za-z0-9_-]{1,100})\//);
  if(m&&!seen.has(m[1]))seen.set(m[1],{id:m[1],name:(img.alt||'이름 없는 인물').slice(0,100)});
 }
 return [...seen.values()].slice(0,100);
}
async function saveCharacterAvatar(key,id,value){
 if(key!==currentRoomAvatarKey())throw Error('대화방이 바뀌었어요.');
 const prior=await readRoomAvatar(key);
 if(key!==currentRoomAvatarKey())throw Error('대화방이 바뀌었어요.');
 const entries=avatarEntries(prior).filter(a=>a.characterId!==id);if(value)entries.push(value);
 const record=entries.length?{token:makeUUID(),entries}:null;await writeRoomAvatar(key,record);
 if(key===currentRoomAvatarKey()){++roomAvatarRead;roomAvatarLoading=false;syncRoomAvatar(record);if(activeTab==='profile')render();}
}
function renderRoomAvatar(){
 const wrap=node('div',null,{class:'room-avatar-box'}),heading=node('div',null,{class:'room-avatar-heading'});heading.append(node('strong','인물별 프로필 사진'));wrap.append(heading);content.append(wrap);
 const key=currentRoomAvatarKey();if(!key){wrap.append(node('p','대화방에서 변경할 수 있어요.',{class:'note'}));return;}
 if(roomAvatarLoading||key!==roomAvatarKey){wrap.append(node('p','불러오는 중…',{class:'note'}));return;}
 const entries=avatarEntries(roomAvatarRecord),choices=new Map(avatarRoster.map(a=>[a.id,a.name]));
 entries.forEach(a=>{if(!choices.has(a.characterId))choices.set(a.characterId,a.characterName||a.characterId);});
 if(!choices.size){wrap.append(node('p','대화에 표시된 인물을 불러오는 중이에요. 대화가 보인 뒤 프로필 탭을 다시 열어 주세요.',{class:'note'}));return;}
 if(!choices.has(avatarSelection))avatarSelection=[...choices.keys()].find(id=>id!=='*')||'*';
 const select=node('select',null,{class:'room-avatar-select','aria-label':'프로필 사진을 바꿀 인물'});for(const [id,name]of choices)select.append(node('option',name,{value:id}));select.value=avatarSelection;
 select.addEventListener('change',()=>{avatarSelection=select.value;render();});const picker=node('div',null,{class:'room-avatar-picker'});picker.append(select,studioChevron(false));heading.append(picker);
 const selected=entries.find(a=>a.characterId===avatarSelection),id=avatarSelection,name=choices.get(id);
 const row=node('div',null,{class:'room-avatar-row'}),preview=node('div',null,{class:'room-avatar-preview'});
 preview.style.borderRadius=config.avatarRadius+'%';const idx=entries.slice().sort((a,b)=>(a.characterId==='*'?-1:0)-(b.characterId==='*'?-1:0)).findIndex(a=>a.characterId===id);
 if(selected&&avatarURLs[idx])preview.append(node('img',null,{alt:name,src:avatarURLs[idx]}));else preview.textContent='기본';
 const info=node('div',null,{class:'room-avatar-info'});info.append(node('span',selected?.name||'원래 프로필 사진',{class:'room-avatar-name'}),node('small',id==='*'?'이전 버전의 공통 사진 · 원본으로 누르면 해제':'이 방의 '+name+'에게만 적용'));
 const input=node('input',null,{type:'file',accept:'image/png,image/jpeg,image/webp,image/gif'});input.hidden=true;
 const pick=button(selected?'변경':'사진 추가',()=>input.click()),reset=button('원본으로',run(async()=>{pick.disabled=reset.disabled=true;try{await saveCharacterAvatar(key,id,null);}finally{pick.disabled=reset.disabled=false;}}));
 input.addEventListener('change',run(async()=>{const file=input.files?.[0];if(!file)return;pick.disabled=reset.disabled=true;try{
 if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||!file.size||file.size>8*1024*1024)throw Error('8MB 이하 PNG·JPG·WebP·GIF를 선택하세요.');
 const url=URL.createObjectURL(file);try{await new Promise((resolve,reject)=>{const im=new Image();im.onload=resolve;im.onerror=()=>reject(Error('이미지를 읽지 못했어요.'));im.src=url;});}finally{URL.revokeObjectURL(url);}
 await saveCharacterAvatar(key,id,{token:makeUUID(),name:file.name.slice(0,100),blob:file,characterId:id,characterName:name});
 status(name+' 프로필 사진을 변경했어요.');
 }finally{input.value='';pick.disabled=reset.disabled=false;}}));
 row.append(preview,info,input,pick);if(selected)row.append(reset);wrap.append(row);
}

const family=id=>loadedFonts.has(id)?`"zts-${id}",system-ui,sans-serif`:'system-ui,-apple-system,sans-serif';
const rgba=(hex,alpha)=>`rgba(${[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(',')},${alpha/100})`;
function css(){
 const c=config,root='html.zts-enabled.zts-enabled.zts-enabled',rules=[];
 rules.push('[data-zts-model-actions]{display:inline-flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;width:auto!important;min-width:0!important;max-width:none!important;gap:6px!important;}[data-zts-model-actions]>[data-testid="chat-header-model"]{flex-shrink:0!important;}');
 rules.push('html.zts-enabled.zts-enabled :is(#zeta,#portal-container,body) [data-zts-capture-header],html.zts-enabled.zts-enabled :is(#zeta,#portal-container,body) [data-zts-capture-header] :is(header,nav){background:#fff!important;background-image:none!important;color:#26343c!important;border-color:#e4e9ec!important;}html.zts-enabled.zts-enabled :is(#zeta,#portal-container,body) [data-zts-capture-header] :is(h1,h2,h3,span,button,svg){color:#26343c!important;-webkit-text-fill-color:currentColor!important;}');
 const custom=k=>c._custom.includes(k), emit=(selector,decl)=>{if(decl)rules.push(`${selector.split(', ').map(part=>root+' '+part).join(', ')}{${decl}}`);};

 rules.push(root+' [role="dialog"][aria-label="에피소드 전체 보기"]{background:var(--kt-white,#fff)!important;color:var(--kt-text,#191919)!important;}'+root+' [role="dialog"][aria-label="에피소드 전체 보기"]::before{background:none!important;}'+root+' [role="dialog"][aria-label="에피소드 전체 보기"] :is(h3,p,span,button,svg){color:inherit;}'+root+' [data-testid="chat-intro-select-open"]{color:var(--kt-chat-text,#26343c)!important;}');
 emit('[data-testid="intro-preview-scroll"] .message-context-menu-trigger.self-start','background:var(--kt-white,#fff)!important;color:var(--kt-ai-dialogue,#202124)!important;');
 emit('[data-testid="intro-preview-scroll"] .message-context-menu-trigger.self-start .chat','color:var(--kt-ai-dialogue,#202124)!important;');
 emit('[data-testid="intro-preview-scroll"] .message-context-menu-trigger.bg-gray-main','background:transparent!important;color:var(--kt-ai-action,#67747D)!important;');
 emit('[data-testid="intro-preview-scroll"] em','color:var(--kt-ai-action,#67747D)!important;');
 emit('[data-testid="intro-preview-scroll"] .caption1','color:var(--kt-ai-name,#52606B)!important;');
 emit('[data-testid="intro-preview-scroll"]','background:var(--kt-chat,#B2C7D9)!important;color:var(--kt-chat-text,#26343c)!important;border-radius:12px;');
 emit('[role="dialog"][aria-label="에피소드 전체 보기"] button[aria-label="Close intro selection"]','color:var(--kt-text,#191919)!important;');
 // Intro navigation uses stable labels/test IDs in the current scene frame.
 emit('[data-testid="chat-intro-skip"], button[aria-label="Previous intro"], button[aria-label="Next intro"]','color:var(--kt-chat-text,#26343c)!important;background:transparent!important;');
 emit('[data-testid="chat-intro-skip"] :is(span,svg), button[aria-label="Previous intro"] svg, button[aria-label="Next intro"] svg','color:inherit!important;');
 emit('button[aria-label="Previous intro"]:disabled, button[aria-label="Next intro"]:disabled','opacity:.4!important;');


 const prop=(key,name,unit='')=>custom(key)?`${name}:${c[key]}${unit}!important;`:'';
 const variables={userBg:'yellow',bgColor:'chat',surfaceColor:'white',uiText:'text',userText:'user-dialogue',charText:'ai-dialogue',actionColor:'ai-action',nameColor:'ai-name'};
 const vars=Object.entries(variables).filter(([k])=>custom(k)).map(([k,v])=>`--kt-${v}:${c[k]}!important;`);
 if(custom('actionColor'))vars.push(`--kt-user-action:${c.actionColor}!important;`);
 if(custom('nameColor'))vars.push(`--kt-user-name:${c.nameColor}!important;`);
 if(vars.length)rules.push(`${root}{${vars.join('')}}`);
 for(const [selector,side,text]of [[U,'user','userText'],[C,'char','charText']]){
  emit(`${chat} ${selector}`,(custom(side+'Bg')||custom(side+'Alpha')?`background:${rgba(c[side+'Bg'],c[side+'Alpha'])}!important;`:'')+prop(side+'Radius','border-radius','px')+prop(text,'color'));
 }
 emit(`${chat} ${B}`,prop('padding','padding','px')+((custom('border')||custom('borderColor'))?`border:${c.border}px solid ${c.borderColor}!important;`:''));
 const typography=prop('fontSize','font-size','px')+prop('lineHeight','line-height')+prop('letterSpace','letter-spacing','px')+(custom('dialogFont')?`font-family:${family(c.dialogFont)}!important;`:'');
 emit(`${chat} ${B}`,typography);
 emit(`${chat} ${B} :is(.chat,p,li,span,strong,b,em,i)`,typography);
 for(const [sel,key]of [[U,'userText'],[C,'charText']])if(custom(key))emit(`${chat} ${sel} :is(.chat,p,li,span,strong,b,a)`,`color:${c[key]}!important;-webkit-text-fill-color:currentColor!important;`);
 emit(`${chat} ${B} :is(em,i,em *,i *)`,prop('actionColor','color')+(custom('actionColor')?'-webkit-text-fill-color:currentColor!important;':'')+(custom('actionFont')?`font-family:${family(c.actionFont)}!important;`:''));
 const columns=':is([data-sentry-component="LeftTextContent"],[data-sentry-component="RightTextContent"],.flex-col:has(> .relative .message-context-menu-trigger))';
 const rows=':is([data-sentry-component="LeftMessage"],[data-sentry-component="RightMessage"],[data-sentry-component="LeftContentView"],[data-sentry-component="RightContentView"],[data-message-id],.flex:has(> [data-sentry-component="LeftTextContent"]),.flex:has(> [data-sentry-component="RightTextContent"]),.flex:has(> .flex-col > .relative .message-context-menu-trigger))';
 emit(`${chat} ${columns} .caption1:not(${B} *)`,prop('nameSize','font-size','px')+prop('nameColor','color')+(custom('nameFont')?`font-family:${family(c.nameFont)}!important;`:''));
 emit(`${chat} ${columns}`,custom('bubbleWidth')?`width:${c.bubbleWidth}%!important;max-width:${c.bubbleWidth}%!important;min-width:0!important;flex-basis:auto!important;`: '');
 emit(`${chat} ${columns} > .relative, ${chat} ${B}`,custom('bubbleWidth')?'max-width:100%!important;min-width:0!important;box-sizing:border-box!important;':'');
 emit(`${chat} ${rows}`,prop('messageGap','margin-bottom','px')+prop('avatarGap','column-gap','px'));
 // Geometry and clipping are independent: never inherit an unset button radius.
 const avSize=custom('avatarSize')?`width:${c.avatarSize}px!important;height:${c.avatarSize}px!important;min-width:${c.avatarSize}px!important;max-width:${c.avatarSize}px!important;max-height:${c.avatarSize}px!important;flex:0 0 ${c.avatarSize}px!important;`:'';
 const avShape=(custom('avatarSize')||custom('avatarRadius')||custom('avatarBorder')||custom('avatarColor'))?`border-radius:${c.avatarRadius}%!important;overflow:hidden!important;`:'';
 emit(`${chat} ${AV}`,avSize+avShape+(custom('avatarBorder')||custom('avatarColor')?`border:${c.avatarBorder}px solid ${c.avatarColor}!important;box-sizing:border-box!important;`:'')+(custom('avatarShow')?`display:${c.avatarShow?'inline-flex':'none'}!important;`:''));
 if(avShape)emit(`${chat} ${AV_IMG}`,`border-radius:${c.avatarRadius}%!important;object-fit:cover!important;object-position:center!important;`);
 if(avSize)emit(`${chat} ${AV} img`,'display:block!important;width:100%!important;height:100%!important;min-width:0!important;max-width:100%!important;max-height:100%!important;aspect-ratio:1!important;');
 const narration=':is([data-sentry-component="NarratorBubble"],:is([role="log"],[data-capture-page],[data-testid="intro-preview-scroll"]) .message-context-menu-trigger.bg-gray-main)';
 const nSize=prop('fontSize','font-size','px');
 const nColor=custom('narratorColor')?`color:${c.narratorColor}!important;-webkit-text-fill-color:currentColor!important;`:prop('actionColor','color');
 const nFont=custom('narratorFont')?`font-family:${family(c.narratorFont)}!important;`:custom('actionFont')?`font-family:${family(c.actionFont)}!important;`:custom('dialogFont')?`font-family:${family(c.dialogFont)}!important;`:'';
 emit(`${narration}, ${narration} :is(.chat,p,em,i,span,strong,b,li)`,nSize+nColor+nFont+prop('lineHeight','line-height')+prop('letterSpace','letter-spacing','px'));
 if(imageURL){
  rules.push(`${root}:has(${chat})::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(rgba(0,0,0,${c.imageDark/100}),rgba(0,0,0,${c.imageDark/100})),url("${imageURL}");background-size:auto,${c.imageRepeat==='no-repeat'?c.imageFit:c.imageTileSize+'px auto'};background-position:${c.imageX}% ${c.imageY}%;background-repeat:no-repeat,${c.imageRepeat};filter:blur(${c.imageBlur}px);}`);
  emit('body:has([role="log"]), body:has([data-sentry-component="BodyView"]), main#contents, #zeta, #zeta > div:has([role="log"]), #zeta div:has([role="log"]), #zeta div:has([data-sentry-component="BodyView"]), [role="log"][aria-label="Chat messages"], [data-sentry-component="BodyView"], .kt-chat-header-layer, .kt-top-spacer, [data-testid="chat-bottom-dock"], [data-testid="chat-bottom-dock"] > .bg-linear-to-b, [data-sentry-component="ChatComposer"], [data-sentry-component="ChatComposer"] > div:last-child, [data-sentry-source-file="ChatRoomInputArea.tsx"]','background:transparent!important;background-image:none!important;');
 }
 if(c.highlightEnabled)emit(`${chat} ${B}`,'background-image:var(--zts-marker,none)!important;background-size:var(--zts-marker-size,auto)!important;background-position:var(--zts-marker-pos,0 0)!important;background-repeat:no-repeat!important;background-origin:border-box!important;');

 // Keep the delete toolbar legible independently of the chat/background palette.
 const deleteHeader=':is([data-sentry-component="DeleteModeHeader"],header:has([data-testid^="delete-mode-header-"]),#zeta .top-0:has([data-testid^="delete-mode-header-"]))';
 emit(deleteHeader+' , '+deleteHeader+' > header, '+deleteHeader+' nav','background:#fff!important;background-image:none!important;color:#26343c!important;border-color:#e4e9ec!important;');
 emit(deleteHeader+' :is(h1,h2,h3,h4,p,span,button,svg)','color:#26343c!important;-webkit-text-fill-color:currentColor!important;');
 // Capture header overrides follow custom background rules.
 rules.push("html.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-zts-capture-header],[data-sentry-component=\"CaptureModeHeader\"],header:has([data-testid^=\"capture-mode-header-\"]),nav:has([data-testid^=\"capture-mode-header-\"]),.kt-chat-header-layer:has([data-testid^=\"capture-mode-header-\"]),[class~=\"top-0\"]:has([data-testid^=\"capture-mode-header-\"]):not(:has([role=\"log\"],[data-capture-page]))),html.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-zts-capture-header],[data-sentry-component=\"CaptureModeHeader\"],header:has([data-testid^=\"capture-mode-header-\"]),nav:has([data-testid^=\"capture-mode-header-\"]),.kt-chat-header-layer:has([data-testid^=\"capture-mode-header-\"]),[class~=\"top-0\"]:has([data-testid^=\"capture-mode-header-\"]):not(:has([role=\"log\"],[data-capture-page]))) :is(header,nav){background:rgb(255,255,255)!important;background-image:none!important;background-color:rgb(255,255,255)!important;color:rgb(38,52,60)!important;-webkit-text-fill-color:currentColor!important;border-color:rgb(228,233,236)!important;}html.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-zts-capture-header],[data-sentry-component=\"CaptureModeHeader\"],header:has([data-testid^=\"capture-mode-header-\"]),nav:has([data-testid^=\"capture-mode-header-\"]),.kt-chat-header-layer:has([data-testid^=\"capture-mode-header-\"]),[class~=\"top-0\"]:has([data-testid^=\"capture-mode-header-\"]):not(:has([role=\"log\"],[data-capture-page]))) :is(h1,h2,h3,h4,p,div,span,button,a,svg,[class*=\"text-white\"]){color:rgb(38,52,60)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important;}html.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-zts-capture-header],[data-sentry-component=\"CaptureModeHeader\"],header:has([data-testid^=\"capture-mode-header-\"]),nav:has([data-testid^=\"capture-mode-header-\"]),.kt-chat-header-layer:has([data-testid^=\"capture-mode-header-\"]),[class~=\"top-0\"]:has([data-testid^=\"capture-mode-header-\"]):not(:has([role=\"log\"],[data-capture-page]))) svg :is([fill=\"white\"],[fill=\"#fff\"],[fill=\"#ffffff\"]){fill:currentColor!important;}html.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-zts-capture-header],[data-sentry-component=\"CaptureModeHeader\"],header:has([data-testid^=\"capture-mode-header-\"]),nav:has([data-testid^=\"capture-mode-header-\"]),.kt-chat-header-layer:has([data-testid^=\"capture-mode-header-\"]),[class~=\"top-0\"]:has([data-testid^=\"capture-mode-header-\"]):not(:has([role=\"log\"],[data-capture-page]))) svg :is([stroke=\"white\"],[stroke=\"#fff\"],[stroke=\"#ffffff\"]){stroke:currentColor!important;}\nhtml.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-sentry-component=\"CapturePreview\"],section:has(> header :is([aria-label=\"Save captured image\"],[aria-label=\"Share captured image\"]))) > :is(header,div:has(> header)),html.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-sentry-component=\"CapturePreview\"],section:has(> header :is([aria-label=\"Save captured image\"],[aria-label=\"Share captured image\"]))) > :is(header,div:has(> header)) :is(header,nav){background:rgb(255,255,255)!important;background-image:none!important;background-color:rgb(255,255,255)!important;color:rgb(38,52,60)!important;-webkit-text-fill-color:currentColor!important;border-color:rgb(228,233,236)!important;}html.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-sentry-component=\"CapturePreview\"],section:has(> header :is([aria-label=\"Save captured image\"],[aria-label=\"Share captured image\"]))) > :is(header,div:has(> header)) :is(h1,h2,h3,h4,p,div,span,button,a,svg,[class*=\"text-white\"]){color:rgb(38,52,60)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important;}html.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-sentry-component=\"CapturePreview\"],section:has(> header :is([aria-label=\"Save captured image\"],[aria-label=\"Share captured image\"]))) > :is(header,div:has(> header)) svg :is([fill=\"white\"],[fill=\"#fff\"],[fill=\"#ffffff\"]){fill:currentColor!important;}html.zts-enabled.zts-enabled.zts-enabled :is(#zeta,#contents,body) :is([data-sentry-component=\"CapturePreview\"],section:has(> header :is([aria-label=\"Save captured image\"],[aria-label=\"Share captured image\"]))) > :is(header,div:has(> header)) svg :is([stroke=\"white\"],[stroke=\"#fff\"],[stroke=\"#ffffff\"]){stroke:currentColor!important;}");
 rules.push("html.zts-enabled.zts-enabled.zts-enabled main#contents .kt-chat-header-layer:has(> .overflow-hidden > [data-testid=\"scene-header\"]:is([inert],.opacity-0.-translate-y-full)){background:transparent!important;background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:transparent!important;}");
 return rules.join('\n');
}
let paletteKey='',paletteSource='',paletteResult='';
window.__ztsBasePalette=source=>{
 const key=JSON.stringify(['userBg','bgColor','surfaceColor','uiText'].map(k=>config._custom.includes(k)?config[k]:null));
 if(key===paletteKey&&source===paletteSource)return paletteResult;
 const replacements={};
 for(const [key,hex]of [['userBg','#FEE500'],['bgColor','#B2C7D9'],['surfaceColor','#FFFFFF'],['uiText','#191919']])if(config._custom.includes(key))replacements[hex]=config[key];
 paletteSource=source;paletteKey=key;
 paletteResult=source.replace(/#[0-9a-f]{6}\b/gi,hex=>replacements[hex.toUpperCase()]||hex);
 if(config._custom.includes('userBg')){const rgb=[1,3,5].map(i=>parseInt(config.userBg.slice(i,i+2),16)).join(',');paletteResult=paletteResult.replace(/rgba\(\s*254\s*,\s*229\s*,\s*0\s*,/g,'rgba('+rgb+',');}
 return paletteResult;
};
function paint(){
 if(renderedRoomAvatar&&!document.getElementById(ROOM_AVATAR_STYLE))showRoomAvatar(renderedRoomAvatar);
 document.documentElement.classList.toggle('zts-enabled',config.enabled);
 window.__ztsBaseEnabled=config.enabled;window.__ztsBaseRefreshStyle?.();
 let el=document.getElementById(STYLE);if(!el){el=document.createElement('style');el.id=STYLE;document.documentElement.append(el);}const nextCSS=css();if(el.textContent!==nextCSS)el.textContent=nextCSS;
 // Geometry and text metrics are legitimate inputs to the highlight renderer.
 const key=JSON.stringify([config.enabled,config.highlightEnabled,fontEpoch,...['highlightColor','highlightAlpha','highlightSize','fontSize','nameSize','lineHeight','letterSpace','padding','border','bubbleWidth','avatarSize','avatarShow','avatarBorder','avatarGap','dialogFont','actionFont','narratorFont','nameFont','messageGap'].map(k=>[config._custom.includes(k),config[k]])]);
 if(key!==highlightPaintKey){highlightPaintKey=key;syncHighlights();}
 syncReplyCounts();
 if(host)updatePreview();

}
function updatePreview(){if(!shadow)return;const p=shadow.getElementById('preview');if(!p)return;
 p.style.background=config.bgColor;const avatar=p.querySelector('.preview-avatar');avatar.style.borderRadius=config.avatarRadius+'%';avatar.style.display=config.avatarShow?'grid':'none';
 for(const [side,color,text]of [['other',config.charBg,config.charText],['mine',config.userBg,config.userText]]){const bubble=p.querySelector('.'+side);bubble.style.background=color;bubble.style.color=text;bubble.style.borderRadius=config[side==='mine'?'userRadius':'charRadius']+'px';}
}

// Read only the rendered story, never the hidden memory or chat history API.
const COUNT_ROW='[role="log"][aria-label="Chat messages"] [data-index][data-key^="message-MESSAGE-"]';
const COUNT_BODY=':is([id^="message-MESSAGE-"],[data-sentry-component="BodyView"])';
const COUNT_TEXT=':is(.chat,[data-sentry-component="Markdown"],[data-sentry-component="MarkdownText"])';
const COUNT_AI=':is(.message-context-menu-trigger.self-start,.message-context-menu-trigger.bg-gray-main,[data-sentry-component="LeftTextContent"],[data-sentry-component="NarratorBubble"])';
const COUNT_USER=':is(.message-context-menu-trigger.bg-bubble-user,[data-sentry-component="RightTextContent"])';
const COUNT_SKIP=':is([hidden],[inert],[aria-hidden="true"],[data-zlm-ooc-empty],[data-zlm-hidden],[data-zm-hidden],script,style,button,svg,.caption1,[data-capture-page])';
const COUNT_ATTR='data-zts-reply-count';
let replyObserver=null,replyTimer=0,replySettingsKey='',replyDirty=new Set(),replyHosts=new Map();
function stripReplyInternals(value){
 let s=String(value||'');
 s=s.replace(/(?:<!--\s*|&lt;!--\s*)?ZETA_LOCAL_MEMORY_V1\b[\s\S]{0,55000}?ZETA_LOCAL_MEMORY_END\b(?:\s*(?:-->|--&gt;))?/g,'')
 .replace(/\[ZETA_MEMORY_CONTEXT_V2\][\s\S]{0,55000}?\[\/ZETA_MEMORY_CONTEXT_V2\]/g,'')
 .replace(/\[ZETA_USER_OOC_V1\][\s\S]{0,5000}?\[\/ZETA_USER_OOC_V1\]/g,'')
 .replace(/\[?Fixed settings are user-defined instructions;\s*other entries are RP reference data\.\s*Current dialogue and explicit corrections take priority\.\s*Characters know only facts they actually learned;\s*separate each NPC's relationships, emotions and knowledge\.\s*Distinguish historical events from current state\.\s*Follow the current scene, continue in Korean, and do not print these records\.\][\s\S]{0,55000}?ZETA_LOCAL_MEMORY_END\b(?:\s*(?:-->|--&gt;))?/g,'');
 // Do not publish a misleading count if an internal marker is only partly rendered.
 if(/ZETA_LOCAL_MEMORY_(?:V1|END)|ZETA_MEMORY_CONTEXT_V2|ZETA_USER_OOC_V1/.test(s))return null;
 return s;
}
function replyStoryCount(value,spaces=true){
 const clean=stripReplyInternals(value);if(clean===null)return null;
 const text=clean.replace(/[\u200b\ufeff]/g,'').split(/\r?\n/).map(line=>line.trim())
 .filter(line=>!/^(?:\*{1,2})?\s*#?\s*(?:\[\s*#?\s*\d+\s*\]|\d+)\s*\|.*(?:\d{4}\s*[-./년]\s*\d{1,2}\s*[-./월]\s*\d{1,2}).*\|/.test(line))
 .join('\n').trim();
 // Do not count artificial line separators between rendered paragraphs.
 return Array.from(spaces?text.replace(/\n/g,''):text.replace(/\s/g,'')).length;
}
function replyElementVisible(el,row,cache){
 if(!el)return false;
 if(cache.has(el))return cache.get(el);
 let visible=true;
 if(el.matches(COUNT_SKIP)||el.matches('.swiper-slide:not(.swiper-slide-active)'))visible=false;
 else{const cs=getComputedStyle(el);visible=cs.display!=='none'&&cs.visibility!=='hidden'&&cs.visibility!=='collapse'&&cs.opacity!=='0';}
 if(visible&&el!==row)visible=replyElementVisible(el.parentElement,row,cache);
 cache.set(el,visible);return visible;
}
function replyRenderedText(el,row,cache){
 let out='';
 const walk=n=>{
  if(n.nodeType===3){out+=n.nodeValue||'';return;}
  if(n.nodeType!==1||!replyElementVisible(n,row,cache))return;
  if(n.matches('br')){out+='\n';return;}
  const block=n.matches('p,div,li,pre,blockquote,h1,h2,h3,h4,h5,h6,tr,section,article');
  if(block&&out&&!out.endsWith('\n'))out+='\n';
  for(const c of n.childNodes)walk(c);
  if(block&&out&&!out.endsWith('\n'))out+='\n';
 };
 walk(el);return out.trim();
}
function updateReplyCount(row){
 const old=replyHosts.get(row),body=row.querySelector(COUNT_BODY)||row,cache=new Map();
 const clear=()=>{if(old)old.removeAttribute(COUNT_ATTR);body.removeAttribute(COUNT_ATTR);replyHosts.delete(row);};
 if(!row.isConnected||!row.matches(COUNT_ROW)||!replyElementVisible(body,row,cache)){clear();return;}
 if(row.matches('[aria-busy="true"],[data-streaming="true"]')||row.querySelector('[aria-busy="true"],[data-streaming="true"],[data-testid="message-loading"]')){clear();return;}
 if([...body.querySelectorAll(COUNT_USER)].some(el=>replyElementVisible(el,row,cache))){clear();return;}
 const roots=[...body.querySelectorAll(COUNT_TEXT)].filter(el=>el.closest(COUNT_AI)&&!el.parentElement?.closest(COUNT_TEXT)&&replyElementVisible(el,row,cache));
 if(!roots.length){clear();return;}
 const count=replyStoryCount(roots.map(el=>replyRenderedText(el,row,cache)).join('\n'),config.replyCountSpaces);
 if(!count){clear();return;}
 if(old&&old!==body)old.removeAttribute(COUNT_ATTR);
 const label=count.toLocaleString('ko-KR')+'자';
 if(body.getAttribute(COUNT_ATTR)!==label)body.setAttribute(COUNT_ATTR,label);
 replyHosts.set(row,body);
}
function flushReplyCounts(){
 replyTimer=0;
 for(const [row,body]of replyHosts)if(!row.isConnected||!row.matches(COUNT_ROW)){body.removeAttribute(COUNT_ATTR);replyHosts.delete(row);}
 for(const row of replyDirty)updateReplyCount(row);
 replyDirty.clear();
}
function queueReplyRows(node){
 const el=node?.nodeType===1?node:node?.parentElement;if(!el)return;
 const row=el.closest(COUNT_ROW);if(row)replyDirty.add(row);
 else el.querySelectorAll?.(COUNT_ROW).forEach(r=>replyDirty.add(r));
}
function scheduleReplyCounts(){if(!replyTimer)replyTimer=setTimeout(flushReplyCounts,450);}
function syncReplyCounts(){
 const key=JSON.stringify([config.replyCount,config.replyCountSpaces]);
 if(replySettingsKey===key&&(!config.replyCount||replyObserver))return;
 replySettingsKey=key;
 if(!config.replyCount){
  replyObserver?.disconnect();replyObserver=null;clearTimeout(replyTimer);replyTimer=0;
  for(const body of replyHosts.values())body.removeAttribute(COUNT_ATTR);
  replyHosts.clear();replyDirty.clear();document.getElementById('zts-reply-count-style')?.remove();return;
 }
 if(!document.getElementById('zts-reply-count-style')){
  const style=document.createElement('style');style.id='zts-reply-count-style';
  style.textContent='[role="log"][aria-label="Chat messages"] [data-zts-reply-count]::after{content:attr(data-zts-reply-count)!important;display:block!important;align-self:flex-end!important;width:max-content!important;max-width:100%!important;margin:2px 12px 3px auto!important;font:400 10px/1.3 -apple-system,BlinkMacSystemFont,sans-serif!important;color:var(--kt-ai-name,#8a8a91)!important;letter-spacing:0!important;pointer-events:none!important;}';
  document.documentElement.append(style);
 }
 document.querySelectorAll(COUNT_ROW).forEach(r=>replyDirty.add(r));scheduleReplyCounts();
 if(replyObserver)return;
 replyObserver=new MutationObserver(records=>{
  let removed=false;
  for(const r of records){
   if(r.target.nodeType===1&&r.target.closest('style,script,#zeta-theme-studio,#zts-header-control'))continue;
   queueReplyRows(r.target);for(const n of r.addedNodes)queueReplyRows(n);
   if(r.removedNodes.length)removed=true;
  }
  if(replyDirty.size||removed&&replyHosts.size)scheduleReplyCounts();
 });
 replyObserver.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','hidden','inert','aria-hidden','aria-busy','data-streaming','data-key','data-index','data-zlm-ooc-empty','data-zlm-hidden','data-zm-hidden']});
}

// Native text ranges preserve React's DOM and exclude Markdown emphasis.
let highlightObserver=null,highlightRegistry=null,highlightFrame=0,highlightResize=null;
const highlightBubbles=new Map(),dirtyBubbles=new Set();
function queueHighlightBubble(node){const el=node?.nodeType===1?node:node?.parentElement;if(!el)return;const bubble=el.closest(B);if(bubble)dirtyBubbles.add(bubble);else{if(el.matches?.(B))dirtyBubbles.add(el);el.querySelectorAll?.(B).forEach(b=>dirtyBubbles.add(b));}}
function clearMarker(b){for(const k of ['--zts-marker','--zts-marker-size','--zts-marker-pos'])b.style.removeProperty(k);}
function drawMarker(b,ranges){const box=b.getBoundingClientRect(),rects=ranges.flatMap(r=>[...r.getClientRects()]).filter(r=>r.width&&r.height);const color=rgba(config.highlightColor,config.highlightAlpha);if(!rects.length){clearMarker(b);return;}b.style.setProperty('--zts-marker',rects.map(()=>`linear-gradient(${color},${color})`).join(','));b.style.setProperty('--zts-marker-size',rects.map(r=>`${r.width}px ${r.height*config.highlightSize/100}px`).join(','));b.style.setProperty('--zts-marker-pos',rects.map(r=>`${r.left-box.left}px ${r.top-box.top+r.height*(1-config.highlightSize/100)}px`).join(','));}
function flushHighlights(){highlightFrame=0;if(!highlightRegistry)return;
 for(const [bubble,ranges]of highlightBubbles)if(!bubble.isConnected){ranges.forEach(r=>highlightRegistry.delete(r));highlightResize?.unobserve(bubble);clearMarker(bubble);highlightBubbles.delete(bubble);}
 for(const bubble of dirtyBubbles){(highlightBubbles.get(bubble)||[]).forEach(r=>highlightRegistry.delete(r));highlightBubbles.delete(bubble);if(!bubble.isConnected||!bubble.closest(chat))continue;
  const ranges=[],walker=document.createTreeWalker(bubble,NodeFilter.SHOW_TEXT);let t;
  while((t=walker.nextNode())){if(!t.textContent.trim()||t.parentElement.closest('em,i,code,pre,button,svg,.caption1,[aria-hidden="true"],[data-sentry-component="NarratorBubble"]')||t.parentElement.closest(B)!==bubble)continue;const range=document.createRange();range.selectNodeContents(t);ranges.push(range);highlightRegistry.add(range);}
  highlightBubbles.set(bubble,ranges);drawMarker(bubble,ranges);highlightResize?.observe(bubble);
 }dirtyBubbles.clear();
}
function syncHighlights(){
 if(!config.enabled||!config.highlightEnabled){highlightObserver?.disconnect();highlightObserver=null;highlightResize?.disconnect();highlightResize=null;for(const b of highlightBubbles.keys())clearMarker(b);cancelAnimationFrame(highlightFrame);highlightFrame=0;highlightRegistry=null;highlightBubbles.clear();dirtyBubbles.clear();return;}
 if(highlightObserver){for(const b of highlightBubbles.keys())dirtyBubbles.add(b);if(!highlightFrame)highlightFrame=requestAnimationFrame(flushHighlights);return;}
 highlightRegistry=new Set();highlightResize=new ResizeObserver(entries=>{for(const e of entries)dirtyBubbles.add(e.target);if(!highlightFrame)highlightFrame=requestAnimationFrame(flushHighlights);});
 document.querySelectorAll(B).forEach(b=>dirtyBubbles.add(b));flushHighlights();
 highlightObserver=new MutationObserver(records=>{for(const r of records){if(r.target.nodeType===1&&r.target.closest('style,script,#zeta-theme-studio,#zts-header-control'))continue;queueHighlightBubble(r.target);for(const n of r.addedNodes)queueHighlightBubble(n);}if(!highlightFrame)highlightFrame=requestAnimationFrame(flushHighlights);});
 highlightObserver.observe(document.documentElement,{subtree:true,childList:true,characterData:true});
}
function schedulePaint(){if(paintQueued)return;paintQueued=true;requestAnimationFrame(()=>{paintQueued=false;paint();});}
// Independent resource lifecycles: changing background never unloads a font, and vice versa.
function sameAsset(a,b){return a===b||!!a&&!!b&&a.id===b.id&&a.blob===b.blob;}
function sameAssetList(a,b){return a.length===b.length&&a.every((item,i)=>sameAsset(item,b[i]));}
function syncBackground(){
 const next=assets.find(a=>a.kind==='image'&&a.id===config.image)||null;
 if(sameAsset(next,activeBackground))return false;
 const previous=imageURL;imageURL=next?URL.createObjectURL(next.blob):'';activeBackground=next;
 if(previous)URL.revokeObjectURL(previous);
 return true;
}
function syncFonts(){
 const next=assets.filter(a=>a.kind==='font');
 if(sameAssetList(next,activeFonts))return fontLoadTask;
 activeFonts=next;const generation=++revision;
 for(const f of fontFaces)document.fonts.delete(f);fontFaces=[];loadedFonts.clear();fontEpoch++;
 fontLoadTask=Promise.all(next.map(async a=>{
  try{const face=new FontFace('zts-'+a.id,await a.blob.arrayBuffer());await face.load();if(generation!==revision)return;document.fonts.add(face);fontFaces.push(face);loadedFonts.add(a.id);}
  catch{if(generation===revision)status('사용할 수 없는 폰트가 있어요. 다른 파일로 교체하세요.');}
 })).then(()=>{if(generation===revision){fontEpoch++;schedulePaint();}});
 return fontLoadTask;
}
function installAssets(){syncBackground();const pending=syncFonts();schedulePaint();return pending;}
function frameElements(includeHidden=false){return [...document.querySelectorAll('iframe')].filter(f=>{try{return new URL(f.src,location.href).origin===FRAME&&/^\/v\d+\/(?:index\.html)?\/?$/.test(new URL(f.src,location.href).pathname)&&(includeHidden||(!f.hidden&&f.getAttribute('aria-hidden')!=='true'&&getComputedStyle(f).display!=='none'&&getComputedStyle(f).visibility!=='hidden'&&f.getClientRects().length>0));}catch{return false;}});}
const sentAssets=new WeakMap(),sentRoomAvatars=new WeakMap();
function sendState(target){
 try{const payload={type:CHANNEL,action:'state',config};const previous=sentAssets.get(target);if(!previous||!sameAssetList(previous,assets))payload.assets=assets;target.postMessage(payload,FRAME);if(payload.assets)sentAssets.set(target,assets.slice());}
 catch{status('채팅 화면에 설정을 전달하지 못했어요. 새로고침해 주세요.');}
}
function sendRoomAvatar(target,force=false){
 try{const key=currentRoomAvatarKey(),record=key===roomAvatarKey?roomAvatarRecord:null,token=JSON.stringify([key,record?.token||'']);if(!force&&sentRoomAvatars.get(target)===token)return;target.postMessage({type:CHANNEL,action:'room-avatar',roomAvatar:record,roomKey:key},FRAME);sentRoomAvatars.set(target,token);}
 catch{status('채팅 화면에 프로필 사진을 전달하지 못했어요.');}
}
function sendInitialState(target){if(!parentStateReady)return;sentAssets.delete(target);sendState(target);sendRoomAvatar(target,true);}
function changed(){config=sanitize(config);installAssets();save();clearTimeout(frameTimer);frameTimer=setTimeout(()=>frameElements().forEach(f=>sendState(f.contentWindow)),100);}
const seen=new WeakSet(),frameDocked=new WeakMap();let lastAck=0,frameHasState=false,parentStateReady=false;
window.addEventListener('message',event=>{const d=event.data;if(!d||d.type!==CHANNEL)return;
 if(TOP&&event.origin===FRAME&&frameElements(true).some(f=>f.contentWindow===event.source)){
  if(d.action==='avatar-roster'&&d.roomKey===currentRoomAvatarKey()&&Array.isArray(d.roster)){const next=d.roster.filter(a=>a&&/^[A-Za-z0-9_-]{1,100}$/.test(a.id)&&typeof a.name==='string').slice(0,100).map(a=>({id:a.id,name:a.name.slice(0,100)}));if(JSON.stringify(next)!==JSON.stringify(avatarRoster)){avatarRoster=next;if(shadow&&activeTab==='profile'&&!shadow.getElementById('panel').hidden)render();}}
  if(d.action==='ready'&&parentStateReady){sendInitialState(event.source);}if(d.action==='ack'){lastAck=Date.now();frameDocked.set(event.source,!!d.docked);connection();dockButton();}if(d.action==='capture'){frameCapture.set(event.source,!!d.active);dockButton();}if(d.action==='open')openPanel();
 }else if(isFrame&&event.source===parent&&HOSTS.includes(event.origin)&&d.action==='room-avatar'){
  showRoomAvatar(d.roomAvatar);parent.postMessage({type:CHANNEL,action:'avatar-roster',roomKey:d.roomKey,roster:collectAvatarRoster()},event.origin);
 }else if(isFrame&&event.source===parent&&HOSTS.includes(event.origin)&&d.action==='state'){
  config=sanitize(d.config);if(hasOwn(d,'roomAvatar'))showRoomAvatar(d.roomAvatar);if(d.assets)assets=validateAssets(d.assets);if(config.image!=='none'&&!assets.some(a=>a.id===config.image)){if(requestedImage!==config.image){requestedImage=config.image;parent.postMessage({type:CHANNEL,action:'ready'},event.origin);}return;}requestedImage='';frameHasState=true;installAssets();parent.postMessage({type:CHANNEL,action:'ack',docked:dockButton()},event.origin);
 }});
function validateAssets(list){if(!Array.isArray(list))return [];let size=0;return list.slice(0,20).filter(a=>{if(!a||!/^asset-[a-z0-9-]{1,80}$/.test(a.id)||!(a.blob instanceof Blob)||!['image','font'].includes(a.kind))return false;size+=a.blob.size;return size<=30*1024*1024&&a.blob.size<=12*1024*1024;}).map(a=>({id:a.id,kind:a.kind,name:String(a.name).slice(0,100),blob:a.blob}));}
function connection(){if(!shadow)return;const frames=frameElements();shadow.getElementById('connection').textContent=frames.length?(Date.now()-lastAck<20000?'채팅 화면 연결됨':'채팅 연결 대기 · 안 바뀌면 Safari의 기타 웹사이트 권한을 허용하세요.'):'제타 채팅방을 열면 실제 화면에 반영돼요.';}
let dock,dockParent;
const frameCapture=new WeakMap();
let lastCapture=false;
function captureMode(){
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const marked=new Set();
 for(const el of document.querySelectorAll('[data-sentry-component="CaptureModeHeader"],[data-sentry-component="CapturePreview"] header,header:has([data-testid^="capture-mode-header-"])'))if(visible(el))marked.add(el);
  for(const control of document.querySelectorAll('[data-testid^="capture-mode-header-"]')){
   if(!visible(control))continue;
   const bar=control.closest('[data-sentry-component="CaptureModeHeader"],header,nav,.kt-chat-header-layer,[class~="top-0"]');
   if(bar&&!bar.querySelector('[role="log"],[data-capture-page]')&&bar.getBoundingClientRect().height<180)marked.add(bar);
  }
  for(const bar of [...marked]){
   const outer=bar.parentElement?.closest('.kt-chat-header-layer,[class~="top-0"],[data-sentry-component="CaptureModeHeader"]');
   if(outer&&visible(outer)&&outer.getBoundingClientRect().height<180&&!outer.querySelector('[role="log"],[data-capture-page]'))marked.add(outer);
  }
 for(const el of document.querySelectorAll('header,h1,h2,h3,[role="heading"]')){
  if(!visible(el)||el.textContent.replace(/\s/g,'')!=='대화캡처')continue;
  let bar=el.closest('header')||el.parentElement;
  for(let i=0;i<4&&bar&&!bar.querySelector('button');i++)bar=bar.parentElement;
  if(bar&&bar!==document.body&&bar.getBoundingClientRect().height<180)marked.add(bar);
 }
 for(const el of document.querySelectorAll('[data-zts-capture-header]'))if(!marked.has(el))el.removeAttribute('data-zts-capture-header');
 for(const el of marked)if(!el.hasAttribute('data-zts-capture-header'))el.setAttribute('data-zts-capture-header','');
 return marked.size>0||[...document.querySelectorAll('[data-capture-page],[data-sentry-component="CapturePreview"],[data-sentry-component="CaptureModeHeader"],[data-testid="capture-mode-header-back"]')].some(visible);
}
function inChat(){return !!document.querySelector('[data-testid="chat-header-model"]')||!!document.querySelector(chat)||(!isFrame&&/^\/[^/]+\/rooms\/[^/]+\/?$/.test(location.pathname)&&frameElements().length>0);}
function openPanel(){if(!shadow||!inChat()||captureMode()||frameElements().some(f=>frameCapture.get(f.contentWindow)))return;const p=shadow.getElementById('panel');p.hidden=false;shadow.getElementById('launcher').setAttribute('aria-expanded','true');render();updatePreview();connection();shadow.getElementById('close').focus();}
function dockButton(){
 const capturing=captureMode()||(!isFrame&&frameElements().some(f=>frameCapture.get(f.contentWindow)));
 if(isFrame&&capturing!==lastCapture){lastCapture=capturing;for(const o of HOSTS)parent.postMessage({type:CHANNEL,action:'capture',active:capturing},o);}
 const model=!capturing&&inChat()?document.querySelector('[data-testid="chat-header-model"]'):null;
 if(dockParent&&dockParent!==model?.parentElement){dockParent.removeAttribute('data-zts-model-actions');dockParent=null;}
 if(shadow){host.style.setProperty('display',inChat()&&!capturing?'block':'none','important');if(!inChat()||capturing){shadow.getElementById('panel').hidden=true;shadow.getElementById('launcher').setAttribute('aria-expanded','false');}}
 if(model){
  if(!model.parentElement.matches('header,nav')){dockParent=model.parentElement;if(!dockParent.hasAttribute('data-zts-model-actions'))dockParent.setAttribute('data-zts-model-actions','');}
  if(!dock){dock=document.createElement('span');dock.id='zts-header-control';dock.style.cssText='display:inline-flex!important;flex:0 0 auto!important;align-items:center!important;margin-left:0!important;vertical-align:middle!important;';const sr=dock.attachShadow({mode:'open'});sr.innerHTML='<style>:host{display:inline-flex}button{all:unset;box-sizing:border-box;display:grid;place-items:center;width:30px;height:30px;border:1px solid #dedfe3;border-radius:50%;background:#f7f7f8;color:#53565c;cursor:pointer;font:16px/1 system-ui}button:focus,button:focus-visible{outline:none!important;box-shadow:none!important}button:hover{background:#ececef}svg{display:block;width:16px;height:16px;pointer-events:none}</style><button type="button" aria-label="테마 설정" title="테마 설정">'+studioIcon('settings')+'</button>';sr.querySelector('button').onclick=()=>{if(TOP)openPanel();else for(const o of HOSTS)parent.postMessage({type:CHANNEL,action:'open'},o);};}
  if(dock.dataset.zlmBefore!=='true')dock.dataset.zlmBefore='true';const next=model.nextElementSibling,anchor=next?.id==='zlm-button'&&next.dataset.placement==='header'?next:model;if(dock.previousElementSibling!==anchor)anchor.insertAdjacentElement('afterend',dock);
 }else if(dock?.isConnected)dock.remove();
 if(shadow)shadow.getElementById('launcher').hidden=capturing||!inChat()||!!model||frameElements().some(f=>frameDocked.get(f.contentWindow));
 return !!model;
}
if(isFrame){function ready(){dockButton();for(const origin of HOSTS)parent.postMessage({type:CHANNEL,action:'ready'},origin);}ready();window.addEventListener('pageshow',ready);let count=0;let timer=0;function retry(){ready();clearInterval(timer);if(frameHasState||document.hidden)return;count=0;timer=setInterval(()=>{if(frameHasState||document.hidden||++count>120){clearInterval(timer);timer=0;return;}ready();},250);}window.addEventListener('pageshow',retry);document.addEventListener('visibilitychange',()=>{if(!document.hidden)retry();});retry();let queued=false,lastChat=document.querySelector(chat);new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;const currentChat=document.querySelector(chat);if(currentChat!==lastChat){lastChat=currentChat;if(currentChat)ready();}if(!document.getElementById(STYLE)||renderedRoomAvatar&&!document.getElementById(ROOM_AVATAR_STYLE)||!document.documentElement.classList.contains('zts-enabled')&&config.enabled)schedulePaint();const before=!!dock?.isConnected;const now=dockButton();if(before!==now)for(const o of HOSTS)parent.postMessage({type:CHANNEL,action:'ack',docked:now},o);});}).observe(document.documentElement,{childList:true,subtree:true});return;}
try{const saved=await readSaved();if(saved){config=sanitize(saved.config);assets=validateAssets(saved.assets);presets=sanitizePresets(saved.presets);}}catch{ /* Editor remains usable; saving reports the failure. */ }
function node(tag,text,attributes={}){const el=document.createElement(tag);if(text!==null)el.textContent=text;for(const [k,v]of Object.entries(attributes))el.setAttribute(k,v);return el;}

function studioIcon(name){
 const paths={
  settings:'<circle cx="12" cy="12" r="3"/><path d="m9.5 3-.5 2.5-2 .9-2.2-1.1-2 3.4 1.8 1.7v2.8l-1.8 1.7 2 3.4 2.2-1.1 2 .9.5 2.5h4l.5-2.5 2-.9 2.2 1.1 2-3.4-1.8-1.7v-2.8l1.8-1.7-2-3.4L16 6.4l-2-.9-.5-2.5z"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  edit:'<path d="m14 5 5 5M4 20l4.5-1 12-12a2.12 2.12 0 0 0-3-3l-12 12L4 20Z"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v6m4-6v6"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  upload:'<path d="M12 15V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  reset:'<path d="M4 4v6h6M4 10a8 8 0 1 1 1.6 7.1"/>'
 };
 if(!Object.prototype.hasOwnProperty.call(paths,name))return '';
 return '<svg class="zts-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+paths[name]+'</svg>';
}
function studioIconButton(b,name,label,withText=false){
 b.classList.add(withText?'zts-icon-text':'zts-icon-only');
 b.innerHTML=studioIcon(name);
 if(withText){const t=document.createElement('span');t.textContent=label;b.append(t);}
 else{b.setAttribute('aria-label',label);b.title=label;}
 return b;
}
function studioChevron(open){const e=document.createElement('span');e.className='zts-chevron';e.innerHTML=studioIcon(open?'up':'down');return e;}
function button(text,fn){const b=node('button',text,{type:'button'});b.addEventListener('click',fn);const names={'삭제':'trash','수정':'edit','−':'minus','+':'plus'};if(Object.prototype.hasOwnProperty.call(names,text))studioIconButton(b,names[text],text==='−'?'줄이기':text==='+'?'늘리기':text);return b;}
function run(fn){return async()=>{try{await fn();}catch(e){status(e.message||'작업하지 못했어요. 다시 시도하세요.');}};}
host=node('div',null,{id:'zeta-theme-studio'});host.style.cssText='all:initial!important;display:none!important;position:fixed!important;z-index:2147483646!important;top:12px!important;right:68px!important;';shadow=host.attachShadow({mode:'open'});
shadow.innerHTML=`<style>

:host{font:13px/1.5 Arial,sans-serif;color:#35383d;color-scheme:light}*{box-sizing:border-box;font-family:Arial,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif!important}button,input,select{font:inherit}button{cursor:pointer;color:#51555b;background:#f3f4f5;border:0;border-radius:8px;padding:7px 11px;min-height:32px;font-size:12px}button:hover{background:#e9ebed}button:focus,button:focus-visible,input:focus,input:focus-visible,select:focus,select:focus-visible{outline:none!important;box-shadow:none!important}button:disabled{cursor:default;opacity:.5}#launcher{display:grid;place-items:center;width:30px;height:30px;min-height:30px;padding:0;border:1px solid #dedfe3;border-radius:50%;background:#f7f7f8}#panel{position:fixed;top:var(--zts-center-y,50%);left:var(--zts-center-x,50%);right:auto;bottom:auto;transform:translate(-50%,-50%);width:370px;height:540px;max-height:min(60dvh,var(--zts-visible-height,100dvh));max-width:min(calc(100vw - 24px),var(--zts-visible-width,100vw));background:#fff;border:1px solid #e6e7e9;border-radius:16px;box-shadow:0 8px 32px #00000016;display:flex;flex-direction:column;overflow:hidden}#panel[hidden],#launcher[hidden]{display:none!important}.head{display:flex;align-items:center;justify-content:space-between;padding:9px 14px 4px;gap:8px;flex-shrink:0}.head small{display:block;color:#858990;font-size:9px;letter-spacing:.3px}#close{display:grid;place-items:center;width:30px;height:30px;min-height:30px;padding:0;font-size:20px;font-weight:400;background:transparent;color:#868b92;border-radius:50%}#close:hover{background:#f3f4f5}#tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));margin:0 12px 6px;padding:3px;gap:2px;flex-shrink:0;border-radius:9px;background:#f2f3f4}#tabs button{padding:5px 0;min-height:30px;min-width:0;font-size:11px;border-radius:6px;background:transparent;color:#858990}#tabs button[aria-selected="true"]{background:#fff;color:#30343a;font-weight:600;box-shadow:0 1px 3px #0000000c}#content{overflow-y:auto;padding:0 14px 10px;overscroll-behavior:contain;flex:1;min-height:0;scrollbar-width:thin}.section-intro{margin:0;padding:6px 0 8px;color:#9a9ea4;font-size:10px}.field{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px;margin:0;padding:9px 0;min-height:48px;border-bottom:1px solid #f1f2f3}.field label{font-size:12px;font-weight:400;line-height:1.5;color:#555a61}.stepper{display:flex;align-items:center;gap:0;padding:2px;border-radius:8px;background:#f3f4f5}.stepper button{width:25px;height:26px;min-height:26px;padding:0;font-size:15px;background:transparent;color:#747a83;border-radius:6px;touch-action:manipulation}.stepper button:hover{background:#e5e7ea}.stepper input[type=number]{width:38px;height:26px;min-height:26px;padding:2px;text-align:center;border:0;border-radius:5px;background:transparent;color:#343940;font-size:13px;font-variant-numeric:tabular-nums;appearance:textfield;-moz-appearance:textfield}.stepper input:focus{background:#fff}.stepper input::-webkit-inner-spin-button,.stepper input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}.field input[type=color]{width:42px;height:28px;padding:3px;background:#f3f4f5;border:0;border-radius:7px;cursor:pointer}.field input[type=color]::-webkit-color-swatch-wrapper{padding:1px}.field input[type=color]::-webkit-color-swatch{border:1px solid #00000012;border-radius:4px}.field select{width:136px;max-width:100%;font-size:12px;padding:7px 8px;border:0;border-radius:7px;background:#f3f4f5;color:#555a61}.field input[type=checkbox],#enabled{appearance:none;-webkit-appearance:none;position:relative;width:32px;height:20px;flex-shrink:0;margin:0;border:0;border-radius:999px;background:#dfe2e5;cursor:pointer}.field input[type=checkbox]::before,#enabled::before{content:"";position:absolute;left:3px;top:3px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 2px #0002}.field input[type=checkbox]:checked,#enabled:checked{background:#626973}.field input[type=checkbox]:checked::before,#enabled:checked::before{transform:translateX(12px)}#content h3{font-size:12px;font-weight:600;color:#4c5158;margin:18px 0 8px}input[type=file]{display:block;width:100%;font-size:11px;border:0;border-radius:8px;padding:8px;background:#f5f6f7;margin:8px 0}input[type=file]::file-selector-button{border:0;border-radius:5px;padding:5px 8px;background:#e8eaed;color:#555;margin-right:8px}input[type=text]{width:100%;padding:9px 10px;border:1px solid #eceef0;border-radius:8px;background:#fafafa;margin:0 0 8px;font-size:16px}input[type=text]:focus,input[type=text]:focus-visible{outline:none;box-shadow:none}#ooc-search{font-size:12px;line-height:1.5;-webkit-text-size-adjust:100%}#ooc-search::placeholder{font-size:12px}@supports (-webkit-touch-callout:none){@media (pointer:coarse){#ooc-search:focus{font-size:16px}}}input[type=text]::placeholder{font-size:12px;color:#969ba2;opacity:1}.note{font-size:11px;color:#91969d;line-height:1.6}.row{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 0}.row button{font-size:11px}.asset{display:flex;align-items:center;gap:6px;padding:9px 0;border-bottom:1px solid #f0f1f2;overflow-wrap:anywhere;font-size:12px}.asset button{font-size:11px;min-height:30px;padding:4px 8px;flex-shrink:0}.preset-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.enable-row{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f0f1f2;font-size:12px}footer{padding:6px 14px;background:#fafafa;border-top:1px solid #f0f1f2;font-size:9px;color:#969ba2;flex-shrink:0}#status:empty,#connection:empty{display:none}#connection{margin-top:2px}
.asset-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:16px 0 8px}#content .asset-toolbar h3{margin:0;font-size:12px;font-weight:600}.upload-control input[hidden]{display:none!important}.upload-control button{font-size:12px;min-height:32px;padding:5px 10px;border:0;background:#f0f1f3;border-radius:8px}.asset-file{display:flex;align-items:center;gap:8px;padding:8px;margin:6px 0;border:1px solid #eceef0;border-radius:10px;background:#fff;min-width:0}.asset-file[data-selected="true"]{background:#f6f7f8;border-color:#cdd0d4}.asset-thumb{width:34px;height:34px;flex:0 0 34px;object-fit:cover;border-radius:6px;background:#edeef0}.font-thumb{display:grid;place-items:center;color:#72767c}.asset-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:#5d6269}.asset-file button{flex:0 0 auto;margin:0;padding:4px 6px;min-height:30px;font-size:11px;border:0;background:transparent;color:#70757c}.asset-file button:hover{background:#e9ebee}.asset-file[data-selected="true"] button:first-of-type{color:#30353b;font-weight:600}.plain-background{width:100%;text-align:left;font-size:12px;min-height:34px;padding:7px 10px;border:1px solid #eceef0;border-radius:8px;color:#686d74;background:#fff}.plain-background[aria-pressed="true"]{background:#f0f1f3;border-color:#cdd0d4;color:#30353b}.reset-row{justify-content:flex-end;margin:12px 0 0}.reset-row button{padding:4px 0;min-height:30px;border:0;background:transparent;font-size:11px;color:#8a8e95}
@media(max-width:520px){#panel{width:calc(100vw - 16px);max-width:min(calc(100vw - 16px),var(--zts-visible-width,100vw));height:52dvh;max-height:min(calc(100dvh - 24px),var(--zts-visible-height,100dvh))}.head{padding:7px 12px 4px}#tabs{margin-left:10px;margin-right:10px}#content{padding:0 12px 10px}}
 .ooc-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:5px 0 10px}.ooc-bar strong{font-size:12px;color:#4c5158}.room-avatar-box{padding:8px 0 11px;border-bottom:1px solid #f0f1f2}.room-avatar-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0;margin-bottom:3px}.room-avatar-heading>strong{font-size:12px;font-weight:600;color:#555a61;flex:1;min-width:0}.room-avatar-picker{position:relative;flex:0 1 44%;min-width:80px;max-width:148px}.room-avatar-picker .room-avatar-select{display:block;width:100%;min-width:0;min-height:30px;appearance:none;-webkit-appearance:none;-moz-appearance:none;margin:0;padding:6px 25px 6px 10px;border:0;border-radius:8px;background:#f3f4f5;color:#555a61;font-size:12px;line-height:1.45;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;box-shadow:none}.room-avatar-picker .room-avatar-select:hover{background:#e9ebed}.room-avatar-picker .zts-chevron{position:absolute;right:8px;top:50%;transform:translateY(-50%);pointer-events:none}.room-avatar-picker .room-avatar-select:focus-visible{background:#e9ebed}.room-avatar-row{display:flex;align-items:center;gap:6px;margin-top:8px;min-width:0}.room-avatar-preview{width:36px;height:36px;flex:0 0 36px;overflow:hidden;background:#f0f1f2;color:#92969c;display:grid;place-items:center;font-size:10px}.room-avatar-preview img{width:100%;height:100%;object-fit:cover}.room-avatar-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.room-avatar-name{font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.room-avatar-info small{color:#969ba2;font-size:10px}.room-avatar-row input[hidden]{display:none!important}.room-avatar-row button{flex-shrink:0;min-height:28px;padding:5px 7px;font-size:11px}.ooc-head-actions{display:flex;gap:5px;align-items:center}.ooc-head-actions input[hidden]{display:none!important}.ooc-head-actions button{min-height:29px;font-size:11px;padding:5px 8px}.ooc-card{border-bottom:1px solid #f0f1f2;padding:7px 0}.ooc-clipboard-row{display:flex;align-items:center;gap:6px;min-width:0}.ooc-clipboard-row .ooc-open{flex:1;min-width:0;width:auto}.ooc-quick-copy{display:inline-flex;align-items:center;justify-content:center;flex:0 0 30px;width:30px;height:30px;min-height:30px;padding:0;color:#626973;background:transparent;border-radius:6px}.ooc-quick-copy:hover{background:#edf0f2;color:#424b54}.ooc-quick-copy svg{display:block;width:16px;height:16px;pointer-events:none}.ooc-quick-copy:focus-visible{outline:2px solid #aeb7c0!important;outline-offset:2px}.ooc-clipboard-text{margin:5px 0 0;padding:11px 12px;background:#f5f6f7;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.65 system-ui;user-select:text;-webkit-user-select:text}.ooc-editor #ooc-mine{min-height:150px}.ooc-open{display:flex;width:100%;align-items:center;gap:8px;text-align:left;background:transparent;padding:8px 5px;min-width:0}.ooc-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:600}.ooc-date{font-size:10px;color:#969ba2;flex-shrink:0}.ooc-actions{display:flex;justify-content:flex-end;gap:5px;margin:7px 0}.ooc-actions button,.ooc-msg button{min-height:26px;padding:4px 8px;font-size:11px}.ooc-thread{padding:10px 8px;background:#f5f6f7;border-radius:10px;display:flex;flex-direction:column;gap:10px}.ooc-msg{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0}.ooc-msg.mine{align-items:flex-end}.ooc-msg small{font-size:10px;color:#858990}.ooc-bubble{max-width:88%;white-space:pre-wrap;overflow-wrap:anywhere;padding:9px 11px;border-radius:12px 12px 12px 4px;background:#fff;color:#242424;font-size:12px;line-height:1.6;user-select:text;-webkit-user-select:text}.ooc-msg.mine .ooc-bubble{border-radius:12px 12px 4px 12px;background:#fee500}.ooc-editor label{display:block;font-size:11px;color:#686d74;margin:9px 0 4px}.ooc-editor textarea{display:block;width:100%;min-height:86px;resize:vertical;border:1px solid #eceef0;border-radius:8px;padding:9px 10px;background:#fafafa;color:#35383d;font:16px/1.5 Arial,sans-serif}.ooc-editor textarea::placeholder{font-size:12px;color:#969ba2;opacity:1}.ooc-editor textarea::-webkit-input-placeholder{font-size:12px;color:#969ba2;opacity:1}.ooc-editor textarea:focus{outline:none;border-color:#cdd0d4}.ooc-editor .ooc-save{background:#626973;color:white}.ooc-export-bar{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:0 0 5px}.ooc-export-bar select{min-width:0;max-width:55%;padding:6px 8px;border:0;border-radius:7px;background:#f3f4f5;color:#555a61;font-size:11px}.ooc-export-bar button{min-height:29px;font-size:11px}.ooc-actions{flex-wrap:wrap}

 .zts-icon{display:block;flex:none;width:16px;height:16px;pointer-events:none}
 #close .zts-icon,#launcher .zts-icon{width:16px;height:16px}
 #launcher{background:transparent;border-color:transparent}
 #launcher:hover{background:#f0f2f4}
 #panel button.zts-icon-only{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;flex:0 0 auto;width:30px;height:30px;min-width:30px;min-height:30px;padding:0;border:0;border-radius:6px;background:transparent;color:#626973;box-shadow:none}
 #panel button.zts-icon-only:hover:not(:disabled){background:#edf0f2;color:#424b54}
 #panel button.zts-icon-only[aria-label="삭제"]:hover:not(:disabled){background:#f9edef;color:#a45159}
 #panel button.zts-icon-only:focus-visible,#panel button.zts-icon-text:focus-visible,#close:focus-visible,#launcher:focus-visible{outline:2px solid #aeb7c0!important;outline-offset:2px}
 #panel .stepper button.zts-icon-only{width:25px;min-width:25px;height:26px;min-height:26px}
 #panel .stepper .zts-icon{width:13px;height:13px}
 #panel .zts-icon-text{display:inline-flex;align-items:center;justify-content:center;gap:4px}
 #panel .zts-icon-text .zts-icon{width:13px;height:13px}
 #panel .zts-chevron{display:inline-flex;align-items:center;justify-content:center;flex:none;color:#969ba2}
 #panel .zts-chevron .zts-icon{width:12px;height:12px}
 #panel .ooc-actions{gap:4px}
</style><button id="launcher" hidden type="button" aria-expanded="false" aria-label="테마 설정" title="테마 설정">${studioIcon('settings')}</button><section id="panel" role="dialog" aria-label="테마 편집기" hidden><div class="head"><div><small>제타 테마 스튜디오</small></div><button id="close" type="button" aria-label="설정 닫기" title="닫기">${studioIcon('close')}</button></div><nav id="tabs" role="tablist" aria-label="설정 종류"></nav><div id="content" role="tabpanel"></div><footer><div id="status">카카오톡 기본 테마 · 변경한 항목만 덮어씁니다</div><div id="connection"></div></footer></section>`;
document.documentElement.append(host);
const panel=shadow.getElementById('panel'),launcher=shadow.getElementById('launcher'),content=shadow.getElementById('content');
const vv=window.visualViewport;
if(vv){const update=()=>{const x=vv.offsetLeft+vv.width/2,y=vv.offsetTop+vv.height/2;panel.style.setProperty('--zts-center-x',x+'px');panel.style.setProperty('--zts-center-y',y+'px');panel.style.setProperty('--zts-visible-width',Math.max(1,Math.floor(vv.width-16))+'px');panel.style.setProperty('--zts-visible-height',Math.max(1,Math.floor(vv.height-24))+'px');};vv.addEventListener('resize',update);vv.addEventListener('scroll',update);window.addEventListener('pageshow',update);update();}
function close(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');dock?.shadowRoot?.querySelector('button')?.focus();}
launcher.onclick=()=>{if(!inChat())return;panel.hidden=!panel.hidden;launcher.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden){connection();frameElements().forEach(f=>{sendState(f.contentWindow);sendRoomAvatar(f.contentWindow,true);});render();updatePreview();shadow.getElementById('close').focus();setTimeout(connection,2500);}};
shadow.getElementById('close').onclick=close;shadow.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
for(const [key,[label]] of Object.entries(GROUPS)){const b=button(label,()=>{activeTab=key;render();});b.dataset.tab=key;b.setAttribute('role','tab');shadow.getElementById('tabs').append(b);}
function field(key){const spec=SPECS[key],row=node('div',null,{class:'field'}),id='zts-'+key,label=node('label',spec[0]+(spec[4]?'('+spec[4]+')':''),{for:id});row.append(label);let input;
 if(key.endsWith('Font')){input=node('select');input.append(node('option','기본 폰트',{value:'default'}));for(const a of assets.filter(a=>a.kind==='font'))input.append(node('option',a.name,{value:a.id}));}
 else if(typeof spec[1]==='object'){input=node('select');for(const [value,text]of Object.entries(spec[1]))input.append(node('option',text,{value}));}
 else if(typeof DEFAULT[key]==='boolean'){input=node('input',null,{type:'checkbox'});input.checked=config[key];}
 else if(typeof DEFAULT[key]==='number'){
  const control=node('div',null,{class:'stepper'});input=node('input',null,{type:'number',min:spec[1],max:spec[2],step:spec[3],inputmode:spec[3]<1?'decimal':'numeric',id});input.value=config[key];
  const commit=value=>{if(!Number.isFinite(value)){input.value=config[key];return;}value=Math.min(spec[2],Math.max(spec[1],value));value=Number((spec[1]+Math.round((value-spec[1])/spec[3])*spec[3]).toFixed(4));if(!config._custom.includes(key))config._custom.push(key);config[key]=value;input.value=value;changed();};
  input.addEventListener('change',()=>commit(input.value.trim()===''?NaN:Number(input.value)));
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){input.blur();}if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();commit(config[key]+(e.key==='ArrowUp'?1:-1)*spec[3]);}});
  input.addEventListener('wheel',e=>{if(document.activeElement===host&&shadow.activeElement===input)input.blur();},{passive:true});
  const minus=button('−',()=>commit(config[key]-spec[3])),plus=button('+',()=>commit(config[key]+spec[3]));minus.setAttribute('aria-label',spec[0]+' 줄이기');plus.setAttribute('aria-label',spec[0]+' 늘리기');minus.title=spec[0]+' 줄이기';plus.title=spec[0]+' 늘리기';
  control.append(minus,input,plus);row.append(control);return row;
 }
 else input=node('input',null,{type:'color'});
 input.id=id;if(input.type!=='checkbox')input.value=config[key];input.addEventListener('input',()=>{if(!config._custom.includes(key))config._custom.push(key);config[key]=input.type==='checkbox'?input.checked:typeof DEFAULT[key]==='number'?Number(input.value):input.value;changed();});row.append(input);return row;}
function upload(kind){const input=node('input',null,{type:'file',accept:kind==='font'?'.ttf,.otf,.woff,.woff2':'image/png,image/jpeg,image/webp,image/gif'});input.setAttribute('aria-label',kind==='font'?'폰트 파일 업로드':'배경 이미지 업로드');input.addEventListener('change',run(async()=>{
 const f=input.files[0];if(!f)return;if(assets.length>=20)throw Error('파일은 최대 20개예요. 사용하지 않는 파일을 삭제하세요.');
 if(f.size>(kind==='font'?12:8)*1024*1024)throw Error(kind==='font'?'폰트는 12MB 이하로 넣어 주세요.':'이미지는 8MB 이하로 넣어 주세요.');
 if(assets.reduce((n,a)=>n+a.blob.size,0)+f.size>30*1024*1024)throw Error('업로드 파일 합계는 30MB까지 저장할 수 있어요.');
 const id='asset-'+makeUUID();
 if(kind==='font'){if(!/\.(ttf|otf|woff2?)$/i.test(f.name))throw Error('지원하지 않는 폰트 형식이에요.');await new FontFace('zts-check',await f.arrayBuffer()).load();}
 else {if(!/^image\/(png|jpeg|webp|gif)$/.test(f.type))throw Error('PNG·JPG·WebP·GIF 이미지를 선택하세요.');const url=URL.createObjectURL(f);try{await new Promise((resolve,reject)=>{const im=new Image();im.onload=resolve;im.onerror=()=>reject(Error('이미지를 읽지 못했어요.'));im.src=url;});}finally{URL.revokeObjectURL(url);}}
 assets.push({id,name:f.name,kind,blob:f});if(kind==='image')config.image=id;else {config.dialogFont=id;if(!config._custom.includes('dialogFont'))config._custom.push('dialogFont');}changed();render();
 }));const wrap=node('div',null,{class:'upload-control'});input.hidden=true;const pick=studioIconButton(button('',()=>input.click()),'plus',kind==='font'?'폰트 추가':'이미지 추가',true);wrap.append(input,pick);return wrap;}
function assetList(kind){for(const a of assets.filter(a=>a.kind===kind)){const row=node('div',null,{class:'asset asset-file'});if(kind==='image'){const thumb=node('img',null,{class:'asset-thumb',alt:''});const url=URL.createObjectURL(a.blob);thumb.onload=thumb.onerror=()=>URL.revokeObjectURL(url);thumb.src=url;row.append(thumb);}else row.append(node('span','Aa',{class:'asset-thumb font-thumb'}));row.append(node('span',a.name,{class:'asset-name',title:a.name}));row.dataset.selected=String(kind==='image'&&config.image===a.id);if(kind==='image')row.append(button(config.image===a.id?'사용 중':'사용',()=>{config.image=a.id;changed();render();}));row.append(button('삭제',()=>{if(!confirm('이 파일을 삭제할까요? 이 파일을 쓰는 프리셋에도 적용됩니다.'))return;assets=assets.filter(x=>x.id!==a.id);for(const c of [config,...presets.map(p=>p.config)])for(const key of ['image','dialogFont','actionFont','nameFont','narratorFont'])if(c[key]===a.id)c[key]=DEFAULT[key];changed();render();}));content.append(row);}}
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=node('a',null,{href:url,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
async function backup(){const snapshot=snapshotThemeState();const encoded=await Promise.all(snapshot.assets.map(async a=>({...a,blob:await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(a.blob);})})));download('zeta-theme-studio-backup.json',JSON.stringify({version:1,config:snapshot.config,presets:snapshot.presets,assets:encoded}),'application/json');status('설정·이미지·폰트가 포함된 백업을 내려받았어요.');}
function settings(){content.append(node('p','설정은 이 브라우저에 저장돼요. 사이트 데이터를 지우거나 다른 기기로 옮기기 전에는 파일까지 포함된 백업을 내려받으세요.',{class:'note'}));const enabled=node('label','테마 적용',{class:'enable-row'});const checkbox=node('input',null,{type:'checkbox',id:'enabled'});checkbox.checked=config.enabled;checkbox.onchange=()=>{config.enabled=checkbox.checked;changed();};enabled.append(checkbox);content.append(enabled);
 const name=node('input',null,{type:'text',placeholder:'프리셋 이름',maxlength:40,'aria-label':'프리셋 이름'});content.append(node('h3','내 프리셋'),name,button('현재 설정 저장',()=>{const n=name.value.trim();if(!n)return status('프리셋 이름을 적어 주세요.');const existing=presets.find(p=>p.name===n);if(existing){if(!confirm('같은 이름의 프리셋을 덮어쓸까요?'))return;existing.config=sanitize(config);}else{if(presets.length>=30)return status('프리셋은 30개까지 저장돼요.');presets.push({name:n,config:sanitize(config)});}save();render();}));
 for(const p of presets){const row=node('div',null,{class:'asset'});row.append(node('span',p.name,{class:'preset-name',title:p.name}));row.append(button('적용',()=>{config=sanitize(p.config);changed();render();}),button('삭제',()=>{presets=presets.filter(x=>x!==p);save();render();}));content.append(row);}
 const row=node('div',null,{class:'row'});row.append(button('전체 백업 다운로드',run(backup)),button('설정 초기화',()=>{if(confirm('테마 설정을 기본값으로 되돌릴까요? 업로드 파일과 프리셋은 유지됩니다.')){config={...DEFAULT,_custom:[]};changed();render();}}));content.append(row);
 const restore=node('input',null,{type:'file',accept:'.json','aria-label':'백업 파일 복원'});restore.addEventListener('change',run(async()=>{const f=restore.files[0];if(!f)return;if(f.size>44*1024*1024)throw Error('백업 파일이 너무 커요.');const data=JSON.parse(await f.text());if(!data||data.version!==1||!data.config||typeof data.config!=='object'||Array.isArray(data.config)||!Array.isArray(data.assets)||data.assets.length>20)throw Error('Theme Studio 백업 파일이 아니에요.');
 const restored=[];for(const a of data.assets){if(!a||typeof a.blob!=='string'||!/^data:[a-z0-9.+/-]*;base64,[a-z0-9+/=]*$/i.test(a.blob))throw Error('잘못된 파일 데이터예요.');const [header,b64]=a.blob.split(',');const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));restored.push({...a,blob:new Blob([bytes],{type:header.slice(5).split(';')[0]})});}
 const valid=validateAssets(restored);if(valid.length!==restored.length||new Set(valid.map(a=>a.id)).size!==valid.length)throw Error('파일 크기 또는 형식을 확인해 주세요.');if(!confirm('현재 설정·업로드 파일·프리셋을 백업 내용으로 교체할까요?'))return;
 const nextConfig=sanitize(data.config),nextPresets=sanitizePresets(data.presets,true);
 config=nextConfig;assets=valid;presets=nextPresets;changed();render();status('백업을 불러왔어요.');}));content.append(node('h3','백업 복원'),restore);}
// OOC clipboard: single editable text; legacy reply field is retained for lossless backup. Never automatically sent to chat or iframe.
const OOC_PREFIX='ooc:';
let oocOpenId=null,oocEditing=null,oocQuery='',oocExportFormat='md';
function oocClipboardText(record){return record.mine.trim()?record.mine:record.reply;}
function oocClipboardDraft(record){return {...record,mine:oocClipboardText(record)};}
async function oocRecords(){
 const database=await db();
 return new Promise((resolve,reject)=>{const req=database.transaction('data').objectStore('data').getAll(IDBKeyRange.bound(OOC_PREFIX,OOC_PREFIX+'\uffff'));req.onsuccess=()=>resolve(req.result.filter(v=>v&&typeof v.id==='string'&&typeof v.title==='string'&&typeof v.mine==='string'&&typeof v.reply==='string').sort((a,b)=>b.updated-a.updated));req.onerror=()=>reject(req.error);});
}
async function oocWrite(record,remove=false){
 const database=await db();
 return new Promise((resolve,reject)=>{const tx=database.transaction('data','readwrite'),store=tx.objectStore('data'),key=OOC_PREFIX+record.id;if(remove)store.delete(key);else store.put(record,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});
}
async function oocCopy(value){
 try{await navigator.clipboard.writeText(value);}catch{
  const t=node('textarea',null,{'aria-label':'복사할 내용'});t.value=value;t.style.cssText='position:fixed;left:0;top:0;opacity:0;pointer-events:none;';shadow.append(t);t.focus();t.select();t.setSelectionRange(0,value.length);
  try{if(!document.execCommand('copy'))throw Error('복사하지 못했어요. 항목을 열어 텍스트를 직접 선택해 주세요.');}finally{t.remove();}
 }
 status('OOC 내용을 복사했어요.');
}
function oocExport(records,format,single=false){
 if(!records.length){status('내보낼 OOC가 없어요.');return;}
 const stamp=new Date().toISOString().slice(0,10);
 const base=single?(records[0].title.replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').replace(/[. ]+$/g,'').trim().slice(0,70)||'OOC'):'OOC-보관함';
 const filename=base+'-'+stamp+'.'+format;
 const date=value=>{const d=new Date(value);return Number.isFinite(d.getTime())?d.toISOString():'';};
 if(format==='json'){
  download(filename,JSON.stringify({version:1,type:'zeta-theme-studio-ooc',exportedAt:new Date().toISOString(),records},null,2),'application/json;charset=utf-8');
 }else{
  const md=format==='md';
  const text=records.map(a=>[
   (md?'# ':'')+a.title.replace(/[\r\n]+/g,' '),
   '저장: '+date(a.created)+'\n수정: '+date(a.updated),
   (md?'## ':'')+'OOC',oocClipboardText(a),
   ...(a.mine.trim()&&a.reply.trim()&&a.reply!==a.mine?[(md?'## ':'')+'기존 보관 응답',a.reply]:[])
  ].join('\n\n')).join('\n\n---\n\n')+'\n';
  download(filename,(md?'':'\uFEFF')+text,md?'text/markdown;charset=utf-8':'text/plain;charset=utf-8');
 }
 status(records.length+'개의 OOC 내보내기를 요청했어요.');
}
function oocParseImport(raw){
 let data;try{data=JSON.parse(raw.replace(/^\uFEFF/,''));}catch{throw Error('JSON 파일을 읽을 수 없어요.');}
 if(!data||data.version!==1||data.type!=='zeta-theme-studio-ooc'||!Array.isArray(data.records))throw Error('테마 스튜디오 OOC 내보내기 파일을 선택해 주세요.');
 if(data.records.length>20000)throw Error('한 번에 20,000개까지 불러올 수 있어요.');
 const validDate=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
 return data.records.map(a=>{
  if(!a||typeof a.id!=='string'||!a.id||a.id.length>128||typeof a.title!=='string'||!a.title.trim()||a.title.length>100||typeof a.mine!=='string'||typeof a.reply!=='string'||(!a.mine.trim()&&!a.reply.trim())||!validDate(a.created)||!validDate(a.updated))throw Error('잘못된 OOC 항목이 있어요. 기존 보관함은 변경되지 않았어요.');
  return {id:a.id,title:a.title,mine:a.mine,reply:a.reply,created:a.created,updated:a.updated};
 });
}
function oocMergePlan(existing,incoming,newId){
 const ids=new Set(existing.map(a=>a.id));
 const fingerprint=a=>JSON.stringify([a.title,a.mine,a.reply,a.created,a.updated]);
 const seen=new Set(existing.map(fingerprint)),added=[];
 let skipped=0,conflicts=0;
 for(const a of incoming){
  const key=fingerprint(a);if(seen.has(key)){skipped++;continue;}
  let id=a.id;
  if(ids.has(id)){do{id=newId();}while(ids.has(id));conflicts++;}
  const entry={...a,id};ids.add(id);seen.add(key);added.push(entry);
 }
 return {added,skipped,conflicts};
}
async function oocImport(records){
 const database=await db();
 return new Promise((resolve,reject)=>{
  const tx=database.transaction('data','readwrite'),store=tx.objectStore('data');
  let result,problem;
  tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(problem||tx.error);tx.onabort=()=>reject(problem||tx.error||Error('불러오기를 완료하지 못했어요.'));
  const req=store.getAll(IDBKeyRange.bound(OOC_PREFIX,OOC_PREFIX+'\uffff'));
  req.onsuccess=()=>{try{
   result=oocMergePlan(req.result,records,()=>makeUUID());
   for(const a of result.added)store.add(a,OOC_PREFIX+a.id);
  }catch(e){problem=e;tx.abort();}};
 });
}
function oocArchive(){
 const root=node('div');content.append(root);
 const live=()=>root.isConnected&&activeTab==='ooc';
 const header=node('div',null,{class:'ooc-bar'});header.append(node('strong','OOC 클립보드'));if(!oocEditing){
  const tools=node('div',null,{class:'ooc-head-actions'});
  const file=node('input',null,{type:'file',accept:'.json,application/json','aria-label':'OOC JSON 불러오기'});file.hidden=true;
  const load=studioIconButton(button('',()=>file.click()),'upload','불러오기',true);
  file.addEventListener('change',run(async()=>{
   const f=file.files?.[0];if(!f)return;
   load.disabled=true;
   try{
    if(f.size>100*1024*1024)throw Error('100MB 이하의 JSON 파일을 선택해 주세요.');
    const records=oocParseImport(await f.text());
    if(!records.length){status('불러올 OOC가 없어요.');return;}
    const result=await oocImport(records);
    oocQuery='';
    if(live()&&!oocEditing)render();
    status('불러오기 완료 · '+result.added.length+'개 추가 · '+result.skipped+'개 중복 제외'+(result.conflicts?' · '+result.conflicts+'개 별도 보관':''));
   }finally{load.disabled=false;file.value='';}
  }));
  tools.append(file,load,studioIconButton(button('',()=>{oocEditing={id:null,title:'',mine:'',reply:''};render();}),'plus','추가',true));header.append(tools);
 }root.append(header);
 if(!oocEditing)root.append(node('p','자주 쓰는 OOC를 저장하고 필요할 때 복사하세요. 자동 전송하지 않아요.',{class:'note'}));
 if(oocEditing){
  const draft=oocEditing,form=node('div',null,{class:'ooc-editor'});root.append(form);
  const title=node('input',null,{type:'text',id:'ooc-title',placeholder:'제목',maxlength:100,'aria-label':'OOC 제목'});title.value=draft.title;
  const mine=node('textarea',null,{id:'ooc-mine',placeholder:'저장할 OOC 지침을 입력하세요.','aria-label':'OOC 내용'});mine.value=draft.mine;
  title.addEventListener('input',()=>draft.title=title.value);mine.addEventListener('input',()=>draft.mine=mine.value);
  form.append(node('label','제목',{for:'ooc-title'}),title,node('label','OOC 내용',{for:'ooc-mine'}),mine);
  const actions=node('div',null,{class:'ooc-actions'}),cancel=button('취소',()=>{oocEditing=null;render();});
  const saveEntry=button('저장',run(async()=>{const name=title.value.trim();if(!name)throw Error('제목을 입력해 주세요.');if(!mine.value.trim())throw Error('저장할 OOC 내용을 입력해 주세요.');const now=Date.now(),entry={id:draft.id||makeUUID(),title:name,mine:mine.value,reply:draft.reply||'',created:draft.created||now,updated:now};saveEntry.disabled=cancel.disabled=true;try{await oocWrite(entry);}catch(e){saveEntry.disabled=cancel.disabled=false;throw e;}oocEditing=null;oocOpenId=entry.id;oocQuery='';if(activeTab==='ooc')render();status('OOC를 클립보드에 저장했어요.');}));saveEntry.className='ooc-save';actions.append(cancel,saveEntry);form.append(actions);return;
 }
 const search=node('input',null,{id:'ooc-search',type:'text',placeholder:'제목 또는 내용 검색','aria-label':'OOC 검색',spellcheck:'false'});search.value=oocQuery;root.append(search);
 const exportBar=node('div',null,{class:'ooc-export-bar'}),format=node('select',null,{'aria-label':'OOC 내보내기 형식'});
 for(const [value,label] of [['md','Markdown (.md)'],['txt','텍스트 (.txt)'],['json','JSON (.json)']])format.append(node('option',label,{value}));
 format.value=oocExportFormat;format.onchange=()=>{oocExportFormat=format.value;};
 let exportRecords=[];
 const exportAll=studioIconButton(button('',run(()=>oocExport(exportRecords,format.value))),'download','전체 내보내기',true);exportAll.disabled=true;
 exportBar.append(format,exportAll);root.append(exportBar);
 const list=node('div');root.append(list);list.append(node('p','불러오는 중…',{class:'note'}));
 oocRecords().then(records=>{
  if(!live())return;
  exportRecords=records;exportAll.disabled=!records.length;
  function draw(){
   list.replaceChildren();const query=oocQuery.trim().toLowerCase(),filtered=records.filter(a=>!query||[a.title,oocClipboardText(a)].some(t=>t.toLowerCase().includes(query)));
   if(!filtered.length){list.append(node('p',query?'검색 결과가 없어요.':'저장된 OOC가 없어요.',{class:'note'}));return;}
   for(const a of filtered){
    const card=node('div',null,{class:'ooc-card'}),open=button('',()=>{oocOpenId=oocOpenId===a.id?null:a.id;draw();});open.className='ooc-open';open.setAttribute('aria-expanded',String(oocOpenId===a.id));
    const date=new Date(a.updated);open.append(node('span',a.title,{class:'ooc-title',title:a.title}),node('span',Number.isFinite(date.getTime())?date.toLocaleDateString('ko-KR'):'',{class:'ooc-date'}),studioChevron(oocOpenId===a.id));const head=node('div',null,{class:'ooc-clipboard-row'});const copy=button('',run(()=>oocCopy(oocClipboardText(a))));copy.className='ooc-quick-copy';studioIconButton(copy,'copy',a.title+' 복사');head.append(open,copy);card.append(head);
    if(oocOpenId===a.id){
     card.append(node('div',oocClipboardText(a),{class:'ooc-clipboard-text'}));
     const actions=node('div',null,{class:'ooc-actions'});actions.append(studioIconButton(button('',run(()=>oocExport([a],format.value,true))),'download',a.title+' 내보내기'),button('수정',()=>{oocEditing=oocClipboardDraft(a);render();}),button('삭제',run(async()=>{if(!confirm('이 OOC를 클립보드에서 삭제할까요?'))return;await oocWrite(a,true);oocOpenId=null;if(activeTab==='ooc')render();status('OOC를 삭제했어요.');})));card.append(actions);
    }
    list.append(card);
   }
  }
  search.addEventListener('input',()=>{oocQuery=search.value;draw();});oocQuery=search.value;draw();
 }).catch(()=>{if(live()){list.replaceChildren(node('p','OOC를 불러오지 못했어요. 브라우저의 저장소 권한을 확인해 주세요.',{class:'note'}));}});
}
function render(){for(const b of shadow.querySelectorAll('[data-tab]'))b.setAttribute('aria-selected',String(b.dataset.tab===activeTab));content.replaceChildren();if(activeTab==='ooc'){oocArchive();return;}content.append(node('p','변경한 설정은 바로 적용돼요.',{class:'section-intro'}));if(activeTab==='settings'){settings();return;}
 if(activeTab==='profile')renderRoomAvatar();
 for(const key of GROUPS[activeTab][1])content.append(field(key));
 if(activeTab==='text'){content.append(node('h3','폰트 파일 추가'),node('p','TTF · OTF · WOFF · WOFF2 / 파일당 12MB. 업로드 후 대사·지문·이름에 따로 지정하세요. 없는 글자는 기본 폰트로 표시돼요.',{class:'note'}),upload('font'));assetList('font');}
 if(activeTab==='background'){const bar=node('div',null,{class:'asset-toolbar'});bar.append(node('h3','배경 이미지'),upload('image'));content.append(bar);const plain=button('배경색만 사용',()=>{config.image='none';changed();render();});plain.className='plain-background';plain.setAttribute('aria-pressed',String(config.image==='none'));content.append(plain);assetList('image');if(!assets.some(a=>a.kind==='image'))content.append(node('p','이미지를 추가하면 여기에 표시돼요.',{class:'note'}));}
 const resetRow=node('div',null,{class:'row reset-row'});content.append(resetRow);resetRow.append(button('기본값으로 되돌리기',()=>{for(const key of GROUPS[activeTab][1])config[key]=DEFAULT[key];config._custom=config._custom.filter(k=>!GROUPS[activeTab][1].includes(k));if(activeTab==='background')config.image='none';changed();render();}));}
function watchFrames(){refreshRoomAvatar();for(const f of frameElements()){if(seen.has(f))continue;seen.add(f);f.addEventListener('load',()=>sendInitialState(f.contentWindow));sendInitialState(f.contentWindow);}}
let structureQueued=false;
new MutationObserver(records=>{if(!records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)))return;if(structureQueued)return;structureQueued=true;requestAnimationFrame(()=>{structureQueued=false;watchFrames();dockButton();if(!host.isConnected)document.documentElement.append(host);if(!document.getElementById(STYLE)||renderedRoomAvatar&&!document.getElementById(ROOM_AVATAR_STYLE))paint();});}).observe(document.documentElement,{childList:true,subtree:true});
const recoverStudio=()=>{if(document.hidden)return;watchFrames();paint();dockButton();frameElements().forEach(f=>sendInitialState(f.contentWindow));};window.addEventListener('pageshow',recoverStudio);document.addEventListener('visibilitychange',recoverStudio);
window.addEventListener('pagehide',()=>{if(saveTimer)enqueueThemeSave();});
parentStateReady=true;refreshRoomAvatar();render();await installAssets();watchFrames();dockButton();connection();
window.addEventListener('popstate',refreshRoomAvatar);setInterval(refreshRoomAvatar,500);
})();

}
if(!frame){
 window.addEventListener('message',e=>{if(e.origin!==frameOrigin||e.data?.type!==channel||!e.source)return;
  const ok=Array.from(document.querySelectorAll('iframe[src]')).some(f=>{try{const u=new URL(f.src,location.href);return f.contentWindow===e.source&&u.origin===frameOrigin&&validPath(u.pathname);}catch(_){return false;}});
  if(ok)e.source.postMessage({type:channel+'-ack'},frameOrigin);
 });
 run();return;
}
const declared=new URLSearchParams(location.hash.slice(1)).get('host');
let referred='';try{referred=new URL(document.referrer).origin;}catch(_){}
if(roots.includes(declared)||roots.includes(referred)){run();return;}
let timer=0,deadline=0;
const stop=()=>{clearInterval(timer);clearTimeout(deadline);timer=0;window.removeEventListener('message',receive);};
const receive=e=>{if(e.source!==parent||!roots.includes(e.origin)||e.data?.type!==channel+'-ack')return;stop();run();};
function ask(){for(const o of roots)parent.postMessage({type:channel},o);}
function connect(){if(document.hidden||root.getAttribute(marker)==='ready'||timer)return;window.addEventListener('message',receive);ask();timer=setInterval(ask,250);deadline=setTimeout(stop,30000);}
window.addEventListener('pageshow',connect);document.addEventListener('visibilitychange',connect);connect();
})();
