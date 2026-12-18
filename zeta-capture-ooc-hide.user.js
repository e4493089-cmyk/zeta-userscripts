// ==UserScript==
// @name         Zeta Capture OOC Hide
// @namespace    zeta-capture-ooc-hide
// @version      0.1.17
// @description  Zeta 캡처 미리보기에서 내 말풍선과 내레이터의 OOC: 구문을 인식해 골라 제거합니다.
// @match        https://zeta-ai.io/*
// @match        https://frame.pingpong.ai/v*/index.html
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-capture-ooc-hide.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-capture-ooc-hide.user.js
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

  const STYLE_ID = 'zeta-capture-ooc-hide-style';
  const CONTROL_ID = 'zeta-capture-ooc-hide-control';
  const ROOT_CLASS = 'zeta-ooc-hide-preview-active';
  const EDITING_CLASS = 'zeta-ooc-hide-editing';
  const CANDIDATE_CLASS = 'zeta-ooc-candidate';
  const SELECTED_CLASS = 'zeta-ooc-selected';
  const WRAPPED_CLASS = 'zeta-ooc-range';
  const COMPACT_CLASS = 'zeta-ooc-compacted';
  const NARRATOR_WHOLE = 'zeta-ooc-narrator-whole';

  let observer = null;
  let previewRoot = null;
  let editing = false;
  let scheduled = false;
  let applying = false;
  const selectedKeys = new Set();
  const detached = [];

  function normalizeText(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function shortHash(value) {
    let h = 2166136261;
    const s = String(value || '');
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  const previewSelector = '[data-sentry-component="CapturePreview"]';
  const actionSelector = 'button:is([aria-label="Save captured image"],[aria-label="Share captured image"],[aria-label="이미지 저장"],[aria-label="이미지 공유"])';
  function getPreview() {
    const root = document.querySelector(previewSelector);
    if (root) return root;
    for (const button of document.querySelectorAll(actionSelector)) {
      const header = button.closest('header,[role="toolbar"]');
      if (!header) continue;
      if (!button.getAttribute('aria-label').endsWith('captured image') &&
          !header.textContent.includes('대화 캡처')) continue;
      return header.closest('section,[role="dialog"]') || header.parentElement;
    }
    for (const header of document.querySelectorAll('header,[role="toolbar"]')) {
      if (header.textContent.trim() === '대화 캡처' && header.querySelectorAll('button').length >= 2)
        return header.closest('section,[role="dialog"]') || header.parentElement;
    }
    return null;
  }

  function inCurrentPreview(node) {
    return !!(previewRoot && node && previewRoot.contains(node));
  }

  function installStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${CONTROL_ID} {
        appearance: none !important;
        -webkit-appearance: none !important;
        position: relative !important;
        z-index: 20 !important;
        pointer-events: auto !important;
        flex: 0 0 auto !important;
        height: 42px !important;
        min-width: 38px !important;
        margin: 0 !important;
        padding: 0 8px !important;
        border: 1px solid var(--kt-line, rgba(38,52,60,.10)) !important;
        border-radius: 22px !important;
        background: var(--kt-soft, #F1F3F4) !important;
        color: var(--kt-sub, #53636C) !important;
        box-shadow: none !important;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
        font-size: 13px !important;
        font-weight: 800 !important;
        line-height: 1 !important;
        letter-spacing: -.02em !important;
        white-space: nowrap !important;
        cursor: pointer !important;
        user-select: none !important;
        -webkit-user-select: none !important;
      }
      #${CONTROL_ID}:hover { background: var(--kt-soft2, #E9EDF0) !important; }
      #${CONTROL_ID}[data-editing="1"] {
        background: var(--kt-yellow, #26343C) !important;
        border-color: var(--kt-yellow, #26343C) !important;
        color: var(--kt-user-dialogue, var(--kt-text, #FFFFFF)) !important;
      }
      #${CONTROL_ID}[data-applied="1"]:not([data-editing="1"]) {
        background: var(--kt-ai-soft, var(--kt-soft2, #EEF1F3)) !important;
        color: var(--kt-text, #394A54) !important;
      }

      html.${EDITING_CLASS} .${CANDIDATE_CLASS} {
        position: relative !important;
        outline: 2px dashed var(--kt-sub, rgba(83,99,108,.72)) !important;
        outline-offset: 3px !important;
        border-radius: 5px !important;
        cursor: pointer !important;
        touch-action: manipulation !important;
      }
      html.${EDITING_CLASS} .${CANDIDATE_CLASS}.${SELECTED_CLASS} {
        opacity: .78 !important;
        outline: 2px solid var(--kt-yellow, #FF5D73) !important;
        outline-offset: 3px !important;
        background-color: var(--kt-user-soft, rgba(255,93,115,.09)) !important;
      }
      .${COMPACT_CLASS} > p:last-child,
      .${COMPACT_CLASS} > div:last-child,
      .${COMPACT_CLASS} > blockquote:last-child,
      .${COMPACT_CLASS} > li:last-child {
        margin-bottom: 0 !important;
        padding-bottom: 0 !important;
      }
      .${COMPACT_CLASS} > p:first-child,
      .${COMPACT_CLASS} > div:first-child,
      .${COMPACT_CLASS} > blockquote:first-child,
      .${COMPACT_CLASS} > li:first-child {
        margin-top: 0 !important;
        padding-top: 0 !important;
      }


    `;
    (document.head || document.documentElement).appendChild(style);
  }

  let dock = null;
  let position = null;
  let folded = false;

  function placeDock() {
    if (!dock) return;
    const x = innerWidth - dock.offsetWidth;
    const y = innerHeight - dock.offsetHeight;
    dock.style.left = folded ? Math.max(0,x)+'px' :
      position ? Math.max(0,Math.min(x,position.x))+'px' : 'auto';
    dock.style.top = position ? Math.max(0,Math.min(y,position.y))+'px' : 'auto';
  }

  function ensureControl() {
    if (!previewRoot) return;
    if (dock?.isConnected) return;
    dock = document.createElement('div');
    dock.setAttribute('data-html2canvas-ignore','true');
    dock.style.cssText = 'position:fixed;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(20px + env(safe-area-inset-bottom,0px));width:max-content;height:max-content;display:flex;align-items:center;z-index:2147483647;background:#f6f8fa;color:#354251;border-radius:22px;box-shadow:0 2px 12px #18233135;touch-action:none;user-select:none;-webkit-user-select:none';
    const control = document.createElement('button');
    const toggle = document.createElement('button');
    control.type = toggle.type = 'button';
    control.id = CONTROL_ID;
    toggle.style.cssText = 'all:unset;display:grid;place-items:center;width:36px;height:42px;font:20px sans-serif;cursor:pointer;color:#354251';
    dock.append(control,toggle);
    document.body.appendChild(dock);
    function render() {
      control.style.setProperty('display',folded ? 'none' : 'block','important');
      toggle.textContent = folded ? '‹' : '›';
      toggle.title = folded ? 'OOC 버튼 펼치기' : 'OOC 버튼 접기';
      toggle.setAttribute('aria-label',toggle.title);
      dock.style.borderRadius = folded ? '22px 0 0 22px' : '22px';
      placeDock();
    }
    let drag = null;
    let moved = false;
    dock.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      moved = false;
      const rect = dock.getBoundingClientRect();
      drag = {id:e.pointerId,x:e.clientX,y:e.clientY,left:rect.left,top:rect.top};
      e.target.setPointerCapture(e.pointerId);
    });
    dock.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
      if (!moved && Math.hypot(dx,dy)<6) return;
      moved = true;
      position = {x:folded ? (position?.x ?? innerWidth-135) : drag.left+dx,y:drag.top+dy};
      placeDock();
    });
    dock.addEventListener('lostpointercapture', e => {
      if (drag?.id === e.pointerId) drag = null;
    });
    dock.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      if (moved && e.detail) return;
      if (e.target === toggle) {
        folded = !folded;
        render();
      } else if (e.target === control) {
        if (editing) applySelection();
        else enterEditing();
      }
    });
    updateControl();
    render();
  }

  function updateControl() {
    const control = document.getElementById(CONTROL_ID);
    if (!control) return;
    const count = selectedKeys.size;
    control.dataset.editing = editing ? '1' : '0';
    control.dataset.applied = !editing && count ? '1' : '0';
    if (editing) {
      const label = count ? `적용 ${count}` : '적용';
      if (control.textContent !== label) control.textContent = label;
      control.title = '선택한 OOC를 캡처에서 제거';
    } else {
      const label = count ? `OOC ${count}` : 'OOC 제거';
      if (control.textContent !== label) control.textContent = label;
      control.title = count ? `OOC ${count}개 제거됨 · 눌러서 수정` : '캡처에서 지울 OOC 고르기';
    }
    placeDock();
  }

  // Hash the underlying text without modifying the visible mask or range offsets.
  function selectionText(root) {
    if (root.nodeType === 8) return '';
    if (root.nodeType === 3) return root.nodeValue || '';
    if (root.classList?.contains('zeta-capture-user-mask') && root.dataset.zetaCaptureOriginal != null)
      return root.dataset.zetaCaptureOriginal;
    if (!root.querySelector?.('.zeta-capture-user-mask')) return root.textContent || '';
    return Array.from(root.childNodes, selectionText).join('');
  }

  function candidateKey(root, text) {
    const bubble = root.closest('[data-sentry-component="ChatBubbleContainer"], .message-context-menu-trigger') || root;
    return `${shortHash(normalizeText(selectionText(bubble)))}:${shortHash(normalizeText(text))}`;
  }

  function findOocRanges(text) {
    const out = [];
    const source = String(text || '');
    // 두 형식 모두 인식:
    //   [OOC: ...] / [OOC ...]
    //   OOC: ... / ooc : ... / OOC：...
    const re = /\[\s*OOC\b|\bOOC\s*[:：]/ig;
    let match;
    while ((match = re.exec(source))) {
      const start = match.index;
      const bracketed = source[start] === '[';
      let end = -1;

      if (bracketed) {
        let depth = 0;
        for (let i = start; i < source.length; i += 1) {
          if (source[i] === '[') depth += 1;
          else if (source[i] === ']') {
            depth -= 1;
            if (depth === 0) {
              end = i + 1;
              break;
            }
          }
        }
        if (end < 0) end = source.length;
      } else {
        // 괄호 없는 OOC:는 해당 줄 끝까지만 OOC로 본다.
        // 별도 문단이면 문단 전체가 후보가 되므로 말풍선 높이도 같이 줄어든다.
        const lineBreak = source.indexOf('\n', start);
        end = lineBreak < 0 ? source.length : lineBreak;
      }

      out.push([start, end]);
      re.lastIndex = Math.max(end, match.index + match[0].length);
    }
    return out;
  }

  function isPureOocText(text) {
    const source = normalizeText(text);
    if (!source) return false;

    // 간단형: ooc:3000자 이상 출력 같은 문단도 통째로 OOC 후보로 잡는다.
    if (/^OOC\s*[:：]/i.test(source)) return true;

    if (!/^\[\s*OOC\b/i.test(source)) return false;
    const ranges = findOocRanges(source);
    return ranges.length === 1 && ranges[0][0] === 0 && ranges[0][1] === source.length;
  }

  function rightChatRoots() {
    if (!previewRoot) return [];
    const found = new Set();
    previewRoot.querySelectorAll(
      '[data-sentry-component="RightTextContent"] [data-sentry-component="ChatBubbleContainer"] .chat, ' +
      '[data-sentry-component="ChatBubbleContainer"].kt-me .chat, .message-context-menu-trigger.bg-bubble-user .chat'
    ).forEach(el => found.add(el));
    return [...found];
  }

  function narratorChatRoots() {
    if (!previewRoot) return [];
    return [...previewRoot.querySelectorAll(':is([data-sentry-component="NarratorBubble"], .message-context-menu-trigger.bg-gray-main) .chat')];
  }

  function allChatRoots() {
    return [...new Set([...rightChatRoots(), ...narratorChatRoots()])];
  }

  function markPureNarrators() {
    if (!previewRoot) return;
    previewRoot.querySelectorAll(':is([data-sentry-component="NarratorBubble"], .message-context-menu-trigger.bg-gray-main)').forEach(narrator => {
      if (!(narrator instanceof Element)) return;
      const chat = narrator.querySelector('.chat');
      if (!(chat instanceof Element)) return;
      const text = normalizeText(chat.textContent);
      if (!text || !isPureOocText(text)) return;

      narrator.classList.add(CANDIDATE_CLASS, NARRATOR_WHOLE);
      narrator.dataset.zetaOocKey = candidateKey(narrator, selectionText(chat));
      narrator.dataset.zetaOocWhole = 'narrator';
      if (selectedKeys.has(narrator.dataset.zetaOocKey)) narrator.classList.add(SELECTED_CLASS);
    });
  }

  function markWholeBlocks(chat) {
    [...chat.children].forEach(block => {
      if (!(block instanceof Element)) return;
      if (!block.matches('p, li, blockquote, div')) return;
      if (block.classList.contains(CANDIDATE_CLASS)) return;
      const text = normalizeText(block.textContent);
      if (!text || !isPureOocText(text)) return;
      block.classList.add(CANDIDATE_CLASS);
      block.dataset.zetaOocKey = candidateKey(chat, selectionText(block));
      block.dataset.zetaOocWhole = '1';
      if (selectedKeys.has(block.dataset.zetaOocKey)) block.classList.add(SELECTED_CLASS);
    });
  }

  function textMapFor(root) {
    const nodes = [];
    let text = '';
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (parent.closest(`.${CANDIDATE_CLASS}, script, style, textarea, input, select, option`)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const start = text.length;
      text += node.nodeValue || '';
      nodes.push({ node, start, end: text.length });
    }
    return { text, nodes };
  }

  function locate(nodes, index, preferEnd = false) {
    for (const item of nodes) {
      if ((!preferEnd && index >= item.start && index < item.end) ||
          (preferEnd && index > item.start && index <= item.end)) {
        return { node: item.node, offset: index - item.start };
      }
    }
    if (preferEnd && nodes.length && index === nodes[nodes.length - 1].end) {
      const item = nodes[nodes.length - 1];
      return { node: item.node, offset: (item.node.nodeValue || '').length };
    }
    return null;
  }

  function wrapInlineOoc(chat) {
    const map = textMapFor(chat);
    if (!map.text) return;
    [...findOocRanges(map.text)].reverse().forEach(([rangeStart, end]) => {
      let start = rangeStart;

      // 괄호 없는 OOC가 채팅의 마지막 줄이라면, OOC 앞에 사용자가 넣은
      // 개행도 OOC와 함께 묶는다. plain text는 <p>/<em>과 달리 개행이
      // 같은 텍스트 노드 안에 남아서, OOC만 떼면 말풍선 아래 빈 줄이 생긴다.
      if (!normalizeText(map.text.slice(end))) {
        while (start > 0 && /\s/.test(map.text[start - 1])) start -= 1;
      }

      const raw = map.text.slice(start, end);
      if (!normalizeText(raw)) return;
      const startPos = locate(map.nodes, start, false);
      const endPos = locate(map.nodes, end, true);
      if (!startPos || !endPos) return;
      try {
        const range = document.createRange();
        range.setStart(startPos.node, startPos.offset);
        range.setEnd(endPos.node, endPos.offset);
        const key = candidateKey(chat,chat.querySelector('.zeta-capture-user-mask')?selectionText(range.cloneContents()):raw);
        const frag = range.extractContents();
        const span = document.createElement('span');
        span.className = `${CANDIDATE_CLASS} ${WRAPPED_CLASS}`;
        span.dataset.zetaOocKey = key;
        if (selectedKeys.has(span.dataset.zetaOocKey)) span.classList.add(SELECTED_CLASS);
        span.appendChild(frag);
        range.insertNode(span);
      } catch (_) {}
    });
  }

  function scanCandidates() {
    if (applying || !previewRoot) return;
    applying = true;
    try {
      markPureNarrators();
      allChatRoots().forEach(chat => {
        // 순수 OOC 내레이터는 바깥 NarratorBubble 전체를 후보로 잡았으므로
        // 안쪽 텍스트를 다시 쪼개지 않는다.
        if (chat.closest(`:is([data-sentry-component="NarratorBubble"], .message-context-menu-trigger.bg-gray-main).${NARRATOR_WHOLE}`)) return;
        markWholeBlocks(chat);
        wrapInlineOoc(chat);
      });
      syncSelectedClasses();
    } finally {
      applying = false;
    }
  }

  function syncSelectedClasses() {
    if (!previewRoot) return;
    previewRoot.querySelectorAll(`.${CANDIDATE_CLASS}[data-zeta-ooc-key]`).forEach(el => {
      el.classList.toggle(SELECTED_CLASS, selectedKeys.has(el.dataset.zetaOocKey));
    });
  }

  function onCandidateClick(event) {
    if (!editing || !previewRoot) return;
    const target = event.target instanceof Element
      ? event.target.closest(`.${CANDIDATE_CLASS}`)
      : null;
    if (!target || !inCurrentPreview(target) || !target.dataset.zetaOocKey) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const key = target.dataset.zetaOocKey;
    if (selectedKeys.has(key)) selectedKeys.delete(key);
    else selectedKeys.add(key);
    syncSelectedClasses();
    updateControl();
  }

  function isWhitespaceText(node) {
    return node?.nodeType === Node.TEXT_NODE && !normalizeText(node.nodeValue);
  }

  function collectWholeRemoval(node) {
    const nodes = [node];
    let before = node.previousSibling;
    while (isWhitespaceText(before)) {
      nodes.unshift(before);
      before = before.previousSibling;
    }
    let after = node.nextSibling;
    while (isWhitespaceText(after)) {
      nodes.push(after);
      after = after.nextSibling;
    }
    return nodes;
  }

  function collectInlineRemoval(node) {
    const nodes = [node];
    let before = node.previousSibling;
    let after = node.nextSibling;

    // OOC 앞뒤가 줄바꿈뿐이면 그 개행까지 같이 떼어 빈 줄이 남지 않게 한다.
    while (isWhitespaceText(before) || (before?.nodeType === Node.ELEMENT_NODE && before.nodeName === 'BR')) {
      nodes.unshift(before);
      before = before.previousSibling;
    }
    while (isWhitespaceText(after) || (after?.nodeType === Node.ELEMENT_NODE && after.nodeName === 'BR')) {
      nodes.push(after);
      after = after.nextSibling;
    }
    return nodes;
  }

  function detachCandidate(candidate) {
    if (!(candidate instanceof Element) || !candidate.parentNode) return;
    const parent = candidate.parentNode;
    const wholeKind = candidate.dataset.zetaOocWhole;
    const nodes = wholeKind === '1' || wholeKind === 'narrator'
      ? collectWholeRemoval(candidate)
      : collectInlineRemoval(candidate);
    const connectedNodes = nodes.filter(node => node?.parentNode === parent);
    if (!connectedNodes.length) return;

    detachNodes(parent, connectedNodes);

    const chat = parent.closest?.('.chat') || (parent instanceof Element && parent.classList.contains('chat') ? parent : null);
    if (chat instanceof Element) chat.classList.add(COMPACT_CLASS);

    // NarratorBubble 전체를 뗀 뒤 BodyView가 비었으면 자체 여백도 남지 않게 접는다.
    if (wholeKind === 'narrator' && parent instanceof Element && parent.matches('[data-sentry-component="BodyView"]')) {
      if (!normalizeText(parent.textContent) && !parent.querySelector('img,video,canvas,[data-sentry-component="RightTextContent"],[data-sentry-component="LeftTextContent"]')) {
        parent.classList.add(COMPACT_CLASS);
      }
    }
  }

  // Every removed node, including layout whitespace, has an undo marker.
  function detachNodes(parent, nodes) {
    const connected = nodes.filter(node => node?.parentNode === parent);
    if (!connected.length) return;
    const marker = document.createComment('zeta-ooc-hidden');
    parent.insertBefore(marker, connected[0]);
    connected.forEach(node => node.remove());
    detached.push({ marker, nodes: connected, parent });
  }

  function restoreDetached() {
    const restored=new Set();
    while (detached.length) {
      const record = detached.pop();
      if (!record.marker?.parentNode) continue;
      for (const node of record.nodes) record.marker.parentNode.insertBefore(node, record.marker);
      restored.add(record.marker.parentNode);
      record.marker.remove();
    }
    for(const parent of restored)parent.dispatchEvent(new Event("zeta-ooc-restored",{bubbles:true}));
    if (previewRoot) previewRoot.querySelectorAll(`.${COMPACT_CLASS}`).forEach(el => el.classList.remove(COMPACT_CLASS));
  }

  function compactAfterRemoval() {
    if (!previewRoot) return;
    allChatRoots().forEach(chat => {
      // 숨긴 OOC가 끝에 있었을 때 React/markdown이 남긴 " " 텍스트 노드가
      // whitespace-pre-wrap에서 한 줄처럼 남는 것을 제거한다.
      // Gather before detaching; a comment marker must not interrupt the next trim.
      const trailing = [];
      for (let node = chat.lastChild; isWhitespaceText(node); node = node.previousSibling) trailing.unshift(node);
      detachNodes(chat, trailing);
      const leading = [];
      for (let node = chat.firstChild; isWhitespaceText(node); node = node.nextSibling) leading.push(node);
      detachNodes(chat, leading);

      // Ignore our own undo markers while scanning the trailing layout nodes.
      const tail = [];
      for (let node = chat.lastChild; node; node = node.previousSibling) {
        if (node.nodeType === Node.COMMENT_NODE && node.nodeValue === 'zeta-ooc-hidden') continue;
        const empty = isWhitespaceText(node)
          || (node.nodeType === Node.ELEMENT_NODE && node.nodeName === 'BR')
          || (node instanceof Element && ['P','DIV'].includes(node.nodeName) && !normalizeText(node.textContent) && !node.querySelector('img,video,svg,canvas'));
        if (!empty) break;
        tail.unshift(node);
      }
      // Mark each node independently to preserve its position relative to other undo markers.
      tail.forEach(node => detachNodes(chat, [node]));
      chat.classList.add(COMPACT_CLASS);
    });
  }

  function enterEditing() {
    if (!previewRoot) return;
    restoreDetached();
    editing = true;
    document.documentElement.classList.add(EDITING_CLASS);
    scanCandidates();
    syncSelectedClasses();
    updateControl();
  }

  function applySelection() {
    if (!previewRoot) return;
    editing = false;
    document.documentElement.classList.remove(EDITING_CLASS);
    restoreDetached();
    scanCandidates();
    syncSelectedClasses();
    previewRoot.querySelectorAll(`.${CANDIDATE_CLASS}.${SELECTED_CLASS}`).forEach(detachCandidate);
    compactAfterRemoval();
    updateControl();
  }

  function unwrapRanges(root = document) {
    root.querySelectorAll?.(`.${WRAPPED_CLASS}`).forEach(span => {
      const parent = span.parentNode;
      if (!parent) return;
      while (span.firstChild) parent.insertBefore(span.firstChild, span);
      span.remove();
      parent.normalize?.();
    });
  }

  function clearCandidateMarks(root = document) {
    root.querySelectorAll?.(`.${CANDIDATE_CLASS}`).forEach(el => {
      el.classList.remove(CANDIDATE_CLASS, SELECTED_CLASS, NARRATOR_WHOLE);
      delete el.dataset.zetaOocKey;
      delete el.dataset.zetaOocWhole;
    });
    unwrapRanges(root);
    root.querySelectorAll?.(`.${COMPACT_CLASS}`).forEach(el => el.classList.remove(COMPACT_CLASS));
  }

  function beginPreview(preview) {
    previewRoot = preview;
    selectedKeys.clear();
    detached.length = 0;
    editing = false;
    document.documentElement.classList.add(ROOT_CLASS);
    document.documentElement.classList.remove(EDITING_CLASS);
    scanCandidates();
    ensureControl();
    updateControl();
  }

  function endPreview() {
    restoreDetached();
    if (previewRoot) clearCandidateMarks(previewRoot);
    dock?.remove();
    dock = null;
    folded = false;
    selectedKeys.clear();
    editing = false;
    document.documentElement.classList.remove(ROOT_CLASS, EDITING_CLASS);
    previewRoot = null;
  }

  function reconcile() {
    scheduled = false;
    if (stopped) return;
    if (applying) return;
    const current = getPreview();

    if (current && current !== previewRoot) {
      if (previewRoot) endPreview();
      beginPreview(current);
      return;
    }

    if (!current && previewRoot) {
      endPreview();
      return;
    }

    if (current && previewRoot) {
      ensureControl();
      if (editing) {
        scanCandidates();
        syncSelectedClasses();
      }
    }
  }

  function schedule() {
    if (stopped || scheduled) return;
    scheduled = true;
    requestAnimationFrame(reconcile);
  }

  function mutationTouchesPreview(records) {
    records = records.filter(record => {
      const target = record.target instanceof Element ? record.target : record.target.parentElement;
      if (target?.closest('#' + CONTROL_ID)) return false;
      const nodes = [...record.addedNodes, ...record.removedNodes];
      return !nodes.length || !nodes.every(node => node instanceof Element && node.id === CONTROL_ID);
    });
    const selector = previewSelector + ',' + actionSelector + ',header,[role="toolbar"]';

    if (previewRoot) {
      return records.some(record => {
        if (record.target === previewRoot || previewRoot.contains(record.target)) return true;
        return [...record.addedNodes, ...record.removedNodes].some(node => {
          if (!(node instanceof Element)) return node === previewRoot;
          return node === previewRoot || node.contains(previewRoot) || previewRoot.contains(node);
        });
      });
    }

    return records.some(record =>
      (record.target instanceof Element && record.target.closest('header,[role="toolbar"]')?.textContent.includes('대화 캡처')) ||
      (record.type === 'attributes' && record.target.matches(selector)) ||
      [...record.addedNodes].some(node =>
        node instanceof Element &&
        (node.matches(selector) || node.querySelector(selector))
      )
    );
  }

  function start() {
    installStyle();
    document.addEventListener('click', onCandidateClick, {capture:true,signal:life.signal});
    reconcile();

    observer = new MutationObserver(records => {
      if (mutationTouchesPreview(records)) schedule();
    });
    // 캡처 미리보기가 닫혀 있을 때는 일반 채팅 DOM 변화는 무시한다.
    observer.observe(document.documentElement, {
      childList: true,
      attributeFilter: ['aria-label','data-sentry-component'],
      subtree: true
    });

    window.addEventListener('resize', placeDock, {signal:life.signal});
    window.addEventListener('pageshow', schedule, {capture:true,signal:life.signal});
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) schedule();
    }, {capture:true,signal:life.signal});
  }

  if (lifecycle) lifecycle.onStop(() => {
    stopped = true;
    life.abort();
    observer?.disconnect();
    endPreview();
    document.getElementById(STYLE_ID)?.remove();
  });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true, signal:life.signal });
  } else {
    start();
  }
})();
