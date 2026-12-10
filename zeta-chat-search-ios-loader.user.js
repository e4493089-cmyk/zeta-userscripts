// ==UserScript==
// @name         대화 검색 · iOS 로더
// @namespace    zeta-chat-search-loader-ios
// @version      1.0.6
// @description  iOS Userscripts용 독립 실행판 (본체 0.3.16 기반). 기존 일반판과 동시에 실행하지 마세요.
// @match        https://zeta-ai.io/*
// @match        https://frame.pingpong.ai/v*/index.html
// @run-at       document-start
// @inject-into  auto
// @grant        none
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-chat-search-ios-loader.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-chat-search-ios-loader.user.js
// ==/UserScript==

(async () => {
  'use strict';

  function isVersionedSceneUrl(raw) {
    try { const u = new URL(raw, location.href); return u.origin === 'https://frame.pingpong.ai' && /^\/v\d+\/index\.html$/.test(u.pathname); } catch (_) { return false; }
  }


  const inChatFrame = location.origin === 'https://frame.pingpong.ai';
  let frameRoomId = '';
  const contextChannel = 'zcs-room-context';
  let pendingFrameJump = '';
  const diagRows = [], diagLimit = 160;
  let frameHandshakeSeen = false, activeChatFrame=null, activeFrameRoom='', activeFrameAt=0;
  function diag(stage, data = {}) {
    const row = { at: new Date().toISOString(), side: inChatFrame ? 'iframe' : 'parent', stage };
    for (const [k,v] of Object.entries(data)) if (typeof v === 'boolean' || typeof v === 'number' || (k === 'error' && /^[A-Za-z]{1,40}$/.test(v))) row[k] = v;
    diagRows.push(row); if (diagRows.length > diagLimit) diagRows.shift();
    if (inChatFrame) try { window.parent.postMessage({type: contextChannel + '-diag', row}, 'https://zeta-ai.io'); } catch (_) {}
    if (row.error) console.warn('[대화 검색 iOS]', stage, row.error);
  }
  function errName(e) { return /^[A-Za-z]{1,40}$/.test(e?.name || '') ? e.name : 'Error'; }
  function showDiagnostics() {
    document.getElementById('zeta-chat-search-diagnostics')?.remove();
    const box = document.createElement('div'); box.id = 'zeta-chat-search-diagnostics';
    box.style.cssText = 'position:fixed;inset:12% 12px auto;max-width:520px;margin:auto;z-index:2147483647;background:#fff;color:#374151;border:1px solid #ddd;border-radius:12px;padding:12px;font:12px/1.5 system-ui;box-shadow:0 8px 32px #0003';
    const title = document.createElement('div'); title.textContent = '대화 검색 · 오류 로그'; title.style.fontWeight = '700';
    const pre = document.createElement('textarea'); pre.readOnly = true; pre.style.cssText = 'width:100%;height:40vh;box-sizing:border-box;margin:8px 0;font:11px/1.4 monospace;color:#374151;background:#f6f6f6;border:0;padding:8px';
    const refresh = () => { const log=document.querySelector('[role="log"]');pre.value = JSON.stringify({version:'1.0.5',side:inChatFrame?'iframe':'parent',roomKnown:inChatFrame?!!frameRoomId:/\/rooms\/[^/?#]+/.test(location.pathname),chatLog:!!log,domRows:log?.querySelectorAll('[data-index][data-key]').length||0,scrollHeight:log?.scrollHeight||0,clientHeight:log?.clientHeight||0,iframes:document.querySelectorAll('iframe').length,matchingFrames:[...document.querySelectorAll('iframe')].filter(f=>isVersionedSceneUrl(f.src)).length,handshake:inChatFrame?!!frameRoomId:frameHandshakeSeen,activeFrame:!!activeChatFrame?.isConnected,storage:'parent-indexeddb',events:diagRows},null,2); };
    const copy = document.createElement('button'); copy.textContent = '복사'; copy.onclick = async () => { refresh(); try { await navigator.clipboard.writeText(pre.value); copy.textContent='복사됨'; } catch (_) { pre.focus(); pre.select(); try { if(document.execCommand('copy')) copy.textContent='복사됨'; } catch (_) {} } };
    const close = document.createElement('button'); close.textContent = '닫기'; close.onclick = () => box.remove();
    const reload = document.createElement('button'); reload.textContent = '새 로그'; reload.onclick = refresh;
    for (const b of [copy,reload,close]) b.style.cssText='border:0;border-radius:6px;background:#f1f3f5;padding:7px 12px;margin-right:6px;color:#374151';
    box.append(title,pre,copy,reload,close); document.body.append(box); refresh();
  }
  function diagnosticNotice(message) {
    if (!document.body) { document.addEventListener('DOMContentLoaded',()=>diagnosticNotice(message),{once:true}); return; }
    let node=document.getElementById('zeta-chat-search-error-notice');
    if (!node) {
      node=document.createElement('button'); node.id='zeta-chat-search-error-notice'; node.type='button';
      node.style.cssText='position:fixed;bottom:calc(86px + env(safe-area-inset-bottom));right:12px;z-index:2147483646;border:1px solid #ddd;background:#fff;color:#374151;border-radius:8px;padding:8px;font:12px system-ui';
      node.onclick=showDiagnostics; document.body.append(node);
    }
    node.textContent=message+' · 오류 로그';
  }
  function indexRpc(op, roomId, payload) {
    if (!inChatFrame || !roomId || roomId !== frameRoomId) return Promise.reject(new Error('색인 방 번호 불일치'));
    return new Promise((resolve,reject)=>{
      const channel=new MessageChannel(),port=channel.port1;let settled=false;
      const finish=(fn,value)=>{if(settled)return;settled=true;clearTimeout(timer);port.close();fn(value);};
      const timer=setTimeout(()=>{diag('bridge-timeout',{error:'TimeoutError'});finish(reject,new Error('부모 페이지 색인 응답 시간 초과'));},20000);
      port.onmessage=e=>{const v=e.data;if(v?.ok)finish(resolve,v.value);else {diag('bridge-error',{error:errName(v)});finish(reject,new Error('부모 페이지 색인 실패 · '+errName(v)));}};
      try { window.parent.postMessage({type:contextChannel+'-index',op,roomId,payload},'https://zeta-ai.io',[channel.port2]); }
      catch(e){diag('bridge-send',{error:errName(e)});finish(reject,e);}
    });
  }
  function validRow(row, roomId) {
    return row && row.roomId===roomId && /^message-MESSAGE-\d+-[A-Za-z0-9_-]+$/.test(row.id||'') && row.key===roomId+'|'+row.id &&
      Number.isSafeInteger(row.num) && row.num>=0 && typeof row.text==='string' && row.text.length<=1000000 &&
      typeof row.role==='string' && typeof row.speaker==='string' && Array.isArray(row.parts) && row.parts.length<=2000;
  }
  async function handleIndexRpc(event,roomId) {
    const m=event.data,port=event.ports?.[0]; if(!port)return;
    try {
      if(m.roomId!==roomId)throw new Error('room mismatch');
      let value;
      if(m.op==='save') {
        if(!Array.isArray(m.payload)||m.payload.length>100||!m.payload.every(r=>validRow(r,roomId))||JSON.stringify(m.payload).length>4000000)throw new Error('invalid rows');
        await saveMessages(m.payload); value=m.payload.length;
      } else if(m.op==='load'){
        const after=m.payload?.after||'';
        if(typeof after!=='string'||after.length>300||after&&!after.startsWith(roomId+'|message-MESSAGE-'))throw new Error('invalid cursor');
        value=await loadRoomPage(roomId,after);
      }
      else if(m.op==='delete-range') {
        if(!Number.isSafeInteger(m.payload)||m.payload<1)throw new Error('invalid range');
        value=await deleteIndexedMessageRange(roomId,m.payload);
      } else throw new Error('invalid operation');
      port.postMessage({ok:true,value});
    } catch(e) {diag('parent-index-'+( ['save','load','delete-range'].includes(m.op)?m.op:'invalid'),{error:errName(e)});try{port.postMessage({ok:false,name:errName(e)});}catch(_){}}
    finally {port.close();}
  }
  diag('boot');
  if (inChatFrame && !/^\/v\d+\/index\.html$/.test(location.pathname)) return;
  if (inChatFrame) {
    if (new URLSearchParams(location.hash.slice(1)).get('host') !== 'https://zeta-ai.io' || window.parent === window) return;
    frameRoomId = await new Promise(resolve => {
      const receive = event => {
        if (event.source !== window.parent || event.origin !== 'https://zeta-ai.io' ||
            event.data?.type !== contextChannel || !/^[A-Za-z0-9_-]{1,100}$/.test(event.data.roomId || '')) return;
        clearInterval(timer);
        clearTimeout(warning);
        document.getElementById('zeta-chat-search-error-notice')?.remove();
        frameHandshakeSeen=true; diag('handshake-ok');
        window.removeEventListener('message', receive);
        if (event.data.highlight) {
          try { sessionStorage.setItem('zcs-pending-highlight', event.data.highlight); } catch (_) {}
        }
        resolve(event.data.roomId);
      };
      window.addEventListener('message', receive);
      const request = () => window.parent.postMessage({ type: contextChannel }, 'https://zeta-ai.io');
      const timer = setInterval(request, 1000);
      const warning = setTimeout(()=>{diag('handshake-timeout',{error:'TimeoutError'}); diagnosticNotice('대화 검색 연결 실패');},8000);
      request();
    });
  } else if (location.origin === 'https://zeta-ai.io' && window === window.top) {
    window.addEventListener('message', event => {
      const frame = [...document.querySelectorAll('iframe')].find(frame => frame.contentWindow === event.source && isVersionedSceneUrl(frame.src));
      const roomId = location.pathname.match(/\/rooms\/([^/?#]+)/)?.[1];
      if (frame && roomId && event.origin === 'https://frame.pingpong.ai') {
        if(event.data?.type===contextChannel+'-index'){void handleIndexRpc(event,roomId);return;}
        if(event.data?.type===contextChannel+'-diag'){
          const r=event.data.row;
          if(r&&typeof r.stage==='string'&&/^[a-z-]{1,50}$/.test(r.stage)){
            const safe={at:new Date().toISOString(),side:'iframe',stage:r.stage};
            for(const [k,v] of Object.entries(r))if(/^[A-Za-z]{1,30}$/.test(k)&&(typeof v==='boolean'||typeof v==='number'||k==='error'&&/^[A-Za-z]{1,40}$/.test(v)))safe[k]=v;
            diagRows.push(safe);if(diagRows.length>diagLimit)diagRows.shift();
          }return;
        }
      }
      if (frame && roomId && event.origin === 'https://frame.pingpong.ai' && event.data?.type === contextChannel) {
        if(activeChatFrame!==frame||activeFrameRoom!==roomId){activeChatFrame=frame;activeFrameRoom=roomId;frameHandshakeSeen=false;}
        activeFrameAt=Date.now();
        if(!frameHandshakeSeen){frameHandshakeSeen=true;diag('handshake-parent-ok');}
        document.getElementById('zeta-chat-search-error-notice')?.remove();
        if (event.data.exportId && typeof event.data.exportText === 'string' && event.data.roomId === roomId) {
          try {
            saveIndexedText(event.data.exportText, roomId);
            event.source.postMessage({ type: contextChannel + '-export', id: event.data.exportId, ok: true }, event.origin);
          } catch (_) {
            event.source.postMessage({ type: contextChannel + '-export', id: event.data.exportId, ok: false }, event.origin);
          }
          return;
        }
        if (event.data.jumpId) {
          const id = event.data.jumpId;
          const router = findAppRouter();
          const cursor = /^message-MESSAGE-\d+-[A-Za-z0-9_-]+$/.test(id) ? messageCursor(id) : '';
          if (!router || !cursor || event.data.roomId !== roomId) {
            event.source.postMessage({ type: contextChannel + '-jump', id, ok: false }, event.origin);
            return;
          }
          pendingFrameJump = id;
          const url = new URL(location.href);
          url.searchParams.set('cursor', roomId + ':' + cursor);
          try {
            router.replace(url.pathname + url.search, { scroll: false });
            event.source.postMessage({ type: contextChannel + '-jump', id, ok: true }, event.origin);
          } catch (_) {
            pendingFrameJump = '';
            event.source.postMessage({ type: contextChannel + '-jump', id, ok: false }, event.origin);
          }
          return;
        }
        event.source.postMessage({ type: contextChannel, roomId, highlight: pendingFrameJump }, event.origin);
        pendingFrameJump = '';
      }
    });
  }


  if (window.top !== window.self && !inChatFrame) return;

  if(inChatFrame){
    window.addEventListener('message',e=>{
      if(e.source!==window.parent||e.origin!=='https://zeta-ai.io'||e.data?.type!==contextChannel||!(/^[A-Za-z0-9_-]{1,100}$/.test(e.data.roomId||'')))return;
      if(frameRoomId!==e.data.roomId){frameRoomId=e.data.roomId;diag('room-change');}
      if(e.data.highlight)try{sessionStorage.setItem('zcs-pending-highlight',e.data.highlight);}catch(_){}
    });
    setInterval(()=>{try{window.parent.postMessage({type:contextChannel},'https://zeta-ai.io');}catch(_){}},4000);
  }
  const SCRIPT_VERSION = '0.3.15-ios.5';
  if (window.__zetaChatSearchVersion || document.documentElement?.hasAttribute('data-zcs-ios-active')) return;
  window.__zetaChatSearchVersion = SCRIPT_VERSION;
  document.documentElement?.setAttribute('data-zcs-ios-active','');

  const MENU_ROW_ID = 'zeta-chat-search-menu';
  const PANEL_ID = 'zeta-chat-search-panel';
  const STYLE_ID = 'zeta-chat-search-style';
  const HIGHLIGHT_CLASS = 'zcs-hit';

  const CHAT_SELECTOR = '[role="log"][aria-label="Chat messages"]';
  const MESSAGE_SELECTOR = ':is([data-sentry-component="BodyView"], [role="log"] [data-index][data-key])';
  const TEXT_SECTION_SELECTOR = [
    ':is([data-sentry-component="NarratorBubble"], .message-context-menu-trigger.bg-gray-main)',
    ':is([data-sentry-component="LeftTextContent"], .message-context-menu-trigger.self-start)',
    ':is([data-sentry-component="RightTextContent"], .message-context-menu-trigger.bg-bubble-user)'
  ].join(',');
  const NATIVE_STATUS_SELECTOR = '[data-sentry-component="InfoBoxContent"]';
  const STATUS_BLOCK_SELECTOR = 'pre, table,' + NATIVE_STATUS_SELECTOR;

  const DB_NAME = 'zeta-chat-search';
  const DB_VERSION = 1;
  const STORE = 'messages';
  const JUMP_HIGHLIGHT_KEY = 'zcs-pending-highlight';

  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const clean = value => String(value || '').replace(/​/g, '').replace(/\s+/g, ' ').trim();
  const fold = value => clean(value).toLocaleLowerCase('ko-KR');

  // 제타의 실제 메시지 삭제 요청을 관찰한다.
  // 새 요청은 만들지 않고 페이지가 원래 보내는 XHR/fetch만 관찰한다.
  function installNativeRequestInterceptor() {
    const proto = window.XMLHttpRequest?.prototype;
    if (proto && proto.open && !proto.open.__zcsNativePatched) {
      const originalOpen = proto.open;
      const originalSend = proto.send;
      const xhrMethod = new WeakMap();
      const xhrUrl = new WeakMap();

      function wrappedOpen(method, value, ...rest) {
        let nextValue = value;
        try {
          xhrMethod.set(this, String(method || 'GET').toUpperCase());
          xhrUrl.set(this, String(nextValue || ''));
        } catch (_) {}
        return originalOpen.call(this, method, nextValue, ...rest);
      }

      function wrappedSend(body) {
        const xhr = this;
        const method = xhrMethod.get(xhr) || 'GET';
        const url = xhrUrl.get(xhr) || '';
        xhr.addEventListener('load', () => {
          try {
            applyNativeMessageDeletion(method, url, body, xhr.status >= 200 && xhr.status < 300);
          } catch (_) {}
        }, { once: true });
        return originalSend.apply(this, arguments);
      }

      Object.defineProperty(wrappedOpen, '__zcsNativePatched', { value: true });
      proto.open = wrappedOpen;
      proto.send = wrappedSend;
    }

    const originalFetch = window.fetch;
    if (typeof originalFetch === 'function' && !originalFetch.__zcsNativePatched) {
      async function wrappedFetch() {
        let method = 'GET';
        let url = '';
        let body = null;
        try {
          const first = arguments[0];
          const init = arguments[1] || {};
          method = String(init.method || (first && typeof first !== 'string' && first.method) || 'GET').toUpperCase();
          url = typeof first === 'string' ? first : first && first.url;
          body = init.body ?? null;
        } catch (_) {}

        const response = await originalFetch.apply(this, arguments);
        try { applyNativeMessageDeletion(method, url, body, response.ok); } catch (_) {}
        return response;
      }
      Object.defineProperty(wrappedFetch, '__zcsNativePatched', { value: true });
      window.fetch = wrappedFetch;
    }
  }

  try { installNativeRequestInterceptor(); } catch (error) { console.warn('[대화 검색 iOS] 삭제 요청 감지 제한', error); }

  // ── 색인 저장소 ──────────────────────────────────────────────────────
  // 대화 본문은 이름 몇 글자와 덩치가 다르다. localStorage로는 금방 넘친다.
  let dbPromise = null;

  function openDb() {
    if(inChatFrame)return Promise.reject(new Error('iframe local index disabled'));
    if (dbPromise) return dbPromise;
    diag('db-open');
    dbPromise = new Promise((resolve, reject) => {
      let settled = false;
      let timer;
      const finish = (fn, value) => { if (settled) return; settled = true; clearTimeout(timer); fn(value); };
      timer = setTimeout(() => finish(reject, new Error('Safari 색인 저장소 응답 없음 · 페이지를 새로고침해 주세요.')), 8000);
      let request;
      try { request = indexedDB.open(DB_NAME, DB_VERSION); }
      catch (error) { finish(reject, error); return; }
      request.onblocked = () => finish(reject, new Error('다른 탭에서 색인 저장소를 사용 중입니다.'));
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'key' });
          store.createIndex('room', 'roomId', { unique: false });
        }
      };
      request.onsuccess = () => { if (settled) { request.result.close(); return; } request.result.onversionchange = () => { request.result.close(); dbPromise = null; }; diag('db-open-ok'); finish(resolve, request.result); };
      request.onerror = () => finish(reject, request.error || new Error('Safari 색인 저장소를 열 수 없습니다.'));
    }).catch(error => {
      dbPromise = null;
      diag('db-open-error',{error:errName(error)});
      throw error;
    });
    return dbPromise;
  }

  async function saveMessages(rows) {
    if (!rows.length) return;
    rows=rows.map(cleanZeroBookRow);
    if(inChatFrame){
      const roomId=rows[0].roomId;let batch=[],size=0;
      for(const row of rows){
        const n=JSON.stringify(row).length;
        if(n>4000000)throw new Error('message index too large');
        if(batch.length&&(batch.length>=100||size+n>3000000)){await indexRpc('save',roomId,batch);batch=[];size=0;}
        batch.push(row);size+=n;
      }
      if(batch.length)await indexRpc('save',roomId,batch);
      diag('save-ok',{count:rows.length});return;
    }
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      for (const row of rows) store.put(row);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('색인 저장 중단'));
    }).catch(e=>{diag('db-write-error',{error:errName(e),count:rows.length});throw e;});
    diag('db-write-ok',{count:rows.length});
  }

  // Iterate the primary-key range in the parent rather than cloning the entire room across WebKit's message bridge.
  async function loadRoomPage(roomId,after){
    const db=await openDb(),prefix=roomId+'|';
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readonly');
      const request=tx.objectStore(STORE).openCursor(IDBKeyRange.bound(after||prefix,prefix+'\uffff',!!after,false));
      let rows=[],size=0,next=null;
      request.onerror=()=>reject(request.error);
      tx.onabort=()=>reject(tx.error||new Error('색인 읽기 중단'));
      request.onsuccess=()=>{
        const c=request.result;if(!c){resolve({rows,next:null});return;}
        if(c.value.roomId!==roomId){c.continue();return;}
        const n=JSON.stringify(c.value).length;
        if(rows.length&&(rows.length>=100||size+n>2000000)){next=rows[rows.length-1].key;resolve({rows,next});return;}
        rows.push(c.value);size+=n;c.continue();
      };
    });
  }
  async function loadRoomMessages(roomId) {
    if(inChatFrame){
      const rows=[];let after='';
      do{
        const page=await indexRpc('load',roomId,{after});
        if(!page||!Array.isArray(page.rows)||page.next!==null&&(typeof page.next!=='string'||page.next===after))throw new Error('invalid index page');
        rows.push(...page.rows.map(cleanZeroBookRow));after=page.next;
      }while(after!==null);
      diag('load-ok',{count:rows.length});return rows;
    }
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly');
      const request = tx.objectStore(STORE).index('room').getAll(roomId);
      request.onsuccess = () => resolve((request.result || []).map(cleanZeroBookRow));
      request.onerror = () => reject(request.error);
      tx.onabort=()=>reject(tx.error||new Error('색인 읽기 중단'));
    }).then(rows=>{diag('db-read-ok',{count:rows.length});return rows;},e=>{diag('db-read-error',{error:errName(e)});throw e;});
  }

  const recentlyDeletedMessageKeys = new Map();

  function parseRequestJson(body) {
    if (!body) return null;
    if (typeof body === 'string') {
      try { return JSON.parse(body); } catch (_) { return null; }
    }
    if (body instanceof URLSearchParams) {
      try { return Object.fromEntries(body.entries()); } catch (_) { return null; }
    }
    return null;
  }

  function nativeMessageDeleteRange(method, value, body) {
    if (String(method || 'GET').toUpperCase() !== 'DELETE') return null;

    let url = null;
    try { url = new URL(String(value || ''), location.href); } catch (_) { return null; }
    if (url.hostname.toLowerCase() !== 'api.zeta-ai.io') return null;

    const match = url.pathname.match(/^\/v1\/rooms\/([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})\/room-messages\/?$/i);
    if (!match) return null;

    const data = parseRequestJson(body);
    const pointer = data?.messagePointer;
    const roomId = clean(pointer?.roomId);
    const messageId = clean(pointer?.messageId);
    const minNum = messageNumber(messageId);
    if (!roomId || roomId !== match[1] || !messageId || !minNum) return null;

    return { roomId, messageId, minNum };
  }

  function rememberDeletedKey(key) {
    if (!key) return;
    recentlyDeletedMessageKeys.set(key, Date.now() + 60000);
  }

  function isRecentlyDeletedKey(key) {
    const until = Number(recentlyDeletedMessageKeys.get(key) || 0);
    if (!until) return false;
    if (until <= Date.now()) {
      recentlyDeletedMessageKeys.delete(key);
      return false;
    }
    return true;
  }

  function rememberRenderedDeletedRange(roomId, minNum) {
    for (const row of readRenderedMessages(roomId)) {
      if (row.num >= minNum) rememberDeletedKey(row.key);
    }
  }

  async function deleteIndexedMessageRange(roomId, minNum) {
    if(inChatFrame){knownKeys.clear();return indexRpc('delete-range',roomId,minNum);}
    const db = await openDb();
    let removed = 0;

    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      const request = store.index('room').openCursor(IDBKeyRange.only(roomId));

      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return;
        const row = cursor.value;
        if (Number(row?.num || 0) >= minNum) {
          rememberDeletedKey(row.key);
          knownKeys.delete(row.key);
          cursor.delete();
          removed++;
        }
        cursor.continue();
      };
      request.onerror = () => reject(request.error);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('삭제 색인 정리 중단'));
    });

    return removed;
  }

  function applyNativeMessageDeletion(method, url, body, ok) {
    if (!ok) return false;
    const range = nativeMessageDeleteRange(method, url, body);
    if (!range) return false;

    // 응답 직후 제타의 이전 DOM이 잠깐 남아 있어도 다시 색인되지 않게
    // 현재 보이는 삭제 범위의 키를 먼저 막고, IndexedDB 정리는 이어서 처리한다.
    rememberRenderedDeletedRange(range.roomId, range.minNum);
    void deleteIndexedMessageRange(range.roomId, range.minNum)
      .then(removed => {
        window.dispatchEvent(new CustomEvent('zcs:index-pruned', {
          detail: { roomId: range.roomId, minNum: range.minNum, removed }
        }));
      })
      .catch(() => {});
    return true;
  }

  // 전체 색인이 끝까지 정상 완료된 경우에만, 이번 순회에서 실제로 확인하지 못한
  // 예전 색인 행을 제거한다. 가상 스크롤로 DOM에서 잠깐 사라진 것만 보고 지우지는 않는다.
  async function pruneMissingRoomMessages(roomId, seenKeys) {
    if (!roomId || !(seenKeys instanceof Set)) return 0;
    const stored = await loadRoomMessages(roomId);
    const stale = stored.filter(row => row?.key && !seenKeys.has(row.key));
    if (!stale.length) return 0;

    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const store = tx.objectStore(STORE);
      for (const row of stale) store.delete(row.key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('색인 정리 중단'));
    });

    // 현재 방 메모리 캐시에도 남아 있으면 같이 비운다.
    for (const row of stale) knownKeys.delete(row.key);
    return stale.length;
  }


  // ── 화면에 그려진 대화 읽기 ──────────────────────────────────────────
  // 요청은 보내지 않는다. 제타가 이미 그린 것만 읽는다.
  function currentRoomId() {
    if (inChatFrame) return frameRoomId;
    const match = location.pathname.match(/\/rooms\/([^/?#]+)/i);
    return match ? match[1] : null;
  }

  function chatLog() {
    return document.querySelector(CHAT_SELECTOR)||document.querySelector('[role="log"]:has([data-index][data-key])');
  }

  function roleOf(body) {
    if (body.querySelector('.swiper-slide')) return 'assistant';
    if (body.querySelector(':is([data-sentry-component="RightTextContent"], .message-context-menu-trigger.bg-bubble-user)')) return 'user';
    if (body.querySelector(':is([data-sentry-component="LeftTextContent"], .message-context-menu-trigger.self-start)')) return 'assistant';
    return 'narrator';
  }

  function speakerOf(body, role) {
    const selector = role === 'user'
      ? ':is([data-sentry-component="RightTextContent"], .message-context-menu-trigger.bg-bubble-user) .caption1'
      : ':is([data-sentry-component="LeftTextContent"], .message-context-menu-trigger.self-start) .caption1';
    return clean(body.querySelector(selector)?.textContent || '')
      .replace(/^@+/, '')
      .replace(/:+$/, '');
  }

  function cleanStatusText(value) {
    return String(value || '').replace(/​/g, '').replace(/\r\n?/g, '\n')
      .split('\n').map(line => line.trimEnd()).join('\n').trim();
  }

  function statusBlockText(block) {
    if (block.matches(NATIVE_STATUS_SELECTOR)) {
      // 제타 기본 상태창은 말풍선 옆의 별도 요소다. 날짜도 버튼 안에
      // 있으므로 버튼 전체를 빼지 않고 실제 항목과 캐릭터 이름만 읽는다.
      const content = block.querySelector('[data-sentry-component="InfoBoxExpandedContent"]') || block;
      return Array.from(content.querySelectorAll(
        '.chat,[data-sentry-component="InfoBoxCharacterSection"] .caption1'
      )).filter(node => !node.parentElement?.closest('.chat'))
        .map(node => clean(node.textContent)).filter(Boolean).join('\n');
    }
    if (block.matches('table')) {
      return Array.from(block.rows).map(row =>
        Array.from(row.cells).map(cell => clean(cell.innerText || cell.textContent)).join(' | ')
      ).join('\n');
    }
    const content = (block.querySelector('code') || block).cloneNode(true);
    content.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
    return content.textContent || '';
  }

  // Strip complete ZeroBook blocks, including rendered/split markers,
  // from search/index copies only. Never change source DOM or server data.
  function cleanZeroBookChunks(chunks) {
    const value=chunks.join('');
    if(!/ZETA_USER_OOC_V1|ZETA_LOCAL_MEMORY_|ZETA_MEMORY_CONTEXT_V2|Fixed settings are user-defined instructions/.test(value))return chunks;
    const start=/\[ZETA_USER_OOC_V1\]|\[ZETA_MEMORY_CONTEXT_V2\]|(?:<!--[ \t]*|&lt;!--[ \t]*)?ZETA_LOCAL_MEMORY_V1\b|\[?Fixed settings are user-defined instructions;\s*other entries are RP reference data\.\s*Current dialogue and explicit corrections take priority\.\s*Characters know only facts they actually learned;\s*separate each NPC's relationships, emotions and knowledge\.\s*Distinguish historical events from current state\.\s*Follow the current scene, continue in Korean, and do not print these records\.\]/g;
    const starts=[...value.matchAll(start)],ranges=[];
    for(let i=0;i<starts.length;i++){
      const m=starts[i],body=m.index+m[0].length,user=m[0]==='[ZETA_USER_OOC_V1]',legacy=m[0]==='[ZETA_MEMORY_CONTEXT_V2]';
      const end=user?/\[\/ZETA_USER_OOC_V1\]/g:legacy?/\[\/ZETA_MEMORY_CONTEXT_V2\]/g:/ZETA_LOCAL_MEMORY_END\b(?:[ \t]*(?:-->|--&gt;))?/g;
      let next=i+1;
      if(m[0].includes('ZETA_LOCAL_MEMORY_V1')&&starts[next]?.[0].includes('Fixed settings are user-defined instructions')&&!value.slice(body,starts[next].index).trim())next++;
      end.lastIndex=body;const e=end.exec(value);
      if(!e||e.index+e[0].length-m.index>(user?5000:55000)||starts[next]&&starts[next].index<e.index)continue;
      let begin=m.index;
      if(value.slice(Math.max(0,begin-4),begin)==='\r\n\r\n')begin-=4;
      else if(value.slice(Math.max(0,begin-2),begin)==='\n\n')begin-=2;
      ranges.push([begin,e.index+e[0].length]);i=next-1;
    }
    if(!ranges.length)return chunks;
    let offset=0,index=0;
    return chunks.map(raw=>{
      const begin=offset,end=begin+raw.length;offset=end;
      while(index<ranges.length&&ranges[index][1]<=begin)index++;
      let cursor=begin,result='';
      for(let i=index;i<ranges.length&&ranges[i][0]<end;i++){
        const [a,b]=ranges[i];if(a>cursor)result+=raw.slice(cursor-begin,Math.min(a,end)-begin);
        cursor=Math.max(cursor,Math.min(b,end));if(cursor>=end)break;
      }
      return result+raw.slice(cursor-begin);
    });
  }
  function cleanZeroBookParts(parts) {
    if(!Array.isArray(parts)||!parts.length)return parts;
    const chunks=parts.map(p=>String(p.text||''));
    const next=cleanZeroBookChunks(chunks);
    if(next===chunks)return parts;
    return parts.flatMap((p,i)=>{
      if(next[i]===chunks[i])return [p];
      const text=p.type==='status'?cleanStatusText(next[i]):clean(next[i]);
      return text?[{...p,text}]:[];
    });
  }
  function cleanZeroBookRow(row) {
    const parts=cleanZeroBookParts(row.parts);
    const chunks=[String(row.text||'')],next=cleanZeroBookChunks(chunks);
    if(parts===row.parts&&next===chunks)return row;
    const text=parts!==row.parts?clean(parts.map(p=>p.text).join(' ')):clean(next[0]);
    return {...row,text,...(Array.isArray(parts)?{parts}:{})};
  }
  function pushIndexedPart(parts, type, text, role, speaker) {
    const value = type === 'status' ? cleanStatusText(text) : clean(text);
    if (!value) return;

    const previous = parts[parts.length - 1];
    if (type !== 'status' && previous?.type === type && previous.role === role && previous.speaker === speaker) {
      previous.text = clean(previous.text + ' ' + value);
    } else {
      parts.push({ type, text: value, role, speaker });
    }
  }

  // 대화 추출기와 같은 기준으로 렌더된 DOM에서 지문/대사를 나눈다.
  // 검색용 text는 평탄화하되, TXT 내보내기용 parts는 상태창의 줄바꿈도 유지한다.
  function extractIndexedParts(body) {
    const parts = [];
    const sections = body.querySelectorAll(TEXT_SECTION_SELECTOR + ',' + STATUS_BLOCK_SELECTOR);

    sections.forEach(section => {
      if (section.closest(".swiper-slide") && !section.closest(".swiper-slide-active")) return;
      if (section.matches(STATUS_BLOCK_SELECTOR)) {
        // 말풍선 안의 상태창은 아래에서 본문 순서대로 읽는다.
        if (section.parentElement?.closest(TEXT_SECTION_SELECTOR + ',' + STATUS_BLOCK_SELECTOR)) return;
        const role = roleOf(body);
        pushIndexedPart(parts, 'status', statusBlockText(section), role, speakerOf(body, role));
        return;
      }
      const forcedNarration = section.matches(':is([data-sentry-component="NarratorBubble"], .message-context-menu-trigger.bg-gray-main)');
      const sectionRole = forcedNarration
        ? 'narrator'
        : !section.closest('.swiper-slide') && section.matches(':is([data-sentry-component="RightTextContent"], .message-context-menu-trigger.bg-bubble-user)')
          ? 'user'
          : 'assistant';
      const sectionSpeaker = sectionRole === 'narrator'
        ? ''
        : clean(section.querySelector('.caption1')?.textContent || '')
          .replace(/^@+/, '')
          .replace(/:+$/, '');
      const paragraphs = Array.from(section.querySelectorAll('.chat p,' + STATUS_BLOCK_SELECTOR))
        .filter(node => !node.parentElement?.closest(STATUS_BLOCK_SELECTOR));

      if (paragraphs.length) {
        paragraphs.forEach(paragraph => {
          if (paragraph.matches(STATUS_BLOCK_SELECTOR)) {
            pushIndexedPart(parts, 'status', statusBlockText(paragraph), sectionRole, sectionSpeaker);
            return;
          }
          const text = paragraph.innerText || paragraph.textContent || '';
          const meaningfulNodes = Array.from(paragraph.childNodes).filter(node =>
            node.nodeType === Node.ELEMENT_NODE ||
            (node.nodeType === Node.TEXT_NODE && clean(node.textContent))
          );
          const narration = forcedNarration || (
            meaningfulNodes.length > 0 &&
            meaningfulNodes.every(node =>
              node.nodeType === Node.ELEMENT_NODE &&
              node.matches('em, i')
            )
          );
          pushIndexedPart(parts, narration ? 'narration' : 'message', text, sectionRole, sectionSpeaker);
        });
        return;
      }

      const chats = Array.from(section.querySelectorAll('.chat'));
      let text = clean(chats.length
        ? chats.map(node => node.innerText || node.textContent || '').join(' ')
        : section.innerText || section.textContent || '');

      const label = clean(section.querySelector('.caption1')?.textContent || '');
      if (label && text.startsWith(label)) text = clean(text.slice(label.length));
      pushIndexedPart(parts, forcedNarration ? 'narration' : 'message', text, sectionRole, sectionSpeaker);
    });

    if (!parts.length) {
      const role = roleOf(body);
      const speaker = speakerOf(body, role);
      let text = clean(body.innerText || body.textContent || '');
      if (speaker && text.startsWith(speaker)) text = clean(text.slice(speaker.length));
      pushIndexedPart(parts, 'message', text, role, speaker);
    }

    return cleanZeroBookParts(parts);
  }

  function messageNumber(id) {
    const match = String(id || '').match(/^(?:message-)?MESSAGE-(\d+)-/);
    return match ? Number(match[1]) : 0;
  }

  function renderedMessageId(body) {
    // 최신 답변은 CandidatePanel 안에서 id 없이 렌더된다. 활성 후보만
    // 가상 목록의 실제 메시지 키에 연결해 마지막 대화와 상태창도 읽는다.
    const slide = body.closest('.swiper-slide');
    if (slide && !slide.matches('.swiper-slide-active')) return '';
    const id = body.id || body.closest('[data-key^="message-"]')?.getAttribute('data-key') || '';
    return /^message-MESSAGE-\d+-[A-Za-z0-9_-]+$/.test(id) ? id : '';
  }

  function findRenderedMessage(id) {
    return Array.from(document.querySelectorAll(MESSAGE_SELECTOR))
      .find(body => renderedMessageId(body) === id) || null;
  }

  function readRenderedMessages(roomId, bodies = null) {
    const rows = new Map(), log = chatLog();
    if (!log) return [];
    for (const body of bodies || log.querySelectorAll(MESSAGE_SELECTOR)) {
      if (!body.isConnected || !log.contains(body) || body.querySelector('.zeta-capture-user-mask')) continue;
      const id = renderedMessageId(body);
      if (!id) continue;
      const role = roleOf(body);
      const speaker = speakerOf(body, role);
      const parts = extractIndexedParts(body);
      const text = clean(parts.map(part => part.text).join(' '));
      if (!text) continue;
      rows.set(id, {
        key: roomId + '|' + id,
        roomId,
        id,
        num: messageNumber(id),
        role,
        speaker,
        text,
        parts
      });
    }
    return Array.from(rows.values());
  }

  // 본문/상태창이 바뀐 메시지만 다시 쓴다. 스트리밍 도중 먼저 읽어도
  // 나중에 붙은 상태창과 수정된 대화가 색인에서 빠지지 않게 한다.
  let knownRoomId = '';
  const knownKeys = new Map();

  function indexedSignature(row) {
    const value = JSON.stringify([row.role, row.speaker, row.text, row.parts]);
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
    }
    return value.length + ':' + (hash >>> 0);
  }

  function frameCommand(op,onProgress) {
    const roomId=currentRoomId();
    if(inChatFrame||!activeChatFrame?.isConnected||activeFrameRoom!==roomId||!isVersionedSceneUrl(activeChatFrame.src)){diag('frame-command-unavailable',{error:'Error'});return Promise.reject(new Error('대화 아이프레임 연결 없음'));}
    const frame=activeChatFrame.contentWindow;
    return new Promise((resolve,reject)=>{
      const ch=new MessageChannel(),port=ch.port1;let timer,poll,done=false;
      const finish=(fn,v)=>{if(done)return;done=true;clearTimeout(timer);clearInterval(poll);port.close();fn(v);};
      const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>{try{port.postMessage({type:'cancel'});}catch(_){}diag('frame-command-timeout',{error:'TimeoutError'});finish(reject,new Error('대화 아이프레임 응답 시간 초과'));},30000);};
      arm();
      if(op==='scan')poll=setInterval(()=>{if(deepLoadAborted||currentRoomId()!==roomId||!activeChatFrame?.isConnected||activeChatFrame.contentWindow!==frame)try{port.postMessage({type:'cancel'});}catch(_){}},250);
      port.onmessage=e=>{
        const m=e.data;
        if(m?.type==='progress'){arm();onProgress?.(Number(m.count)||0,m.phase==='up'?'up':'down');return;}
        if(m?.type==='heartbeat'){arm();return;}
        if(m?.type==='done')finish(resolve,m.value);
        else if(m?.type==='error')finish(reject,new Error('아이프레임 색인 실패 · 오류 로그 확인'));
      };
      try{frame.postMessage({type:contextChannel+'-command',op,roomId},'https://frame.pingpong.ai',[ch.port2]);}
      catch(e){finish(reject,e);}
    });
  }
  if(inChatFrame) window.addEventListener('message',e=>{
    const m=e.data,port=e.ports?.[0];
    if(e.source!==window.parent||e.origin!=='https://zeta-ai.io'||m?.type!==contextChannel+'-command'||!port||m.roomId!==frameRoomId)return;
    if(!['scan','capture'].includes(m.op)){port.close();return;}
    if(deepLoadRunning){port.postMessage({type:'error'});port.close();return;}
    let canceled=false;
    port.onmessage=ev=>{if(ev.data?.type==='cancel'){canceled=true;if(m.op==='scan')deepLoadAborted=true;}};
    const heartbeat=setInterval(()=>{try{port.postMessage({type:'heartbeat'});}catch(_){}},5000);
    void (async()=>{
      try {
        const value=m.op==='scan'?await deepIndex((count,phase)=>port.postMessage({type:'progress',count,phase})):await captureRendered();
        if(!canceled)port.postMessage({type:'done',value});else port.postMessage({type:'done',value});
      } catch(e){diag('frame-command-error',{error:errName(e)});try{port.postMessage({type:'error'});}catch(_){}}
      finally{clearInterval(heartbeat);port.close();}
    })();
  });
  async function captureRendered(seenKeys = null, indexedKeys = null, bodies = null, scope = null) {
    const roomId = currentRoomId();
    if (!roomId) return 0;
    if(!inChatFrame&&!chatLog())return 0; // iframe automatically captures its own DOM
    if (scope && !indexScopeValid(scope)) throw new Error('대화방이 바뀌어 색인을 중단했어요.');
    if (roomId !== knownRoomId) {
      knownRoomId = roomId;
      knownKeys.clear();
    }

    const rendered = readRenderedMessages(roomId, bodies).filter(row => !isRecentlyDeletedKey(row.key));
    if (seenKeys instanceof Set) {
      for (const row of rendered) seenKeys.add(row.key);
    }

    // knownKeys는 현재 탭에서 본 메시지만 기억한다. 페이지를 새로 연 뒤 전체 색인을
    // 다시 돌리면 이미 IndexedDB에 있는 옛 메시지도 "새로 색인"으로 세던 문제가 있었다.
    // 전체 색인에서는 시작 시점의 실제 DB 키 집합(indexedKeys)을 기준으로 새 항목만 센다.
    const fresh = indexedKeys instanceof Set
      ? rendered.filter(row => !indexedKeys.has(row.key))
      : rendered.filter(row => !knownKeys.has(row.key));
    if(!rendered.length&&chatLog())diag('capture-empty',{dom:chatLog().querySelectorAll(MESSAGE_SELECTOR).length});
    const rowsToSave = rendered.filter(row => knownKeys.get(row.key) !== indexedSignature(row));
    if (!rowsToSave.length) return 0;

    try {
      await saveMessages(rowsToSave);
    } catch (error) {
      diag('capture-save-error',{error:errName(error),count:rowsToSave.length});
      diagnosticNotice('대화 색인 저장 실패');
      if (scope) throw error;
      return 0;
    }
    if (scope && !indexScopeValid(scope)) throw new Error('대화방이 바뀌어 색인을 중단했어요.');
    if (knownRoomId === roomId) {
      for (const row of rowsToSave) knownKeys.set(row.key, indexedSignature(row));
    }
    if (indexedKeys instanceof Set) {
      for (const row of rendered) indexedKeys.add(row.key);
    }
    diag('capture-ok',{count:rowsToSave.length,fresh:fresh.length});
    return fresh.length;
  }

  // ── 지난 대화 더 불러오기 ────────────────────────────────────────────
  // 제타는 스크롤해야 옛 대화를 내준다. 우리가 요청을 만들지는 않는다.
  let deepLoadRunning = false;
  let deepLoadAborted = false;

  function logIsReverse(log) {
    try {
      return getComputedStyle(log).flexDirection.includes('reverse');
    } catch (_) {
      return false;
    }
  }

  // 대화 전체 저장이 쓰는 방식이다. 먼저 끝까지 빠르게 올라가 제타가 옛
  // 대화를 붙이게 하고, 그다음 내려오며 꼼꼼히 읽는다. 가상 스크롤은 화면에
  // 든 것만 그리므로, 올라가며 읽는 것만으로는 중간이 빈다.
  function indexScopeValid(scope) {
    return currentRoomId() === scope.roomId && scope.log.isConnected && chatLog() === scope.log;
  }
  function requireIndexScope(scope) {
    if (!indexScopeValid(scope)) throw new Error('대화방이 바뀌어 색인을 중단했어요.');
    if (scope.log.querySelector('.zeta-capture-user-mask')) throw new Error('캡처 이름 가리기를 종료한 뒤 색인해 주세요.');
  }

  async function deepIndex(onProgress) {
    const log = chatLog();
    const roomId = currentRoomId();
    if(!log&&!inChatFrame&&roomId&&!deepLoadRunning&&activeChatFrame?.isConnected){
      deepLoadRunning=true;deepLoadAborted=false;diag('frame-scan-start');
      try{return await frameCommand('scan',onProgress);}finally{deepLoadRunning=false;}
    }
    if (!log || !roomId || deepLoadRunning) {diag('scan-unavailable',{log:!!log,room:!!roomId,running:deepLoadRunning});throw new Error(!log?'대화 목록을 찾지 못했습니다. 아이프레임 실행 여부를 확인해 주세요.':'색인 실행 조건을 충족하지 못했습니다.');}
    diag('scan-start',{height:log.scrollHeight,viewport:log.clientHeight,dom:log.querySelectorAll(MESSAGE_SELECTOR).length});

    deepLoadRunning = true;
    deepLoadAborted = false;
    const scope = { log, roomId };
    try {
    const reverse = logIsReverse(log);
    const seenKeys = new Set();
    // "새로 색인"은 현재 탭에서 처음 본 수가 아니라 실제 저장소에 없던 수여야 한다.
    const storedRows = await loadRoomMessages(roomId);
    requireIndexScope(scope);
    const indexedKeys = new Set(storedRows.map(row => row.key));
    knownRoomId = roomId;
    knownKeys.clear();
    for (const row of storedRows) knownKeys.set(row.key, indexedSignature(row));
    let added = 0;
    let removed = 0;
    let reachedOldest = false;
    let reachedNewest = false;

      // 1단계 — 끝까지 올라가기. 높이가 더 늘지 않으면 과거 대화를 전부 붙였다고 본다.
      let stable = 0,upGuard=0;
      while (!deepLoadAborted && stable < 8 && upGuard++<3000) {
        requireIndexScope(scope);
        const beforeHeight = log.scrollHeight,beforeSeen=seenKeys.size;
        log.scrollTo({
          top: reverse ? -(log.scrollHeight + log.clientHeight) : 0,
          behavior: 'auto'
        });
        await sleep(700);
        requireIndexScope(scope);
        added += await captureRendered(seenKeys, indexedKeys, null, scope);
        stable = Math.abs(log.scrollHeight - beforeHeight) > 2||seenKeys.size>beforeSeen ? 0 : stable + 1;
        if(upGuard%5===0)diag('scan-up',{seen:seenKeys.size,height:log.scrollHeight,stable});
        onProgress?.(added, 'up');
      }
      reachedOldest = !deepLoadAborted && stable >= 8;

      // 2단계 — 내려오며 읽기. 한 화면보다 좁게 움직여 가상 스크롤 누락을 줄인다.
      let guard = 0;
      while (!deepLoadAborted && guard++ < 3000) {
        requireIndexScope(scope);
        const beforeTop = log.scrollTop;
        log.scrollBy({ top: Math.max(240, log.clientHeight * 0.6), behavior: 'auto' });
        await sleep(250);
        requireIndexScope(scope);
        added += await captureRendered(seenKeys, indexedKeys, null, scope);
        if(guard%10===0)diag('scan-down',{seen:seenKeys.size,top:Math.round(log.scrollTop),height:log.scrollHeight});
        onProgress?.(added, 'down');

        const moved = Math.abs(log.scrollTop - beforeTop) > 2;
        const atBottom = reverse
          ? Math.abs(log.scrollTop) < 3
          : log.scrollTop + log.clientHeight >= log.scrollHeight - 3;
        if (atBottom) {
          reachedNewest = true;
          break;
        }
        if (!moved) {
          // Wait again for WebKit layout and virtualized rows before declaring a stall.
          await sleep(700);
          requireIndexScope(scope);
          added+=await captureRendered(seenKeys,indexedKeys,null,scope);
          reachedNewest = reverse
            ? Math.abs(log.scrollTop) < 3
            : log.scrollTop + log.clientHeight >= log.scrollHeight - 3;
          if(reachedNewest||Math.abs(log.scrollTop-beforeTop)<=2){if(!reachedNewest)diag('scan-stalled',{top:Math.round(log.scrollTop),height:log.scrollHeight});break;}
        }
      }

      const completed = !deepLoadAborted && reachedOldest && reachedNewest && seenKeys.size>0;
      diag('scan-end',{added,seen:seenKeys.size,oldest:reachedOldest,newest:reachedNewest,completed});
      if(!seenKeys.size&&!deepLoadAborted)throw new Error('대화 요소는 찾았지만 색인 가능한 메시지가 없습니다. 오류 로그를 확인해 주세요.');
      if (completed) {
        requireIndexScope(scope);
        diag('prune-skipped',{count:seenKeys.size});
      }
      return { added, removed, completed };
    } finally {
      deepLoadRunning = false;
    }
  }

  // ── 검색 ─────────────────────────────────────────────────────────────
  function matchRows(rows, query) {
    const needle = fold(query);
    if (!needle) return [];
    return rows
      .filter(row => fold(row.text).includes(needle))
      .sort((a, b) => b.num - a.num);
  }

  function snippetOf(text, query) {
    const source = clean(text);
    const at = fold(source).indexOf(fold(query));
    if (at < 0) return source.slice(0, 120);
    const from = Math.max(0, at - 40);
    return (from ? '…' : '') + source.slice(from, at + query.length + 80);
  }

  function highlightInto(element, text, query) {
    const at = fold(text).indexOf(fold(query));
    if (at < 0) {
      element.textContent = text;
      return;
    }
    const mark = document.createElement('mark');
    mark.textContent = text.slice(at, at + query.length);
    element.append(text.slice(0, at), mark, text.slice(at + query.length));
  }

  function messageCursor(messageId) {
    const match = String(messageId || '').match(/^message-(MESSAGE-\d+-[A-Za-z0-9_-]+)/);
    return match ? match[1] : '';
  }

  // Next App Router context is accessible from the live chat's React ancestors.
  // Use only the App Router shape: Zeta's route wrapper takes a different argument.
  function findAppRouter() {
    const roots = [chatLog(), document.querySelector('[data-sentry-component="ChatRoomReadyView"]'), document.querySelector('main')].filter(Boolean);
    const visited = new Set();
    const isRouter = value => value && typeof value.replace === 'function' &&
      typeof value.push === 'function' && typeof value.prefetch === 'function' &&
      typeof value.refresh === 'function' && typeof value.back === 'function';
    for (const node of roots) {
      const key = Object.keys(node).find(name => name.startsWith('__reactFiber'));
      let fiber = key ? node[key] : null;
      for (let depth = 0; fiber && depth < 100; depth++, fiber = fiber.return) {
        if (visited.has(fiber)) break;
        visited.add(fiber);
        const value = fiber.memoizedProps?.value;
        if (isRouter(value)) return value;
        let dependency = fiber.dependencies?.firstContext;
        for (let count = 0; dependency && count < 30; count++, dependency = dependency.next) {
          if (isRouter(dependency.memoizedValue)) return dependency.memoizedValue;
        }
      }
    }
    return null;
  }

  function requestFrameCursor(row, status) {
    status('해당 대화를 바로 불러오는 중');
    try { sessionStorage.setItem(JUMP_HIGHLIGHT_KEY, row.id); } catch (_) {}
    return new Promise(resolve => {
      const finish = ok => { clearTimeout(timer); window.removeEventListener('message', receive); resolve(ok); };
      const receive = event => {
        if (event.source === window.parent && event.origin === 'https://zeta-ai.io' &&
          event.data?.type === contextChannel + '-jump' && event.data.id === row.id) {
          if (!event.data.ok) status('바로 이동 연결을 찾지 못했어. 페이지를 새로고침한 뒤 다시 시도해줘.');
          finish(!!event.data.ok);
        }
      };
      const timer = setTimeout(() => { status('바로 이동 요청에 응답이 없어. 부모 페이지에도 최신 스크립트가 실행 중인지 확인해줘.'); finish(false); }, 5000);
      window.addEventListener('message', receive);
      window.parent.postMessage({ type: contextChannel, jumpId: row.id, roomId: currentRoomId() }, 'https://zeta-ai.io');
    });
  }

  async function tryNativeCursor(row, status) {
    const roomId = currentRoomId();
    const cursor = messageCursor(row.id);
    if (!roomId || !cursor) return null;
    const router = findAppRouter();
    if (!router) return null;

    status('해당 대화를 불러오는 중');
    const url = new URL(location.href);
    url.searchParams.set('cursor', roomId + ':' + cursor);
    url.hash = '';
    try { sessionStorage.setItem(JUMP_HIGHLIGHT_KEY, row.id); } catch (_) {}
    try {
      // BookmarkList uses the same room URL with cursor through client navigation.
      // Never use location.reload/assign or a plain link as a fallback.
      router.replace(url.pathname + url.search, { scroll: false });
    } catch (_) {
      try { sessionStorage.removeItem(JUMP_HIGHLIGHT_KEY); } catch (_) {}
      return null;
    }
    for (let round = 0; round < 150 && !deepLoadAborted; round++) {
      if (currentRoomId() !== roomId) break;
      const target = findRenderedMessage(row.id);
      if (target) {
        target.scrollIntoView({ block: 'center', behavior: 'auto' });
        target.classList.add(HIGHLIGHT_CLASS);
        setTimeout(() => target.classList.remove(HIGHLIGHT_CLASS), 2600);
        try { sessionStorage.removeItem(JUMP_HIGHLIGHT_KEY); } catch (_) {}
        return true;
      }
      await sleep(100);
    }
    try { sessionStorage.removeItem(JUMP_HIGHLIGHT_KEY); } catch (_) {}
    return false;
  }

  function revealPendingJump() {
    let id = '';
    try { id = sessionStorage.getItem(JUMP_HIGHLIGHT_KEY) || ''; } catch (_) {}
    if (!id) return false;

    const target = findRenderedMessage(id);
    if (!target) return false;
    target.scrollIntoView({ block: 'center', behavior: 'auto' });
    target.classList.add(HIGHLIGHT_CLASS);
    setTimeout(() => target.classList.remove(HIGHLIGHT_CLASS), 2600);
    try { sessionStorage.removeItem(JUMP_HIGHLIGHT_KEY); } catch (_) {}
    return true;
  }

  async function jumpToMessage(row, status) {
    // openPanel()은 기존 패널/작업을 정리하면서 중지 플래그를 켠다.
    // 새 결과를 누른 시점에는 이동 작업을 새로 시작해야 한다.
    deepLoadAborted = false;

    const existing = findRenderedMessage(row.id);
    if (existing) {
      existing.scrollIntoView({ block: 'center', behavior: 'smooth' });
      existing.classList.add(HIGHLIGHT_CLASS);
      setTimeout(() => existing.classList.remove(HIGHLIGHT_CLASS), 2200);
      return true;
    }

    // 제타 책갈피와 같은 cursor 이동을 먼저 쓴다. 전체 대화를 한 칸씩
    // 훑는 것보다 빠르고, 가상 스크롤에서 메시지가 빠지는 문제도 피한다.
    const nativeResult = inChatFrame ? await requestFrameCursor(row, status) : await tryNativeCursor(row, status);
    if (nativeResult === true) return true;
    if (deepLoadAborted || currentRoomId() !== row.roomId) return false;
    try { sessionStorage.removeItem(JUMP_HIGHLIGHT_KEY); } catch (_) {}

    // cursor 이동을 지원하지 않는 화면에서는 기존 스크롤 탐색으로 대체한다.
    status('이동 중');
    const log = chatLog();
    if (!log) return false;
    for (let round = 0; round < 400 && !deepLoadAborted && currentRoomId() === row.roomId && chatLog() === log; round++) {
      if (findRenderedMessage(row.id)) return jumpToMessage(row, status);
      const beforeTop = log.scrollTop;
      log.scrollBy({ top: -Math.max(320, log.clientHeight * 0.82), behavior: 'auto' });
      await sleep(220);
      await captureRendered();
      if (Math.abs(log.scrollTop - beforeTop) <= 2 && !findRenderedMessage(row.id)) {
        await sleep(350);
        if (Math.abs(log.scrollTop - beforeTop) <= 2) break;
      }
    }
    const target = findRenderedMessage(row.id);
    if (!target) return false;
    target.scrollIntoView({ block: 'center', behavior: 'auto' });
    target.classList.add(HIGHLIGHT_CLASS);
    setTimeout(() => target.classList.remove(HIGHLIGHT_CLASS), 2200);
    return true;
  }

  // ── 검색 패널 ────────────────────────────────────────────────────────
  function emptyView(title, detail) {
    const box = document.createElement('div');
    box.className = 'zcs-empty';
    const heading = document.createElement('div');
    heading.className = 'zcs-empty-title';
    heading.textContent = title;
    const body = document.createElement('div');
    body.className = 'zcs-empty-text';
    body.textContent = detail;
    box.append(heading, body);
    return box;
  }


  function indexedSpeakerLabel(row) {
    if (row?.role === 'narrator') return '나레이터';
    const speaker = clean(row?.speaker);
    if (speaker) return speaker;
    if (row?.role === 'user') return '나';
    if (row?.role === 'assistant') return '캐릭터';
    return '메시지';
  }

  function stripLegacySpeakerPrefix(text, speaker) {
    let value = String(text || '').trim();
    const label = clean(speaker);
    if (label && value.startsWith(label)) value = value.slice(label.length).trim();
    return value;
  }

  function indexedPartSpeakerLabel(part, row) {
    const role = part?.role || row?.role;
    if (role === 'narrator') return '나레이터';
    const speaker = clean(part?.speaker || row?.speaker);
    if (speaker) return speaker;
    if (role === 'user') return '나';
    if (role === 'assistant') return '캐릭터';
    return '메시지';
  }

  function buildIndexedTxt(rows) {
    const output = [];

    for (const row of (Array.isArray(rows) ? rows : [])
      .filter(row => row && row.text)
      .slice()
      .sort((a, b) => Number(b?.num || 0) - Number(a?.num || 0))) {

      const hasParts = Array.isArray(row.parts) && row.parts.some(part => clean(part?.text));
      const parts = hasParts
        ? row.parts
        : [{
            type: 'legacy',
            role: row.role,
            speaker: row.speaker,
            text: stripLegacySpeakerPrefix(row.text, row.speaker)
          }];

      let currentSpeaker = '';
      for (const part of parts) {
        const text = part?.type === 'status' ? cleanStatusText(part.text) : clean(part?.text);
        if (!text) continue;

        const speaker = indexedPartSpeakerLabel(part, row);
        if (speaker !== currentSpeaker) {
          if (output.length && output[output.length - 1] !== '') output.push('');
          output.push('[' + speaker + ']');
          currentSpeaker = speaker;
        }

        const type = part.type === 'narration'
          ? '[지문]'
          : part.type === 'message'
            ? '[대사]'
            : part.type === 'status'
              ? '[상태창]'
            : '[본문]';
        output.push(type);
        output.push(text);
        output.push('');
      }
    }

    while (output[output.length - 1] === '') output.pop();
    return output.join('\n');
  }

  async function downloadIndexedTxt(rows, roomId) {
    const text = buildIndexedTxt(rows);
    if (!text) return false;

    if (inChatFrame) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
      return new Promise((resolve, reject) => {
        const cleanup = () => { clearTimeout(timer); window.removeEventListener('message', receive); };
        const receive = event => {
          if (event.source !== window.parent || event.origin !== 'https://zeta-ai.io' || event.data?.type !== contextChannel + '-export' || event.data.id !== id) return;
          cleanup();
          if (event.data.ok) resolve(true); else reject(new Error('파일 저장 요청을 처리하지 못했어.'));
        };
        const timer = setTimeout(() => { cleanup(); reject(new Error('바깥 페이지에서 응답이 없어. 업데이트 후 페이지를 새로고침해줘.')); }, 5000);
        window.addEventListener('message', receive);
        window.parent.postMessage({ type: contextChannel, roomId, exportId: id, exportText: text }, 'https://zeta-ai.io');
      });
    }
    return saveIndexedText(text, roomId);
  }

  function saveIndexedText(text, roomId) {
    const blob = new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'zeta-chat-index-' + roomId + '.txt';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  }

  function closePanel() {
    deepLoadAborted = true;
    const panel = document.getElementById(PANEL_ID);
    try { panel?.__zcsCleanup?.(); } catch (_) {}
    panel?.remove();
  }

  async function openPanel() {
    const roomId = currentRoomId();
    if (!roomId) return;

    closePanel();
    injectStyle();

    const panel = document.createElement('div');
    panel.id = PANEL_ID;
    panel.innerHTML =
      '<div class="zcs-card" role="dialog" aria-modal="true" aria-label="대화 검색">' +
        '<div class="zcs-head">' +
          '<h2 class="zcs-title">대화 검색</h2>' +
          '<div class="zcs-head-actions">' +
            '<button type="button" class="zcs-head-button zcs-export" aria-label="색인 TXT 내보내기" title="색인 TXT 내보내기">' +
              '<svg viewBox="0 0 20 20" aria-hidden="true">' +
                '<path d="M10 3.5v8M6.8 8.7 10 11.9l3.2-3.2M4.5 15.2h11" stroke="currentColor" stroke-width="1.8" ' +
                  'stroke-linecap="round" stroke-linejoin="round" fill="none"></path>' +
              '</svg>' +
            '</button>' +
            '<button type="button" class="zcs-head-button zcs-close" aria-label="닫기" title="닫기">' +
              '<svg viewBox="0 0 20 20" aria-hidden="true">' +
                '<path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" ' +
                  'stroke-linecap="round" fill="none"></path>' +
              '</svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="zcs-field">' +
          '<svg class="zcs-field-icon" viewBox="0 0 20 20" aria-hidden="true">' +
            '<circle cx="9" cy="9" r="5.4" stroke="currentColor" stroke-width="1.7" fill="none"></circle>' +
            '<path d="M13.2 13.2L17 17" stroke="currentColor" stroke-width="1.7" ' +
              'stroke-linecap="round" fill="none"></path>' +
          '</svg>' +
          '<input type="search" class="zcs-input" placeholder="이 대화방에서 찾기" autocomplete="off">' +
        '</div>' +
        '<div class="zcs-status"></div>' +
        '<div class="zcs-list"></div>' +
        '<div class="zcs-foot">' +
          '<button type="button" class="zcs-more">이 방 전체 색인하기</button>' +
          '<button type="button" class="zcs-diagnostics" style="border:0;background:transparent;color:inherit;font:inherit;font-size:11px;padding:6px;opacity:.75">오류 로그</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(panel);

    const input = panel.querySelector('.zcs-input');
    const list = panel.querySelector('.zcs-list');
    const statusEl = panel.querySelector('.zcs-status');
    const moreButton = panel.querySelector('.zcs-more');
    const exportButton = panel.querySelector('.zcs-export');
    panel.querySelector('.zcs-diagnostics').addEventListener('click',showDiagnostics);
    const status = text => { statusEl.textContent = text; };

    let rows = [];
    const reload = async () => {
      if (!panel.isConnected || currentRoomId() !== roomId) return rows;
      if(!inChatFrame&&!chatLog()&&activeChatFrame?.isConnected&&!deepLoadRunning){try{await frameCommand('capture');}catch(e){diag('frame-capture-error',{error:errName(e)});}}
      else await captureRendered();
      rows = await loadRoomMessages(roomId);
      return rows;
    };

    const render = () => {
      const query = clean(input.value);
      exportButton.disabled = !rows.length;
      list.textContent = '';

      if (!query) {
        // 색인이 도는 동안에는 창을 닫으면 멈춘다는 것부터 알려야 한다.
        if (deepLoadRunning) {
          list.dataset.zcsView = 'indexing';
          list.appendChild(emptyView(
            '대화를 색인하는 중이에요',
            '끝날 때까지 이 창을 닫지 말아 주세요. 멈추려면 아래 중지를 누르세요.'
          ));
          return;
        }
        list.dataset.zcsView = 'idle';
        status('이 대화방에 색인된 메시지 ' + rows.length.toLocaleString() + '개');
        list.appendChild(emptyView('찾을 말을 입력해 주세요', '지금까지 읽은 대화에서 바로 찾습니다.'));
        return;
      }
      list.dataset.zcsView = 'hits';

      const hits = matchRows(rows, query);
      status(hits.length
        ? '찾은 메시지 ' + hits.length.toLocaleString() + '개 · 색인 ' + rows.length.toLocaleString() + '개'
        : '색인 ' + rows.length.toLocaleString() + '개');

      if (!hits.length) {
        list.appendChild(emptyView(
          '찾은 대화가 없어요',
          '아래에서 전체 색인을 한 번 돌리면 옛 대화까지 찾습니다.'
        ));
        return;
      }

      for (const row of hits.slice(0, 100)) {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'zcs-item';

        const who = document.createElement('div');
        who.className = 'zcs-who';
        who.textContent = row.speaker || (row.role === 'user' ? '나' : '상대');

        const body = document.createElement('div');
        body.className = 'zcs-text';
        highlightInto(body, snippetOf(row.text, query), query);

        item.append(who, body);
        item.addEventListener('click', async event => {
          event.preventDefault();
          event.stopPropagation();
          if (panel.classList.contains('zcs-jumping-overlay')) return;
          input.blur();
          // 이동 중에는 긴 결과 목록을 접고 상태만 보이는 작은 창으로 만든다.
          const card = panel.querySelector('.zcs-card');
          panel.classList.add('zcs-jumping-overlay');
          card.classList.add('zcs-jumping');
          const found = await jumpToMessage(row, status);
          if (found) {
            closePanel();
          } else {
            panel.classList.remove('zcs-jumping-overlay');
            card.classList.remove('zcs-jumping');
            status('대화를 불러오지 못했어요. 잠시 후 다시 눌러 주세요.');
          }
        });
        list.appendChild(item);
      }
    };

    exportButton.addEventListener('click', async () => {
      exportButton.disabled = true;
      try {
        // 검색창을 연 뒤 추가된 상태창까지 내보내기 직전에 갱신한다.
        await reload();
        const requested = await downloadIndexedTxt(rows, roomId);
        status(requested ? 'TXT 파일 다운로드를 요청했어. 브라우저 다운로드 목록을 확인해줘.' : '내보낼 색인이 없어.');
      } catch (error) {
        status('내보내기 실패: ' + error.message);
      } finally {
        exportButton.disabled = !rows.length;
      }
    });
    panel.querySelector('.zcs-close').addEventListener('click', closePanel);
    panel.addEventListener('click', event => { if (event.target === panel) closePanel(); });
    input.addEventListener('input', render);
    input.addEventListener('keydown', event => { if (event.key === 'Escape') closePanel(); });

    const onIndexPruned = async event => {
      if (event?.detail?.roomId !== roomId || !panel.isConnected) return;
      await reload();
      render();
    };
    window.addEventListener('zcs:index-pruned', onIndexPruned);
    panel.__zcsCleanup = () => window.removeEventListener('zcs:index-pruned', onIndexPruned);

    moreButton.addEventListener('click', async () => {
      if (deepLoadRunning) {
        deepLoadAborted = true;
        return;
      }
      moreButton.textContent = '중지';
      render();
      try {
      const result = await deepIndex((count, phase) => {
        status((phase === 'up' ? '옛 대화를 불러오는 중' : '내려오며 꼼꼼히 읽는 중') +
          ' · 새로 색인 ' + count.toLocaleString() + '개');
        // 색인 안내는 한 번만 그린다. 진행할 때마다 다시 그리면 화면이 떤다.
        if (!clean(input.value) && list.dataset.zcsView !== 'indexing') render();
      });
      moreButton.textContent = '이 방 전체 색인하기';
      await reload();
      // render가 상태줄을 다시 쓰므로 결과 요약은 그 뒤에 적는다.
      render();
      const cleanupText = result.removed
        ? ' · 삭제된 대화 색인 정리 ' + result.removed.toLocaleString() + '개'
        : '';
      status((deepLoadAborted ? '색인 중지됨 · ' : (result.completed ? '색인 완료 · ' : '색인 일부 완료 · ')) +
        '새로 색인 ' + result.added.toLocaleString() + '개' + cleanupText +
        ' · 전체 ' + rows.length.toLocaleString() + '개');
      } catch(error) {
        diag('scan-error',{error:errName(error),log:!!chatLog(),room:!!currentRoomId()});
        status('색인 중단: ' + (error?.message || String(error)) + ' · 오류 로그 확인');
      } finally {
        moreButton.textContent = '이 방 전체 색인하기';
      }
    });

    status('색인을 읽는 중…');
    try { await reload(); render(); }
    catch (error) {
      diag('panel-load-error',{error:errName(error)});
      rows = readRenderedMessages(roomId).filter(row => !isRecentlyDeletedKey(row.key));
      render();
      status('저장된 색인을 열 수 없어 현재 화면만 검색합니다. · ' + (error?.message || String(error)));
    }
    // iOS software keyboard can cover the search panel on automatic focus.
    // The user can tap the input to open it when needed.
  }

  // ── 제타 사이드바 메뉴에 끼워 넣기 ───────────────────────────────────
  function menuAnchor() {
    const scope = document.querySelector('[data-sentry-component="ChatSidebar"]') || document.body;
    if (!scope) return null;

    // '대화 캡처' 바로 아래가 제자리다. Room Manager의 별명 항목이 그 아래에
    // 서기로 했으므로 서로 밀어내지 않는다.
    const buttons = Array.from(scope.querySelectorAll('button'));
    return buttons.find(button => clean(button.textContent) === '대화 캡처')
      || buttons.find(button => clean(button.textContent) === '책갈피 목록')
      || null;
  }

  function renderMenuRow() {
    if (!currentRoomId()) {
      document.getElementById(MENU_ROW_ID)?.remove();
      return;
    }

    const anchor = menuAnchor();
    if (!anchor) {
      document.getElementById(MENU_ROW_ID)?.remove();
      return;
    }

    let row = document.getElementById(MENU_ROW_ID);
    if (!row) {
      row = document.createElement('button');
      row.id = MENU_ROW_ID;
      row.type = 'button';
      const label = document.createElement('span');
      label.textContent = '대화 검색';
      row.appendChild(label);
      row.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        void openPanel().catch(error => console.warn('[대화 검색 iOS] 패널 열기 실패', error));
      }, true);
    }

    // 제타가 메뉴 항목에 쓰는 모양을 그대로 따른다.
    row.removeAttribute('style');
    row.className = anchor.className + ' zcs-menu-row';
    // Match the native label, not just the outer button: v2 typography lives on its span.
    const nativeLabel = Array.from(anchor.querySelectorAll('span')).find(el => clean(el.textContent) === clean(anchor.textContent));
    let label = row.firstElementChild;
    if (!label || label.tagName !== 'SPAN') {
      label = document.createElement('span');
      label.textContent = '대화 검색';
      row.replaceChildren(label);
    }
    const labelClass = nativeLabel ? nativeLabel.className : 'min-w-0 truncate body2 font-medium text-gray-200';
    if (label.className !== labelClass) label.className = labelClass;
    if (anchor.nextElementSibling !== row) anchor.after(row);
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${PANEL_ID} {
        position: fixed;
        inset: 0;
        z-index: 2147483600;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: rgba(12,16,20,.55);
        backdrop-filter: blur(6px);
        box-sizing: border-box;
        font: 500 13px/1.55 -apple-system, BlinkMacSystemFont, "Noto Sans KR", system-ui, sans-serif;
      }
      #${PANEL_ID} .zcs-card {
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        min-width: 0;
        width: min(440px, 100%);
        max-width: 100%;
        max-height: min(78vh, 640px);
        border-radius: 20px;
        background: var(--kt-white, #1c1c20);
        color: var(--kt-text, #f2f2f4);
        box-shadow: 0 24px 70px rgba(0,0,0,.45);
        overflow: hidden;
      }
      #${PANEL_ID} .zcs-head {
        display: flex;
        flex: 0 0 auto;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px 9px;
      }
      #${PANEL_ID} .zcs-title {
        margin: 0;
        font-size: 16px;
        font-weight: 800;
        letter-spacing: -.01em;
      }
      #${PANEL_ID} .zcs-head-actions {
        display: flex;
        align-items: center;
        gap: 7px;
      }
      #${PANEL_ID} .zcs-head-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        min-width: 36px;
        padding: 0;
        border: 0;
        border-radius: 11px;
        background: var(--kt-soft, rgba(255,255,255,.07));
        color: var(--kt-sub, rgba(255,255,255,.58));
        cursor: pointer;
      }
      #${PANEL_ID} .zcs-head-button svg { width: 18px; height: 18px; }
      #${PANEL_ID} .zcs-head-button:hover,
      #${PANEL_ID} .zcs-head-button:active { background: var(--kt-soft2, rgba(255,255,255,.11)); }
      #${PANEL_ID} .zcs-head-button:disabled {
        opacity: .36;
        cursor: default;
      }
      #${PANEL_ID} .zcs-field {
        display: flex;
        flex: 0 0 44px;
        align-items: center;
        gap: 8px;
        margin: 0 18px;
        padding: 0 12px;
        height: 44px;
        border-radius: 12px;
        background: var(--kt-soft, rgba(255,255,255,.07));
      }
      #${PANEL_ID} .zcs-field-icon {
        width: 17px;
        height: 17px;
        flex: 0 0 auto;
        color: var(--kt-muted, rgba(255,255,255,.4));
      }
      #${PANEL_ID} .zcs-input {
        flex: 1 1 auto;
        min-width: 0;
        height: 100%;
        border: 0;
        outline: none;
        background: transparent;
        color: inherit;
        font: 600 14px/1 inherit;
        -webkit-appearance: none;
        appearance: none;
      }
      #${PANEL_ID} .zcs-input::placeholder { color: var(--kt-muted, rgba(255,255,255,.35)); font-weight: 500; }
      #${PANEL_ID} .zcs-input::-webkit-search-cancel-button { display: none; }
      #${PANEL_ID} .zcs-status {
        flex: 0 0 auto;
        padding: 10px 20px 6px;
        color: var(--kt-sub, rgba(255,255,255,.45));
        font-size: 11px;
        font-weight: 600;
        letter-spacing: .01em;
      }
      #${PANEL_ID} .zcs-list {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 2px 12px 8px;
      }
      #${PANEL_ID} .zcs-item {
        display: block;
        width: 100%;
        margin-bottom: 6px;
        padding: 11px 13px;
        border: 0;
        border-radius: 14px;
        background: var(--kt-soft2, rgba(255,255,255,.045));
        color: inherit;
        font: inherit;
        text-align: left;
        cursor: pointer;
        transition: background .15s ease;
      }
      #${PANEL_ID} .zcs-item:hover { background: var(--kt-soft, rgba(255,255,255,.1)); }
      #${PANEL_ID} .zcs-who {
        margin-bottom: 4px;
        color: var(--kt-sub, rgba(255,255,255,.5));
        font-size: 11px;
        font-weight: 700;
      }
      #${PANEL_ID} .zcs-text {
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
        font-size: 12.5px;
        line-height: 1.5;
        word-break: break-word;
      }
      #${PANEL_ID} mark {
        padding: 0 2px;
        border-radius: 4px;
        background: var(--kt-yellow, #6d52ff);
        color: var(--kt-text, #fff);
        font-weight: 700;
      }
      #${PANEL_ID} .zcs-empty {
        padding: 34px 18px 38px;
        text-align: center;
      }
      #${PANEL_ID} .zcs-empty-title {
        font-size: 13px;
        font-weight: 700;
      }
      #${PANEL_ID} .zcs-empty-text {
        margin-top: 5px;
        color: var(--kt-sub, rgba(255,255,255,.45));
        font-size: 11.5px;
      }
      #${PANEL_ID} .zcs-foot {
        flex: 0 0 auto;
        padding: 14px 16px;
        border-top: 1px solid var(--kt-line, rgba(255,255,255,.07));
      }
      #${PANEL_ID} .zcs-more {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 44px;
        padding: 0;
        border: 0;
        border-radius: 12px;
        background: var(--kt-yellow, #6d52ff);
        color: var(--kt-text, #fff);
        font-family: inherit;
        font-size: 13px;
        font-weight: 800;
        line-height: 1;
        cursor: pointer;
      }
      #${PANEL_ID} .zcs-more:hover { filter: brightness(.96); }
      #${PANEL_ID}.zcs-jumping-overlay {
        align-items: center;
        justify-content: center;
        padding: 24px;
      }
      #${PANEL_ID} .zcs-card.zcs-jumping {
        width: min(280px, calc(100% - 48px));
        height: auto;
        max-height: none;
        border-radius: 16px;
      }
      #${PANEL_ID} .zcs-card.zcs-jumping .zcs-head,
      #${PANEL_ID} .zcs-card.zcs-jumping .zcs-field,
      #${PANEL_ID} .zcs-card.zcs-jumping .zcs-list,
      #${PANEL_ID} .zcs-card.zcs-jumping .zcs-foot {
        display: none;
      }
      #${PANEL_ID} .zcs-card.zcs-jumping .zcs-status {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 22px 18px;
        color: var(--kt-text, #fff);
        font-size: 13px;
        text-align: center;
      }
      #${PANEL_ID} .zcs-card.zcs-jumping .zcs-status::before {
        content: '';
        width: 16px;
        height: 16px;
        flex: 0 0 auto;
        border: 2px solid var(--kt-line, rgba(255,255,255,.2));
        border-top-color: var(--kt-yellow, #6d52ff);
        border-radius: 50%;
        animation: zcs-spin .75s linear infinite;
      }
      @keyframes zcs-spin { to { transform: rotate(360deg); } }

      /* 좁은 화면에서는 제타처럼 아래에서 올라오는 시트로 */
      @media (max-width: 600px) {
        #${PANEL_ID} { align-items: flex-end; padding: 0; }
        #${PANEL_ID} .zcs-card {
          width: 100%;
          max-height: 86vh;
          border-radius: 20px 20px 0 0;
          padding-bottom: env(safe-area-inset-bottom, 0px);
        }
        #${PANEL_ID} .zcs-head { padding: 10px 16px 8px; }
        #${PANEL_ID} .zcs-field { margin: 0 16px; }
      }

      .${HIGHLIGHT_CLASS} {
        outline: 2px solid var(--kt-yellow, #6d52ff);
        outline-offset: 3px;
        border-radius: 10px;
      }
    `;
    document.documentElement.appendChild(style);
  }

  // ── 시작 ─────────────────────────────────────────────────────────────
  function isOwnMutation(record, selector) {
    const target = record.target instanceof Element ? record.target : record.target.parentElement;
    if (target?.closest(selector)) return true;
    if (record.type !== 'childList') return false;
    const nodes = [...record.addedNodes, ...record.removedNodes];
    return nodes.length > 0 && nodes.every(node => node instanceof Element && node.matches(selector));
  }

  function start() {
    document.getElementById(MENU_ROW_ID)?.remove();
    injectStyle();

    // 메뉴 항목 붙이기는 가볍다. 색인 쌓기에 딸려 늦어지면 메뉴를 열었을 때
    // '대화 검색'만 한 박자 늦게 튀어나온다. 둘을 따로 돌린다.
    let menuTimer = null;
    const scheduleMenu = () => {
      if (menuTimer) return;
      menuTimer = requestAnimationFrame(() => {
        menuTimer = null;
        renderMenuRow();
      });
    };

    let captureTimer = null;
    let fullCapturePending = false;
    const dirtyBodies = new Set();
    const scheduleCapture = (delay = 700, full = true) => {
      if (full) fullCapturePending = true;
      if (deepLoadRunning) return;
      // 스트리밍 중 계속 스캔하지 않고 마지막 DOM 변화 뒤 한 번만 읽는다.
      if (captureTimer) clearTimeout(captureTimer);
      captureTimer = setTimeout(() => {
        captureTimer = null;
        // 전체 색인 중에는 deepIndex가 직접 읽고 카운트한다.
        if (deepLoadRunning) return;
        const bodies = fullCapturePending ? null : [...dirtyBodies];
        dirtyBodies.clear();
        fullCapturePending = false;
        if (bodies === null || bodies.length) void captureRendered(null, null, bodies);
      }, delay);
    };

    // 새 메시지가 붙는 순간뿐 아니라, Zeta가 가상 목록의 기존 노드에
    // id/data-key를 뒤늦게 연결하는 경우도 감지한다. 예전에는 childList와
    // characterData만 봐서 이런 메시지는 실시간 색인에서 빠질 수 있었다.
    new MutationObserver(records => {
      const native = records.filter(record => !isOwnMutation(record,
        '[id^="zeta-chat-search-"], [id^="zeta-room-manager-"], [id^="zeta-capture-"], [id^="zsnai-"], [id^="zs-inline-"]'));
      if (!native.length) return;
      const log = chatLog();
      let touchesMessages = false;
      let touchesMenu = false;
      const menuSelector = '[data-sentry-component="ChatSidebar"], #portal-container, [role="dialog"]';
      for (const record of native) {
        const target = record.target instanceof Element ? record.target : record.target.parentElement;
        const body = target?.closest(MESSAGE_SELECTOR);
        // Capture previews can contain copied/masked BodyView nodes; index the live log only.
        if (body && log?.contains(body)) { dirtyBodies.add(body); touchesMessages = true; }
        if (target?.closest(menuSelector)) touchesMenu = true;
        for (const node of [...record.addedNodes, ...record.removedNodes]) {
          if (!(node instanceof Element)) continue;
          if (node.matches(menuSelector) || node.querySelector(menuSelector)) touchesMenu = true;
        }
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          const bodies = node.matches(MESSAGE_SELECTOR) ? [node] : node.querySelectorAll(MESSAGE_SELECTOR);
          for (const added of bodies) if (log?.contains(added)) { dirtyBodies.add(added); touchesMessages = true; }
        }
      }
      if (touchesMenu) scheduleMenu();
      if (touchesMessages) {
        revealPendingJump();
        if (!deepLoadRunning) scheduleCapture(700, false);
      }
    }).observe(document.documentElement, {
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['id', 'data-key'],
      subtree: true
    });

    // Message/candidate changes are already observed in the chat DOM.
    // Unrelated clicks must not start another full message scan.
    window.addEventListener('pageshow', () => {
      if (currentRoomId() && !deepLoadRunning) scheduleCapture(0);
    }, true);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && currentRoomId() && !deepLoadRunning) scheduleCapture(0);
    }, true);

    // Safari may populate the sidebar after its portal has already mounted.
    document.addEventListener('click', event => {
      if (event.target?.closest?.('[id^="zeta-chat-search-"]')) return;
      scheduleMenu();
      setTimeout(scheduleMenu, 120);
    }, true);
    renderMenuRow();
    revealPendingJump();
    scheduleCapture(0);
    diag('dom-start',{log:!!chatLog(),room:!!currentRoomId(),frames:document.querySelectorAll('iframe').length});
    if(!inChatFrame) setInterval(()=>{
      const frames=[...document.querySelectorAll('iframe')].filter(f=>isVersionedSceneUrl(f.src));
      if(currentRoomId()&&frames.length&&(!activeChatFrame?.isConnected||activeFrameRoom!==currentRoomId()||Date.now()-activeFrameAt>16000)&&!chatLog()){
        diag('frame-not-ready',{count:frames.length,error:'TimeoutError'});
        diagnosticNotice('대화 검색 아이프레임 연결 확인');
      }
    },12000);
    // Previous iframe-local indexes remain untouched; rebuild into parent storage.

  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
