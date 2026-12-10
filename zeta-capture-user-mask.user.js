// ==UserScript==
// @name         Zeta Capture User Mask
// @namespace    zeta-capture-user-mask
// @version      0.2.16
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
  if(inChatFrame&&(window===window.parent||document.referrer&&new URL(document.referrer).origin!=='https://zeta-ai.io'))return;
  if(!inChatFrame&&(location.origin!=='https://zeta-ai.io'||window!==window.top))return;

  const MASK_CLASS = 'zeta-capture-user-mask';
  const STYLE_ID = 'zeta-capture-user-mask-style';

  const userNames = new Set(), sharedNames=new Set();
  const HOST='https://zeta-ai.io',FRAME='https://frame.pingpong.ai',CHANNEL='zeta-capture-mask-room-v2';
  const USER='[data-sentry-component="RightTextContent"],.bg-bubble-user,[data-testid="user-message"],[data-message-role="user"]';
  const LABEL='.caption1,[data-sentry-component="MessageSenderName"],[data-testid="message-sender-name"],[data-testid="user-name"]';
  const LOG='[role="log"][aria-label="Chat messages"],[role="log"]:has([data-index][data-key]),[role="log"]:has([data-sentry-component="RightTextContent"])';
  const SAVE='button[aria-label="Save captured image"],button[aria-label="Share captured image"],button[aria-label="캡처 이미지 저장"],button[aria-label="캡처 이미지 공유"],[data-testid="capture-preview-save"],[data-testid="capture-preview-share"]';
  const PREVIEW='[data-sentry-component="CapturePreview"],[data-testid="capture-preview"],[data-capture-page],section:has(> header :is('+SAVE+')),div.absolute.inset-0:has(> header :is('+SAVE+'))';
  const CONTROLS='[data-sentry-component="CaptureModeHeader"],[data-sentry-component="CaptureModeBottom"],[data-testid="capture-mode-header-clear"],[data-testid="capture-mode-header-back"],[data-sentry-component="ChatMessageCaptureSelector"],button[aria-label="Select message to capture"],button[aria-label="캡처할 메시지 선택"]';
  const captureSelector=CONTROLS+','+PREVIEW+','+SAVE;
  const hostRoom=()=>location.pathname.match(/\/rooms\/([A-Za-z0-9_-]{1,100})(?:\/|$)/)?.[1]||'';
  const validRoom=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(v);
  const validName=v=>typeof v==='string'&&v.length>0&&v.length<=100&&!/[\r\n<>■]/.test(v);
  const isScene=f=>{try{const u=new URL(f.src,location.href);return u.origin===FRAME&&/^\/v\d+\/index\.html$/.test(u.pathname);}catch(_){return false;}};
  const frames=()=>[...document.querySelectorAll('iframe')].filter(f=>f.contentWindow&&isScene(f));
  const frameStates=new Map();
  let room=inChatFrame?'':hostRoom(),remoteCapture=false,remoteAt=0,bridgeTimer=0,lastBroadcast='';
  function visible(el){return el.isConnected&&!el.closest('[hidden],[aria-hidden="true"],[inert]')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';}
  function clearRoom(next){
    next=validRoom(next)?next:'';
    if(next===room)return false;
    restoreMasks();room=next;userNames.clear();sharedNames.clear();frameStates.clear();remoteCapture=false;remoteAt=0;lastBroadcast='';captureActive=false;fullScanPending=true;dirtyRoots.clear();return true;
  }
  function sharedUpdate(values,capture){
    const incoming=new Set(values.filter(validName).slice(0,100));
    const changed=JSON.stringify([...sharedNames].sort())!==JSON.stringify([...incoming].sort())||remoteCapture!==capture;
    sharedNames.clear();for(const n of incoming)sharedNames.add(n);
    remoteCapture=capture;
    if(changed)scheduleApply();
  }
  function updateFrameStates(){
    const ns=new Set();let active=false;
    for(const [frame,v] of frameStates){
      if(!frame.isConnected||v.room!==room||Date.now()-v.at>12000){frameStates.delete(frame);continue;}
      for(const n of v.names)ns.add(n);active=active||v.capture;
    }
    sharedUpdate([...ns],active);
  }
  function broadcast(force=false){
    if(stopped)return;
    const names=[...userNames].slice(0,100),capture=localCaptureActive();
    const key=JSON.stringify([room,names,capture,[...sharedNames]]);
    if(!force&&lastBroadcast===key)return;lastBroadcast=key;
    if(inChatFrame){try{window.parent.postMessage({type:CHANNEL,kind:'state',room,names,capture},HOST);}catch(_){}}
    else for(const f of frames()){
      try{f.contentWindow.postMessage({type:CHANNEL,kind:'context',room,names:[...new Set([...names,...sharedNames])].slice(0,100),capture},FRAME);}catch(_){}
    }
  }
  function bridge(e){
    const m=e.data;if(stopped||m?.type!==CHANNEL)return;
    if(inChatFrame){
      if(e.origin!==HOST||e.source!==window.parent||m.kind!=='context')return;
      remoteAt=Date.now();const changed=clearRoom(m.room);remoteAt=Date.now();
      sharedUpdate(Array.isArray(m.names)?m.names:[],m.capture===true);
      if(changed){scheduleApply();broadcast(true);}
    }else{
      if(e.origin!==FRAME||m.kind!=='state')return;
      const f=frames().find(el=>el.contentWindow===e.source);if(!f)return;
      if(clearRoom(hostRoom()))scheduleApply();
      if(room&&m.room===room){frameStates.set(f,{room,at:Date.now(),names:Array.isArray(m.names)?m.names.filter(validName).slice(0,100):[],capture:m.capture===true});updateFrameStates();}
      try{e.source.postMessage({type:CHANNEL,kind:'context',room,names:[...new Set([...userNames,...sharedNames])].slice(0,100),capture:localCaptureActive()},FRAME);}catch(_){}
    }
  }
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
    return String(value || '').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\s+/g, ' ').trim();
  }

  function localCaptureActive(){
    return [...document.querySelectorAll(captureSelector)].some(visible);
  }
  function isCaptureActive(){
    return localCaptureActive()||remoteCapture;
  }

  function addUserNameAliases(name) {
    const normalized = normalizeText(name);
    if (!validName(normalized)||userNames.size>=100&&!userNames.has(normalized)) return;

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

  function collectUserNames(){
    if(!room)return;
    const take=label=>{
      if(label.closest('.swiper-slide,[data-sentry-component="LeftTextContent"],.chat,pre,code,table,[data-sentry-component="InfoBoxContent"]'))return;
      const copy=label.cloneNode(true);
      copy.querySelectorAll('.'+MASK_CLASS).forEach(mask=>mask.replaceWith(mask.dataset.zetaCaptureOriginal||''));
      addUserNameAliases(normalizeText(copy.textContent).replace(/^@+\s*/,'').replace(/:\s*$/,''));
    };
    // Read the user's own label inside its bubble or local message wrapper only.
    for(const bubble of document.querySelectorAll(USER)){
      if(bubble.closest('.swiper-slide,[data-sentry-component="LeftTextContent"]'))continue;
      for(const label of bubble.querySelectorAll(LABEL))take(label);
      let p=bubble.parentElement;
      for(let depth=0;p&&depth<4;depth++,p=p.parentElement){
        if(p.matches(LOG)||p.querySelector('[data-sentry-component="LeftTextContent"]')||p.querySelectorAll('.bg-bubble-user').length>1)break;
        for(const label of p.querySelectorAll(LABEL)){
          const other=label.closest(USER);
          if(other&&other!==bubble&&!other.contains(bubble)&&!bubble.contains(other))continue;
          take(label);
        }
        if(p.matches('[data-sentry-component="BodyView"],[data-index][data-key],[data-sentry-component="RightTextContent"]'))break;
      }
    }
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function sortedNames() {
    return [...new Set([...userNames,...sharedNames])]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
  }

  function toSquares(text) {
    return Array.from(text)
      .map(ch => /\s/.test(ch) ? ch : /[\u200B-\u200D\uFEFF]/.test(ch)?'':'■')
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
      cachedPattern = names.length ? new RegExp(names.map(n=>n.split(/\s+/).map(p=>Array.from(p).map(escapeRegExp).join('[\\u200B-\\u200D\\uFEFF]*')).join('\\s+')).join('|'), 'gu') : null;
    }
    if (cachedPattern) cachedPattern.lastIndex = 0;
    return cachedPattern;
  }

  const BLOCK='div,p,li,section,article,header,footer,button,td,th,pre,blockquote,h1,h2,h3,h4,h5,h6,[role="listitem"]';
  const SKIP='script,style,noscript,textarea,input,select,option,[contenteditable="true"],svg';
  function wrapMatchesInRoot(root,pattern){
    if(!root?.isConnected||!pattern)return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){
      return !node.parentElement||node.parentElement.closest(SKIP)||!node.nodeValue?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;
    }});
    const runs=[];let run=null,node;
    while((node=walker.nextNode())){
      const parent=node.parentElement,mask=parent.closest('.'+MASK_CLASS);
      const block=parent.closest(BLOCK),anchor=block&&root.contains(block)?block:root;
      const value=mask?mask.dataset.zetaCaptureOriginal||'':node.nodeValue;
      if(!value)continue;
      if(!run||run.anchor!==anchor){run={anchor,text:'',parts:[]};runs.push(run);}
      const start=run.text.length;run.text+=value;run.parts.push({node,value,start,end:run.text.length,masked:!!mask});
    }
    for(const run of runs){
      pattern.lastIndex=0;const changes=new Map();let m;
      while((m=pattern.exec(run.text))){
        if(!m[0]){pattern.lastIndex++;continue;}
        const end=m.index+m[0].length;
        for(const p of run.parts){
          if(p.end<=m.index)continue;if(p.start>=end)break;if(p.masked)continue;
          const a=Math.max(0,m.index-p.start),b=Math.min(p.value.length,end-p.start);
          if(b>a){if(!changes.has(p))changes.set(p,[]);changes.get(p).push([a,b]);}
        }
      }
      for(const [p,spans] of changes){
        if(!p.node.parentNode||p.node.nodeValue!==p.value)continue;
        const frag=document.createDocumentFragment();let at=0;
        for(const [a,b] of spans){
          if(a>at)frag.append(document.createTextNode(p.value.slice(at,a)));
          const mask=document.createElement('span');mask.className=MASK_CLASS;
          mask.dataset.zetaCaptureOriginal=p.value.slice(a,b);mask.textContent=toSquares(p.value.slice(a,b));frag.append(mask);at=b;
        }
        if(at<p.value.length)frag.append(document.createTextNode(p.value.slice(at)));
        p.node.parentNode.replaceChild(frag,p.node);
      }
    }
  }

  function getCaptureRoots(){
    const roots=new Set([...document.querySelectorAll(PREVIEW+','+LOG+','+CONTROLS)].filter(visible));
    if(![...roots].some(el=>el.matches(LOG))){
      for(const el of document.querySelectorAll('[data-sentry-component="BodyView"],[data-index][data-key^="message-"]'))if(visible(el))roots.add(el);
    }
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

    if(!inChatFrame)clearRoom(hostRoom());
    if(!room)return;
    installStyle();
    const previousNameCount = userNames.size;
    collectUserNames();
    if (userNames.size !== previousNameCount) fullScanPending = true;

    const wasActive = captureActive;
    captureActive = isCaptureActive();
    broadcast();
    if (!captureActive) {
      restoreMasks();
      dirtyRoots.clear();
      fullScanPending = false;
      observer?.takeRecords();
      return;
    }

    if (!userNames.size&&!sharedNames.size) {fullScanPending=true;return;}

    applying = true;
    try {
      const roots = fullScanPending || !wasActive ? getCaptureRoots() : getCaptureRoots().filter(root=>[...dirtyRoots].some(el=>root.contains(el)||el.contains(root)));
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

    function relevant(el,selector){return el instanceof Element&&(el.matches(selector)||!!el.querySelector(selector));}
    observer=new MutationObserver(records=>{
      if(stopped||applying)return;
      if(!inChatFrame&&clearRoom(hostRoom())){scheduleApply();return;}
      for(const rec of records){
        const el=rec.target instanceof Element?rec.target:rec.target.parentElement;
        if(!el||el.closest('.'+MASK_CLASS))continue;
        const changed=[...rec.addedNodes,...rec.removedNodes];
        if(el.closest(captureSelector)||changed.some(n=>relevant(n,captureSelector))){scheduleApply();continue;}
        if(captureActive&&(el.closest(LOG+','+PREVIEW+',[data-sentry-component="BodyView"],[data-index][data-key]')||changed.some(n=>relevant(n,LOG+','+PREVIEW)))){scheduleApply(el);continue;}
        if(el.closest(LABEL)||changed.some(n=>relevant(n,USER+','+LABEL))||rec.type==='attributes'&&el.closest(USER))scheduleApply();
      }
    });
    observer.observe(document.documentElement,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class','hidden','aria-hidden','aria-label','role','data-testid','data-sentry-component','data-key','src']});
    window.addEventListener('message',bridge,{signal:life.signal});
    bridgeTimer=setInterval(()=>{
      if(stopped)return;
      if(!inChatFrame){if(clearRoom(hostRoom()))scheduleApply();updateFrameStates();}
      else if(remoteAt&&Date.now()-remoteAt>12000){sharedUpdate([],false);remoteAt=0;}
      if(room||inChatFrame){if(isCaptureActive()!==captureActive)scheduleApply();broadcast(true);}
    },2000);
    broadcast(true);

    window.addEventListener('pageshow', () => scheduleApply(), {capture:true,signal:life.signal});
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) scheduleApply();
    }, {capture:true,signal:life.signal});

    document.addEventListener(
      'click',
      event => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;

        if(target.closest(SAVE)){
          fullScanPending=true;apply();
          if(!sortedNames().length)console.warn('[캡처 이름 가리기] 사용자 이름을 찾지 못했습니다. 저장 전 화면을 확인하세요.');
        }else if(target.closest(captureSelector)||/^(대화 캡처|캡처|Capture|Capture chat)$/i.test(normalizeText(target.closest('button')?.textContent))){
          scheduleApply();setTimeout(()=>scheduleApply(),250);
        }
      },
      {capture:true,signal:life.signal}
    );
  }

  if (lifecycle) lifecycle.onStop(() => {
    stopped = true;
    life.abort();
    clearInterval(bridgeTimer);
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
