// ==UserScript==
// @name         대화 전체 저장 · iOS 로더
// @namespace    zeta-full-chat-export-loader-ios
// @version      1.0.3
// @description  페이지 실행 환경을 유지하는 의존성 로더. 본체 버전 0.3.27 기존 일반판과 동시에 실행하지 마세요.
// @match        https://zeta-ai.io/*
// @match        https://frame.pingpong.ai/v*/index.html
// @run-at       document-start
// @inject-into  page
// @grant        none
// @require      https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/c31dfed1171aab3b73fad6957e59321e1a6ad19e/zeta-full-chat-export.user.js
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-full-chat-export-ios-loader.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-full-chat-export-ios-loader.user.js
// ==/UserScript==

// @require는 확장 프로그램이 본체를 페이지에 함께 로드하도록 합니다.
// 원격 본체를 eval하지 않으며, 원본의 실행 시점과 페이지 컨텍스트를 유지합니다.
// 본체를 갱신할 때 이 파일의 @require 커밋 및 @version도 함께 올려 주세요.
void 0;
