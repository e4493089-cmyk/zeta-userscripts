// ==UserScript==
// @name         Zeta Full Chat Export
// @namespace    zeta-personal-tools
// @version      0.3.28
// @description  Zeta 대화 전체 또는 책갈피 사이 구간을 Markdown/TXT로 저장합니다.
// @match        https://zeta-ai.io/*
// @match        https://frame.pingpong.ai/v*/index.html
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-full-chat-export.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-full-chat-export.user.js
// @run-at       document-start
// @grant        none
// ==/UserScript==

(async () => {
  'use strict';

  function isVersionedSceneUrl(raw) {
    try { const u = new URL(raw, location.href); return u.origin === 'https://frame.pingpong.ai' && /^\/v\d+\/index\.html$/.test(u.pathname); } catch (_) { return false; }
  }


  function offerDownload(name, content, type) {
    document.getElementById('zfce-download-ready')?.dispatchEvent(new Event('zfce-close'));
    const url = URL.createObjectURL(new Blob([content], { type }));
    const previousFocus = document.activeElement;
    const make = (tag, css, text) => {
      const node = document.createElement(tag);
      node.style.cssText = 'box-sizing:border-box!important;' + css.split(';').filter(Boolean).map(rule => rule + '!important').join(';');
      if (text) node.textContent = text;
      return node;
    };
    const panel = make('div', 'position:fixed;inset:0;z-index:2147483647;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:20px');
    panel.id = 'zfce-download-ready';
    const card = make('div', 'width:100%;max-width:360px;max-height:calc(100dvh - 40px);overflow:auto;padding:24px;border:1px solid var(--kt-line,#e7e7e7);border-radius:16px;background:var(--kt-white,#fff);color:var(--kt-text,#191919);box-shadow:0 12px 40px #0003;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;text-align:left');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'zfce-download-title');
    const title = make('h2', 'margin:0;font:700 17px/1.4 inherit;color:inherit', '대화 내보내기');
    title.style.setProperty('font', '700 17px/1.4 sans-serif', 'important');
    title.id = 'zfce-download-title';
    const note = make('p', 'margin:8px 0 18px;font-size:13px;line-height:1.5;color:var(--kt-sub,#666)', '파일이 준비됐어요. 아래 버튼을 눌러 저장해 주세요.');
    note.setAttribute('aria-live', 'polite');
    const file = make('div', 'padding:14px 16px;margin:0 0 22px;border:1px solid var(--kt-line,#e7e7e7);border-radius:10px;background:var(--kt-soft,#f5f5f5)');
    const label = make('div', 'margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:.4px;color:var(--kt-sub,#666)', /\.txt$/i.test(name) ? 'TXT 파일' : 'MARKDOWN 파일');
    const description = make('p', 'margin:0;font-size:12px;line-height:1.6;color:var(--kt-text,#191919);overflow-wrap:anywhere', name);
    file.append(label, description);
    const actions = make('div', 'display:grid;grid-template-columns:1fr 1.6fr;gap:8px');
    const buttonCss = 'display:flex;align-items:center;justify-content:center;min-height:44px;margin:0;padding:11px 14px;border:0;border-radius:9px;font:600 14px/1.4 sans-serif;text-decoration:none;cursor:pointer';
    const close = make('button', buttonCss + ';background:var(--kt-soft2,#efefef);color:var(--kt-text,#191919)', '닫기');
    close.type = 'button';
    const link = make('a', buttonCss + ';background:var(--kt-yellow,#fee500);color:var(--kt-user-dialogue,#191919)', '파일 저장');
    link.href = url;
    link.download = name;
    link.addEventListener('click', () => {
      note.textContent = '다운로드 목록을 확인해 주세요. 다시 저장할 수도 있어요.';
    });
    let closed = false;
    const dismiss = () => {
      if (closed) return;
      closed = true;
      panel.remove();
      if (previousFocus?.isConnected) previousFocus.focus();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    };
    close.addEventListener('click', dismiss);
    panel.addEventListener('zfce-close', dismiss);
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') { event.preventDefault(); dismiss(); }
      if (event.key === 'Tab') {
        event.preventDefault();
        (document.activeElement === close ? link : close).focus();
      }
    });
    actions.append(close, link);
    card.append(title, note, file, actions);
    panel.appendChild(card);
    document.body.appendChild(panel);
    link.focus();
  }

  if (location.origin === 'https://zeta-ai.io' && window === window.top) {
    window.addEventListener('message', event => {
      if (event.origin !== 'https://frame.pingpong.ai' || event.data?.type !== 'zfce-download-file') return;
      const frame = [...document.querySelectorAll('iframe')].find(node =>
        node.contentWindow === event.source && isVersionedSceneUrl(node.src));
      const port = event.ports[0];
      const data = event.data;
      if (!frame || !port || !data.roomId || data.roomId !== currentRoomId() || typeof data.content !== 'string' ||
          !remoteJob || remoteJob.frame !== frame || remoteJob.id !== data.jobId || remoteJob.roomId !== data.roomId ||
          typeof data.name !== 'string' || !/\.(txt|md)$/.test(data.name) ||
          !['text/plain;charset=utf-8', 'text/markdown;charset=utf-8'].includes(data.mime)) return;
      try {
        offerDownload(data.name, data.content, data.mime);
        port.postMessage({ ok: true });
      } catch (error) {
        port.postMessage({ ok: false, error: String(error.message || error) });
      } finally { port.close(); }
    });
  }

  const inChatFrame = location.origin === 'https://frame.pingpong.ai';
  let frameRoomId = '';
  const contextChannel = 'zfce-room-context';
  if (inChatFrame && !/^\/v\d+\/index\.html$/.test(location.pathname)) return;
  if (inChatFrame) {
    if (new URLSearchParams(location.hash.slice(1)).get('host') !== 'https://zeta-ai.io' || window.parent === window) return;
  }
  const uiChannel = 'zfce-parent-ui-v1';
  const hostOrigin = 'https://zeta-ai.io', frameOrigin = 'https://frame.pingpong.ai';
  let remoteJob = null, workerJob = null, lastWorkerState = '';
  const workerStates = new Map();
  function sceneFrames() {
    return [...document.querySelectorAll('iframe')].filter(f=>f.contentWindow&&isVersionedSceneUrl(f.src));
  }
  function frameVisible(f) {
    const r=f.getBoundingClientRect();
    return f.isConnected&&r.width>0&&r.height>0&&!f.closest('[hidden],[inert],[aria-hidden="true"]')&&getComputedStyle(f).visibility!=='hidden';
  }
  function sendContext(f) {
    if(f?.contentWindow)f.contentWindow.postMessage({type:contextChannel,roomId:currentRoomId()},frameOrigin);
  }
  function postWorker(kind,extra={}) {
    window.parent.postMessage({type:uiChannel,kind,roomId:currentRoomId(),...extra},hostOrigin);
  }
  function publishWorkerState(force=false) {
    if(!inChatFrame)return;
    const ready=!!currentRoomId()&&visibleChatPage();
    const key=JSON.stringify([currentRoomId(),ready]);
    if(!force&&key===lastWorkerState)return;
    lastWorkerState=key;
    postWorker('state',{ready,position:buttonPosition});
  }
  function activeWorker() {
    const roomId=currentRoomId();
    return sceneFrames().find(f=>frameVisible(f)&&workerStates.get(f)?.roomId===roomId&&workerStates.get(f)?.ready)||null;
  }
  function cancelRemoteJob() {
    const job=remoteJob;
    if(!job)return;
    job.frame.contentWindow?.postMessage({type:uiChannel,kind:'cancel',roomId:job.roomId,jobId:job.id},frameOrigin);
    clearTimeout(job.timer);remoteJob=null;
    const panel=document.getElementById(PANEL_ID);if(panel)panel.hidden=true;
  }
  function armRemoteJob(job) {
    clearTimeout(job.timer);
    job.timer=setTimeout(()=>{
      if(remoteJob!==job)return;
      cancelRemoteJob();
      alert('대화 수집 연결이 끊겼어요. 새로고침한 뒤 다시 시도해 주세요.');
    },90000);
  }
  function startExport(format,range=null) {
    if(running||remoteJob)return;
    const frame=activeWorker();
    if(!frame){
      if(visibleChatPage())return range?exportBookmarkRange(format,range):exportAll(format);
      alert('대화 화면 연결을 확인해 주세요.');return;
    }
    const roomId=currentRoomId(),id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    const job={frame,roomId,id,timer:0};remoteJob=job;
    const panel=document.getElementById(PANEL_ID);if(panel)panel.hidden=false;
    updatePanel('준비 중…','대화 화면에 연결하는 중');
    armRemoteJob(job);
    frame.contentWindow.postMessage({type:uiChannel,kind:'start',roomId,jobId:id,format,range},frameOrigin);
  }
  function validRange(range) {
    if(range===null)return true;
    if(!range||typeof range!=='object')return false;
    return [range.start,range.end].every(p=>p&&typeof p.id==='string'&&p.id.length<=256&&
      (['chat-start','chat-end'].includes(p.special)||typeof p.messageId==='string'&&/^MESSAGE-\d+-[A-Za-z0-9_-]+$/.test(p.messageId)));
  }
  function installWorkerBridge() {
    window.addEventListener('message',async event=>{
      const m=event.data;
      if(event.source!==window.parent||event.origin!==hostOrigin||!m)return;
      if(m.type===contextChannel){
        const next=typeof m.roomId==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(m.roomId)?m.roomId:'';
        if(next!==frameRoomId){if(workerJob)cancelled=true;frameRoomId=next;}
        publishWorkerState(true);return;
      }
      if(m.type!==uiChannel||typeof m.jobId!=='string'||m.jobId.length>100)return;
      if(m.kind==='cancel'){if(workerJob?.id===m.jobId&&workerJob.roomId===m.roomId){workerJob.cancelled=true;cancelled=true;}return;}
      if(m.roomId!==currentRoomId()||!m.roomId)return;
      if(m.kind!=='start'||!['text','markdown'].includes(m.format)||!validRange(m.range))return;
      if(workerJob||running){postWorker('done',{jobId:m.jobId,error:'이미 대화를 수집하고 있어요.'});return;}
      const job={id:m.jobId,roomId:m.roomId,cancelled:false};workerJob=job;
      try{
        updatePanel('준비 중…');
        if(m.range)await exportBookmarkRange(m.format,m.range);
        else await exportAll(m.format);
      }catch(error){postWorker('done',{roomId:job.roomId,jobId:job.id,error:String(error?.message||error).slice(0,500)});}
      finally{postWorker('done',{roomId:job.roomId,jobId:job.id});workerJob=null;}
    });
    window.parent.postMessage({type:contextChannel},hostOrigin);
  }
  function installHostBridge(sync) {
    window.addEventListener('message',event=>{
      const m=event.data;
      if(event.origin!==frameOrigin||!m||![contextChannel,uiChannel].includes(m.type))return;
      const frame=sceneFrames().find(f=>f.contentWindow===event.source);if(!frame)return;
      if(m.type===contextChannel){sendContext(frame);return;}
      if(m.roomId!==currentRoomId()||!m.roomId)return;
      if(m.kind==='state'){
        workerStates.set(frame,{roomId:m.roomId,ready:m.ready===true});
        if(!buttonPosition&&m.position&&Number.isFinite(m.position.x)&&Number.isFinite(m.position.y)&&m.position.x>=0&&m.position.x<=1&&m.position.y>=0&&m.position.y<=1){
          buttonPosition={x:m.position.x,y:m.position.y};
          try{localStorage.setItem(BUTTON_POSITION_KEY,JSON.stringify(buttonPosition));}catch(_){}
          const button=document.getElementById(BUTTON_ID);if(button)restoreExportButton(button);
        }
        sync();return;
      }
      const job=remoteJob;
      if(!job||job.frame!==frame||job.id!==m.jobId||job.roomId!==m.roomId)return;
      if(m.kind==='progress'){
        armRemoteJob(job);updatePanel(String(m.status||'').slice(0,100),String(m.detail||'').slice(0,500));
      }else if(m.kind==='done'){
        clearTimeout(job.timer);remoteJob=null;
        const panel=document.getElementById(PANEL_ID);if(panel)panel.hidden=true;
        if(m.error)alert(String(m.error).slice(0,500));
      }
    });
    document.addEventListener('load',event=>{
      if(event.target instanceof HTMLIFrameElement&&isVersionedSceneUrl(event.target.src)){
        if(remoteJob?.frame===event.target)cancelRemoteJob();
        workerStates.delete(event.target);sendContext(event.target);sync();
      }
    },true);
    for(const frame of sceneFrames())sendContext(frame);
  }


  // Use the authenticated request function already supplied to Zeta's scene host.
  // Tokens stay in the parent page; the child can request only this room's read APIs.
  function findSceneRequest(roomId) {
    for (const frame of [...document.querySelectorAll('iframe')].filter(frame => isVersionedSceneUrl(frame.src))) {
      for (let node = frame; node; node = node.parentElement) {
        const key = Object.keys(node).find(key => key.startsWith('__reactFiber$'));
        for (let fiber = key && node[key], depth = 0; fiber && depth < 80; fiber = fiber.return, depth++) {
          const props = fiber.memoizedProps;
          if (props?.roomId === roomId && typeof props.request === 'function' && typeof props.src === 'string' && props.src.startsWith('https://frame.pingpong.ai/')) return props.request;
        }
      }
    }
    throw new Error('제타 API 연결을 찾지 못했어요. 채팅방을 새로고침한 뒤 다시 시도해 주세요.');
  }

  async function requestRoomApi(roomId, resource, cursor = '') {
    if (!['bookmarks', 'messages'].includes(resource) || !/^[A-Za-z0-9_-]{1,100}$/.test(roomId)) throw new Error('잘못된 내보내기 요청이에요.');
    const query = new URLSearchParams({limit:'50'});
    if (cursor) query.set('cursor',cursor);
    const controller = new AbortController();
    let timeout;
    const deadline = new Promise((_,reject)=>{timeout=setTimeout(()=>{reject(new Error('제타 API 조회 시간 초과 (20초)'));controller.abort();},20000);});
    try {
      const request = findSceneRequest(roomId);
      const response = await Promise.race([request({path:'/v1/rooms/'+roomId+'/'+resource+'?'+query,method:'GET',headers:{Accept:'application/json'}},{signal:controller.signal,redirect:'error'}),deadline]);
      if (!response.ok) throw new Error('제타 '+resource+' API 응답 오류 ('+response.status+').');
      return await Promise.race([response.json(),deadline]);
    } finally { clearTimeout(timeout); }
  }

  if (!inChatFrame && window === top && location.origin === 'https://zeta-ai.io') {
    window.addEventListener('message', async event => {
      if (event.origin !== 'https://frame.pingpong.ai' || event.data?.type !== 'zfce-read-api') return;
      const port = event.ports[0];
      const frame = [...document.querySelectorAll('iframe')].find(el => el.contentWindow === event.source && isVersionedSceneUrl(el.src));
      const roomId = currentRoomId();
      const {resource,cursor} = event.data;
      if (!port || !frame || event.data.roomId !== roomId || !roomId || !['bookmarks','messages'].includes(resource) || typeof cursor !== 'string' || cursor.length > 2048) { port?.close(); return; }
      try {
        const data = await requestRoomApi(roomId,resource,cursor);
        if (currentRoomId() !== roomId) throw new Error('대화방이 바뀌어 내보내기를 중단했어요.');
        port.postMessage({ok:true,data});
      } catch(error) { port.postMessage({ok:false,error:error.message || 'API 요청 실패'}); }
      finally { port.close(); }
    });
  }

  async function readRoomApi(resource, cursor = '') {
    const roomId = currentRoomId();
    if (!roomId) throw new Error('대화방 정보를 기다리고 있어요. 잠시 후 다시 눌러 주세요.');
    if (!inChatFrame) return requestRoomApi(roomId,resource,cursor);
    return new Promise((resolve,reject) => {
      const channel = new MessageChannel();
      const timer = setTimeout(()=>{channel.port1.close();reject(new Error('제타 API 연결 응답이 없어요. 새로고침 후 다시 시도해 주세요.'));},25000);
      channel.port1.onmessage = event => {
        clearTimeout(timer);channel.port1.close();
        if (event.data?.ok) resolve(event.data.data); else reject(new Error(event.data?.error || 'API 요청 실패'));
      };
      parent.postMessage({type:'zfce-read-api',roomId,resource,cursor},'https://zeta-ai.io',[channel.port2]);
    });
  }

  function apiMessageId(value) {
    const id = String(value || '').replace(/^message-/, '');
    if (!/^MESSAGE-\d+-[A-Za-z0-9_-]+$/.test(id)) throw new Error('지원하지 않는 메시지 ID 형식이에요.');
    return id;
  }

  function apiMessageNumber(value) { return BigInt(apiMessageId(value).split('-')[1]); }

  async function loadApiBookmarks() {
    const requestedRoom=currentRoomId();
    const found = new Map(), seen = new Set(); let cursor = '';
    do {
      if(currentRoomId()!==requestedRoom)throw new Error('대화방이 바뀌었어요.');
      const data = await readRoomApi('bookmarks',cursor);
      if(currentRoomId()!==requestedRoom)throw new Error('대화방이 바뀌었어요.');
      if (!Array.isArray(data.items)) throw new Error('책갈피 API 응답 형식이 바뀌었어요.');
      for (const item of data.items) {
        const bookmark = item.bookmark, message = item.message;
        if (!bookmark?.id || !bookmark.messageId) throw new Error('책갈피의 메시지 위치가 없어요.');
        found.set(bookmark.id,{id:bookmark.id,messageId:apiMessageId(bookmark.messageId),
          date:bookmark.createdAt ? new Date(bookmark.createdAt).toLocaleDateString('ko-KR') : '',
          preview:bookmark.title || cleanBookmarkChunks((message?.contents || []).map(part=>String(part.text || part.body || ''))).filter(Boolean).join(' ') || '책갈피'});
      }
      cursor = data.nextCursor || '';
      if (cursor && seen.has(cursor)) throw new Error('책갈피 목록의 다음 위치가 반복돼 중단했어요.');
      seen.add(cursor);
    } while(cursor);
    if (!found.size) throw new Error('저장된 책갈피가 없어요.');
    return [...found.values()];
  }

  // Bookmark API returns raw message text, including ZeroBook's hidden
  // instructions. Only strip complete internal blocks from exported copies.
  // Match across text parts of a single message, retaining their boundaries.
  function cleanBookmarkChunks(chunks) {
    const value=chunks.join('');
    if(!/ZETA_USER_OOC_V1|ZETA_LOCAL_MEMORY_|ZETA_MEMORY_CONTEXT_V2/.test(value))return chunks;
    const starts=[...value.matchAll(/\[ZETA_USER_OOC_V1\]|\[ZETA_MEMORY_CONTEXT_V2\]|(?:<!--[ \t]*|&lt;!--[ \t]*)?ZETA_LOCAL_MEMORY_V1\b/g)],ranges=[];
    for(let i=0;i<starts.length;i++){
      const m=starts[i],body=m.index+m[0].length,user=m[0]==='[ZETA_USER_OOC_V1]',legacy=m[0]==='[ZETA_MEMORY_CONTEXT_V2]';
      const end=user?/\[\/ZETA_USER_OOC_V1\]/g:legacy?/\[\/ZETA_MEMORY_CONTEXT_V2\]/g:/ZETA_LOCAL_MEMORY_END\b(?:[ \t]*(?:-->|--&gt;))?/g;
      end.lastIndex=body;const e=end.exec(value);
      if(!e||e.index+e[0].length-m.index>(user?5000:55000)||starts[i+1]&&starts[i+1].index<e.index)continue;
      let begin=m.index;
      if(value.slice(Math.max(0,begin-4),begin)==='\r\n\r\n')begin-=4;
      else if(value.slice(Math.max(0,begin-2),begin)==='\n\n')begin-=2;
      ranges.push([begin,e.index+e[0].length]);
    }
    if(!ranges.length)return chunks;
    let offset=0,index=0;
    return chunks.map(raw=>{
      const begin=offset,end=begin+raw.length;offset=end;
      while(index<ranges.length&&ranges[index][1]<=begin)index++;
      let cursor=begin,result='';
      for(let i=index;i<ranges.length&&ranges[i][0]<end;i++){
        const [a,b]=ranges[i];
        if(a>cursor)result+=raw.slice(cursor-begin,Math.min(a,end)-begin);
        cursor=Math.max(cursor,Math.min(b,end));if(cursor>=end)break;
      }
      return result+raw.slice(cursor-begin);
    });
  }
  function readApiMessage(message) {
    const id = 'message-' + apiMessageId(message.id);
    if (!Array.isArray(message.contents)) throw new Error('메시지 본문 형식을 확인하지 못했어요.');
    const role = String(message.sender?.type || '').toUpperCase() === 'USER' ? 'user' : 'assistant';
    const parts = [], images = [];
    const texts=message.contents.filter(content=>String(content.type||'').toUpperCase()==='TEXT');
    if(texts.some(content=>typeof content.text!=='string'))throw new Error('텍스트 메시지의 본문이 없어요.');
    const originals=texts.map(content=>content.text), cleaned=cleanBookmarkChunks(originals);
    let textIndex=0;
    for (const content of message.contents) {
      const type = String(content.type || '').toUpperCase();
      if (type === 'IMAGE' && content.url) {images.push({src:content.url});continue;}
      if (type === 'TEXT') {
        const index=textIndex++,text=cleaned[index];
        if(text!==originals[index]&&!text.trim())continue;
        const position = String(content.position).toUpperCase();
        const narrator = ['CENTER','NARRATOR'].includes(position);
        parts.push({type:narrator?'narration':'dialogue',role:narrator?'narrator':position==='RIGHT'?'user':position==='LEFT'?'assistant':role,speaker:content.speakerName || '',text});
      } else if(type === 'TOPIC') {
        parts.push({type:'narration',role:'narrator',text:[content.title,content.body].filter(Boolean).join('\n')});
      } else {
        // Preserve structured status/plugin content rather than silently omitting it.
        parts.push({type:'narration',role:'narrator',text:'['+(type || 'CONTENT')+']\n'+JSON.stringify(content,null,2)});
      }
    }
    return {id,role,speaker:parts.find(part=>part.speaker)?.speaker || '',parts,images};
  }

  async function collectApiRange(range, request = readRoomApi, progress = updatePanel, isCancelled = () => cancelled) {
    const ids = [range.start,range.end].filter(p=>!p.special).map(p=>apiMessageId(p.messageId));
    if (!ids.length) throw new Error('책갈피를 하나 이상 선택해 주세요.');
    ids.sort((a,b)=>apiMessageNumber(a)<apiMessageNumber(b)?-1:apiMessageNumber(a)>apiMessageNumber(b)?1:0);
    const toStart = range.start.special === 'chat-start';
    const toEnd = range.end.special === 'chat-end';
    const newest = toEnd ? null : ids[0], oldest = toStart ? null : ids[ids.length-1];
    let cursor = newest ? currentRoomId()+':'+newest : '';
    const seen = new Set(), found = new Map();
    for(let page=0;page<10000;page++) {
      if(isCancelled()) throw new DOMException('Cancelled','AbortError');
      const data = await request('messages',cursor);
      if(isCancelled()) throw new DOMException('Cancelled','AbortError');
      if (!Array.isArray(data.messages)) throw new Error('메시지 API 응답 형식이 바뀌었어요.');
      for(const message of data.messages) {
        const id = apiMessageId(message.id), num=apiMessageNumber(id);
        if ((!newest || num>=apiMessageNumber(newest)) && (!oldest || num<=apiMessageNumber(oldest))) found.set(id,message);
      }
      progress('책갈피 구간을 API로 가져오는 중…',found.size+'개 메시지 수집');
      const boundsFound=ids.every(id=>found.has(id));
      if(oldest && found.has(oldest)) {if(!boundsFound) throw new Error('선택한 책갈피 경계를 API에서 찾지 못했어요.');break;}
      if(!data.nextCursor) {if(!boundsFound)throw new Error('선택한 책갈피까지 도달하지 못했어요.');break;}
      if(seen.has(data.nextCursor) || data.nextCursor===cursor) throw new Error('메시지 페이지 위치가 반복돼 중단했어요.');
      seen.add(cursor);cursor=data.nextCursor;
      if(page===9999) throw new Error('구간이 너무 길어 중단했어요. 구간을 나눠 주세요.');
    }
    if(isCancelled()) throw new DOMException('Cancelled','AbortError');
    return [...found.values()].sort((a,b)=>apiMessageNumber(a.id)>apiMessageNumber(b.id)?-1:apiMessageNumber(a.id)<apiMessageNumber(b.id)?1:0).map(readApiMessage);
  }



  // Full export uses the same authenticated read API as bookmark ranges.
  async function collectApiAll(request=readRoomApi, progress=updatePanel, isCancelled=()=>cancelled, delay=wait) {
    const found=new Map(), seen=new Set();
    let cursor="", firstSignature=null;
    const started=Date.now();
    const check=()=>{if(isCancelled())throw new DOMException("Cancelled","AbortError");};
    const signature=rows=>JSON.stringify(rows.map(m=>[apiMessageId(m.id),m.candidateId||m.selectedCandidateId||"",m.contents]));
    const elapsed=()=>Math.floor((Date.now()-started)/1000)+"초 경과";
    async function readPage(position,page) {
      for(let attempt=0;;attempt++){
        check();
        try{
          const data=await request("messages",position);
          check();
          if(!Array.isArray(data?.messages))throw new Error("메시지 API 응답 형식이 바뀌었어요.");
          return data;
        }catch(e){
          check();
          const msg=String(e?.message||e);
          const permanent=/응답 형식|API 연결을 찾지 못|응답 오류 \((?:400|401|403|404)\)/.test(msg);
          if(permanent||attempt>=2)throw e;
          progress("대화 API 재시도 중…",page+"페이지 · "+found.size+"개 수집 · "+(attempt+1)+"/2회 · "+elapsed());
          await delay(1000*2**attempt);
        }
      }
    }
    try{
      for(let page=1;page<=10000;page++){
        const data=await readPage(cursor,page);
        const rows=data.messages;
        if(page===1)firstSignature=signature(rows);
        for(const m of rows){const key=apiMessageId(m.id);const item=readApiMessage(m);if(!found.has(key))found.set(key,item);}
        progress("전체 대화를 API로 가져오는 중…",page+"페이지 · "+found.size+"개 메시지 수집 · "+elapsed());
        const next=data.nextCursor||"";
        if(!next){
          check();
          if(page>1){
            progress("최신 대화 재확인 중…",found.size+"개 수집 · "+elapsed());
            const head=await readPage("",page+1);
            if(signature(head.messages)!==firstSignature)throw new Error("수집 중 최신 대화가 변경됐어요. 대화를 멈추고 다시 시도해 주세요.");
          }
          check();
          if(!found.size)throw new Error("내보낼 대화가 없어요.");
          return sortApiExportItems([...found.values()]);
        }
        if(typeof next!=="string"||next.length>2048||next===cursor||seen.has(next)||!rows.length)throw new Error("메시지 페이지 위치가 반복되거나 비어 있어 중단했어요.");
        seen.add(next);cursor=next;
      }
      throw new Error("수집 한도 초과");
    }catch(e){
      if(e?.name!=="AbortError"&&found.size)e.partialItems=sortApiExportItems([...found.values()]);
      throw e;
    }
  }
  function sortApiExportItems(items){
    return items.map(item=>({item,num:apiMessageNumber(item.id)})).sort((a,b)=>a.num>b.num?-1:a.num<b.num?1:0).map(x=>x.item);
  }

  function currentRoomId() {
    if (inChatFrame) return frameRoomId;
    const match = location.pathname.match(/\/rooms\/([^/?#]+)/i);
    return match ? match[1] : '';
  }

  if (window.top !== window.self && !inChatFrame) return;

  const APP = 'zeta-full-chat-export';
  const BUTTON_ID = APP + '-button';
  const MENU_ID = APP + '-menu';
  const PANEL_ID = APP + '-panel';
  const RANGE_ID = APP + '-range';
  const STYLE_ID = APP + '-style';
  const MESSAGE_BODY_SELECTOR = ':is([data-sentry-component="BodyView"], [role="log"] [data-index][data-key])';
  const MESSAGE_SELECTOR = MESSAGE_BODY_SELECTOR;
  const CHAT_SELECTOR = '[role="log"][aria-label="Chat messages"], .scene-web [role="log"], #zeta [role="log"], [role="log"]:has([data-index][data-key])';

  let running = false;
  let cancelled = false;
  let exportScope = null;
  function scopeValid(scope) {
    return !!scope && currentRoomId() === scope.roomId &&
      (!scope.log || (scope.log.isConnected && findChatLog() === scope.log));
  }
  function requireExportScope() {
    if (cancelled || !scopeValid(exportScope)) throw new DOMException('Cancelled', 'AbortError');
  }
  function beginExportScope(log = null) {
    const roomId = currentRoomId();
    if (!roomId) throw new Error('대화방 정보를 찾지 못했어요. 다시 시도해 주세요.');
    exportScope = {roomId, log, title:titleFromPage(), url:location.href};
  }

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const clean = value => String(value || '')
    .replace(/\u200b/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function safeFileName(value) {
    return clean(value || 'zeta-chat')
      .replace(/[\\/:*?"<>|]/g, '_')
      .replace(/\s+/g, ' ')
      .slice(0, 80) || 'zeta-chat';
  }

  function findChatLog() {
    const logs = Array.from(document.querySelectorAll(CHAT_SELECTOR));
    return logs.find(log => log.getBoundingClientRect().height > 0) || logs[0] || null;
  }

  function visibleChatPage() {
    const log = findChatLog();
    return !!(log && log.getBoundingClientRect().height > 0);
  }

  function roleOf(body) {
    if (body.querySelector('.swiper-slide')) return 'assistant';
    if (body.querySelector(':is([data-sentry-component="RightTextContent"], .message-context-menu-trigger.bg-bubble-user)')) return 'user';
    if (body.querySelector(':is([data-sentry-component="LeftTextContent"], .message-context-menu-trigger.self-start)')) return 'assistant';
    return 'narrator';
  }

  function speakerNameOf(body, role) {
    const selector = role === 'user'
      ? ':is([data-sentry-component="RightTextContent"], .message-context-menu-trigger.bg-bubble-user) .caption1'
      : ':is([data-sentry-component="LeftTextContent"], .message-context-menu-trigger.self-start) .caption1';
    return clean(body.querySelector(selector)?.innerText || '')
      .replace(/^@+/, '')
      .replace(/:+$/, '')
      .trim();
  }

  function pushPart(parts, type, text, role, speaker) {
    const value = clean(text);
    if (!value) return;

    const previous = parts[parts.length - 1];
    if (previous?.type === type && previous.role === role && previous.speaker === speaker) {
      previous.text = clean(previous.text + '\n\n' + value);
    } else {
      parts.push({ type, text: value, role, speaker });
    }
  }

  function extractParts(body) {
    const parts = [];
    const sections = body.querySelectorAll([
      ':is([data-sentry-component="NarratorBubble"], .message-context-menu-trigger.bg-gray-main)',
      ':is([data-sentry-component="LeftTextContent"], .message-context-menu-trigger.self-start)',
      ':is([data-sentry-component="RightTextContent"], .message-context-menu-trigger.bg-bubble-user)'
    ].join(','));

    sections.forEach(section => {
      if (section.closest(".swiper-slide") && !section.closest(".swiper-slide-active")) return;
      const forcedNarration = section.matches(':is([data-sentry-component="NarratorBubble"], .message-context-menu-trigger.bg-gray-main)');
      const sectionRole = forcedNarration
        ? 'narrator'
        : section.matches(':is([data-sentry-component="RightTextContent"], .message-context-menu-trigger.bg-bubble-user)')
          ? 'user'
          : 'assistant';
      const sectionSpeaker = sectionRole === 'narrator'
        ? ''
        : clean(section.querySelector('.caption1')?.innerText || '')
          .replace(/^@+/, '')
          .replace(/:+$/, '')
          .trim();
      const paragraphs = Array.from(section.querySelectorAll('.chat p'));

      if (paragraphs.length) {
        paragraphs.forEach(paragraph => {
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
          pushPart(parts, narration ? 'narration' : 'message', text, sectionRole, sectionSpeaker);
        });
        return;
      }

      const chats = Array.from(section.querySelectorAll('.chat'));
      let text = clean(chats.length
        ? chats.map(node => node.innerText || node.textContent || '').join('\n\n')
        : section.innerText || section.textContent || '');

      const label = clean(section.querySelector('.caption1')?.innerText || '');
      if (label && text.startsWith(label)) text = clean(text.slice(label.length));
      pushPart(parts, forcedNarration ? 'narration' : 'message', text, sectionRole, sectionSpeaker);
    });

    if (!parts.length) {
      const role = roleOf(body);
      const text = clean(body.innerText || body.textContent || '');
      pushPart(parts, 'message', text, role, speakerNameOf(body, role));
    }
    return parts;
  }

  function extractImages(body) {
    const ignored = [
      '/profile-image/',
      '/user-plot-chat-profile-image/',
      '/icon/',
      'zeta_watermark'
    ];

    return Array.from(body.querySelectorAll('img[src]'))
      .map(img => ({ src: img.currentSrc || img.src, alt: clean(img.alt) }))
      .filter(item => item.src && !ignored.some(token => item.src.includes(token)))
      .filter((item, index, all) => all.findIndex(x => x.src === item.src) === index);
  }

  function readMessage(body) {
    const role = roleOf(body);
    return {
      id: (body.id || body.dataset.key),
      role,
      speaker: speakerNameOf(body, role),
      parts: extractParts(body),
      images: extractImages(body)
    };
  }

  function isMessageMounted(id, root = document) {
    if (!id) return false;
    return Array.from(root.querySelectorAll(MESSAGE_SELECTOR))
      .some(body => (body.id || body.dataset.key) === id);
  }

  function messageNumber(id) {
    const match = String(id || '').match(/^message-MESSAGE-(\d+)-/);
    return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
  }

  function comparableText(value) {
    return clean(value)
      .replace(/^@[^:\n]{1,80}:\s*/, '')
      .replace(/[＊*`_~]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  async function loadBookmarks() { return loadApiBookmarks(); }

  function bookmarkIndex(items, bookmark) {
    const needle = comparableText(bookmark.preview);
    if (!needle) return -1;

    let bestIndex = -1;
    let bestScore = 0;
    items.forEach((item, index) => {
      const haystack = comparableText(item.parts.map(part => part.text).join(' '));
      if (!haystack) return;
      const score = haystack.includes(needle)
        ? needle.length + 10000
        : needle.includes(haystack)
          ? haystack.length + 5000
          : 0;
      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });
    return bestIndex;
  }

  function mergeOrder(existing, incoming) {
    const fresh = incoming.filter(Boolean);
    if (!existing.length) return fresh.slice();
    if (!fresh.length) return existing;

    const max = Math.min(existing.length, fresh.length);
    for (let size = max; size > 0; size -= 1) {
      const incomingSuffix = fresh.slice(fresh.length - size).join('\n');
      const existingPrefix = existing.slice(0, size).join('\n');
      if (incomingSuffix === existingPrefix) {
        return [...fresh.slice(0, fresh.length - size), ...existing];
      }
      const existingSuffix = existing.slice(existing.length - size).join('\n');
      const incomingPrefix = fresh.slice(0, size).join('\n');
      if (existingSuffix === incomingPrefix) {
        return [...existing, ...fresh.slice(size)];
      }
    }

    const firstShared = fresh.findIndex(id => existing.includes(id));
    if (firstShared >= 0) {
      const anchor = existing.indexOf(fresh[firstShared]);
      const before = fresh.slice(0, firstShared).filter(id => !existing.includes(id));
      const after = fresh.slice(firstShared + 1).filter(id => !existing.includes(id));
      return [
        ...existing.slice(0, anchor),
        ...before,
        ...existing.slice(anchor),
        ...after
      ];
    }

    return [...fresh, ...existing];
  }

  function capture(messages, order, root = document, log = findChatLog()) {
    if (exportScope) requireExportScope();
    // Only collect the live conversation log; never a cloned capture preview.
    const bodies = Array.from((log || root).querySelectorAll(MESSAGE_SELECTOR));

    /* Zeta 채팅은 column-reverse라 DOM 순서가 최신→과거다. 저장 순서는 과거→최신으로 맞춘다. */
    if (log && getComputedStyle(log).flexDirection.includes('reverse')) {
      bodies.reverse();
    }

    const ids = [];
    bodies.forEach(body => {
      if (!(body.id || body.dataset.key)) return;
      ids.push((body.id || body.dataset.key));
      messages.set((body.id || body.dataset.key), readMessage(body));
    });
    return mergeOrder(order, ids);
  }

  function messageDomSignature(root = document) {
    return Array.from(root.querySelectorAll(MESSAGE_BODY_SELECTOR)).map(body => {
      const text = clean(body.innerText || body.textContent || '');
      const images = Array.from(body.querySelectorAll('img[src]'))
        .map(image => image.currentSrc || image.src || '')
        .join('\u001f');
      return [(body.id || body.dataset.key), text, images].join('\u001f');
    }).join('\u001e');
  }

  function newestMessageId(messages, order = []) {
    const numbered = Array.from(messages.keys())
      .map(id => ({ id, number: messageNumber(id) }))
      .filter(item => Number.isFinite(item.number) && item.number < Number.MAX_SAFE_INTEGER)
      .sort((a, b) => a.number - b.number);
    return numbered[0]?.id || order[order.length - 1] || '';
  }

  function newestVisibleMessageReady(root = document) {
    const allBodies = Array.from(root.querySelectorAll(MESSAGE_BODY_SELECTOR));
    const bodies = allBodies.filter(body => body.matches(MESSAGE_SELECTOR));
    /* 마지막 메시지 placeholder가 아직 ID를 받지 못한 상태도 미완료로 본다. */
    if (!bodies.length || bodies.length !== allBodies.length) return false;

    const newest = bodies.sort((a, b) => messageNumber(a.id || a.dataset.key) - messageNumber(b.id || b.dataset.key))[0];
    const message = readMessage(newest);
    return message.parts.length > 0 || message.images.length > 0;
  }

  async function settleLatestEdge(messages, order, root = document, log = findChatLog()) {
    if (!log) return order;

    const reverse = (root.defaultView || window).getComputedStyle(log).flexDirection.includes('reverse');
    const startedAt = Date.now();
    const minimumWait = 1600;
    const maximumWait = 12000;
    const interval = 180;
    const requiredStablePasses = 6;
    let previousSignature = '';
    let stablePasses = 0;

    while (!cancelled && Date.now() - startedAt < maximumWait) {
      requireExportScope();
      /* 레이아웃 변화로 끝에서 밀려나지 않도록 매번 최신 경계를 다시 고정한다. */
      log.scrollTo({
        top: reverse ? 0 : log.scrollHeight,
        behavior: 'auto'
      });
      await wait(interval);
      const signature = messageDomSignature(root);
      if (signature !== previousSignature) order = capture(messages, order, root, log);
      const atBottom = reverse
        ? Math.abs(log.scrollTop) < 3
        : log.scrollTop + log.clientHeight >= log.scrollHeight - 3;
      const ready = newestVisibleMessageReady(root);
      stablePasses = atBottom && ready && signature === previousSignature
        ? stablePasses + 1
        : 0;
      previousSignature = signature;

      if (Date.now() - startedAt >= minimumWait && stablePasses >= requiredStablePasses) break;
    }

    /* 안정 판정과 파일 생성 사이에 들어온 마지막 DOM 변경까지 한 번 더 flush한다. */
    await wait(0);
    return capture(messages, order, root, log);
  }

  function titleFromPage() {
    const candidates = [
      '[data-testid="chat-header-profile"]',
      'header h1',
      'main h1'
    ];
    for (const selector of candidates) {
      const text = clean(document.querySelector(selector)?.innerText || '');
      if (text) return text;
    }
    return clean(document.title.replace(/\s*[-–|]\s*제타.*$/i, '')) || 'Zeta 대화';
  }

  function updatePanel(status, detail = '') {
    if(inChatFrame&&workerJob){postWorker('progress',{roomId:workerJob.roomId,jobId:workerJob.id,status,detail});return;}
    const panel = document.getElementById(PANEL_ID);
    if (!panel) return;
    panel.querySelector('.zfce-status').textContent = status;
    panel.querySelector('.zfce-detail').textContent = detail;
  }

  async function download(name, content, type = 'text/markdown;charset=utf-8') {
    requireExportScope();
    if (!inChatFrame) {
      offerDownload(name, content, type);
      return;
    }
    await new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      const timer = setTimeout(() => {
        channel.port1.close();
        reject(new Error('제타 페이지에 저장 창을 연결하지 못했어요. 스크립트 업데이트 후 페이지 전체를 새로고침해 주세요.'));
      }, 30000);
      channel.port1.onmessage = event => {
        clearTimeout(timer);
        channel.port1.close();
        if (event.data?.ok) resolve();
        else reject(new Error(event.data?.error || '파일 저장 창을 열지 못했어요.'));
      };
      window.parent.postMessage({ type: 'zfce-download-file', roomId: exportScope.roomId, jobId: workerJob?.id, name, content, mime: type },
        'https://zeta-ai.io', [channel.port2]);
    });
  }

  function markdownText(value) {
    return clean(value)
      .replace(/^---+$/gm, '\\---')
      .replace(/^#{1,6}\\s/gm, match => '\\' + match);
  }

  function buildMarkdown(meta, items) {
    const lines = [
      '# ' + markdownText(meta.title),
      '',
      '- 메시지 수: ' + items.length,
      '- 저장 시각: ' + meta.exportedAt,
      '- 원본 주소: ' + meta.url,
      '',
      '---',
      ''
    ];

    items.forEach((item, index) => {
      const label = item.role === 'user' ? '나' : item.role === 'assistant' ? '캐릭터' : '서술';
      lines.push('## ' + (index + 1) + '. ' + label, '');

      item.parts.forEach(part => {
        lines.push(part.type === 'narration' ? '[지문]' : '[대사]');
        lines.push(markdownText(part.text), '');
      });

      item.images.forEach((image, imageIndex) => {
        lines.push('[이미지 ' + (imageIndex + 1) + '] ' + image.src, '');
      });

      lines.push('---', '');
    });

    return lines.join('\n').trim() + '\n';
  }

  function cleanSpeakerName(value, fallback) {
    return clean(value || fallback)
      .replace(/^@+/, '')
      .replace(/:+$/, '')
      .trim() || fallback;
  }

  function buildText(meta, items) {
    const characterName = cleanSpeakerName(
      items.find(item => item.role === 'assistant' && item.speaker)?.speaker,
      meta.title
    );
    const userName = cleanSpeakerName(
      items.find(item => item.role === 'user' && item.speaker)?.speaker,
      '나'
    );
    const messages = [];

    items.forEach(item => {
      let segment = null;

      const flushSegment = () => {
        if (segment?.blocks.length > 1) messages.push(segment.blocks.join('\n\n'));
        segment = null;
      };

      item.parts.forEach(part => {
        const role = part.role || item.role;
        const fallback = role === 'user' ? userName : characterName;
        const itemSpeaker = role === item.role ? item.speaker : '';
        const speaker = role === 'narrator'
          ? '나레이터'
          : cleanSpeakerName(part.speaker || itemSpeaker, fallback);
        const label = '@' + speaker + ':';

        if (!segment || segment.label !== label) {
          flushSegment();
          segment = { label, blocks: [label] };
        }

        if (part.type === 'narration') {
          clean(part.text).split(/\n\s*\n/).forEach(paragraph => {
            const text = clean(paragraph);
            if (text) segment.blocks.push('*' + text + '*');
          });
        } else {
          const text = clean(part.text);
          if (text) segment.blocks.push(text);
        }
      });

      flushSegment();
    });

    return messages.join('\n\n\n').trim() + '\n';
  }

  async function exportBookmarkRange(format, range) {
    if (running) return;
    running = true;
    cancelled = false;
    const panel = document.getElementById(PANEL_ID);
    if (panel) panel.hidden = false;
    try {
      beginExportScope();
      const items = await collectApiRange(range, readRoomApi, updatePanel, () => cancelled || !scopeValid(exportScope));
      requireExportScope();

      const meta = {
        title: exportScope.title,
        url: exportScope.url,
        exportedAt: new Date().toLocaleString('ko-KR'),
        count: items.length
      };
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      if (format === 'text') {
        await download(`${safeFileName(meta.title)}-책갈피구간-${stamp}.txt`, buildText(meta, items), 'text/plain;charset=utf-8');
      } else {
        await download(`${safeFileName(meta.title)}-책갈피구간-${stamp}.md`, buildMarkdown(meta, items));
      }
      updatePanel('파일 준비 완료', `${items.length}개 메시지를 ${format === 'text' ? 'TXT' : 'MD'} 파일의 저장 버튼을 눌러 주세요.`);
      await wait(1200);
    } catch (error) {
      if (error?.name !== 'AbortError') {
        console.error('[Zeta Full Chat Export]', error);
        updatePanel('저장 실패', error?.message || String(error));
        await wait(2400);
      }
    } finally {
      if (panel) panel.hidden = true;
      exportScope = null;
      running = false;
      cancelled = false;
    }
  }

  async function saveAllItems(format,items,fileScope="전체대화"){
    requireExportScope();
    const meta={title:exportScope.title,url:exportScope.url,exportedAt:new Date().toLocaleString("ko-KR"),count:items.length};
    const stamp=new Date().toISOString().replace(/[:.]/g,"-");
    const partial=fileScope==="부분대화";
    const prefix=partial?(format==="text"?"[부분 저장: 전체 대화가 아닙니다. 일부 메시지가 누락될 수 있습니다.]\n\n":"<!-- 부분 저장: 전체 대화가 아닙니다. 일부 메시지가 누락될 수 있습니다. -->\n\n"):"";
    updatePanel("파일 생성 중…",items.length+"개 메시지");
    if(format==="text")await download(safeFileName(meta.title)+"-"+fileScope+"-"+stamp+".txt",prefix+buildText(meta,items),"text/plain;charset=utf-8");
    else await download(safeFileName(meta.title)+"-"+fileScope+"-"+stamp+".md",prefix+buildMarkdown(meta,items));
    updatePanel("파일 준비 완료",items.length+"개 메시지 · 저장 버튼을 눌러 주세요.");
  }

  async function exportAll(format = 'markdown') {
    if(running||workerJob?.cancelled)return;
    const requestedRoom=currentRoomId(), panel=document.getElementById(PANEL_ID);
    if(!requestedRoom)return;
    running=true;cancelled=false;if(panel)panel.hidden=false;
    let apiError=null,apiPartial=[];
    try{
      beginExportScope();
      updatePanel("전체 대화 API 수집 준비 중…");
      const items=await collectApiAll(readRoomApi,updatePanel,()=>cancelled||!scopeValid(exportScope));
      requireExportScope();
      try{await saveAllItems(format,items);}catch(e){if(e?.name!=="AbortError")throw Object.assign(e,{downloadFailed:true});throw e;}
      await wait(1200);return;
    }catch(e){
      if(cancelled||currentRoomId()!==requestedRoom||e?.name==="AbortError")return;
      if(e.downloadFailed){updatePanel("저장 실패",e.message);if(inChatFrame&&workerJob)postWorker("done",{roomId:requestedRoom,jobId:workerJob.id,error:e.message});else alert(e.message);return;}
      apiError=e;apiPartial=e.partialItems||[];
      updatePanel("API 수집 실패 · 화면 수집으로 전환",String(e.message||e).slice(0,200));
      await wait(600);
      if(cancelled||currentRoomId()!==requestedRoom)return;
    }finally{
      exportScope=null;running=false;cancelled=false;if(panel)panel.hidden=true;
    }
    if(!apiError||currentRoomId()!==requestedRoom||workerJob?.cancelled)return;
    try{await exportAllDom(format,null,true);}
    catch(e){
      if(e?.name==="AbortError"||currentRoomId()!==requestedRoom||workerJob?.cancelled)return;
      const domPartial=e.partialItems||[],partial=domPartial.length>apiPartial.length?domPartial:apiPartial;
      const reason=String(e.message||e);
      if(partial.length&&confirm(reason+"\n\n수집한 "+partial.length+"개 메시지만 부분 파일로 저장할까요? 전체 대화는 아닙니다.")){
        running=true;cancelled=false;
        try{beginExportScope();await saveAllItems(format,partial,"부분대화");await wait(1200);}
        catch(err){if(err?.name!=="AbortError")alert(String(err.message||err));}
        finally{exportScope=null;running=false;cancelled=false;if(panel)panel.hidden=true;}
      }else if(!partial.length){alert(reason);}
    }
  }

  async function exportAllDom(format = 'markdown', range = null, propagate = false) {
    if (running) return;
    const requestedRoom = currentRoomId();
    let log = findChatLog();
    // 화면 전환 직후 잠시 사라진 메시지 목록이 다시 붙을 시간을 준다.
    if (!log && (inChatFrame || currentRoomId())) {
      for (let attempt = 0; attempt < 20 && !log; attempt++) {
        await wait(100);
        log = findChatLog();
      }
    }
    if (!log) {
      if(propagate)throw new Error('대화 목록을 찾지 못했어요.');
      if(inChatFrame&&workerJob){updatePanel('저장 실패','대화 목록을 찾지 못했어요.');await wait(2200);}else alert('현재 화면의 대화 목록을 찾지 못했어요. 대화가 보이는 상태에서 다시 눌러 주세요.');
      return;
    }
    if (running || workerJob?.cancelled || currentRoomId() !== requestedRoom) return;

    running = true;
    cancelled = false;
    const panel = document.getElementById(PANEL_ID);
    if (panel) panel.hidden = false;
    const messages = new Map();
    let order = [];
    let stableAtEdge = 0;
    let previousCount = 0;

    try {
      beginExportScope(log);
      const reverse = getComputedStyle(log).flexDirection.includes('reverse');

      /* 실행 위치와 관계없이 최신 메시지를 먼저 기준점으로 잡는다. */
      log.scrollTo({
        top: reverse ? 0 : log.scrollHeight,
        behavior: 'auto'
      });
      updatePanel('마지막 대화를 확인 중…', '최신 메시지 렌더링을 기다리는 중…');
      order = await settleLatestEdge(messages, order, document, log);
      let latestAnchorId = newestMessageId(messages, order);
      if (range?.end?.special === 'chat-end') {
        range.endMessageId = latestAnchorId;
      }
      updatePanel('이전 대화를 불러오는 중…', `${messages.size}개 수집`);

      previousCount = messages.size;

      while (!cancelled) {
        requireExportScope();
        const beforeHeight = log.scrollHeight;
        const beforeTop = log.scrollTop;
        if (range) {
          /* 책갈피 구간은 최신→과거 방향으로 조금씩 훑어 경계 메시지를 놓치지 않는다. */
          const step = Math.max(220, log.clientHeight * .55);
          log.scrollBy({ top: -step, behavior: 'auto' });
        } else {
          const target = reverse ? -(log.scrollHeight + log.clientHeight) : 0;
          log.scrollTo({ top: target, behavior: 'auto' });
        }

        /* 끝으로 바로 점프한 뒤 새 과거 묶음이 붙을 최소 시간만 기다린다. */
        await wait(range ? 220 : 320);
        order = capture(messages, order);

        /* 가상 스크롤의 늦은 렌더링까지 한 번 더 기다려 같은 위치를 재확인한다. */
        if (range) {
          await wait(80);
          order = capture(messages, order);
        }

        if (range) {
          const scanned = Array.from(messages.values());
          if (!range.startMessageId && !range.start.special) {
            const index = bookmarkIndex(scanned, range.start);
            if (index >= 0) range.startMessageId = scanned[index].id;
          }
          if (!range.endMessageId && !range.end.special) {
            const index = bookmarkIndex(scanned, range.end);
            if (index >= 0) range.endMessageId = scanned[index].id;
          }
        }

        const resized = Math.abs(log.scrollHeight - beforeHeight) > 2;
        const grew = messages.size > previousCount;
        const moved = Math.abs(log.scrollTop - beforeTop) > 2;
        previousCount = messages.size;
        stableAtEdge = (!resized && !grew && !moved) ? stableAtEdge + 1 : 0;

        if (range) {
          const foundStart = messages.has(range.startMessageId);
          const foundEnd = messages.has(range.endMessageId);
          updatePanel(
            '과거 대화에서 책갈피를 찾는 중…',
            `시작 ${foundStart ? '찾음' : '탐색 중'} · 끝 ${foundEnd ? '찾음' : '탐색 중'} · ${messages.size}개 수집`
          );
          if (foundStart && foundEnd) {
            if (range.startMessageId === range.endMessageId) {
              throw new Error('두 책갈피가 같은 메시지로 인식됐어요. 다른 책갈피를 선택해줘.');
            }
            break;
          }
          if (stableAtEdge >= 12) {
            if (range.start.special === 'chat-start') {
              const oldest = Array.from(messages.values()).sort((a, b) =>
                messageNumber(b.id) - messageNumber(a.id)
              )[0];
              range.startMessageId = oldest?.id || '';
              if (range.startMessageId && range.endMessageId) break;
            }
            throw new Error('과거 대화 끝까지 확인했지만 선택한 책갈피를 찾지 못했어요.');
          }
          if (!moved) {
            log.scrollTo({
              top: reverse ? -(log.scrollHeight + log.clientHeight) : 0,
              behavior: 'auto'
            });
            await wait(420);
            order = capture(messages, order);
          }
          continue;
        }

        updatePanel('이전 대화를 빠르게 불러오는 중…', `${messages.size}개 수집 · 맨 처음 확인 ${stableAtEdge}/8`);
        if (stableAtEdge >= 8) break;

        /* 네트워크 응답이 아직 안 왔을 때만 조금 더 양보한다. */
        await wait(grew || resized ? 60 : 380);
      }

      if (cancelled) throw new DOMException('Cancelled', 'AbortError');

      /*
       * 맨 처음 대화에서 최신 대화까지 다시 훑는다.
       * 한 화면보다 조금 작게 이동해 가상 스크롤 사이의 메시지도 빠뜨리지 않는다.
       */
      let chronologicalOrder = [];
      let stableAtBottom = 0;
      let stalledAwayFromLatest = 0;
      let lastCaptureProgressAt = Date.now();
      const traversed=new Set();
      chronologicalOrder = capture(messages, chronologicalOrder);
      updatePanel('처음부터 순서대로 확인 중…', `${messages.size}개 수집`);

      while (!range && !cancelled) {
        requireExportScope();
        const beforeTop = log.scrollTop;
        const beforeCount = messages.size;
        const step = Math.max(320, log.clientHeight * 0.82);

        log.scrollBy({ top: step, behavior: 'auto' });
        await wait(90);
        chronologicalOrder = capture(messages, chronologicalOrder);

        // 시작 시 실제 최신 화면에서 수집한 기준점을 유지한다.
        // 과거 화면의 가상 목록 순서로 최신 기준점을 덮어쓰지 않는다.

        const moved = Math.abs(log.scrollTop - beforeTop) > 2;
        const grew = messages.size > beforeCount;
        const atBottom = reverse
          ? Math.abs(log.scrollTop) < 3
          : log.scrollTop + log.clientHeight >= log.scrollHeight - 3;
        const latestVisible = !!latestAnchorId && isMessageMounted(latestAnchorId);
        // Revisiting already collected messages also counts as verification progress.
        let visited=false;
        for(const body of log.querySelectorAll(MESSAGE_SELECTOR)){
          const id=body.id||body.dataset.key;
          if(id&&!traversed.has(id)){traversed.add(id);visited=true;}
        }
        if(grew||visited)lastCaptureProgressAt=Date.now();
        if(Date.now()-lastCaptureProgressAt>120000&&!(atBottom&&latestVisible&&!moved&&!grew)){
          throw new Error("120초 동안 확인 진행이 멈췄어요. 최신 대화 기준점을 확인하지 못했습니다.");
        }

        /*
         * 가상 스크롤이 중간에서 scrollTop을 0으로 재설정할 수 있다.
         * 실제 최신 메시지 기준점까지 다시 보였을 때만 완료로 판정한다.
         */
        stableAtBottom = atBottom && latestVisible && !moved && !grew
          ? stableAtBottom + 1
          : 0;
        stalledAwayFromLatest = atBottom && !latestVisible && !moved
          ? stalledAwayFromLatest + 1
          : 0;

        updatePanel(
          '처음부터 순서대로 확인 중…',
          latestVisible
            ? `${messages.size}개 수집 · 끝 확인 ${stableAtBottom}/3`
            : `${messages.size}개 수집 · 최신 대화까지 계속 이동 중…`
        );

        if (stableAtBottom >= 3) break;

        if (stalledAwayFromLatest >= 3) {
          /* 경계에서 로딩이 멎으면 살짝 되짚었다가 다시 내려가 로딩을 재촉한다. */
          log.scrollBy({ top: reverse ? -160 : -160, behavior: 'auto' });
          await wait(100);
          log.scrollBy({ top: step + 160, behavior: 'auto' });
          await wait(420);
          chronologicalOrder = capture(messages, chronologicalOrder);
          stalledAwayFromLatest = 0;
        } else if (!moved) {
          await wait(atBottom ? 420 : 220);
        }
      }

      if (cancelled) throw new DOMException('Cancelled', 'AbortError');
      if (!range) {
        updatePanel('마지막 대화를 확인 중…', `${messages.size}개 수집 · DOM 안정화 대기`);
        chronologicalOrder = await settleLatestEdge(messages, chronologicalOrder, document, log);
      } else {
        chronologicalOrder = capture(messages, chronologicalOrder);
      }
      order = chronologicalOrder.length ? chronologicalOrder : capture(messages, order);
      /*
       * Zeta의 MESSAGE 번호는 오래된 메시지일수록 크다.
       * 가상 스크롤의 DOM 배치와 무관하게 번호 내림차순으로 과거→최신을 강제한다.
       */
      const orderIndex = new Map(order.map((id, index) => [id, index]));
      let items = Array.from(messages.values()).sort((a, b) => {
        const difference = messageNumber(b.id) - messageNumber(a.id);
        return difference || (orderIndex.get(a.id) ?? 0) - (orderIndex.get(b.id) ?? 0);
      });
      let fileScope = '전체대화';
      if (range) {
        const first = items.findIndex(item => item.id === range.startMessageId);
        const second = items.findIndex(item => item.id === range.endMessageId);
        if (first < 0 || second < 0) {
          throw new Error('선택한 책갈피 메시지를 불러온 대화에서 찾지 못했어요.');
        }
        const from = Math.min(first, second);
        const to = Math.max(first, second);
        items = items.slice(from, to + 1);
        fileScope = '책갈피구간';
      }
      const meta = {
        title: exportScope.title,
        url: exportScope.url,
        exportedAt: new Date().toLocaleString('ko-KR'),
        count: items.length
      };
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      if (format === 'text') {
        await download(
          `${safeFileName(meta.title)}-${fileScope}-${stamp}.txt`,
          buildText(meta, items),
          'text/plain;charset=utf-8'
        );
      } else {
        await download(`${safeFileName(meta.title)}-${fileScope}-${stamp}.md`, buildMarkdown(meta, items));
      }
      updatePanel('파일 준비 완료', `${items.length}개 메시지를 ${format === 'text' ? 'TXT' : 'MD'} 파일의 저장 버튼을 눌러 주세요.`);
      await wait(1200);
      if (panel) panel.hidden = true;
    } catch (error) {
      if (error?.name !== 'AbortError') {
        console.error('[Zeta Full Chat Export]', error);
        updatePanel('저장 실패', error?.message || String(error));
        if(propagate){error.partialItems=Array.from(messages.values()).sort((a,b)=>messageNumber(b.id)-messageNumber(a.id));throw error;}
        await wait(2200);
      }
      if (panel) panel.hidden = true;
    } finally {
      const sameRoom = scopeValid(exportScope);
      exportScope = null;
      running = false;
      cancelled = false;
      if (sameRoom) document.querySelector('[data-testid="chat-scroll-to-bottom"]')?.click();
    }
  }

  async function openRangePicker() {
    const dialog = document.getElementById(RANGE_ID);
    if (!dialog) return;
    if(running||remoteJob)return;
    const requestedRoom=currentRoomId(), pickerToken={};dialog.pickerToken=pickerToken;
    dialog.hidden = false;
    dialog.querySelector('.zfce-range-state').textContent = '책갈피를 불러오는 중…';
    dialog.querySelector('.zfce-range-form').hidden = true;

    try {
      const bookmarks = await loadBookmarks();
      if(dialog.hidden||dialog.pickerToken!==pickerToken||currentRoomId()!==requestedRoom)return;
      dialog.bookmarks = bookmarks;
      const bookmarkChoices = bookmarks.map(bookmark => ({ ...bookmark }));
      const startChoices = [
        { id: '__chat_start__', special: 'chat-start', date: '', preview: '대화 시작부터' },
        ...bookmarkChoices
      ];
      const endChoices = [
        ...bookmarkChoices,
        { id: '__chat_end__', special: 'chat-end', date: '', preview: '대화 끝까지' }
      ];
      const makeOptions = choices => choices.map((bookmark, index) =>
        `<option value="${index}">${bookmark.special ? '' : escapeHtml(bookmark.date) + ' · '}${escapeHtml(bookmark.preview.slice(0, 54))}</option>`
      ).join('');
      dialog.startChoices = startChoices;
      dialog.endChoices = endChoices;
      const start = dialog.querySelector('[name="start"]');
      const end = dialog.querySelector('[name="end"]');
      start.innerHTML = makeOptions(startChoices);
      end.innerHTML = makeOptions(endChoices);
      /* 목록은 보통 최신→과거다. 기본값은 가장 오래된 것부터 가장 최신 것까지. */
      start.value = String(startChoices.length - 1);
      end.value = '0';
      dialog.querySelector('.zfce-range-state').textContent = '시작과 끝 책갈피를 골라줘.';
      dialog.querySelector('.zfce-range-form').hidden = false;
    } catch (error) {
      if(!dialog.hidden&&dialog.pickerToken===pickerToken&&currentRoomId()===requestedRoom)dialog.querySelector('.zfce-range-state').textContent = error?.message || String(error);
    }
  }


  /* 플로팅 버튼: 마우스/터치 드래그, 화면 가장자리 제한, 위치 기억 */
  const BUTTON_POSITION_KEY = APP + ':button-position:v1';
  const BUTTON_MARGIN = 8;
  let buttonPosition = null;

  try {
    const saved = JSON.parse(localStorage.getItem(BUTTON_POSITION_KEY) || 'null');
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y) &&
        saved.x >= 0 && saved.x <= 1 && saved.y >= 0 && saved.y <= 1) {
      buttonPosition = saved;
    }
  } catch (_) {}

  function clampPosition(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  // UI now belongs to the host; no iframe header offset is necessary.
  function headerSafeTop(){return BUTTON_MARGIN;}

  function buttonLimits(button) {
    const bottom = Math.max(BUTTON_MARGIN, window.innerHeight - button.offsetHeight - BUTTON_MARGIN);
    return {
      left: BUTTON_MARGIN,
      top: Math.min(headerSafeTop(), bottom),
      right: Math.max(BUTTON_MARGIN, window.innerWidth - button.offsetWidth - BUTTON_MARGIN),
      bottom
    };
  }

  function viewportKey(button) {
    const limits = buttonLimits(button);
    return [window.innerWidth, window.innerHeight, limits.top, limits.bottom, limits.right].join(':');
  }

  function placeExportMenu() {
    const button = document.getElementById(BUTTON_ID);
    const menu = document.getElementById(MENU_ID);
    if (!button || !menu || menu.hidden) return;
    const rect = button.getBoundingClientRect();
    const width = menu.offsetWidth;
    const height = menu.offsetHeight;
    const left = clampPosition(rect.right - width, BUTTON_MARGIN,
      Math.max(BUTTON_MARGIN, window.innerWidth - width - BUTTON_MARGIN));
    const safeTop = Math.min(headerSafeTop(), Math.max(BUTTON_MARGIN, window.innerHeight - height - BUTTON_MARGIN));
    const preferredTop = rect.top - height - 8 >= safeTop
      ? rect.top - height - 8 : rect.bottom + 8;
    const top = clampPosition(preferredTop, safeTop,
      Math.max(BUTTON_MARGIN, window.innerHeight - height - BUTTON_MARGIN));
    menu.style.setProperty('left', left + 'px');
    menu.style.setProperty('top', top + 'px');
    menu.style.setProperty('right', 'auto');
    menu.style.setProperty('bottom', 'auto');
  }

  function placeExportButton(button, left, top) {
    const limits = buttonLimits(button);
    button.style.setProperty('left', clampPosition(left, limits.left, limits.right) + 'px');
    button.style.setProperty('top', clampPosition(top, limits.top, limits.bottom) + 'px');
    button.style.setProperty('right', 'auto');
    button.style.setProperty('bottom', 'auto');
    button.dataset.zfceViewport = viewportKey(button);
    placeExportMenu();
  }

  function restoreExportButton(button) {
    if (!buttonPosition) return;
    const limits = buttonLimits(button);
    placeExportButton(button,
      limits.left + (limits.right - limits.left) * buttonPosition.x,
      limits.top + (limits.bottom - limits.top) * buttonPosition.y);
  }

  function rememberExportButton(button) {
    const limits = buttonLimits(button);
    const rect = button.getBoundingClientRect();
    buttonPosition = {
      x: (rect.left - limits.left) / (limits.right - limits.left || 1),
      y: (rect.top - limits.top) / (limits.bottom - limits.top || 1)
    };
    buttonPosition.x = clampPosition(buttonPosition.x, 0, 1);
    buttonPosition.y = clampPosition(buttonPosition.y, 0, 1);
    try { localStorage.setItem(BUTTON_POSITION_KEY, JSON.stringify(buttonPosition)); } catch (_) {}
  }

  function enableExportButtonDrag(button) {
    let drag = null;
    let suppressClickUntil = 0;
    button.title = '눌러서 내보내기 · 드래그해서 이동';

    button.addEventListener('pointerdown', event => {
      if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
      const rect = button.getBoundingClientRect();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY,
        left: rect.left, top: rect.top, moved: false };
      try { button.setPointerCapture(event.pointerId); } catch (_) {}
    });

    button.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        button.classList.add('zfce-dragging');
        const menu = document.getElementById(MENU_ID);
        if (menu) menu.hidden = true;
      }
      event.preventDefault();
      placeExportButton(button, drag.left + dx, drag.top + dy);
    });

    const finish = event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.moved) {
        suppressClickUntil = performance.now() + 450;
        rememberExportButton(button);
      }
      drag = null;
      button.classList.remove('zfce-dragging');
      try { if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId); } catch (_) {}
    };
    button.addEventListener('pointerup', finish);
    button.addEventListener('pointercancel', finish);
    button.addEventListener('lostpointercapture', finish);

    button.addEventListener('click', event => {
      event.stopPropagation();
      if (performance.now() < suppressClickUntil) {
        event.preventDefault();
        return;
      }
      const menu = document.getElementById(MENU_ID);
      if (!menu) return;
      menu.hidden = !menu.hidden;
      placeExportMenu();
    });
  }

  function installUi() {
    if(inChatFrame){publishWorkerState();return;}
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = `#${BUTTON_ID}{position:fixed;right:14px;bottom:142px;z-index:2147483643;border:0;border-radius:999px;padding:11px 15px;background:var(--kt-yellow,#6d48ff);color:var(--kt-user-dialogue,var(--kt-text,#fff));font:800 12px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-shadow:0 5px 18px rgba(0,0,0,.24);touch-action:none;-webkit-user-select:none;user-select:none;cursor:grab}#${BUTTON_ID}.zfce-dragging{cursor:grabbing}#${BUTTON_ID}[hidden],#${MENU_ID}[hidden],#${PANEL_ID}[hidden],#${RANGE_ID}[hidden],#${RANGE_ID} [hidden]{display:none!important}#${MENU_ID}{position:fixed;right:14px;bottom:186px;z-index:2147483644;display:grid;min-width:190px;padding:7px;border:1px solid var(--kt-line,rgba(0,0,0,.08));border-radius:14px;background:var(--kt-white,#fff);color:var(--kt-text,#263238);box-shadow:0 9px 28px rgba(0,0,0,.24);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}#${MENU_ID} button{border:0;border-radius:9px;padding:11px 13px;background:transparent;color:var(--kt-text,#263238);font-size:13px;font-weight:800;text-align:left}#${MENU_ID} button:active{background:var(--kt-soft,#f0edff)}#${MENU_ID} .zfce-range-open{margin-top:4px;border-top:1px solid var(--kt-line,#eceff1);border-radius:0 0 9px 9px;padding-top:13px;color:var(--kt-user-action,var(--kt-text,#6d48ff))}#${PANEL_ID},#${RANGE_ID}{position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.58);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}#${PANEL_ID} .zfce-card,#${RANGE_ID} .zfce-card{width:min(390px,100%);padding:20px;border-radius:17px;background:var(--kt-white,#fff);color:var(--kt-text,#263238);box-shadow:0 18px 50px rgba(0,0,0,.35)}#${PANEL_ID} .zfce-card{text-align:center}#${PANEL_ID} .zfce-status{font-weight:850;font-size:16px}#${PANEL_ID} .zfce-detail{margin:8px 0 15px;color:var(--kt-sub,#78858c);font-size:12px}#${PANEL_ID} .zfce-card>button,#${RANGE_ID} button{border:0;border-radius:10px;background:var(--kt-soft2,#eceff1);color:var(--kt-sub,#45545c);padding:10px 14px;font-weight:800}#${RANGE_ID} h3{margin:0 0 6px;font-size:17px}#${RANGE_ID} .zfce-range-state{margin-bottom:15px;color:var(--kt-sub,#78858c);font-size:12px}#${RANGE_ID} label{display:block;margin:11px 0 6px;font-size:12px;font-weight:800}#${RANGE_ID} select{display:block;width:100%;height:43px;border:1px solid var(--kt-line,#dfe4e7);border-radius:10px;background:var(--kt-soft,#f7f9fa);color:var(--kt-text,#263238);padding:0 10px}#${RANGE_ID} .zfce-range-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}#${RANGE_ID} .zfce-range-actions button{background:var(--kt-yellow,#6d48ff);color:var(--kt-user-dialogue,var(--kt-text,#fff))}#${RANGE_ID} .zfce-range-close{float:right;margin:-6px -6px 0 8px;background:transparent;color:var(--kt-sub,#45545c);padding:7px}`;
      document.head.appendChild(style);
    }

    if (!document.getElementById(BUTTON_ID)) {
      const button = document.createElement('button');
      button.id = BUTTON_ID;
      button.type = 'button';
      button.textContent = '대화 내보내기';
      document.body.appendChild(button);
      enableExportButtonDrag(button);
      restoreExportButton(button);
    }

    if (!document.getElementById(MENU_ID)) {
      const menu = document.createElement('div');
      menu.id = MENU_ID;
      menu.hidden = true;
      menu.innerHTML = '<button type="button" data-format="markdown">전체 · Markdown (.md)</button><button type="button" data-format="text">전체 · 텍스트 (.txt)</button><button type="button" class="zfce-range-open">책갈피 구간…</button>';
      menu.addEventListener('click', event => {
        event.stopPropagation();
        if (event.target.closest('.zfce-range-open')) {
          menu.hidden = true;
          openRangePicker();
          return;
        }
        const format = event.target.closest('button[data-format]')?.dataset.format;
        if (!format) return;
        menu.hidden = true;
        startExport(format);
      });
      document.body.appendChild(menu);
    }

    if (!document.getElementById(PANEL_ID)) {
      const panel = document.createElement('div');
      panel.id = PANEL_ID;
      panel.hidden = true;
      panel.innerHTML = '<div class="zfce-card"><div class="zfce-status">준비 중…</div><div class="zfce-detail"></div><button type="button">취소</button></div>';
      panel.querySelector('button').addEventListener('click', () => { if(remoteJob)cancelRemoteJob();else cancelled=true; });
      document.body.appendChild(panel);
    }

    if (!document.getElementById(RANGE_ID)) {
      const range = document.createElement('div');
      range.id = RANGE_ID;
      range.hidden = true;
      range.innerHTML = '<div class="zfce-card"><button type="button" class="zfce-range-close" aria-label="닫기">✕</button><h3>책갈피 구간 내보내기</h3><div class="zfce-range-state"></div><div class="zfce-range-form" hidden><label>시작 책갈피</label><select name="start"></select><label>끝 책갈피</label><select name="end"></select><div class="zfce-range-actions"><button type="button" data-format="markdown">MD로 저장</button><button type="button" data-format="text">TXT로 저장</button></div></div></div>';
      range.querySelector('.zfce-range-close').addEventListener('click', () => { range.hidden = true; });
      range.querySelector('.zfce-range-actions').addEventListener('click', event => {
        const format = event.target.closest('button[data-format]')?.dataset.format;
        if (!format) return;
        const start = (range.startChoices || [])[Number(range.querySelector('[name="start"]').value)];
        const end = (range.endChoices || [])[Number(range.querySelector('[name="end"]').value)];
        if (!start || !end) return;
        if (start.id === end.id) {
          range.querySelector('.zfce-range-state').textContent = '서로 다른 두 책갈피를 선택해줘.';
          return;
        }
        range.hidden = true;
        if (start.special === 'chat-start' && end.special === 'chat-end') {
          startExport(format);
        } else {
          startExport(format, { start, end });
        }
      });
      document.body.appendChild(range);
    }

    const hidden = !currentRoomId()||(!activeWorker()&&!visibleChatPage());
    if(remoteJob&&(remoteJob.roomId!==currentRoomId()||!remoteJob.frame.isConnected))cancelRemoteJob();
    const exportButton = document.getElementById(BUTTON_ID);
    exportButton.hidden = hidden;
    if (!hidden && !exportButton.classList.contains('zfce-dragging') &&
        exportButton.dataset.zfceViewport !== viewportKey(exportButton)) {
      if (buttonPosition) restoreExportButton(exportButton);
      else {
        const rect = exportButton.getBoundingClientRect(), limits = buttonLimits(exportButton);
        if (rect.top < limits.top || rect.bottom > window.innerHeight - BUTTON_MARGIN) {
          placeExportButton(exportButton, rect.left, rect.top);
        } else exportButton.dataset.zfceViewport = viewportKey(exportButton);
      }
    }
    if (hidden) document.getElementById(MENU_ID).hidden = true;
    else placeExportMenu();
  }

  document.addEventListener('click', () => {
    const menu = document.getElementById(MENU_ID);
    if (menu) menu.hidden = true;
  });

  function patchRouteSync() {
    const sync = () => {
      if (exportScope && !scopeValid(exportScope)) cancelled = true;
      if(!inChatFrame){
        if(remoteJob&&remoteJob.roomId!==currentRoomId())cancelRemoteJob();
        const range=document.getElementById(RANGE_ID);if(range)range.hidden=true;
        for(const f of sceneFrames())sendContext(f);
      }
      setTimeout(installUi, 0);
    };
    for (const name of ['pushState', 'replaceState']) {
      const original = history[name];
      if (typeof original !== 'function' || original.__zfceWrapped) continue;
      const wrapped = function (...args) {
        const before = location.href;
        const result = original.apply(this, args);
        if (location.href !== before) sync();
        return result;
      };
      wrapped.__zfceWrapped = true;
      history[name] = wrapped;
    }
    window.addEventListener('popstate', sync);
    window.addEventListener('pageshow', sync);
  }

  function start() {
    if(inChatFrame)installWorkerBridge();else installHostBridge(scheduleUiSync);
    installUi();
    patchRouteSync();
    // 채팅 DOM은 초기 실행과 경로 변경보다 늦게 나타날 수 있다.
    let pendingUiSync = false;
    let observedLog = null;
    const resizeObserver = typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => scheduleUiSync()) : null;
    function scheduleUiSync() {
      if (pendingUiSync) return;
      pendingUiSync = true;
      setTimeout(() => {
        pendingUiSync = false;
        installUi();
        if(!inChatFrame)for(const f of workerStates.keys())if(!f.isConnected)workerStates.delete(f);
        const log = inChatFrame?findChatLog():(activeWorker()||findChatLog());
        if (log !== observedLog) {
          resizeObserver?.disconnect();
          observedLog = log;
          if (log) resizeObserver?.observe(log);
        }
      }, 100);
    }
    new MutationObserver(scheduleUiSync).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', scheduleUiSync);
    window.visualViewport?.addEventListener('resize',scheduleUiSync);
    scheduleUiSync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
