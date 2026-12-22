// ==UserScript==
// @name         Zeta Fullscreen
// @namespace    zeta-fullscreen
// @version      0.1.32
// @description  스냅샷 버튼이 있으면 바로 위에, 없으면 실제 액션 버튼 자리와 같은 채팅 영역 왼쪽 아래에 전체화면 버튼을 표시합니다.
// @match        https://zeta-ai.io/*
// @match        https://frame.pingpong.ai/v*/index.html
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-fullscreen.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-fullscreen.user.js
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  const lifecycle = typeof studioLifecycle === 'object' && studioLifecycle;
  const life = new AbortController();
  let stopped = false;
  const inChatFrame = location.origin === 'https://frame.pingpong.ai';
  if (inChatFrame && !/^\/v\d+\/index\.html$/.test(location.pathname)) return;
  if (inChatFrame && (new URLSearchParams(location.hash.slice(1)).get('host') !== 'https://zeta-ai.io' || (document.referrer && new URL(document.referrer).origin !== 'https://zeta-ai.io'))) return;

  const BUTTON_ID = 'zeta-fullscreen-native-button';
  const PANEL_SELECTOR = '[data-testid="action-panel-button"], [data-sentry-component="ActionPanelButton"]';
  const COMPOSER_SELECTOR = '[data-testid="composer-input-box"], [data-sentry-component="ChatComposer"]';
  const EXPANDED_EDIT_SELECTOR = '[data-sentry-component="EditModeInputPanelContent"] section[data-expanded="true"]';
  const isChatRoom = () => inChatFrame || /^\/[^/]+\/rooms\/[^/]+\/?$/.test(location.pathname);

  let retryTimer = 0;
  let anchorObserver = null;
  let observedParent = null;
  let panelSeenInRoom = false;
  let editObserver = null;
  let observedEditRoot = null;

  const fullscreenIcon = `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" class="size-4" style="color:inherit">
      <path d="M8 4H5a1 1 0 0 0-1 1v3M16 4h3a1 1 0 0 1 1 1v3M8 20H5a1 1 0 0 1-1-1v-3M16 20h3a1 1 0 0 0 1-1v-3"
        stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const TOGGLE_MESSAGE = 'zeta-fullscreen-toggle';

  // 채팅 화면은 frame.pingpong.ai iframe 안에 있고, 이 iframe에는 allow="fullscreen"이 없다.
  // 그래서 iframe 안에서 requestFullscreen을 부르면 권한 정책에 막혀 아무 일도 일어나지 않는다.
  // 이 경우 클릭을 zeta-ai.io 본 문서로 전달해 거기서 전체화면을 켠다.
  // (iframe 안의 클릭 활성화는 부모 문서에도 전파되므로 부모에서 호출할 수 있다.)
  if (!inChatFrame) {
    window.addEventListener('message', (event) => {
      if (stopped || event.origin !== 'https://frame.pingpong.ai') return;
      if (!event.data || event.data.type !== TOGGLE_MESSAGE) return;
      const fromChatFrame = [...document.querySelectorAll('iframe')].some(frame => frame.contentWindow === event.source);
      if (fromChatFrame) toggleFullscreen();
    }, { signal: life.signal });
  }

  async function toggleFullscreen() {
    if (inChatFrame && !document.fullscreenEnabled && !document.webkitFullscreenEnabled) {
      try { window.parent.postMessage({ type: TOGGLE_MESSAGE }, 'https://zeta-ai.io'); } catch (err) { console.warn('[Zeta Fullscreen]', err); }
      return;
    }
    try {
      const active = document.fullscreenElement || document.webkitFullscreenElement;
      if (active) {
        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) await exit.call(document);
        return;
      }

      const enter = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
      if (enter) await enter.call(document.documentElement);
    } catch (err) {
      console.warn('[Zeta Fullscreen]', err);
    }
  }

  function createButton(className = '') {
    const button = document.createElement('button');
    button.id = BUTTON_ID;
    button.type = 'button';
    button.className = className || 'relative flex size-8 shrink-0 flex-row items-center justify-center rounded-full outline-hidden';
    button.setAttribute('aria-label', '전체화면 전환');
    button.setAttribute('title', '전체화면 전환');
    button.style.position = 'fixed';
    button.style.margin = '0';
    button.style.width = '32px';
    button.style.height = '32px';
    button.style.minWidth = '32px';
    button.style.minHeight = '32px';
    button.style.borderRadius = '999px';
    button.style.background = '#EEF1F3';
    button.style.color = '#53636C';
    button.style.border = '1px solid #E0E6E9';
    button.style.boxShadow = '0 1px 3px rgba(45,61,71,.08)';
    button.style.zIndex = '30';
    button.innerHTML = fullscreenIcon;

    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleFullscreen();
    }, true);

    return button;
  }

  // 버튼은 body에 fixed로 두고 기준 요소(스냅샷 패널 / 빈 패널 자리)의 화면 좌표를 따라가게 한다.
  // 패널 안에 absolute로 넣으면, 패널이 가로 스크롤(overflow-x:auto) 행이거나 overflow가 잘린 모바일 화면에서
  // 패널 바깥 위쪽에 놓인 버튼이 통째로 잘려 보이지 않거나, 입력창 뒤로 가려졌다.
  const BUTTON_SIZE = 32;
  let positionTimer = 0;

  function placeButton() {
    const button = document.getElementById(BUTTON_ID);
    const anchor = button && button.zetaAnchor;
    if (!button) { clearInterval(positionTimer); positionTimer = 0; return; }
    if (!anchor || !anchor.isConnected) { button.style.visibility = 'hidden'; return; }
    const rect = anchor.getBoundingClientRect();
    if (!rect.width && !rect.height) { button.style.visibility = 'hidden'; return; }
    const panel = button.dataset.zetaFullscreenMount === 'panel';
    const left = panel ? rect.left : rect.left + 8;
    const top = panel ? rect.top - 6 - BUTTON_SIZE : rect.bottom - 12 - BUTTON_SIZE;
    button.style.left = Math.round(left) + 'px';
    button.style.top = Math.round(top) + 'px';
    button.style.bottom = 'auto';
    button.style.visibility = '';
  }

  function attachButton(button, anchor) {
    button.zetaAnchor = anchor;
    button.style.left = '0';
    button.style.top = '0';
    button.style.bottom = 'auto';
    (document.body || document.documentElement).appendChild(button);
    placeButton();
    if (!positionTimer) positionTimer = setInterval(placeButton, 200);
  }

  function mountOnPanel(panel) {
    if (!panel) return false;

    const existing = document.getElementById(BUTTON_ID);
    if (existing && existing.zetaAnchor === panel && existing.dataset.zetaFullscreenMount === 'panel') return true;
    existing?.remove();

    const nativeButton = panel.querySelector('button');
    if (!nativeButton) return false;

    const button = createButton(nativeButton.className);
    button.dataset.zetaFullscreenMount = 'panel';
    attachButton(button, panel);
    return true;
  }

  function getNativePanelSlot(composer) {
    const slot = composer?.previousElementSibling;
    if (!(slot instanceof HTMLElement)) return null;
    return slot;
  }

  function mountInEmptyPanelSlot(composer) {
    const slot = getNativePanelSlot(composer);
    if (!slot) return false;

    const existing = document.getElementById(BUTTON_ID);
    if (existing && existing.zetaAnchor === slot && existing.dataset.zetaFullscreenMount === 'empty-panel-slot') {
      return true;
    }
    existing?.remove();

    const button = createButton();
    button.dataset.zetaFullscreenMount = 'empty-panel-slot';
    attachButton(button, slot);
    return true;
  }

  function isExpandedEditOpen() {
    return !!document.querySelector(EXPANDED_EDIT_SELECTOR);
  }

  function syncButtonVisibility() {
    const button = document.getElementById(BUTTON_ID);
    if (!button) return;
    const display = isExpandedEditOpen() ? 'none' : '';
    if (button.style.display !== display) button.style.display = display;
  }

  function watchEditState() {
    const editRoot = document.querySelector('main#contents') || document.body;
    if (!editRoot) return;
    if (editObserver && editRoot === observedEditRoot) { syncButtonVisibility(); return; }
    editObserver?.disconnect();
    observedEditRoot = editRoot;
    const editSelector = '[data-sentry-component="EditModeInputPanelContent"]';
    editObserver = new MutationObserver(records => {
      if (records.some(record => record.type === 'attributes' ||
        [...record.addedNodes, ...record.removedNodes].some(node =>
          node instanceof Element && (node.matches(editSelector) || node.querySelector(editSelector))
        ))) syncButtonVisibility();
    });
    editObserver.observe(editRoot, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-expanded']
    });
    syncButtonVisibility();
  }

  function mountBestAvailable() {
    if (!isChatRoom()) return false;

    const panel = document.querySelector(PANEL_SELECTOR);
    if (panel) {
      panelSeenInRoom = true;
      if (mountOnPanel(panel)) {
        watchAnchorParent(panel.parentElement);
        syncButtonVisibility();
        return true;
      }
    }

    // 이 방에서 실제 액션 패널을 한 번이라도 본 적이 있으면,
    // 생성 중 잠깐 사라진 것으로 보고 fallback 버튼을 띄우지 않는다.
    if (panelSeenInRoom) {
      document.getElementById(BUTTON_ID)?.remove();
      return false;
    }

    const composer = document.querySelector(COMPOSER_SELECTOR);
    if (composer && mountInEmptyPanelSlot(composer)) {
      watchAnchorParent(getNativePanelSlot(composer)?.parentElement);
      syncButtonVisibility();
      return true;
    }

    return false;
  }

  function watchAnchorParent(parent) {
    if (!parent || parent === observedParent) return;

    anchorObserver?.disconnect();
    observedParent = parent;

    anchorObserver = new MutationObserver(() => {
      if (!isChatRoom()) return;
      watchEditState();
      mountBestAvailable();
    });

    // 문서 전체/하위 트리는 보지 않는다.
    // 실제 ActionPanelButton이 들어가는 채팅 영역의 직계 자식 변화만 감지한다.
    anchorObserver.observe(parent, { childList: true });
  }

  function setupWhenReady(attempt = 0) {
    if (stopped) return;
    clearTimeout(retryTimer);
    if (!isChatRoom()) return;

    watchEditState();
    const mounted = mountBestAvailable();

    // 아직 버튼 자리를 찾지 못한 진입 화면만 잠깐 재시도한다.
    // fallback 설치 후 늦게 나타난 실제 패널은 같은 부모 감시가 처리한다.
    if (attempt < 19 && !mounted) {
      retryTimer = setTimeout(() => setupWhenReady(attempt + 1), 150);
    }
  }

  function syncRoute() {
    if (stopped) return;
    clearTimeout(retryTimer);
    anchorObserver?.disconnect();
    anchorObserver = null;
    editObserver?.disconnect();
    editObserver = null;
    observedEditRoot = null;
    observedParent = null;
    panelSeenInRoom = false;
    document.getElementById(BUTTON_ID)?.remove();

    if (isChatRoom()) {
      watchEditState();
      setupWhenReady();
    }
  }

  function hookHistory(name) {
    const original = history[name];
    if (typeof original !== 'function') return;

    history[name] = function (...args) {
      const before = location.href;
      const result = original.apply(this, args);
      if (location.href !== before) queueMicrotask(syncRoute);
      return result;
    };
  }

  let routeTimer;
  if (lifecycle) {
    // Avoid stacking native history wrappers when this module is toggled.
    let last = location.href;
    routeTimer = setInterval(() => {
      if (last !== location.href) { last = location.href; syncRoute(); }
    }, 500);
    lifecycle.onStop(() => {
      stopped = true;
      life.abort();
      clearInterval(routeTimer);
      clearTimeout(retryTimer);
      clearInterval(positionTimer);
      anchorObserver?.disconnect();
      editObserver?.disconnect();
      document.getElementById(BUTTON_ID)?.remove();
    });
  } else {
    hookHistory('pushState');
    hookHistory('replaceState');
  }
  window.addEventListener('popstate', syncRoute, {signal:life.signal});

  if (isChatRoom()) {
    watchEditState();
    setupWhenReady();
  }
})();
