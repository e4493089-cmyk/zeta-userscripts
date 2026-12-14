// ==UserScript==
// @name         캡처 이름 가리기 · iOS 로더
// @namespace    zeta-capture-user-mask-loader-ios
// @version      1.0.2
// @description  최신 본체 자동 로더. 구형·신형 GM 통신 지원. 기존 일반판과 동시에 실행하지 마세요.
// @match        https://zeta-ai.io/*
// @match        https://frame.pingpong.ai/v*/index.html
// @run-at       document-idle
// @inject-into  content
// @grant        GM.xmlHttpRequest
// @grant        GM_xmlhttpRequest
// @connect      raw.githubusercontent.com
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-capture-user-mask-ios-loader.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-capture-user-mask-ios-loader.user.js
// ==/UserScript==

(async function(){
'use strict';
const frame=location.origin==='https://frame.pingpong.ai';
if(frame?(window===top||!/^\/v\d+\/index\.html$/.test(location.pathname)):window!==top||location.origin!=='https://zeta-ai.io')return;
const root=document.documentElement,marker='data-zeta-capture-user-mask-ios-loader';
if(!root||root.hasAttribute(marker))return;
root.setAttribute(marker,'loading');
const url="https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-capture-user-mask.user.js",ns="zeta-capture-user-mask";
const request=()=>new Promise((resolve,reject)=>{
 const api=typeof GM_xmlhttpRequest==='function'?x=>GM_xmlhttpRequest(x):typeof GM!=='undefined'&&typeof GM.xmlHttpRequest==='function'?x=>GM.xmlHttpRequest(x):null;
 if(!api){reject(Error('GM 요청 API 없음'));return;}
 let done=false;const finish=(fn,v)=>{if(done)return;done=true;clearTimeout(timer);fn(v);};
 const timer=setTimeout(()=>finish(reject,Error('다운로드 시간 초과')),25000);
 const loaded=r=>{const s=r?.responseText||r?.response;if(Number(r?.status)>=200&&Number(r?.status)<300&&typeof s==='string')finish(resolve,s);else finish(reject,Error('HTTP '+r?.status));};
 try{const p=api({method:'GET',url:url+'?runtime='+Date.now(),responseType:'text',timeout:20000,onload:loaded,onerror:()=>finish(reject,Error('네트워크 오류')),ontimeout:()=>finish(reject,Error('시간 초과')),onabort:()=>finish(reject,Error('요청 중단'))});if(p&&typeof p.then==='function')p.then(r=>{if(r&&typeof r.status!=="undefined")loaded(r);},e=>finish(reject,e));}catch(e){finish(reject,e);}
});
try{
 let code;try{code=await request();}catch(_){await new Promise(r=>setTimeout(r,600));code=await request();}
 const end=code.indexOf('// ==/UserScript==');const head=end<0?'':code.slice(0,end);
 const line=head.split('\n').find(x=>x.trim().startsWith('// @namespace '));const namespace=line?.trim().slice('// @namespace '.length).trim();
 if(!code.startsWith('// ==UserScript==')||namespace!==ns||code.length>1000000)throw Error('본체 확인 실패');
 const run=new Function(code+'\n//# sourceURL='+url);
 run();root.setAttribute(marker,'ready');
}catch(e){root.removeAttribute(marker);console.error('[캡처 이름 가리기 iOS 로더]',e);const el=document.createElement('div');el.textContent='캡처 이름 가리기 로드 실패 · Userscripts 권한을 확인하거나 원본 설치를 이용하세요.';el.style.cssText='position:fixed;bottom:70px;left:12px;right:12px;z-index:2147483647;padding:12px;background:#333;color:#fff;border-radius:10px;font:13px system-ui';document.body?.appendChild(el);setTimeout(()=>el.remove(),10000);}
})();
