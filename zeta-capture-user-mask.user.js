// ==UserScript==
// @name         Zeta Capture User Mask
// @namespace    zeta-capture-user-mask
// @version      0.2.33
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
  let apiAttempted=false,apiPending=false,apiEpoch=0,apiAbort=null;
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
  let room=inChatFrame?'':hostRoom(),remoteCapture=false,lastBroadcast='',localCapture=false,needNames=true;
  function visible(el){return el.isConnected&&!el.closest('[hidden],[aria-hidden="true"],[inert]')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';}
  function clearRoom(next){
    next=validRoom(next)?next:'';
    if(next===room)return false;
    stopWatching();cancelNameLookup();apiAttempted=false;restoreMasks();room=next;userNames.clear();sharedNames.clear();manualNames.clear();manualValue='';manualPrompted=false;frameStates.clear();remoteCapture=false;lastBroadcast='';captureActive=false;fullScanPending=true;dirtyRoots.clear();localCapture=false;needNames=true;closeNameInput();return true;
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
      if(!frame.isConnected||v.room!==room){frameStates.delete(frame);continue;}
      for(const n of v.names)ns.add(n);active=active||v.capture;
    }
    sharedUpdate([...ns],active);
  }
  function broadcast(force=false){
    if(stopped)return;
    const names=iosManual?[]:[...userNames].slice(0,100),capture=localCapture;
    const key=JSON.stringify([room,names,capture,manualValue]);
    if(!force&&lastBroadcast===key)return;lastBroadcast=key;
    if(inChatFrame){try{window.parent.postMessage({type:CHANNEL,kind:'state',room,names,capture},HOST);}catch(_){}}
    else for(const f of frames()){
      try{f.contentWindow.postMessage({type:CHANNEL,kind:'context',room,names,capture,manualValue,requestState:force},FRAME);}catch(_){}
    }
  }
  function bridge(e){
    const m=e.data;if(stopped||m?.type!==CHANNEL)return;
    if(inChatFrame){
      if(e.origin!==HOST||e.source!==window.parent)return;
      if(m.kind==='capture-intent'){if(room&&m.room===room)wakeCapture();return;}
      if(m.kind!=='context')return;
      const changed=clearRoom(m.room);
      if(typeof m.manualValue==='string')setManualName(m.manualValue,false);
      sharedUpdate(iosManual?[]:Array.isArray(m.names)?m.names:[],m.capture===true);
      if(changed){scheduleApply();broadcast(true);}else if(m.requestState===true)broadcast(true);
      if(m.capture===true&&!captureActive)wakeCapture();
    }else{
      if(e.origin!==FRAME||!['state','capture-intent','manual-set'].includes(m.kind))return;
      const f=frames().find(el=>el.contentWindow===e.source);if(!f)return;
      if(clearRoom(hostRoom()))scheduleApply();
      if(m.kind==='manual-set'){if(room&&m.room===room&&typeof m.value==='string')setManualName(m.value,true);return;}
      if(m.kind==='capture-intent'){
        if(!room)return;
        try{e.source.postMessage({type:CHANNEL,kind:'context',room,names:iosManual?[]:[...userNames].slice(0,100),capture:localCapture,manualValue,requestState:true},FRAME);e.source.postMessage({type:CHANNEL,kind:'capture-intent',room},FRAME);}catch(_){}
        wakeCapture();return;
      }
      if(room&&m.room===room){frameStates.set(f,{room,at:Date.now(),names:!iosManual&&Array.isArray(m.names)?m.names.filter(validName).slice(0,100):[],capture:m.capture===true});updateFrameStates();}
      try{e.source.postMessage({type:CHANNEL,kind:'context',room,names:iosManual?[]:[...userNames].slice(0,100),capture:localCapture,manualValue},FRAME);}catch(_){}
    }
  }
  let applying = false;
  let scheduled = false;
  let captureActive = false;
  let observer = null, observing=false, wakeUntil=0, wakeTimer=0, rafId=0;
  let fullScanPending = true;
  const dirtyRoots = new Set();
  const NAME_BUTTON='zeta-capture-user-mask-name-button',NAME_PANEL='zeta-capture-user-mask-name-panel';
  function ownUI(el){return !!el?.closest?.('#'+NAME_BUTTON+',#'+NAME_PANEL);}
  function closeNameInput(){document.getElementById(NAME_PANEL)?.remove();}
  // The parent holds the current room's selected names. Each entry is a
  // complete name; spaces inside English full names are not separators.
  const MAX_NAMES=20;
  // Muted distinct foregrounds paired with a light chip background.
  const NAME_COLORS=['#59636f','#a34b65','#397b78','#8761a1','#9c6b32','#4977ad','#587d49','#a45c40','#715b9a','#3b7d94','#9c516e','#747e36','#5d69a6','#a04d43','#47785d','#916b83','#85653e','#546f85','#8b5361','#657443'];
  function nameColor(index){return NAME_COLORS[index%NAME_COLORS.length];}
  function nameKey(value){return normalizeText(value).toLowerCase();}
  function nameColors(){
    const entries=displayNames(),colors=new Map();
    // Explicit entries own their colors, even when one is an alias of another.
    entries.forEach((name,i)=>colors.set(nameKey(name),nameColor(i)));
    entries.forEach((name,i)=>{
      const aliases=new Set();addUserNameAliases(name,aliases);
      for(const alias of aliases){const key=nameKey(alias);if(!colors.has(key))colors.set(key,nameColor(i));}
    });
    return colors;
  }
  function parseNames(value){
    if(typeof value!=='string'||value.length>MAX_NAMES*101)return null;
    const names=[],seen=new Set();
    for(const raw of value.split(/[,，()（）\r\n]+/)){
      const name=normalizeText(raw);
      if(!name)continue;
      if(!validName(name))return null;
      const key=name.toLowerCase();
      if(seen.has(key))continue;
      if(names.length>=MAX_NAMES)return null;
      seen.add(key);names.push(name);
    }
    return names;
  }
  function setManualName(value,send){
    if(!room)return;
    const names=parseNames(value);
    if(!names)return;
    const encoded=names.join('\n');
    if(encoded!==manualValue){
      cancelNameLookup();if(!encoded)apiAttempted=false;restoreMasks();manualValue=encoded;manualNames.clear();
      for(const name of names)addUserNameAliases(name,manualNames);
      fullScanPending=true;scheduleApply();
    }
    if(send){
      if(inChatFrame){try{window.parent.postMessage({type:CHANNEL,kind:'manual-set',room,value:encoded},HOST);}catch(_){}}
      else broadcast(true);
    }
  }
  function displayNames(){
    if(manualValue)return parseNames(manualValue)||[];
    // Do not show automatically generated shorter aliases as independent
    // entries; they are regenerated from the original name.
    const names=sortedNames(),covered=new Set(),result=[];
    for(const name of names){
      const key=name.toLowerCase();
      if(covered.has(key))continue;
      result.push(name);
      const aliases=new Set();addUserNameAliases(name,aliases);
      for(const alias of aliases)covered.add(alias.toLowerCase());
      if(result.length>=MAX_NAMES)break;
    }
    return result;
  }
  function showNameInput(){
    if(!document.body||!room)return;
    closeNameInput();
    let draft=displayNames();
    const box=document.createElement('div');box.id=NAME_PANEL;box.setAttribute('role','dialog');box.setAttribute('aria-label','가릴 이름 설정');
    box.style.cssText='position:fixed;top:14%;left:16px;right:16px;max-width:360px;max-height:74vh;overflow:auto;box-sizing:border-box;margin:auto;z-index:2147483647;background:#fff;color:#252525;border:1px solid #e8e8e8;border-radius:14px;padding:16px;font:13px/1.45 system-ui;box-shadow:0 8px 28px #0002;overscroll-behavior:contain;';
    const btn=(label,action,style='')=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='box-sizing:border-box;border:0;border-radius:7px;padding:8px 12px;background:#f3f3f3;color:#444;font:inherit;cursor:pointer;'+style;b.onclick=action;return b;};
    const header=document.createElement('div');header.style.cssText='display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;';
    const title=document.createElement('strong');title.textContent='가릴 이름';title.style.cssText='font-size:15px;font-weight:650;';
    const close=btn('×',closeNameInput,'font-size:22px;line-height:1;background:none;padding:2px 5px;color:#888;');close.setAttribute('aria-label','닫기');header.append(title,close);
    const chips=document.createElement('div');chips.style.cssText='display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;max-height:148px;overflow:auto;';
    const inputRow=document.createElement('div');inputRow.style.cssText='display:flex;align-items:stretch;gap:6px;';
    const field=document.createElement('textarea');field.rows=2;field.maxLength=MAX_NAMES*101;field.autocomplete='off';field.spellcheck=false;field.placeholder='예: 멜리(Melly)';field.setAttribute('aria-label','추가할 이름');
    field.style.cssText='display:block;flex:1;min-width:0;box-sizing:border-box;padding:9px 10px;border:1px solid #e7e7e7;border-radius:8px;background:#fafafa;color:#252525;font:13px/1.4 system-ui;resize:none;min-height:42px;max-height:84px;-webkit-text-size-adjust:100%;';
    const hint=document.createElement('div');hint.style.cssText='margin:7px 0 13px;color:#999;font-size:11px;';hint.textContent='쉼표·괄호·줄바꿈으로 구분 · 최대 20개';
    const status=document.createElement('div');status.setAttribute('aria-live','polite');status.style.cssText='color:#a14b4b;font-size:11px;margin-bottom:8px;';status.hidden=true;
    const render=()=>{
      chips.replaceChildren();
      if(!draft.length){const empty=document.createElement('span');empty.textContent='등록된 이름 없음';empty.style.cssText='color:#aaa;font-size:12px;padding:4px 0;';chips.append(empty);}
      for(const [i,name] of draft.entries()){
        const chip=document.createElement('span'),color=nameColor(i);chip.style.cssText='display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:4px 6px 4px 9px;background:'+color+'18;border-radius:7px;color:'+color+';font-size:12px;box-sizing:border-box;';
        const text=document.createElement('span');text.textContent=name;text.style.cssText='min-width:0;overflow-wrap:anywhere;';
        const remove=btn('×',()=>{draft.splice(i,1);render();},'padding:0 4px;background:none;font-size:14px;line-height:1;color:'+color+';flex:none;');remove.setAttribute('aria-label',name+' 삭제');chip.append(text,remove);chips.append(chip);
      }
    };
    const error=msg=>{status.textContent=msg;status.hidden=!msg;};
    const add=()=>{
      const raw=field.value.trim();if(!raw)return true;
      const added=parseNames(raw);const next=added&&parseNames([...draft,...added].join('\n'));
      if(!next){error('이름은 각 100자 이내, 최대 20개까지 등록할 수 있어요.');return false;}
      draft=next;field.value='';error('');render();return true;
    };
    inputRow.append(field,btn('추가',add,'align-self:stretch;padding:0 10px;white-space:nowrap;font-size:12px;'));
    field.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();add();}});
    field.addEventListener('input',()=>error(''));
    const footer=document.createElement('div');footer.style.cssText='display:flex;align-items:center;gap:8px;justify-content:space-between;padding-top:10px;border-top:1px solid #f1f1f1;';
    const reset=btn('자동 감지로 초기화',()=>{setManualName('',true);closeNameInput();fullScanPending=true;apply();},'background:none;color:#888;padding:8px 0;font-size:12px;');
    const save=btn('적용',()=>{if(!add())return;if(!draft.length){error('가릴 이름을 하나 이상 추가해 주세요.');return;}setManualName(draft.join('\n'),true);closeNameInput();fullScanPending=true;apply();},'background:#333;color:#fff;min-width:72px;');
    footer.append(reset,save);box.append(header,chips,inputRow,hint,status,footer);document.body.append(box);render();
  }
  const EYE_ON='<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.1 12s3.6-7 9.9-7 9.9 7 9.9 7-3.6 7-9.9 7-9.9-7-9.9-7Z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF='<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M6.7 6.7C3.8 8.8 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.6 4.7-1.5M10 5.2c.6-.1 1.3-.2 2-.2 6.4 0 10 7 10 7s-1 1.9-2.7 3.7"/></svg>';
  function placeNameButton(b){
    // Keep the overlay out of the saved image and to the left of the entire
    // native action group, not just the rightmost share button.
    const headerSelector='[data-sentry-component="CaptureModeHeader"],[data-kt-capture-header],[data-zts-capture-header],header:has([data-testid^="capture-mode-header-"]),header:has('+SAVE+')';
    const width=document.documentElement.clientWidth||window.innerWidth;
    const buttonSize=36,gap=10;
    let top=8,right=10;
    const saveControls=[...document.querySelectorAll(SAVE)].filter(visible);
    const headers=[...document.querySelectorAll(headerSelector)].filter(visible);
    const validHeaders=headers.filter(header=>{
      const r=header.getBoundingClientRect();
      return r.height>=24&&r.height<=140&&r.bottom>0&&r.top<=100&&r.width>=width*.5;
    });
    const header=validHeaders.find(h=>saveControls.some(c=>h.contains(c)))||validHeaders[0];
    if(header){
      const r=header.getBoundingClientRect();
      top=Math.max(4,Math.round(r.top+(r.height-buttonSize)/2));
    }else if(saveControls.length){
      const r=saveControls[0].getBoundingClientRect();
      top=Math.max(4,Math.round(r.top+(r.height-buttonSize)/2));
    }
    const nativeControls=new Set([...saveControls,...document.querySelectorAll('[data-testid="capture-mode-header-clear"]'),...(header?[...header.querySelectorAll('button,[role="button"]')]:[])]);
    let foundRight=false;
    for(const control of nativeControls){
      if(!visible(control)||ownUI(control))continue;
      const r=control.getBoundingClientRect();
      // Include every control in the right half, including the download
      // action when it is not the outermost button.
      if(r.width>0&&r.left>=width*.5&&r.right<=width+2&&r.bottom>top&&r.top<top+buttonSize){
        right=Math.max(right,Math.ceil(width-r.left+gap));foundRight=true;
      }
    }
    // A preview with temporarily unmeasurable buttons still reserves two slots.
    if(saveControls.length&&!foundRight)right=Math.max(right,96);
    const t=top+'px',r=right+'px';
    if(b.style.top!==t)b.style.setProperty('top',t,'important');
    if(b.style.right!==r)b.style.setProperty('right',r,'important');
  }
  function updateNameUI(){
    if(!document.body)return;
    const active=!!room&&localCapture&&captureActive;
    let b=document.getElementById(NAME_BUTTON);
    if(!active){
      b?.remove();closeNameInput();manualPrompted=false;return;
    }
    if(!b){
      b=document.createElement('button');b.id=NAME_BUTTON;b.type='button';
      b.setAttribute('aria-label','가릴 이름 설정');b.title='가릴 이름 설정';
      b.style.cssText='position:fixed!important;top:8px!important;right:10px!important;bottom:auto!important;left:auto!important;z-index:2147483645!important;display:grid!important;place-items:center!important;width:36px!important;height:36px!important;min-width:36px!important;min-height:36px!important;margin:0!important;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;color:#26343c!important;box-shadow:none!important;line-height:1!important;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent';
      b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();showNameInput();});
      document.body.append(b);
    }
    const masked=sortedNames().length>0?'1':'0';
    if(b.dataset.masked!==masked){b.dataset.masked=masked;b.innerHTML=masked==='1'?EYE_OFF:EYE_ON;}
    placeNameButton(b);
    if(!manualPrompted&&!apiPending){manualPrompted=true;if(!sortedNames().length&&!document.getElementById(NAME_PANEL))showNameInput();}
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
    if (!validName(normalized)||target.size>=100&&!target.has(normalized)) {return;}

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
    if(!el||el.closest(NAME_SKIP)||ownUI(el))return '';
    let source=el;
    if(el.querySelector('.'+MASK_CLASS)){source=el.cloneNode(true);source.querySelectorAll('.'+MASK_CLASS).forEach(mask=>mask.replaceWith(mask.dataset.zetaCaptureOriginal||''));}
    return cleanDetectedName(source.textContent);
  }
  function readAvatarName(img){
    if(!img||img.closest(NAME_SKIP)||ownUI(img))return '';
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
      if(names.length===1)setManualName(names[0],true);
      return;
    }
    if(manualValue)return;
    for(const name of discoverDomNames())addUserNameAliases(name);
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
    let timer=0;
    try{
      const request=findNameRequest(id);
      let result;
      if(request){
        result=await Promise.race([readNames(request,id,ctrl.signal,extractApiNames),new Promise(resolve=>{timer=setTimeout(()=>{ctrl.abort();resolve({names:[],reason:'timeout'});},8000);})]);
      }else{
        result=await requestNamesInPage(id,ctrl.signal);
      }
      if(stopped||epoch!==apiEpoch||room!==id||hostRoom()!==id||!captureActive)return;
      const names=Array.isArray(result?.names)?result.names.filter(validName).slice(0,10):[];
      for(const name of names)addUserNameAliases(name);
      if(names.length){fullScanPending=true;broadcast(true);scheduleApply();}
    }catch(e){
    }finally{
      clearTimeout(timer);
      if(epoch===apiEpoch){apiPending=false;apiAbort=null;updateNameUI();}
    }
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function sortedNames() {
    return [...new Set(manualValue||iosManual?[...manualNames]:[...userNames,...sharedNames])]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
  }

  function toSquares(text) {
    return Array.from(text)
      .map(ch => /\s/.test(ch) ? ch : /[\u200B-\u200D\uFEFF]/.test(ch)?'':'■')
      .join('');
  }

  // Compile once per set of names, not once per preview subtree.
  let cachedPatternNames = '', cachedPattern = null, cachedNameColors=new Map();
  function maskPattern() {
    const names = sortedNames();
    const key = JSON.stringify([names,manualValue]);
    if (key !== cachedPatternNames) {
      cachedPatternNames = key;
      cachedNameColors=nameColors();
      cachedPattern = names.length ? new RegExp(names.map(n=>n.split(/\s+/).map(p=>Array.from(p).map(escapeRegExp).join('[\\u200B-\\u200D\\uFEFF]*')).join('\\s+')).join('|'), 'giu') : null;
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
          if (!node.parentElement || node.parentElement.closest('.'+MASK_CLASS+',script,style,noscript,textarea,input,select,option,[contenteditable="true"],svg') || ownUI(node.parentElement)) return NodeFilter.FILTER_REJECT;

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
        const color=cachedNameColors.get(nameKey(matched));
        if(color){mask.style.setProperty('color',color,'important');mask.style.setProperty('-webkit-text-fill-color',color,'important');}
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

  function getCaptureRoots(){
    const roots=new Set([...document.querySelectorAll(PREVIEW+','+LOG+','+CONTROLS)].filter(visible));
    if(![...roots].some(el=>el.matches(LOG))){
      for(const el of document.querySelectorAll('[data-sentry-component="BodyView"],[data-index][data-key^="message-"]'))if(visible(el))roots.add(el);
    }
    return [...roots];
  }

  document.addEventListener('zeta-ooc-restored', event => {
    const root = event.target;
    if (stopped || applying || !(root instanceof Element) || !getCaptureRoots().some(r=>r===root||r.contains(root))) return;
    const pattern = maskPattern();
    root.querySelectorAll('.'+MASK_CLASS).forEach(mask=>{
      const original=mask.dataset.zetaCaptureOriginal;
      if(original==null)return;
      if(pattern)pattern.lastIndex=0;
      if(!pattern||pattern.exec(original)?.[0]!==original)mask.replaceWith(document.createTextNode(original));
    });
    wrapMatchesInRoot(root,pattern);
  },{signal:life.signal});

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

  function apply(){
    try{applyInternal();}catch(_){}finally{try{updateNameUI();}catch(_){}}
  }
  function applyInternal() {
    scheduled = false;rafId=0;
    if (stopped) return;
    if (applying) return;

    if(!inChatFrame&&clearRoom(hostRoom()))broadcast(true);
    if(!room){if(Date.now()>=wakeUntil)stopWatching();return;}
    const wasActive = captureActive;
    localCapture=localCaptureActive();captureActive=localCapture||remoteCapture;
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
    if (!userNames.size&&!sharedNames.size&&!manualNames.size) {fullScanPending=true;void lookupNames();return;}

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
    rafId=requestAnimationFrame(apply);
  }

  const captureMarkers=CONTROLS+','+SAVE+',[data-sentry-component="CapturePreview"],[data-testid="capture-preview"],[data-capture-page]';
  const relevant=(el,selector)=>el instanceof Element&&(el.matches(selector)||!!el.querySelector(selector));
  function stopWatching(){
    clearTimeout(wakeTimer);wakeTimer=0;wakeUntil=0;
    if(!observing)return;
    observer?.disconnect();observing=false;
  }
  function watchCapture(){
    if(stopped||observing||!document.documentElement)return;
    if(!observer)observer=new MutationObserver(records=>{
      if(stopped||applying||!observing)return;
      if(!inChatFrame&&clearRoom(hostRoom())){broadcast(true);scheduleApply();return;}
      let frameChanged=false;
      for(const rec of records){
        const el=rec.target instanceof Element?rec.target:rec.target.parentElement;
        if(!el||ownUI(el)||el.closest('.'+MASK_CLASS))continue;
        const changed=rec.type==='childList'?[...rec.addedNodes,...rec.removedNodes].filter(n=>n instanceof Element&&!ownUI(n)):[];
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
    observing=true;
  }
  function wakeCapture(){
    if(stopped)return;
    // Discover names before capture mode replaces the ordinary chat DOM.
    // This runs only on an explicit capture action, never during ordinary chat.
    if(!captureActive&&room&&(!iosManual||inChatFrame)){try{collectUserNames();broadcast();}catch(_){}}
    // Temporary observation only after an explicit capture action, to catch asynchronous UI mounting.
    needNames=true;fullScanPending=true;
    if(!captureActive){wakeUntil=Date.now()+3000;watchCapture();clearTimeout(wakeTimer);wakeTimer=setTimeout(()=>{wakeTimer=0;if(!captureActive)stopWatching();},3050);}
    scheduleApply();
  }
  function signalCaptureIntent(){
    // One event per capture click. No polling and no relaying the received event again.
    if(inChatFrame){try{window.parent.postMessage({type:CHANNEL,kind:'capture-intent',room},HOST);}catch(_){}}
    else if(room)for(const f of frames())try{f.contentWindow.postMessage({type:CHANNEL,kind:'context',room,names:iosManual?[]:[...userNames].slice(0,100),capture:localCapture,manualValue,requestState:true},FRAME);f.contentWindow.postMessage({type:CHANNEL,kind:'capture-intent',room},FRAME);}catch(_){}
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
    // One initial check handles reloads inside an already open capture screen.
    apply();

    window.addEventListener('message',bridge,{signal:life.signal});
    if(!inChatFrame)document.addEventListener('load',e=>{
      if(e.target instanceof HTMLIFrameElement&&isScene(e.target)){
        frameStates.delete(e.target);updateFrameStates();broadcast(true);
      }
    },{capture:true,signal:life.signal});
    window.addEventListener('popstate',()=>{if(!inChatFrame&&clearRoom(hostRoom()))broadcast(true);if(captureActive||observing)scheduleApply();},{signal:life.signal});
    broadcast(true);
    window.addEventListener('pageshow',()=>{if(captureActive||localCaptureActive())scheduleApply();},{capture:true,signal:life.signal});
    window.addEventListener('resize',()=>{if(captureActive&&localCapture)updateNameUI();},{passive:true,signal:life.signal});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&captureActive)scheduleApply();},{capture:true,signal:life.signal});

    document.addEventListener(
      'click',
      event => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target||ownUI(target)) return;

        if(!inChatFrame&&clearRoom(hostRoom()))broadcast(true);
        if(target.closest(SAVE)){
          closeNameInput();document.getElementById(NAME_BUTTON)?.remove();
          fullScanPending=true;needNames=true;try{applyInternal();}catch(_){}
          if(!sortedNames().length){event.preventDefault();event.stopImmediatePropagation();showNameInput();}
        }else if(captureEntry(target)){
          wakeCapture();if(!captureActive)signalCaptureIntent();
        }
      },
      {capture:true,signal:life.signal}
    );
  }

  if (lifecycle) lifecycle.onStop(() => {
    stopped = true;
    life.abort();
    cancelNameLookup();stopWatching();if(rafId)cancelAnimationFrame(rafId);
    closeNameInput();document.getElementById(NAME_BUTTON)?.remove();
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
