// ==UserScript==
// @name         Zeta Capture User Mask
// @namespace    zeta-capture-user-mask
// @version      0.2.15
// @description  Zeta 캡처 모드/캡처 미리보기에서 {{user}} 실제 이름과 한국식 이름의 이름 부분을 글자 수만큼 ■로 가립니다. 네모 색은 원래 글자색을 따릅니다.
// @match        https://zeta-ai.io/*
// @match        https://frame.pingpong.ai/v*/index.html
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-capture-user-mask.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-capture-user-mask.user.js
// @run-at       document-start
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

  const MASK_CLASS = 'zeta-capture-user-mask';
  const STYLE_ID = 'zeta-capture-user-mask-style';

  const userNames = new Set();
  let applying = false;
  let scheduled = false;
  let captureActive = false;
  let observer = null;
  let fullScanPending = true;
  const dirtyRoots = new Set();

  function installStyle() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .${MASK_CLASS} {
        color: inherit !important;
        -webkit-text-fill-color: currentColor !important;
        background: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        text-shadow: none !important;
        text-decoration: none !important;
        user-select: none !important;
        -webkit-user-select: none !important;
      }
    `;

    (document.head || document.documentElement).appendChild(style);
  }

  function normalizeText(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function isCaptureActive() {
    return !!document.querySelector(
      ':is([data-sentry-component="CaptureModeHeader"], :is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), ' +
      '[data-sentry-component="CaptureModeBottom"], ' +
      ':is([data-sentry-component="CapturePreview"], div.absolute.inset-0:has(> header button[aria-label="Save captured image"]), div.absolute.inset-0:has(> header button[aria-label="Share captured image"])), ' +
      ':is([data-sentry-component="ChatMessageCaptureSelector"], button[aria-label="Select message to capture"])'
    );
  }

  function addUserNameAliases(name) {
    const normalized = normalizeText(name);
    if (!normalized) return;

    userNames.add(normalized);

    if (/^[가-힣]{3}$/.test(normalized)) {
      userNames.add(normalized.slice(1));
    }

    const parts = normalized.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      const last = parts[parts.length - 1];
      if (last.length >= 2) userNames.add(last);
    }
  }

  function collectUserNames() {
    document
      .querySelectorAll('[data-sentry-component="RightTextContent"] .caption1, .items-end:has(> div > .bg-bubble-user) > .caption1')
      .forEach(el => {
        if (el.closest('.swiper-slide')) return;

        const copy = el.cloneNode(true);
        copy.querySelectorAll('.' + MASK_CLASS).forEach(mask => mask.replaceWith(mask.dataset.zetaCaptureOriginal || ''));
        const name = normalizeText(copy.textContent);
        if (!name) return;

        addUserNameAliases(name);
      });
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function sortedNames() {
    return [...userNames]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
  }

  function toSquares(text) {
    return Array.from(text)
      .map(ch => /\s/.test(ch) ? ch : '■')
      .join('');
  }

  function textNodeShouldBeIgnored(node) {
    const parent = node.parentElement;
    if (!parent) return true;

    return !!parent.closest(
      `.${MASK_CLASS}, script, style, noscript, textarea, input, select, option, [contenteditable="true"]`
    );
  }

  // Compile once per set of names, not once per preview subtree.
  let cachedPatternNames = '', cachedPattern = null;
  function maskPattern() {
    const names = sortedNames();
    const key = JSON.stringify(names);
    if (key !== cachedPatternNames) {
      cachedPatternNames = key;
      cachedPattern = names.length ? new RegExp(names.map(escapeRegExp).join('|'), 'g') : null;
    }
    if (cachedPattern) cachedPattern.lastIndex = 0;
    return cachedPattern;
  }

  function wrapMatchesInRoot(root, pattern) {
    if (!root || !root.isConnected || !pattern) return;
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (textNodeShouldBeIgnored(node)) return NodeFilter.FILTER_REJECT;

          const value = node.nodeValue || '';
          pattern.lastIndex = 0;
          return pattern.test(value)
            ? NodeFilter.FILTER_ACCEPT
            : NodeFilter.FILTER_REJECT;
        }
      }
    );

    const targets = [];
    while (walker.nextNode()) targets.push(walker.currentNode);

    for (const node of targets) {
      const text = node.nodeValue || '';
      pattern.lastIndex = 0;

      let match;
      let lastIndex = 0;
      let changed = false;
      const frag = document.createDocumentFragment();

      while ((match = pattern.exec(text))) {
        const matched = match[0];
        if (!matched) {
          pattern.lastIndex += 1;
          continue;
        }

        if (match.index > lastIndex) {
          frag.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
        }

        const mask = document.createElement('span');
        mask.className = MASK_CLASS;
        mask.dataset.zetaCaptureOriginal = matched;
        mask.textContent = toSquares(matched);
        frag.appendChild(mask);

        lastIndex = match.index + matched.length;
        changed = true;
      }

      if (!changed) continue;

      if (lastIndex < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIndex)));
      }

      node.parentNode?.replaceChild(frag, node);
    }
  }

  function getCaptureRoots() {
    const roots = new Set();

    document
      .querySelectorAll(':is([data-sentry-component="CapturePreview"], div.absolute.inset-0:has(> header button[aria-label="Save captured image"]), div.absolute.inset-0:has(> header button[aria-label="Share captured image"]))')
      .forEach(el => roots.add(el));

    const chatLog = document.querySelector('[role="log"][aria-label="Chat messages"]');
    if (chatLog) roots.add(chatLog);
    document.querySelectorAll('[data-capture-page]').forEach(page => roots.add(page));

    document
      .querySelectorAll(':is([data-sentry-component="ChatMessageCaptureSelector"], button[aria-label="Select message to capture"])')
      .forEach(el => roots.add(el));

    return [...roots];
  }

  function restoreMasks() {
    const masks = document.querySelectorAll(`.${MASK_CLASS}`);
    if (!masks.length) return;

    applying = true;
    try {
      masks.forEach(mask => {
        const text = mask.dataset.zetaCaptureOriginal ?? '';
        mask.replaceWith(document.createTextNode(text));
      });
    } finally {
      applying = false;
    }
  }

  function apply() {
    scheduled = false;
    if (stopped) return;
    if (applying) return;

    installStyle();
    const previousNameCount = userNames.size;
    collectUserNames();
    if (userNames.size !== previousNameCount) fullScanPending = true;

    const wasActive = captureActive;
    captureActive = isCaptureActive();
    if (!captureActive) {
      restoreMasks();
      dirtyRoots.clear();
      fullScanPending = false;
      observer?.takeRecords();
      return;
    }

    if (!userNames.size) return;

    applying = true;
    try {
      const roots = fullScanPending || !wasActive ? getCaptureRoots() : [...dirtyRoots];
      dirtyRoots.clear();
      fullScanPending = false;
      const pattern = maskPattern();
      roots.filter(root => !roots.some(other => other !== root && other.contains(root))).forEach(root => wrapMatchesInRoot(root, pattern));
    } finally {
      applying = false;
      observer?.takeRecords();
    }
  }

  function scheduleApply(root = null) {
    if (stopped) return;
    if (root instanceof Element) dirtyRoots.add(root);
    else fullScanPending = true;
    if (applying || scheduled) return;
    scheduled = true;
    requestAnimationFrame(apply);
  }

  function start() {
    installStyle();
    collectUserNames();
    apply();

    const captureSelector = [
      ':is([data-sentry-component="CaptureModeHeader"], :is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"]))',
      '[data-sentry-component="CaptureModeBottom"]',
      ':is([data-sentry-component="CapturePreview"], div.absolute.inset-0:has(> header button[aria-label="Save captured image"]), div.absolute.inset-0:has(> header button[aria-label="Share captured image"]))',
      ':is([data-sentry-component="ChatMessageCaptureSelector"], button[aria-label="Select message to capture"])'
    ].join(',');

    observer = new MutationObserver(records => {
      if (captureActive) {
        const contentSelector = ':is([data-sentry-component="CapturePreview"], div.absolute.inset-0:has(> header button[aria-label="Save captured image"]), div.absolute.inset-0:has(> header button[aria-label="Share captured image"])), :is([data-sentry-component="ChatMessageCaptureSelector"], button[aria-label="Select message to capture"]), [role="log"][aria-label="Chat messages"], [data-capture-page]';
        for (const record of records) {
          const target = record.target instanceof Element ? record.target : record.target.parentElement;
          if (!target || target.closest('.' + MASK_CLASS)) continue;
          if (target.closest(contentSelector)) scheduleApply(target);
          else if ([...record.addedNodes, ...record.removedNodes].some(node => node instanceof Element && (node.matches(captureSelector) || node.querySelector(captureSelector)))) scheduleApply();
        }
        return;
      }

      const captureAppeared = records.some(record =>
        [...record.addedNodes].some(node =>
          node instanceof Element &&
          (node.matches(captureSelector) || node.querySelector(captureSelector))
        )
      );
      if (captureAppeared) scheduleApply();
      else if (records.some(record => [...record.addedNodes].some(node => node instanceof Element && (node.matches('.caption1') || node.querySelector('.items-end > .caption1'))))) collectUserNames();
    });
    // 캡처가 닫혀 있을 때 일반 채팅 DOM 변화는 깨우지 않는다.
    observer.observe(document.documentElement, {
      childList: true,
      characterData: true,
      subtree: true
    });

    window.addEventListener('pageshow', () => scheduleApply(), {capture:true,signal:life.signal});
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) scheduleApply();
    }, {capture:true,signal:life.signal});

    document.addEventListener(
      'click',
      event => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;

        const captureUi = target.closest(
          ':is([data-sentry-component="CaptureModeHeader"], :is([data-testid="capture-mode-header-clear"], [data-testid="capture-mode-header-back"])), ' +
          '[data-sentry-component="CaptureModeBottom"], ' +
          ':is([data-sentry-component="CapturePreview"], div.absolute.inset-0:has(> header button[aria-label="Save captured image"]), div.absolute.inset-0:has(> header button[aria-label="Share captured image"])), ' +
          ':is([data-sentry-component="ChatMessageCaptureSelector"], button[aria-label="Select message to capture"])'
        );

        // Mask synchronously immediately before saving/sharing the image.
        // Selection changes are handled once by the scoped DOM observer.
        if (captureUi && target.closest('button[aria-label="Save captured image"], button[aria-label="Share captured image"]')) {
          fullScanPending = true;
          apply();
        }
      },
      {capture:true,signal:life.signal}
    );
  }

  if (lifecycle) lifecycle.onStop(() => {
    stopped = true;
    life.abort();
    observer?.disconnect();
    restoreMasks();
    dirtyRoots.clear();
    document.getElementById(STYLE_ID)?.remove();
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true, signal:life.signal });
  } else {
    start();
  }
})();
