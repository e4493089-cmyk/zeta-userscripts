// ==UserScript==
// @name         Zeta Capture User Mask
// @namespace    zeta-capture-user-mask
// @version      0.2.27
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

  const iosManual=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||!!document.documentElement?.hasAttribute('data-zeta-capture-user-mask-ios-loader');
  const MASK_CLASS = 'zeta-capture-user-mask';
  const STYLE_ID = 'zeta-capture-user-mask-style';

  const userNames = new Set(), sharedNames=new Set(), manualNames=new Set();
  let apiAttempted=false,apiPending=false,apiEpoch=0,apiAbort=null,apiSourceCount=0;
  let manualValue='',manualPrompted=false;
  const HOST='https://zeta-ai.io',FRAME='https://frame.pingpong.ai',CHANNEL='zeta-capture-mask-room-v2';
  const USER='[data-sentry-component="RightContentView"],[data-sentry-component="RightTextContent"],[data-sentry-component="UserMessage"],[data-sentry-component="UserMessageContent"],.bg-bubble-user,[data-testid="user-message"],[data-testid="message-user"],[data-message-role="user"],[data-role="user"],[data-author="user"],[data-author-role="user"],[data-message-author-role="user"],[data-sender="user"]';
  const NONUSER='[data-sentry-component="LeftContentView"],[data-sentry-component="LeftTextContent"],[data-sentry-component="NarratorBubble"],[data-message-role="assistant"],[data-role="assistant"],[data-author="assistant"],[data-author-role="assistant"],[data-message-author-role="assistant"],[data-role="narrator"],[data-message-role="narrator"],.swiper-slide';
  const ROW='[data-sentry-component="BodyView"],[data-index][data-key],[data-message-id],[data-testid="chat-message"],[role="listitem"]';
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
  let room=inChatFrame?'':hostRoom(),remoteCapture=false,remoteAt=0,lastBroadcast='',localCapture=false,needNames=true,diagTimer=0;
  function visible(el){return el.isConnected&&!el.closest('[hidden],[aria-hidden="true"],[inert]')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';}
  function clearRoom(next){
    next=validRoom(next)?next:'';
    if(next===room)return false;
    stopWatching();cancelNameLookup();apiAttempted=false;apiSourceCount=0;restoreMasks();room=next;userNames.clear();sharedNames.clear();manualNames.clear();manualValue='';manualPrompted=false;frameStates.clear();diagFrames.clear();remoteCapture=false;remoteAt=0;lastBroadcast='';captureActive=false;fullScanPending=true;dirtyRoots.clear();localCapture=false;needNames=true;diagAttemptUntil=0;diagMatches=diagWrapped=diagPasses=diagRejected=diagScanRoots=0;diagLayout={checked:0,right:0,left:0,ambiguous:0,semantic:0};diagEvents.length=0;diag('room-change',{roomKnown:!!room});closeDiag();return true;
  }
  function sharedUpdate(values,capture){
    const incoming=new Set(values.filter(validName).slice(0,100));
    const changed=JSON.stringify([...sharedNames].sort())!==JSON.stringify([...incoming].sort())||remoteCapture!==capture;
    const removed=[...sharedNames].some(n=>!incoming.has(n)&&!userNames.has(n)&&!manualNames.has(n));
    if(removed)restoreMasks();
    sharedNames.clear();for(const n of incoming)sharedNames.add(n);
    remoteCapture=capture;
    if(changed)scheduleApply();
  }
  function updateFrameStates(){
    const ns=new Set();let active=false;
    for(const [frame,v] of frameStates){
      if(!frame.isConnected||v.room!==room){frameStates.delete(frame);diagFrames.delete(frame);continue;}
      for(const n of v.names)ns.add(n);active=active||v.capture;
    }
    sharedUpdate([...ns],active);
  }
  function broadcast(force=false){
    if(stopped)return;
    const names=iosManual&&inChatFrame?[]:[...new Set([...manualNames,...userNames])].slice(0,100),capture=localCapture;
    const key=JSON.stringify([room,names,capture]);
    if(!force&&lastBroadcast===key)return;lastBroadcast=key;
    if(inChatFrame){try{window.parent.postMessage({type:CHANNEL,kind:'state',room,names,capture},HOST);}catch(e){diag('bridge-send',{error:diagError(e)});}}
    else for(const f of frames()){
      try{f.contentWindow.postMessage({type:CHANNEL,kind:'context',room,names,capture,manualValue:iosManual?manualValue:undefined,requestState:force},FRAME);}catch(_){}
    }
  }
  function bridge(e){
    const m=e.data;if(stopped||m?.type!==CHANNEL)return;
    if(inChatFrame){
      if(e.origin!==HOST||e.source!==window.parent)return;
      if(m.kind==='diagnostics-request'){if(!iosManual&&m.room===room)try{window.parent.postMessage({type:CHANNEL,kind:'diagnostics-result',room,diagnostics:frameDiagPayload()},HOST);}catch(_){}return;}
      if(m.kind==='capture-intent'){if(room&&m.room===room)wakeCapture();return;}
      if(m.kind!=='context')return;
      remoteAt=Date.now();const changed=clearRoom(m.room);remoteAt=Date.now();
      if(iosManual&&typeof m.manualValue==='string')setIOSName(m.manualValue,false);
      sharedUpdate(iosManual?[]:Array.isArray(m.names)?m.names:[],m.capture===true);
      diag('frame-context',{roomKnown:!!room,sharedNames:sharedNames.size,remoteCapture});
      if(changed){scheduleApply();broadcast(true);}else if(m.requestState===true)broadcast(true);
      if(m.capture===true&&!captureActive)wakeCapture();
    }else{
      if(e.origin!==FRAME||!['state','diagnostics-result','capture-intent','manual-set'].includes(m.kind))return;
      const f=frames().find(el=>el.contentWindow===e.source);if(!f)return;
      if(clearRoom(hostRoom()))scheduleApply();
      if(m.kind==='manual-set'){if(iosManual&&room&&m.room===room&&typeof m.value==='string')setIOSName(m.value,true);return;}
      if(m.kind==='capture-intent'){
        if(!room)return;
        try{e.source.postMessage({type:CHANNEL,kind:'context',room,names:[...new Set([...manualNames,...userNames])].slice(0,100),capture:localCapture,manualValue:iosManual?manualValue:undefined,requestState:true},FRAME);e.source.postMessage({type:CHANNEL,kind:'capture-intent',room},FRAME);}catch(_){}
        wakeCapture();return;
      }
      if(m.kind==='diagnostics-result'){if(!iosManual&&room&&m.room===room){acceptFrameDiag(f,m.diagnostics);const area=document.getElementById(DIAG_PANEL)?.querySelector('textarea');if(area)area.value=report();}return;}
      if(room&&m.room===room){frameStates.set(f,{room,at:Date.now(),names:!iosManual&&Array.isArray(m.names)?m.names.filter(validName).slice(0,100):[],capture:m.capture===true});updateFrameStates();diag('frame-state',{linkedFrames:frameStates.size,sharedNames:sharedNames.size,remoteCapture});}
      try{e.source.postMessage({type:CHANNEL,kind:'context',room,names:[...new Set([...manualNames,...userNames])].slice(0,100),capture:localCapture,manualValue:iosManual?manualValue:undefined},FRAME);}catch(_){}
    }
  }
  let applying = false;
  let scheduled = false;
  let captureActive = false;
  let observer = null, observing=false, wakeUntil=0, wakeTimer=0, rafId=0;
  let fullScanPending = true;
  const dirtyRoots = new Set();
  const DIAG_VERSION='0.2.27', DIAG_BUTTON='zeta-capture-user-mask-diagnostic-button', DIAG_PANEL='zeta-capture-user-mask-diagnostic-panel', DIAG_MENU='zeta-capture-user-mask-diagnostic-menu';
  const diagEvents=[], diagFrames=new Map();
  const diagStages=new Set(['start','room-change','frame-context','frame-state','frame-timeout','bridge-send','capture-open','capture-close','capture-click','save-click','no-room','no-name','no-root','scan','scan-error','restore','diag-open','watch-start','watch-stop','pre-capture-names','layout-fallback','manual-name','manual-clear','api-start','api-direct','api-page','api-found','api-empty','api-error']);
  const diagKeys=['roomKnown','localCapture','remoteCapture','active','localNames','sharedNames','aliases','userBubbles','labels','logs','previews','controls','saveButtons','roots','masks','frameCount','linkedFrames','bridgeAgeMs','passes','matches','wrapped','rejectedLabels','loaderReady','scanRoots','manualNames','layoutChecked','layoutRight','layoutLeft','layoutAmbiguous','semanticLabels','observerActive','apiPending','apiAttempted','apiNames','httpStatus'];
  let diagAttemptUntil=0,diagPasses=0,diagMatches=0,diagWrapped=0,diagRejected=0,diagScanRoots=0;
  let diagLayout={checked:0,right:0,left:0,ambiguous:0,semantic:0};
  function diagError(e){return ['Error','TypeError','SyntaxError','SecurityError','NotSupportedError','InvalidStateError','AbortError','ReferenceError','RangeError','QuotaExceededError'].includes(e?.name)?e.name:'Error';}
  function cleanDiagFields(data){
    const out={};
    for(const k of diagKeys){const v=data?.[k];if(typeof v==='boolean')out[k]=v;else if(Number.isFinite(v))out[k]=Math.max(0,Math.min(1000000000,Math.round(v)));}
    if(['ok','http','no-request','request-error','timeout','page-timeout','page-blocked','cancelled','unknown'].includes(data?.apiReason))out.apiReason=data.apiReason;
    if(typeof data?.error==='string'&&/^[A-Za-z]{1,40}$/.test(data.error))out.error=data.error;
    return out;
  }
  function diag(stage,data={}){
    if(iosManual||!diagStages.has(stage))return;
    const fields=cleanDiagFields(data),prev=diagEvents.at(-1);
    if(prev?.stage===stage&&JSON.stringify(prev.data)===JSON.stringify(fields))return;
    diagEvents.push({at:Date.now(),stage,data:fields});
    if(diagEvents.length>60)diagEvents.shift();
  }
  function count(selector){try{return document.querySelectorAll(selector).length;}catch(_){return 0;}}
  function diagSnapshot(){
    let roots=0,local=false;try{roots=getCaptureRoots().length;local=localCaptureActive();}catch(_){}
    return cleanDiagFields({roomKnown:!!room,localCapture:local,remoteCapture,active:captureActive,observerActive:observing,apiPending,apiAttempted,apiNames:apiSourceCount,localNames:userNames.size,sharedNames:sharedNames.size,manualNames:manualNames.size,layoutChecked:diagLayout.checked,layoutRight:diagLayout.right,layoutLeft:diagLayout.left,layoutAmbiguous:diagLayout.ambiguous,semanticLabels:diagLayout.semantic,aliases:sortedNames().length,userBubbles:count(USER),labels:count(LABEL),logs:count(LOG),previews:count(PREVIEW),controls:count(CONTROLS),saveButtons:count(SAVE),roots,masks:count('.'+MASK_CLASS),frameCount:frames().length,linkedFrames:frameStates.size,bridgeAgeMs:remoteAt?Date.now()-remoteAt:0,passes:diagPasses,matches:diagMatches,wrapped:diagWrapped,rejectedLabels:diagRejected,scanRoots:diagScanRoots,loaderReady:document.documentElement?.getAttribute('data-zeta-capture-user-mask-ios-loader')==='ready'});
  }
  function frameDiagPayload(){return {snapshot:diagSnapshot(),events:diagEvents.slice(-25)};}
  function acceptFrameDiag(f,data){
    if(!data||typeof data!=='object')return;
    const events=Array.isArray(data.events)?data.events.slice(-25).filter(e=>diagStages.has(e?.stage)).map(e=>({stage:e.stage,data:cleanDiagFields(e.data)})):[];
    diagFrames.set(f,{at:Date.now(),snapshot:cleanDiagFields(data.snapshot),events});
  }
  function report(){
    const child=[...diagFrames.entries()].filter(([f,v])=>f.isConnected).map(([,v])=>({snapshot:v.snapshot,events:v.events}));
    return JSON.stringify({version:DIAG_VERSION,context:inChatFrame?'iframe':'parent',sceneVersion:inChatFrame?(location.pathname.match(/^\/v(\d+)\//)?.[1]||'unknown'):null,environment:/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'iOS':/Android/.test(navigator.userAgent)?'Android':'desktop',snapshot:diagSnapshot(),events:diagEvents.map(e=>({stage:e.stage,data:e.data})),frames:child},null,2);
  }
  function ownDiag(el){return !!el?.closest?.('#'+DIAG_BUTTON+',#'+DIAG_PANEL+',#'+DIAG_MENU);}
  function closeDiag(){document.getElementById(DIAG_PANEL)?.remove();}
  function requestFrameDiagnostics(){if(!inChatFrame&&room)for(const f of frames())try{f.contentWindow.postMessage({type:CHANNEL,kind:'diagnostics-request',room},FRAME);}catch(_){}}
  function showDiagnostics(){
    if(iosManual){showNameInput();return;}
    if(!document.body)return;
    closeDiag();diag('diag-open');
    const box=document.createElement('div');box.id=DIAG_PANEL;box.setAttribute('role','dialog');box.setAttribute('aria-label','이름 가리기 오류 진단');
    box.style.cssText='position:fixed;top:12%;left:12px;right:12px;max-width:480px;max-height:80vh;overflow:auto;margin:auto;z-index:2147483647;background:#fff;color:#374151;border:1px solid #ddd;border-radius:12px;padding:14px;font:13px/1.5 system-ui;box-shadow:0 8px 32px #0003;';
    const title=document.createElement('strong');title.textContent='이름 가리기 · 오류 진단';
    const hint=document.createElement('div');hint.textContent='문제가 있는 방에서 캡처를 시도한 뒤 로그를 복사해 주세요. 이름과 대화 원문은 포함하지 않습니다.';hint.style.cssText='margin:6px 0;color:#6b7280;font-size:12px;';
    const area=document.createElement('textarea');area.readOnly=true;area.style.cssText='display:block;width:100%;height:35vh;box-sizing:border-box;margin:8px 0;background:#f5f5f5;color:#374151;border:0;border-radius:6px;padding:8px;font:11px/1.4 monospace;';
    const btn=(text,handler)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.style.cssText='border:0;background:#f1f3f5;color:#374151;border-radius:6px;padding:8px 12px;margin-right:6px;font:inherit';b.onclick=handler;return b;};
    const refresh=()=>{area.value=report();requestFrameDiagnostics();};
    const copy=btn('로그 복사',async()=>{area.value=report();try{await navigator.clipboard.writeText(area.value);copy.textContent='복사 완료';}catch(_){area.focus();area.select();try{if(document.execCommand('copy')){copy.textContent='복사 완료';return;}}catch(_){}copy.textContent='선택된 로그를 복사해 주세요';}});
    const manual=document.createElement('input');manual.type='text';manual.autocomplete='off';manual.spellcheck=false;manual.maxLength=100;manual.placeholder='자동 인식 실패 시 본인 캐릭터 이름';manual.value=manualValue;
    manual.setAttribute('aria-label','직접 가릴 이름');manual.style.cssText='width:100%;box-sizing:border-box;border:1px solid #ddd;border-radius:6px;padding:8px;color:#374151;background:#fff;font:inherit;margin:6px 0';
    const manualHint=document.createElement('div');manualHint.textContent='직접 지정은 현재 방에서만 적용되며 새로고침하면 초기화됩니다. 입력한 이름은 오류 로그에 포함되지 않습니다.';manualHint.style.cssText='font-size:11px;color:#6b7280;margin:6px 0';
    const setManual=()=>{
      const value=normalizeText(manual.value);
      if(!validName(value)){manualHint.textContent='가릴 이름을 입력해 주세요.';return;}
      cancelNameLookup();restoreMasks();manualNames.clear();manualValue=value;addUserNameAliases(value,manualNames);
      diag('manual-name',{manualNames:manualNames.size});fullScanPending=true;apply();broadcast(true);
      manualHint.textContent='현재 방에 적용했어요. 캡처 화면에서 가려졌는지 확인해 주세요.';refresh();
    };
    const resetManual=()=>{
      cancelNameLookup();apiAttempted=false;restoreMasks();manualNames.clear();manualValue='';manual.value='';diag('manual-clear');fullScanPending=true;apply();broadcast(true);
      manualHint.textContent='직접 지정한 이름을 초기화했어요.';refresh();
    };
    const manualRow=document.createElement('div');manualRow.append(manual,btn('이름 적용',setManual),btn('직접 지정 해제',resetManual),manualHint);
    box.append(title,hint,manualRow,area,copy,btn('새로 읽기',refresh),btn('닫기',closeDiag));document.body.append(box);refresh();
  }
  // iOS uses an explicitly detected or manually entered name. The parent is
  // the room-scoped source of truth; no API requests or diagnostic collection.
  function setIOSName(value,send){
    if(!iosManual||!room||typeof value!=='string')return;
    const name=value.trim();
    if(name&&!validName(name))return;
    if(name!==manualValue){
      restoreMasks();manualValue=name;manualNames.clear();
      if(name)addUserNameAliases(name,manualNames);
      fullScanPending=true;scheduleApply();
    }
    if(send){
      if(inChatFrame){try{window.parent.postMessage({type:CHANNEL,kind:'manual-set',room,value:name},HOST);}catch(_){}}
      else broadcast(true);
    }
  }
  function showNameInput(){
    if(!document.body||!room)return;
    closeDiag();
    const box=document.createElement('div');box.id=DIAG_PANEL;box.setAttribute('role','dialog');box.setAttribute('aria-label','가릴 이름 입력');
    box.style.cssText='position:fixed;top:16%;left:16px;right:16px;max-width:360px;margin:auto;z-index:2147483647;background:#fff;color:#374151;border:1px solid #ddd;border-radius:12px;padding:14px;font:14px/1.4 system-ui;box-shadow:0 8px 32px #0003;';
    const title=document.createElement('strong');title.textContent='가릴 이름';
    const field=document.createElement('input');field.type='text';field.maxLength=100;field.autocomplete='off';field.spellcheck=false;field.placeholder='이름 입력';field.value=manualValue;field.setAttribute('aria-label','가릴 이름');
    field.style.cssText='display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:9px;border:1px solid #ddd;border-radius:7px;background:#fff;color:#374151;font:16px system-ui';
    const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;justify-content:flex-end';
    const btn=(label,action)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='border:0;border-radius:7px;padding:8px 12px;background:#f1f3f5;color:#374151;font:inherit';b.onclick=action;return b;};
    const applyName=()=>{
      const value=field.value.trim();
      if(!validName(value)){field.setCustomValidity('가릴 이름을 입력해 주세요.');field.reportValidity();return;}
      setIOSName(value,true);closeDiag();fullScanPending=true;apply();
    };
    field.addEventListener('input',()=>field.setCustomValidity(''));
    field.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();applyName();}});
    const applyButton=btn('적용',applyName);applyButton.style.background='#374151';applyButton.style.color='#fff';
    row.append(btn('해제',()=>{setIOSName('',true);closeDiag();apply();}),btn('닫기',closeDiag),applyButton);
    box.append(title,field,row);document.body.append(box);
  }
  function updateIOSUI(){
    if(!document.body)return;
    const active=!!room&&localCapture&&captureActive;
    let b=document.getElementById(DIAG_BUTTON);
    if(!active){
      b?.remove();closeDiag();manualPrompted=false;return;
    }
    if(!b){
      b=document.createElement('button');b.id=DIAG_BUTTON;b.type='button';
      b.style.cssText='position:fixed;right:12px;bottom:calc(102px + env(safe-area-inset-bottom));z-index:2147483645;border:1px solid #ddd;border-radius:8px;background:#fff;color:#374151;padding:7px 10px;font:12px system-ui;box-shadow:0 2px 8px #0001';
      b.onclick=showNameInput;document.body.append(b);
    }
    const label=manualValue?'이름 변경':'이름 입력';if(b.textContent!==label)b.textContent=label;
    if(!manualPrompted){manualPrompted=true;if(!manualValue&&!document.getElementById(DIAG_PANEL))showNameInput();}
  }
  function updateDiagUI(){
    if(iosManual){updateIOSUI();return;}
    if(!document.body)return;
    const active=!!room&&(captureActive||Date.now()<diagAttemptUntil);
    let b=document.getElementById(DIAG_BUTTON);
    if(active&&!b){
      b=document.createElement('button');b.id=DIAG_BUTTON;b.type='button';b.textContent='이름 가리기 진단';
      b.style.cssText='position:fixed;right:12px;bottom:calc(102px + env(safe-area-inset-bottom));z-index:2147483645;border:1px solid #ddd;border-radius:8px;background:#fff;color:#6b7280;padding:6px 9px;font:11px system-ui;box-shadow:0 2px 8px #0001';
      b.onclick=showDiagnostics;document.body.append(b);
    }else if(!active&&b)b.remove();
    if(!room){document.getElementById(DIAG_MENU)?.remove();return;}
    if(document.getElementById(DIAG_MENU))return;
    const scope=document.querySelector('[data-sentry-component="ChatSidebar"]')||document.querySelector('[role="dialog"]:not(#'+DIAG_PANEL+')');
    if(!scope)return;
    const anchor=[...scope.querySelectorAll('button')].find(el=>!ownDiag(el)&&/^(대화 캡처|Capture chat)$/i.test(normalizeText(el.textContent)));
    if(anchor&&!document.getElementById(DIAG_MENU)){
      const menu=document.createElement('button');menu.id=DIAG_MENU;menu.type='button';menu.textContent='이름 가리기 오류 진단';menu.style.cssText='display:block;width:100%;text-align:left;border:0;background:transparent;color:inherit;opacity:.7;font:inherit;font-size:11px;padding:6px 12px';
      menu.onclick=e=>{e.preventDefault();e.stopPropagation();showDiagnostics();};anchor.after(menu);
    }
  }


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
  function addUserNameAliases(name,target=userNames) {
    const normalized = normalizeText(name);
    if (!validName(normalized)||target.size>=100&&!target.has(normalized)) {diagRejected++;return;}

    target.add(normalized);

    if (/^[가-힣]{3}$/.test(normalized)) {
      target.add(normalized.slice(1));
    }

    const parts = normalized.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      const last = parts[parts.length - 1];
      if (last.length >= 2) target.add(last);
    }
  }

  // Read only explicit user-side DOM markers on capture entry, not while chatting.
  const NAME_LABEL='[data-sentry-component="RightContentView"] .caption1,[data-sentry-component="RightTextContent"] .caption1,.items-end:has(> div > .bg-bubble-user) > .caption1,[data-testid="user-message"] [data-testid="message-sender-name"],[data-testid="user-message"] .caption1,[data-message-role="user"] .caption1,[data-testid="user-name"]';
  const NAME_DIVIDERS=[
    ['[data-key="player-character-divider"]','.caption1 .caption1'],
    ['#selected-player-character-content','[data-sentry-component="grayRichTags"]'],
    ['[data-sentry-component="PlayerCharacterDivider"]','[data-sentry-component="renderGray"]']
  ];
  const NAME_SKIP=NONUSER+',.chat,pre,code,table,[data-sentry-component="InfoBoxContent"],[hidden],[aria-hidden="true"],[inert]';
  const RIGHT_VIEW='[data-sentry-component="RightContentView"],[data-sentry-component="RightTextContent"]';
  function cleanDetectedName(value){
    if(typeof value!=='string')return '';
    const n=normalizeText(value).replace(/^@+\s*/,'').replace(/:\s*$/,'');
    return validName(n)&&n.length<=48&&!/^(?:zeta|제타|\{\{\s*user\s*\}\}|캐릭터|character|프로필 이미지|profile image|(?:오전|오후)?\s*\d{1,2}:\d{2}|https?:.*|data:.*|blob:.*)$/iu.test(n)?n:'';
  }
  function readNameLabel(el){
    if(!el||el.closest(NAME_SKIP)||ownDiag(el))return '';
    let source=el;
    if(el.querySelector('.'+MASK_CLASS)){source=el.cloneNode(true);source.querySelectorAll('.'+MASK_CLASS).forEach(mask=>mask.replaceWith(mask.dataset.zetaCaptureOriginal||''));}
    return cleanDetectedName(source.textContent);
  }
  function readAvatarName(img){
    if(!img||img.closest(NAME_SKIP)||ownDiag(img))return '';
    const alt=normalizeText(img.getAttribute('alt'));
    const match=alt.match(/^(.+?)\s*(?:캐릭터\s*)?프로필\s*이미지$/u)||alt.match(/^profile\s+image\s+of\s+(.+)$/iu);
    return cleanDetectedName(match?.[1]||'');
  }
  function userAvatar(img){
    const picture=img.closest('picture'),source=picture?.querySelector('source');
    return [img.currentSrc,img.getAttribute('src'),img.getAttribute('srcset'),source?.getAttribute('srcset')].some(v=>typeof v==='string'&&v.toLowerCase().includes('user-plot-chat-profile-image'));
  }
  function discoverDomNames(){
    // A selected-player divider is stronger evidence than a past message label.
    for(const [root,selector] of NAME_DIVIDERS){
      const names=new Set();
      for(const el of document.querySelectorAll(root)){
        const n=readNameLabel(el.querySelector(selector));if(n)names.add(n);
      }
      if(names.size)return [...names];
    }
    const names=new Set();
    for(const el of document.querySelectorAll(NAME_LABEL)){const n=readNameLabel(el);if(n)names.add(n);}
    if(names.size)return [...names];
    // Avatar alt text is valid only within an explicit user-side wrapper or
    // a chat log with a user-specific image path. Never inspect NPC avatars.
    for(const view of document.querySelectorAll(RIGHT_VIEW)){
      for(const img of view.querySelectorAll('img[alt]')){const n=readAvatarName(img);if(n)names.add(n);}
    }
    if(names.size)return [...names];
    for(const log of document.querySelectorAll(LOG)){
      for(const img of log.querySelectorAll('img[alt]')){
        if(!userAvatar(img))continue;
        const n=readAvatarName(img);if(n)names.add(n);
      }
    }
    return [...names];
  }
  function collectUserNames(){
    if(!room)return;
    if(iosManual){
      // Manual edits always win; ambiguous automatic results require input.
      if(manualValue||manualPrompted)return;
      const names=discoverDomNames();
      if(names.length===1)setIOSName(names[0],true);
      return;
    }
    diagLayout={checked:0,right:0,left:0,ambiguous:0,semantic:0};
    for(const name of discoverDomNames()){addUserNameAliases(name);diagLayout.semantic++;}
  }

  // Shared by the normal script and the isolated iOS page helper. No tokens,
  // storage access, or chat text are exported; only confirmed user speaker names.
  function extractApiNames(data){
    if(!Array.isArray(data?.messages))throw Error('response-shape');
    let newest=null,names=[];
    for(const m of data.messages){
      if(String(m?.sender?.type||'').toUpperCase()!=='USER'||!Array.isArray(m.contents))continue;
      const found=[];
      for(const c of m.contents){
        if(String(c?.type||'').toUpperCase()!=='TEXT'||String(c.position||'').toUpperCase()!=='RIGHT'||typeof c.speakerName!=='string')continue;
        const n=c.speakerName.replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\s+/g,' ').trim().replace(/^@+\s*/,'').replace(/:\s*$/,'');
        if(n&&n.length<=100&&!/[\r\n<>■]/.test(n))found.push(n);
      }
      if(!found.length)continue;
      const match=String(m.id||'').match(/^MESSAGE-(\d+)-[A-Za-z0-9_-]+$/);
      const id=match?BigInt(match[1]):null;
      if(!names.length||id!==null&&(newest===null||id>newest)){newest=id;names=[...new Set(found)].slice(0,10);}
    }
    return names;
  }
  function findNameRequest(roomId){
    for(const frame of document.querySelectorAll('iframe')){
      let u;try{u=new URL(frame.src,location.href);}catch(_){continue;}
      if(u.origin!=='https://frame.pingpong.ai'||!/^\/v\d+\/index\.html$/.test(u.pathname))continue;
      for(let node=frame;node;node=node.parentElement){
        const key=Object.keys(node).find(k=>k.startsWith('__reactFiber$'));
        for(let fiber=key&&node[key],depth=0;fiber&&depth<80;fiber=fiber.return,depth++){
          const p=fiber.memoizedProps;
          if(p?.roomId===roomId&&typeof p.request==='function'&&typeof p.src==='string'&&p.src.startsWith('https://frame.pingpong.ai/'))return p.request;
        }
      }
    }
    return null;
  }
  async function readNames(request,roomId,signal,extract){
    const result=await request({path:'/v1/rooms/'+encodeURIComponent(roomId)+'/messages?limit=10',method:'GET',headers:{Accept:'application/json'}},{signal,redirect:'error'});
    if(!result?.ok)return {names:[],status:Number(result?.status)||0,reason:'http'};
    const data=await result.json();
    return {names:extract(data),status:result.status,reason:'ok'};
  }
  // This helper executes in the actual page only when the isolated script cannot
  // access the existing scene request function. It sends a single bounded result.
  function pageNameLookup(roomId,token,find,read,extract){
    const current=()=>location.origin==='https://zeta-ai.io'&&location.pathname.match(/\/rooms\/([A-Za-z0-9_-]{1,100})(?:\/|$)/)?.[1]===roomId;
    if(!current())return;
    const send=result=>{if(current())window.postMessage({type:'zeta-mask-name-result',token,...result},location.origin);};
    const ctrl=new AbortController();
    let settled=false;
    const finish=result=>{if(settled)return;settled=true;clearTimeout(timer);window.removeEventListener('message',cancel);send(result);};
    const cancel=e=>{if(e.source===window&&e.origin===location.origin&&e.data?.type==='zeta-mask-name-cancel'&&e.data.token===token){ctrl.abort();finish({names:[],reason:'cancelled'});}};
    const timer=setTimeout(()=>{ctrl.abort();finish({names:[],reason:'timeout'});},7000);
    window.addEventListener('message',cancel);
    const request=find(roomId);
    if(!request){finish({names:[],reason:'no-request'});return;}
    read(request,roomId,ctrl.signal,extract).then(finish,()=>finish({names:[],reason:'request-error'}));
  }
  function requestNamesInPage(roomId,signal){
    return new Promise(resolve=>{
      if(signal.aborted){resolve({names:[],reason:'cancelled'});return;}
      const token=Array.from(crypto.getRandomValues(new Uint32Array(4)),v=>v.toString(16).padStart(8,'0')).join('');
      let done=false;
      const finish=v=>{if(done)return;done=true;clearTimeout(timer);window.removeEventListener('message',receive);signal.removeEventListener('abort',abort);resolve(v);};
      const receive=e=>{if(e.source!==window||e.origin!==HOST||e.data?.type!=='zeta-mask-name-result'||e.data.token!==token)return;finish(e.data);};
      const abort=()=>{window.postMessage({type:'zeta-mask-name-cancel',token},HOST);finish({names:[],reason:'cancelled'});};
      const timer=setTimeout(()=>{window.postMessage({type:'zeta-mask-name-cancel',token},HOST);finish({names:[],reason:'page-timeout'});},8000);
      window.addEventListener('message',receive);signal.addEventListener('abort',abort,{once:true});
      const script=document.createElement('script');
      script.textContent='('+pageNameLookup.toString()+')('+JSON.stringify(roomId)+','+JSON.stringify(token)+','+findNameRequest.toString()+','+readNames.toString()+','+extractApiNames.toString()+');';
      try{(document.head||document.documentElement).appendChild(script);script.remove();}catch(_){finish({names:[],reason:'page-blocked'});}
    });
  }
  function cancelNameLookup(){
    apiEpoch++;apiAbort?.abort();apiAbort=null;apiPending=false;
  }
  async function lookupNames(){
    // Parent only; no background fetch, no external API, no more than one lookup
    // per capture attempt. A successful name stays in this room's in-memory set.
    if(iosManual||inChatFrame||stopped||!captureActive||!room||apiAttempted||sortedNames().length)return;
    apiAttempted=true;apiPending=true;
    const id=room,epoch=++apiEpoch,ctrl=new AbortController();apiAbort=ctrl;
    diag('api-start',{apiPending:true});
    let timer=0;
    try{
      const request=findNameRequest(id);
      let result;
      if(request){
        diag('api-direct');
        result=await Promise.race([readNames(request,id,ctrl.signal,extractApiNames),new Promise(resolve=>{timer=setTimeout(()=>{ctrl.abort();resolve({names:[],reason:'timeout'});},8000);})]);
      }else{
        diag('api-page');result=await requestNamesInPage(id,ctrl.signal);
      }
      if(stopped||epoch!==apiEpoch||room!==id||hostRoom()!==id||!captureActive)return;
      const names=Array.isArray(result?.names)?result.names.filter(validName).slice(0,10):[];
      apiSourceCount=names.length;
      for(const name of names)addUserNameAliases(name);
      const reason=['ok','http','no-request','request-error','timeout','page-timeout','page-blocked','cancelled'].includes(result?.reason)?result.reason:'unknown';
      diag(names.length?'api-found':'api-empty',{apiNames:names.length,httpStatus:Number(result?.status)||0,apiReason:reason});
      if(names.length){fullScanPending=true;broadcast(true);scheduleApply();}
    }catch(e){
      if(epoch===apiEpoch)diag('api-error',{error:diagError(e)});
    }finally{
      clearTimeout(timer);
      if(epoch===apiEpoch){apiPending=false;apiAbort=null;updateDiagUI();}
    }
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function sortedNames() {
    return [...new Set(iosManual?[...manualNames]:[...manualNames,...userNames,...sharedNames])]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
  }

  function toSquares(text) {
    return Array.from(text)
      .map(ch => /\s/.test(ch) ? ch : /[\u200B-\u200D\uFEFF]/.test(ch)?'':'■')
      .join('');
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

  function wrapMatchesInRoot(root, pattern) {
    if (!root || !root.isConnected || !pattern) return;
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          if (!node.parentElement || node.parentElement.closest('.'+MASK_CLASS+',script,style,noscript,textarea,input,select,option,[contenteditable="true"],svg') || ownDiag(node.parentElement)) return NodeFilter.FILTER_REJECT;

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
        changed = true;diagMatches++;diagWrapped++;
      }

      if (!changed) continue;

      if (lastIndex < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIndex)));
      }

      node.parentNode?.replaceChild(frag, node);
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
    diag('restore',{masks:masks.length});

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

  function apply(){
    try{applyInternal();}catch(e){diag('scan-error',{error:diagError(e)});console.warn('[캡처 이름 가리기] 진단',diagError(e));}finally{try{updateDiagUI();}catch(_){}}
  }
  function applyInternal() {
    scheduled = false;rafId=0;
    if (stopped) return;
    if (applying) return;

    if(!inChatFrame&&clearRoom(hostRoom()))broadcast(true);
    if(!room){diag('no-room',{roomKnown:false});if(Date.now()>=wakeUntil)stopWatching();return;}
    const wasActive = captureActive;
    localCapture=localCaptureActive();captureActive=localCapture||remoteCapture;
    if(wasActive!==captureActive)diag(captureActive?'capture-open':'capture-close',{active:captureActive,localCapture,remoteCapture});
    if (!captureActive) {
      if(wasActive){restoreMasks();cancelNameLookup();apiAttempted=false;}
      broadcast();
      dirtyRoots.clear();
      fullScanPending = false;
      observer?.takeRecords();
      if(wasActive||Date.now()>=wakeUntil)stopWatching();
      return;
    }
    watchCapture();clearTimeout(wakeTimer);wakeTimer=0;wakeUntil=0;
    installStyle();
    if((!iosManual||localCapture)&&(!wasActive||needNames)){const previousNameCount=userNames.size;needNames=false;collectUserNames();if(userNames.size!==previousNameCount)fullScanPending=true;}
    broadcast();
    if(iosManual&&!manualNames.size){fullScanPending=true;return;}
    if (!userNames.size&&!sharedNames.size&&!manualNames.size) {diag('no-name',{userBubbles:count(USER),labels:count(LABEL),localNames:userNames.size,sharedNames:sharedNames.size});fullScanPending=true;void lookupNames();return;}

    applying = true;
    try {
      const roots = fullScanPending || !wasActive ? getCaptureRoots() : getCaptureRoots().filter(root=>[...dirtyRoots].some(el=>root.contains(el)||el.contains(root)));
      dirtyRoots.clear();
      fullScanPending = false;
      const pattern = maskPattern();
      diagPasses++;diagMatches=0;diagWrapped=0;diagScanRoots=roots.length;
      if(!roots.length)diag('no-root',{roots:0,logs:count(LOG),previews:count(PREVIEW)});
      roots.filter(root => !roots.some(other => other !== root && other.contains(root))).forEach(root => wrapMatchesInRoot(root, pattern));
      diag('scan',{scanRoots:diagScanRoots,matches:diagMatches,wrapped:diagWrapped,masks:count('.'+MASK_CLASS),aliases:sortedNames().length});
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
    rafId=requestAnimationFrame(apply);
  }

  const captureMarkers=CONTROLS+','+SAVE+',[data-sentry-component="CapturePreview"],[data-testid="capture-preview"],[data-capture-page]';
  const relevant=(el,selector)=>el instanceof Element&&(el.matches(selector)||!!el.querySelector(selector));
  function stopWatching(){
    clearTimeout(wakeTimer);wakeTimer=0;wakeUntil=0;
    if(!observing)return;
    observer?.disconnect();observing=false;diag('watch-stop',{observerActive:false});
  }
  function watchCapture(){
    if(stopped||observing||!document.documentElement)return;
    if(!observer)observer=new MutationObserver(records=>{
      if(stopped||applying||!observing)return;
      if(!inChatFrame&&clearRoom(hostRoom())){broadcast(true);scheduleApply();return;}
      let frameChanged=false;
      for(const rec of records){
        const el=rec.target instanceof Element?rec.target:rec.target.parentElement;
        if(!el||ownDiag(el)||el.closest('.'+MASK_CLASS))continue;
        const changed=rec.type==='childList'?[...rec.addedNodes,...rec.removedNodes].filter(n=>n instanceof Element&&!ownDiag(n)):[];
        if(!inChatFrame&&(el.matches('iframe')||changed.some(n=>relevant(n,'iframe'))))frameChanged=true;
        const captureChange=el.matches(captureMarkers)||!!el.closest(captureMarkers)||changed.some(n=>relevant(n,captureMarkers))||(rec.type==='attributes'&&!!el.querySelector(captureMarkers));
        if(captureChange){needNames=true;scheduleApply();continue;}
        if(!captureActive)continue;
        if(el.closest(LABEL)||changed.some(n=>relevant(n,USER+','+LABEL)))needNames=true;
        if(el.closest(LOG+','+PREVIEW+','+ROW)||changed.some(n=>relevant(n,LOG+','+PREVIEW+','+ROW)))scheduleApply(el);
      }
      if(frameChanged){updateFrameStates();broadcast(true);scheduleApply();}
    });
    observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','hidden','aria-hidden','aria-label','data-testid','data-sentry-component','src']});
    observing=true;diag('watch-start',{observerActive:true});
  }
  function wakeCapture(){
    if(stopped)return;
    // Discover names before capture mode replaces the ordinary chat DOM.
    // This runs only on an explicit capture action, never during ordinary chat.
    if(!captureActive&&room&&(!iosManual||inChatFrame)){try{collectUserNames();diag('pre-capture-names',{localNames:userNames.size,aliases:sortedNames().length});broadcast();}catch(e){diag('scan-error',{error:diagError(e)});}}
    // Temporary observation only after an explicit capture action, to catch asynchronous UI mounting.
    needNames=true;fullScanPending=true;
    if(!captureActive){wakeUntil=Date.now()+3000;watchCapture();clearTimeout(wakeTimer);wakeTimer=setTimeout(()=>{wakeTimer=0;if(!captureActive)stopWatching();},3050);}
    scheduleApply();
  }
  function signalCaptureIntent(){
    // One event per capture click. No polling and no relaying the received event again.
    if(inChatFrame){try{window.parent.postMessage({type:CHANNEL,kind:'capture-intent',room},HOST);}catch(_){}}
    else if(room)for(const f of frames())try{f.contentWindow.postMessage({type:CHANNEL,kind:'context',room,names:[...new Set([...manualNames,...userNames])].slice(0,100),capture:localCapture,manualValue:iosManual?manualValue:undefined,requestState:true},FRAME);f.contentWindow.postMessage({type:CHANNEL,kind:'capture-intent',room},FRAME);}catch(_){}
  }
  function captureEntry(target){
    const el=target.closest('button,[role="button"],[role="menuitem"],a,[data-testid],[aria-label]');
    if(!el)return false;
    if(el.closest(captureSelector))return true;
    const text=normalizeText(el.textContent),label=normalizeText(el.getAttribute('aria-label')||el.getAttribute('title'));
    const test=el.getAttribute('data-testid')||'';
    return /^(대화\s*캡처|캡처|채팅\s*캡처|Capture(?: chat| conversation| messages)?)$/i.test(text)||/^(대화\s*캡처|캡처|채팅\s*캡처|Capture(?: chat| conversation| messages)?)$/i.test(label)||/^(?:chat-)?capture(?:-mode|-chat|-button|-menu|-start|-messages)?$/i.test(test);
  }
  function start(){
    diag('start',{roomKnown:!!room});
    // One initial check handles reloads inside an already open capture screen.
    apply();

    window.addEventListener('message',bridge,{signal:life.signal});
    if(!inChatFrame)document.addEventListener('load',e=>{
      if(e.target instanceof HTMLIFrameElement&&isScene(e.target)){
        frameStates.delete(e.target);diagFrames.delete(e.target);updateFrameStates();broadcast(true);
      }
    },{capture:true,signal:life.signal});
    window.addEventListener('popstate',()=>{if(!inChatFrame&&clearRoom(hostRoom()))broadcast(true);if(captureActive||observing)scheduleApply();},{signal:life.signal});
    broadcast(true);
    
    window.addEventListener('pageshow',()=>{if(captureActive||localCaptureActive())scheduleApply();},{capture:true,signal:life.signal});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&captureActive)scheduleApply();},{capture:true,signal:life.signal});

    document.addEventListener(
      'click',
      event => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target||ownDiag(target)) return;

        if(!inChatFrame&&clearRoom(hostRoom()))broadcast(true);
        if(target.closest(SAVE)){
          diag('save-click');closeDiag();document.getElementById(DIAG_BUTTON)?.remove();
          fullScanPending=true;needNames=true;try{applyInternal();}catch(e){diag('scan-error',{error:diagError(e)});}
          if(!sortedNames().length){event.preventDefault();event.stopImmediatePropagation();showDiagnostics();if(!iosManual)console.warn('[캡처 이름 가리기] 사용자 이름 미확인. 이름을 지정하고 다시 저장하세요.');}
        }else if(captureEntry(target)){
          diagAttemptUntil=Date.now()+60000;diag('capture-click');wakeCapture();if(!captureActive)signalCaptureIntent();
          if(!iosManual){clearTimeout(diagTimer);diagTimer=setTimeout(updateDiagUI,60000);}
        }else if(!iosManual&&!captureActive){
          const button=target.closest('button');
          if(button?.matches('[aria-haspopup],[aria-label*="menu" i],[aria-label*="메뉴"],[data-testid*="sidebar" i]'))setTimeout(()=>{if(!stopped)updateDiagUI();},180);
        }
      },
      {capture:true,signal:life.signal}
    );
  }

  if (lifecycle) lifecycle.onStop(() => {
    stopped = true;
    life.abort();
    clearTimeout(diagTimer);cancelNameLookup();stopWatching();if(rafId)cancelAnimationFrame(rafId);
    closeDiag();document.getElementById(DIAG_BUTTON)?.remove();document.getElementById(DIAG_MENU)?.remove();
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
