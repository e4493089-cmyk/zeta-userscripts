// ==UserScript==
// @name         ZETA Studio · 제타 스튜디오 (Beta)
// @namespace    zeta-studio-beta
// @version      2.0.0-beta.19
// @description  단일 설치 · 선택형 모듈 · 버전 캐시 · 업데이트 관리 (기존 개별 스크립트와 중복 실행 금지)
// @match        https://zeta-ai.io/*
// @match        https://www.zeta-ai.io/*
// @match        https://frame.pingpong.ai/*
// @run-at       document-idle
// @inject-into  content
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        unsafeWindow
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-studio.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-studio.user.js
// ==/UserScript==
(async function(){
'use strict';
const TOP=window===top, FRAME=location.origin==='https://frame.pingpong.ai';
const HOSTS=['https://zeta-ai.io','https://www.zeta-ai.io'];
if(FRAME ? TOP||!/^\/v\d+\/(?:index\.html)?\/?$/.test(location.pathname) : !TOP||!HOSTS.includes(location.origin))return;
const channel='zeta-studio-beta-ready-v1';
if(TOP){window.addEventListener('message',e=>{if(e.origin!=='https://frame.pingpong.ai'||e.data?.type!==channel||!e.source)return;const valid=[...document.querySelectorAll('iframe[src]')].some(f=>{try{const u=new URL(f.src,location.href);return f.contentWindow===e.source&&u.origin===e.origin&&/^\/v\d+\/(?:index\.html)?\/?$/.test(u.pathname);}catch(_){return false;}});if(valid)e.source.postMessage({type:channel+'-ack'},e.origin);});}
if(FRAME&&!HOSTS.includes(new URLSearchParams(location.hash.slice(1)).get('host'))){let ref='';try{ref=new URL(document.referrer).origin;}catch(_){}if(!HOSTS.includes(ref)){const verified=await new Promise(resolve=>{let interval,deadline;const stop=value=>{clearInterval(interval);clearTimeout(deadline);window.removeEventListener('message',receive);resolve(value);};const receive=e=>{if(e.source===parent&&HOSTS.includes(e.origin)&&e.data?.type===channel+'-ack')stop(true);};const ask=()=>HOSTS.forEach(o=>parent.postMessage({type:channel},o));window.addEventListener('message',receive);interval=setInterval(ask,250);deadline=setTimeout(()=>stop(false),30000);ask();});if(!verified)return;}}

const lock='data-zeta-studio-beta';
if(document.documentElement.hasAttribute(lock))return;
document.documentElement.setAttribute(lock,'');
const ROOT="https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/", FALLBACK={"schema":1,"release":"2.0.0-beta.19","modules":[{"id":"theme","name":"테마 · OOC 클립보드","path":"zeta-theme-studio.user.js","version":"1.1.64","sha":"bc34f88271df628b16e72721b6ff9180b136a885","commit":"d50be6b91bd655b47c1a99691f84e5e662085b55"},{"id":"search","name":"대화 검색","path":"zeta-chat-search.user.js","version":"0.3.16","sha":"ca6f067cc95b17ec03864572af458512e263818b","commit":"a7e22e20a54f19248c7f1965b9011ebca0beb54d"},{"id":"mask","name":"캡처 이름 가리기","path":"zeta-capture-user-mask.user.js","version":"0.2.33","sha":"8a7179beda6ef8ba4563f3bc4834f8f754d22c96","commit":"a7e22e20a54f19248c7f1965b9011ebca0beb54d"},{"id":"ooc","name":"캡처 OOC 가리기","path":"zeta-capture-ooc-hide.user.js","version":"0.1.16","sha":"e81b1dcf0e7a6368e32e43d92f32e9ecbdf68f98","commit":"a7e22e20a54f19248c7f1965b9011ebca0beb54d"},{"id":"export","name":"전체 대화 내보내기","path":"zeta-full-chat-export.user.js","version":"0.3.28","sha":"4b65ce72c76e5454af96f0f2d3112df70810b8e7","commit":"a7e22e20a54f19248c7f1965b9011ebca0beb54d"},{"id":"fullscreen","name":"전체 화면","path":"zeta-fullscreen.user.js","version":"0.1.30","sha":"b8949370fb9718f41d426b1d071aed1c72223767","commit":"a7e22e20a54f19248c7f1965b9011ebca0beb54d"},{"id":"rooms","name":"룸매니저","path":"zeta-room-manager.user.js","version":"0.23.108","sha":"2b7322c1e3f0ca223294b859dc7ff1264b52eaf2","commit":"b70cd42f8baef1da5212d05b7e7eb574ec3630af","ios":{"path":"zeta-room-manager-ios.user.js","version":"0.20.110","sha":"e33b188727502282e3049a32834636b6543728e3","commit":"8661a9c6104f952abfb1e341c51eb6a12f7958c2"}}]}, PREFIX='zeta-studio:beta:';
const known=Object.fromEntries(FALLBACK.modules.map(m=>[m.id,m]));
const errors={}, active={}, running=new Set(),stops=new Map();
const LIVE=new Set(['fullscreen','mask','ooc']);
function atLeast(a,b){const v=s=>s.split('.').map(Number);const x=v(a),y=v(b);for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]>y[i];}return true;}
const lifecycleFloor={"mask":"0.2.15","ooc":"0.1.15","fullscreen":"0.1.30"};
function moduleFor(m){if(m.id==='rooms'&&!atLeast(deviceModule(m).version,deviceModule(known.rooms).version))return known.rooms;return LIVE.has(m.id)&&!atLeast(m.version,known[m.id].version)?known[m.id]:m;}
const isIOS=/iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(/Mac/i.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
function deviceModule(m){return m.id==='rooms'&&isIOS?{...m,...m.ios,id:m.id}:m;}
function cacheKey(m){return 'code:'+m.id+(m.id==='rooms'?(isIOS?':ios':':desktop'):'');}
const get=async(k,d)=>typeof GM_getValue==='function'?await GM_getValue(PREFIX+k,d):await GM.getValue(PREFIX+k,d);
const put=async(k,v)=>typeof GM_setValue==='function'?await GM_setValue(PREFIX+k,v):await GM.setValue(PREFIX+k,v);
async function fetchText(url){
 const options={method:'GET',url,responseType:'text',timeout:20000};
 const api=typeof GM_xmlhttpRequest==='function'?GM_xmlhttpRequest:typeof GM!=='undefined'&&typeof GM.xmlHttpRequest==='function'?x=>GM.xmlHttpRequest(x):null;
 if(!api){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
  try{const r=await fetch(url,{cache:'no-store',credentials:'omit',signal:controller.signal});if(!r.ok)throw Error('HTTP '+r.status);return await r.text();}
  finally{clearTimeout(timer);}
 }
 return new Promise((resolve,reject)=>{
  let done=false;const finish=(fn,x)=>{if(done)return;done=true;clearTimeout(timer);fn(x);};
  const receive=r=>{const s=r?.responseText||r?.response;if(Number(r?.status)>=200&&Number(r?.status)<300&&typeof s==='string')finish(resolve,s);else finish(reject,Error('HTTP '+r?.status));};
  const timer=setTimeout(()=>finish(reject,Error('요청 시간 초과')),25000);
  try{const p=api({...options,onload:receive,onerror:()=>finish(reject,Error('네트워크 오류')),ontimeout:()=>finish(reject,Error('시간 초과'))});if(p&&typeof p.then==='function')p.then(r=>{if(r&&typeof r.status!=="undefined")receive(r);},e=>finish(reject,e));}catch(e){finish(reject,e);}
 });
}
function validateManifest(x){
 if(x?.schema!==1||typeof x.release!=='string'||!Array.isArray(x.modules)||!x.modules.length||x.modules.length>100)throw Error('매니페스트 형식 오류: 스키마 또는 모듈 목록');
 const seen=new Set(),accepted=new Map();
 const valid=(a,path)=>!!a&&a.path===path&&typeof a.version==='string'&&/^\d+\.\d+\.\d+(?:[-.][\w.-]+)?$/.test(a.version)&&/^[0-9a-f]{40}$/.test(a.commit)&&/^[0-9a-f]{40}$/.test(a.sha);
 for(const a of x.modules){
  if(!a||typeof a.id!=='string'||!a.id||seen.has(a.id))throw Error('매니페스트 모듈 ID 오류');
  seen.add(a.id);
  // A newer manifest can contain modules this loader does not understand.
  // Never execute those modules; the local path allowlist remains authoritative.
  if(!Object.prototype.hasOwnProperty.call(known,a.id))continue;
  if(!valid(a,known[a.id].path)||(a.id==='rooms'&&!valid(a.ios,known.rooms.ios.path)))throw Error('허용되지 않은 모듈: '+a.id);
  accepted.set(a.id,a);
 }
 if(!accepted.size)throw Error('호환 모듈 없음 · 설치 파일 업데이트 필요');
 // Older manifests may lack newer entries. Preserve the pinned defaults for those.
 return {schema:1,release:x.release,modules:FALLBACK.modules.map(m=>accepted.get(m.id)||m)};
}
async function gitHash(source){
 const bytes=new TextEncoder().encode(source),head=new TextEncoder().encode('blob '+bytes.length+'\0'),all=new Uint8Array(head.length+bytes.length);
 all.set(head);all.set(bytes,head.length);
 const h=await crypto.subtle.digest('SHA-1',all);
 return Array.from(new Uint8Array(h),x=>x.toString(16).padStart(2,'0')).join('');
}
async function compile(m,source){
 if(typeof source!=='string'||source.length>2000000||await gitHash(source)!==m.sha)throw Error('코드 무결성 검사 실패');
 if(!source.includes('// @version')||!source.includes(m.version))throw Error('버전 검사 실패');
 if(m.id==='theme')source=source.replace('<small>제타 테마 스튜디오</small>','<small>제타 스튜디오 · Beta</small>');
 const code=source+'\n//# sourceURL='+ROOT+m.commit+'/'+m.path;
 if(LIVE.has(m.id)){
  if(!source.includes('lifecycle.onStop(')||!atLeast(m.version,lifecycleFloor[m.id]))throw Error('실시간 전환 미지원 버전');
  return new Function('studioLifecycle',code);
 }
 const fn=new Function(code);
 if(m.id!=='rooms')return fn;
 // Room Manager must see native page fetch/XHR and history. No GM APIs are passed.
 return ()=>runRoomManagerPage(code,m.version);
}
async function runRoomManagerPage(code,version){
 if(!TOP||FRAME)throw Error('룸매니저는 부모 페이지 전용입니다.');
 const root=document.documentElement, mark='data-zeta-studio-rooms-state';
 if(root.hasAttribute(mark)||document.getElementById('zeta-room-manager-style'))throw Error('기존 룸매니저 실행 중 · 개별 스크립트를 꺼 주세요.');
 const payload='(function(){const root=document.documentElement;const mark='+JSON.stringify(mark)+';if(root.hasAttribute(mark))return;if(window.__zrmRoomManagerVersion||document.getElementById("zeta-room-manager-style")){root.setAttribute(mark,"duplicate");return;}root.setAttribute(mark,"starting");try{\n'+code+'\n;root.setAttribute(mark,window.__zrmPassiveNativeCaptureVersion==='+JSON.stringify(version)+'&&document.getElementById("zeta-room-manager-style")?"ready":"incomplete");}catch(e){root.setAttribute(mark,"error");console.error("[ZETA Studio Room Manager]",e);}})();';
 try{if(typeof unsafeWindow!=='undefined'&&typeof unsafeWindow.Function==='function')unsafeWindow.Function(payload)();}catch(e){console.warn('[ZETA Studio] page-world execution unavailable',e);}
 // Standard inline script fallback; respects site CSP.
 if(!root.hasAttribute(mark)){const script=document.createElement('script');script.textContent=payload;try{(document.head||root).appendChild(script);}finally{script.remove();}}
 // IndexedDB initialization completes after the injected script returns.
 const deadline=Date.now()+8000;
 while(['starting','incomplete'].includes(root.getAttribute(mark))&&Date.now()<deadline){
  await new Promise(resolve=>setTimeout(resolve,80));
 }
 const state=root.getAttribute(mark);
 if(state!=='ready')throw Error(state==='duplicate'?'기존 룸매니저 실행 중 · 개별 스크립트를 꺼 주세요.':state?'룸매니저 초기화 미완료 · 새로고침 후 개별판을 사용해 주세요.':'페이지 실행 권한이 차단됨 · 개별 룸매니저 사용 필요');
}
let cfg={enabled:{theme:true},auto:true,interval:3600000};
try{const s=await get('config',null);if(s&&typeof s==='object'){cfg={enabled:{...s.enabled,theme:true},auto:s.auto!==false,interval:[3600000,86400000].includes(s.interval)?s.interval:3600000};}}catch(e){errors.storage=String(e);}
let manifest=FALLBACK;
async function refresh(force=false){
 let saved=null,cacheValid=false,cacheComplete=false;
 try{
  saved=await get('manifest',null);
  if(saved?.data){manifest=validateManifest(saved.data);cacheValid=true;cacheComplete=FALLBACK.modules.every(m=>saved.data.modules.some(a=>a.id===m.id));delete errors.manifest;}
 }catch(e){saved=null;errors.manifest=String(e);}
 if(!force&&!cfg.auto)return manifest;
 if(!force&&cacheValid&&cacheComplete&&Number.isFinite(saved.at)&&Date.now()-saved.at>=0&&Date.now()-saved.at<cfg.interval)return manifest;
 try{
  const data=JSON.parse(await fetchText(ROOT+'main/studio/manifest.json?t='+Date.now()));
  const next=validateManifest(data);
  manifest=next;
  delete errors.manifest;
  try{await put('manifest',{at:Date.now(),data});}catch(e){errors.manifest='업데이트 확인 완료 · 캐시 저장 실패: '+String(e);}
 }catch(e){errors.manifest='업데이트 확인 실패 · 이전 버전 유지: '+String(e);}
 return manifest;
}
const starting=new Map();
function loadSafely(entry){
 if(starting.has(entry.id))return starting.get(entry.id);
 const task=load(entry).catch(e=>{errors[entry.id]='모듈 초기화 실패: '+String(e);}).finally(()=>{
  starting.delete(entry.id);
  if(TOP&&document.getElementById('zeta-studio-beta-controls'))render();
 });
 starting.set(entry.id,task);
 return task;
}
async function load(entry){
 if(entry.id==='rooms'&&!TOP)return;
 const m=deviceModule(moduleFor(entry)), key=cacheKey(m);
 if(running.has(m.id))return;
 if(LIVE.has(m.id))delete errors[m.id];
 let cache=null,fn=null,selected=m,source=null;
 try{cache=await get(key,null);}catch(e){errors[m.id]=String(e);}
 try{
  if(cache?.current?.meta?.sha===m.sha){source=cache.current.source;fn=await compile(m,source);}
  else {source=await fetchText(ROOT+m.commit+'/'+m.path);fn=await compile(m,source);}
 }catch(e){
  errors[m.id]='업데이트 실패: '+String(e);
  for(const old of [cache?.current,cache?.previous]){if(!old||old.meta?.id!==m.id||old.meta?.path!==m.path)continue;try{fn=await compile(old.meta,old.source);selected=old.meta;source=old.source;break;}catch(_){}}
 }
 if(!fn||!cfg.enabled[m.id])return;
 if(m.id==='theme'&&(document.getElementById('zeta-theme-studio')||document.documentElement.hasAttribute('data-zts-theme-runtime'))){errors[m.id]='기존 테마 스튜디오가 실행 중입니다. 개별 스크립트를 꺼 주세요.';return;}
 const callbacks=[];
 try{
  await fn({onStop:callback=>{if(typeof callback==='function')callbacks.push(callback);}});
  if(LIVE.has(m.id)&&!callbacks.length)throw Error('종료 기능 등록 실패');
  if(callbacks.length)stops.set(m.id,callbacks);
  running.add(m.id);active[m.id]=selected.version;
 }catch(e){
  for(const stop of callbacks.reverse())try{stop();}catch(_){}
  errors[m.id]='실행 실패: '+String(e);return;
 }
 if(selected.sha===m.sha&&cache?.current?.meta?.sha!==m.sha){
  try{await put(key,{current:{meta:m,source},previous:cache?.current||null});}catch(e){errors[m.id]='캐시 저장 실패: '+String(e);}
 }
}
function stopModule(id){
 const callbacks=stops.get(id);
 if(!callbacks)return;
 stops.delete(id);
 for(const stop of callbacks.reverse())try{stop();}catch(e){errors[id]='종료 실패: '+String(e);}
 running.delete(id);delete active[id];
}
let reconcileQueue=Promise.resolve();
function reconcileLive(){
 reconcileQueue=reconcileQueue.catch(()=>{}).then(async()=>{
  for(const entry of manifest.modules){
   if(!LIVE.has(entry.id))continue;
   if(cfg.enabled[entry.id]&&!running.has(entry.id))await loadSafely(entry);
   if(!cfg.enabled[entry.id]&&running.has(entry.id))stopModule(entry.id);
  }
 });
 return reconcileQueue;
}
// A slow manifest request must not hold every module behind the network.
let startTimer;
try{await Promise.race([refresh(),new Promise(resolve=>{startTimer=setTimeout(resolve,750);})]);}
finally{clearTimeout(startTimer);}
for(const m of manifest.modules)if(cfg.enabled[m.id])void loadSafely(m);
// GM storage is shared between host and chat frame. No page message can
// modify settings. Only reconcile when a saved preference actually changes.
let lastLive=JSON.stringify([...LIVE].map(id=>!!cfg.enabled[id])),readingLive=false;
setInterval(async()=>{
 if(readingLive)return;readingLive=true;
 try{
  const stored=await get('config',null);
  if(!stored?.enabled)return;
  const next=JSON.stringify([...LIVE].map(id=>!!stored.enabled[id]));
  if(next===lastLive)return;
  lastLive=next;
  for(const id of LIVE)cfg.enabled[id]=!!stored.enabled[id];
  await reconcileLive();
  if(TOP&&typeof render==='function'&&document.getElementById('zeta-studio-beta-controls'))render();
 }catch(e){console.warn('[ZETA Studio] live sync',e);}finally{readingLive=false;}
},750);
if(!TOP)return;
const panelHost=document.createElement('div');panelHost.id='zeta-studio-beta-controls';panelHost.style.cssText='all:initial!important;position:fixed!important;z-index:2147483647!important;right:12px!important;bottom:12px!important;';
const sh=panelHost.attachShadow({mode:'open'});document.documentElement.append(panelHost);
sh.innerHTML='<style>:host{font:13px/1.5 system-ui,sans-serif;color:#30343a}*{box-sizing:border-box}button,select{font:inherit;border:0;border-radius:8px;padding:8px;background:#f0f1f3;color:#30343a;cursor:pointer}#panel{position:fixed;right:12px;bottom:12px;width:min(370px,calc(100vw - 24px));max-height:75vh;overflow:auto;background:#fff;border:1px solid #e2e4e7;border-radius:14px;box-shadow:0 12px 32px #0002;padding:14px}#panel[hidden],button[hidden]{display:none}header,.row{display:flex;align-items:center;justify-content:space-between;gap:8px}.row{padding:10px 0;border-bottom:1px solid #eee}small{display:block;color:#81858b;font-size:11px;overflow-wrap:anywhere}h3{font-size:14px;margin:0}#status{padding:8px 0}</style><button id="open">제타 스튜디오</button><section id="panel" hidden><header><h3>제타 스튜디오 · 모듈</h3><button id="close">×</button></header><small>Beta · 개별 스크립트는 끄고 사용하세요. 즉시 전환 표시가 있는 기능은 새로고침 없이 적용됩니다. 나머지는 새로고침 후 적용됩니다.</small><div id="modules"></div><div class="row"><label for="auto">자동 업데이트</label><input type="checkbox" id="auto"></div><div class="row"><label for="interval">확인 주기</label><select id="interval"><option value="3600000">1시간</option><option value="86400000">하루</option></select></div><div class="row"><button id="check">업데이트 확인</button><button id="reload">새로고침</button></div><small id="status"></small></section>';
const $=id=>sh.getElementById(id), say=t=>$('status').textContent=t;
const save=async(id)=>{try{
 await put('config',cfg);
 if(LIVE.has(id)){lastLive=JSON.stringify([...LIVE].map(k=>!!cfg.enabled[k]));await reconcileLive();render();say(errors[id]||'즉시 전환 설정 적용 · 채팅 화면 동기화 중');}
 else say(id?'설정 저장됨 · 새로고침 후 적용':'설정 저장됨');
 }catch(e){say('저장 실패: '+e);}};
function render(){
 const container=$('modules');container.replaceChildren();
 for(const m of manifest.modules){const r=document.createElement('div');r.className='row';const label=document.createElement('div'),title=document.createElement('div'),meta=document.createElement('small'),check=document.createElement('input');title.textContent=known[m.id].name+(LIVE.has(m.id)?' · 즉시 전환':'');meta.textContent=(m.id==='rooms'?(isIOS?'iOS · ':'PC/Android · '):'')+'배포 '+deviceModule(m).version+(active[m.id]?(m.id==='rooms'?' · 실행 확인 ':' · 실행 요청 ')+active[m.id]:'')+(starting.has(m.id)&&!active[m.id]?' · 실행 준비 중':'')+(errors[m.id]?' · '+errors[m.id]:'');label.append(title,meta);check.type='checkbox';check.checked=!!cfg.enabled[m.id];check.disabled=m.id==='theme';check.setAttribute('aria-label',known[m.id].name);check.onchange=()=>{cfg.enabled[m.id]=check.checked;check.disabled=true;void save(m.id).finally(()=>{check.disabled=m.id==='theme';});};r.append(label,check);container.append(r);}
 $('auto').checked=cfg.auto;$('interval').value=String(cfg.interval);
 say(errors.manifest||errors.storage||('배포 '+manifest.release+' · 즉시 전환 3개'));
}
function open(){render();$('panel').hidden=false;}
$('open').onclick=open;$('close').onclick=()=>{$('panel').hidden=true;};$('auto').onchange=()=>{cfg.auto=$('auto').checked;void save();};$('interval').onchange=()=>{cfg.interval=Number($('interval').value);void save();};$('reload').onclick=()=>location.reload();
$('check').onclick=async()=>{const b=$('check');b.disabled=true;try{await refresh(true);render();}finally{b.disabled=false;}};
const STUDIO_MENU_ID='zeta-studio-menu';
const cleanMenuText=el=>String(el?.textContent||'').replace(/\s+/g,' ').trim();
function findStudioMenu(){
 const nativeGroup=document.querySelector('[data-testid="scene-menu-scene"]');
 const sidebar=nativeGroup||document.querySelector('[data-sentry-component="ChatSidebar"],[role="dialog"][aria-label="Chat menu"]');
 if(!sidebar)return null;
 const buttons=Array.from(sidebar.querySelectorAll('button')).filter(b=>b.id!==STUDIO_MENU_ID&&!b.id.startsWith('zeta-'));
 const anchor=buttons.find(b=>cleanMenuText(b)==='대화 캡처')||buttons.find(b=>cleanMenuText(b)==='대화 삭제')||buttons.find(b=>cleanMenuText(b)==='책갈피 목록');
 if(!anchor)return null;
 const last=buttons.filter(b=>/^(상태창|선택지)(?:\s|$)/.test(cleanMenuText(b))).pop();
 // v2: append to the last regular group, before the native leave-room footer.
 const group=nativeGroup||last?.parentElement||anchor.parentElement;
 return group?{group,anchor}:null;
}
function attach(){
 const theme=document.getElementById('zeta-theme-studio')?.shadowRoot;
 theme?.getElementById('zeta-studio-modules')?.remove();
 const inRoom=/^\/[^/]+\/rooms\/[^/]+\/?$/.test(location.pathname);
 $('open').hidden=inRoom;
 const menu=inRoom?findStudioMenu():null;
 let row=document.getElementById(STUDIO_MENU_ID);
 if(!menu){row?.remove();return;}
 if(!row){
  row=document.createElement('button');row.id=STUDIO_MENU_ID;row.type='button';
  const label=document.createElement('span');label.textContent='제타 스튜디오';row.appendChild(label);
  row.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();open();},true);
 }
 const cls=String(menu.anchor.className||'').split(/\s+/).filter(k=>k&&!['kt-sidebar-danger','zcs-menu-row','zrm-chat-rename'].includes(k)).join(' ');
 if(row.className!==cls)row.className=cls;
 const nativeLabel=Array.from(menu.anchor.querySelectorAll('span')).find(el=>cleanMenuText(el)===cleanMenuText(menu.anchor));
 const labelClass=nativeLabel?.className||'min-w-0 truncate body2 font-medium text-gray-200';
 if(row.firstElementChild.className!==labelClass)row.firstElementChild.className=labelClass;
 if(row.parentElement!==menu.group||menu.group.lastElementChild!==row)menu.group.appendChild(row);
}
attach();let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;attach();});}).observe(document.documentElement,{childList:true,subtree:true});
})();
