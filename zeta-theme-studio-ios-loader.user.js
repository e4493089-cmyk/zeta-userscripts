// ==UserScript==
// @name         ZETA Theme Studio · iOS 로더
// @namespace    zeta-theme-studio-ios-loader
// @version      1.0.4
// @description  iOS Userscripts / Stay 호환용 로더. 기존 Theme Studio와 동시에 사용하지 마세요.
// @match        https://zeta-ai.io/*
// @match        https://www.zeta-ai.io/*
// @match        https://frame.pingpong.ai/*
// @run-at       document-idle
// @inject-into  content
// @grant        GM.xmlHttpRequest
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-theme-studio-ios-loader.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-theme-studio-ios-loader.user.js
// ==/UserScript==

(async function () {
  'use strict';
  if (location.hostname === 'frame.pingpong.ai' && (window === top || !/^\/v\d+\/(?:index\.html)?\/?$/.test(location.pathname))) return;
  if (location.hostname !== 'frame.pingpong.ai' && window !== top) return;
  if (window.__zetaThemeStudioV1 || document.documentElement.hasAttribute('data-zts-theme-runtime')) return;
  const url = 'https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-theme-studio.user.js';
  const details = {method:'GET',url:url+'?runtime='+Date.now(),responseType:'text',timeout:20000};
  function request(api) {
    return new Promise((resolve,reject)=>{
      let done=false;
      const watchdog=setTimeout(()=>finish(reject,new Error('요청 시간 초과')),25000);
      const finish=(fn,value)=>{if(done)return;done=true;clearTimeout(watchdog);fn(value);};
      const opts={...details,onload:r=>finish(resolve,r),onerror:e=>finish(reject,e),ontimeout:()=>finish(reject,new Error('시간 초과')),onabort:()=>finish(reject,new Error('요청 중단'))};
      try {const result=api(opts);if(result&&typeof result.then==='function')result.then(r=>finish(resolve,r),e=>finish(reject,e));}
      catch(e){finish(reject,e);}
    });
  }
  const CACHE_KEY='last-working-source';
  function validSource(source){return typeof source==='string'&&source.startsWith('// ==UserScript==')&&source.includes('@namespace    zeta-theme-studio')&&source.includes('__zetaThemeStudioV1');}
  async function cachedSource(value){
    const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('zts-ios-runtime-cache',1);r.onupgradeneeded=()=>r.result.createObjectStore('runtime');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    try{return await new Promise((resolve,reject)=>{const tx=db.transaction('runtime',value===undefined?'readonly':'readwrite'),store=tx.objectStore('runtime');let result;const r=value===undefined?store.get(CACHE_KEY):store.put(value,CACHE_KEY);r.onsuccess=()=>{result=r.result;};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}
  }
  function rememberWhenReady(source,attempt=0){
    if(window.__zetaThemeStudioV1&&document.getElementById('zts-chat-style')){cachedSource(source).catch(()=>{});return;}
    if(attempt<60)setTimeout(()=>rememberWhenReady(source,attempt+1),500);
  }
  try {
    async function download(){
    if(typeof GM_xmlhttpRequest==='function')return await request(opts=>GM_xmlhttpRequest(opts));
    else if(typeof GM!=='undefined'&&typeof GM.xmlHttpRequest==='function')return await request(opts=>GM.xmlHttpRequest(opts));
    else {const r=await fetch(details.url,{cache:'no-store',credentials:'omit'});return {status:r.status,responseText:await r.text()};}
    }
    let source,usingCache=false;
    try{
      let response;
      try{response=await download();if(Number(response?.status)<200||Number(response?.status)>=300)throw Error('HTTP');}catch(_){await new Promise(r=>setTimeout(r,600));response=await download();}
      source=response.responseText||response.response;
      if(Number(response.status)<200||Number(response.status)>=300||!Number(response.status)||!validSource(source))throw Error('테마 코드 응답 확인 실패');
      new Function(source);
    }catch(downloadError){
      source=await cachedSource().catch(()=>null);if(!validSource(source))throw downloadError;
      usingCache=true;
    }
    if(window.__zetaThemeStudioV1||document.documentElement.hasAttribute('data-zts-theme-runtime'))return;
    new Function(source+'\n//# sourceURL='+url)();
    if(!usingCache)rememberWhenReady(source);
    else console.info('[ZETA Theme Studio iOS] 마지막 정상 코드를 사용합니다.');

  } catch(error) {
    console.error('[ZETA Theme Studio iOS]',error);
    if(!document.getElementById('zts-ios-loader-error')){
      const el=document.createElement('div');el.id='zts-ios-loader-error';el.textContent='테마 스튜디오 로드 실패 · Userscripts 권한과 네트워크를 확인해 주세요.';
      el.style.cssText='position:fixed;bottom:70px;left:12px;right:12px;z-index:2147483647;padding:12px;border-radius:10px;background:#333;color:#fff;font:13px system-ui;';document.body?.appendChild(el);
      setTimeout(()=>el.remove(),10000);
    }
  }
})();
