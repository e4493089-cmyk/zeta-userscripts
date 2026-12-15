// ==UserScript==
// @name         Zeta Room Manager (iOS)
// @namespace    zeta-room-manager-ios
// @version      0.20.110
// @description  iOS/Stay용. 별명과 플롯명·캐릭터명·제작자명 검색, 화면/네이티브 로드 데이터 기반 수동 전체 수집.
// @match        https://zeta-ai.io/*
// @noframes
// @updateURL    https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-room-manager-ios.user.js
// @downloadURL  https://raw.githubusercontent.com/e4493089-cmyk/zeta-userscripts/main/zeta-room-manager-ios.user.js
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  if (window.top !== window.self) return;

  const SCRIPT_VERSION = '0.20.110';
  window.__zrmRoomManagerVersion = SCRIPT_VERSION;
  window.__zrmRoomManagerIosVersion = SCRIPT_VERSION;

  const STORAGE_KEY = 'zeta-room-manager:v1';
  // 별명만 따로 둔다. 목록을 그리는 데는 이것만 있으면 된다.
  const ALIAS_KEY = 'zeta-room-manager:alias:v1';
  const STATE_VERSION = 3;
  const BACKGROUND_INDEX_STAMP_KEY = 'zeta-room-manager:last-full-index-at:v3';
  const STYLE_ID = 'zeta-room-manager-style';
  const PANEL_ID = 'zeta-room-manager-panel';
  const MODAL_ID = 'zeta-room-manager-modal';
  const NATIVE_RESULTS_ID = 'zeta-room-manager-native-results';
  const PLOT_NATIVE_RESULTS_ID = 'zeta-room-manager-plot-native-results';
  const PLOT_TOOLS_ID = 'zeta-room-manager-plot-tools';
  const COLLECTION_BANNER_ID = 'zeta-room-manager-collection-banner';
  const CHAT_RENAME_ID = 'zeta-room-manager-chat-rename';
  const TOOLS_BUTTON_SIZE = 34;
  const COLLECTION_MODAL_ID = 'zeta-room-manager-collection-modal';
  const PLOT_COLLECTION_STAMP_KEY = 'zeta-room-manager:plot-collection-at:v1';
  const ROOM_COLLECTION_STAMP_KEY = 'zeta-room-manager:room-collection-at:v1';
  // 일반 전체 수집에서 능동 API 이름 보충을 한 번 끝내면 잠근다.
  // '다시 전체 수집'만 이 잠금을 그 실행 동안 무시한다.
  const ROOM_API_BACKFILL_LOCK_KEY = 'zeta-room-manager:room-api-backfill-locked:v2';
  const LEGACY_ROOM_API_BACKFILL_LOCK_KEY = 'zeta-room-manager:room-api-backfill-locked:v1';
  const API_BASE = 'https://api.zeta-ai.io';
  // 제타 웹앱이 보내는 X-Client-Version을 그대로 따라간다.
  // 아래 값은 한 번도 관측하지 못했을 때만 쓰는 대비책이다.
  const WEB_CLIENT_VERSION_FALLBACK = '3.44.7';
  const CLIENT_VERSION_KEY = 'zeta-room-manager:client-version:v1';
  let observedClientVersion = '';
  let roomApiUnavailableUntil = 0;
  // 방 목록을 그리는 데 필요한 건 별명뿐이다.
  // 캐릭터명·제작자명이 든 큰 덩어리는 검색을 시작할 때 읽는다.
  let dataIndex = {};
  let dataPlotMeta = {};
  let dataLoaded = false;
  let collectionCompletion = {room:0,plot:0};
  let storageWriteError = '', storageReadError = '';
  const pendingIndex = {};
  const pendingPlotMeta = {};

  const state = { version: STATE_VERSION, aliases: loadAliases() };
  Object.defineProperty(state, 'index', {
    get() { ensureDataLoaded(); return dataIndex; },
    set(value) { ensureDataLoaded(); dataIndex = value || {}; }
  });
  Object.defineProperty(state, 'plotMeta', {
    get() { ensureDataLoaded(); return dataPlotMeta; },
    set(value) { ensureDataLoaded(); dataPlotMeta = value || {}; }
  });

  let observer = null;
  let fullRefreshPending = true;
  const dirtyListItems = new Set();
  let searchRevision = 0;
  let roomSearchCache = null;
  let plotSearchCache = null;
  let suspendObserverRefresh = false;
  let swipeGesture = null;
  let lastRoomContextRecord = null;
  // 삭제 성공 직후 제타의 이전 DOM이 잠깐 남아 있어도 다시 색인되지 않도록 막는다.
  const recentlyDeletedRoomIds = new Map();
  const recentlyDeletedPlotIds = new Map();
  let plotCollectionPromise = null;
  let plotCollectionProgress = { running: false, count: 0 };
  let roomCollectionPromise = null;
  let roomCollectionProgress = { running: false, count: 0 };

  // 플롯 선택 삭제는 평소에는 아무 작업도 하지 않는다.
  // Room Manager 메뉴에서 사용자가 직접 켰을 때만 현재 보이는 플롯에 체크박스를 붙인다.
  const PLOT_DELETE_TOOLBAR_ID = 'zeta-room-manager-plot-delete-toolbar';
  let plotDeleteMode = false;
  let plotDeleting = false;
  const plotDeleteSelectedIds = new Set();
  const plotDeleteSelectedNames = new Map();

  // 별명 파일이 아직 없으면(업데이트 직후) 이번 한 번만 통째로 읽어 떼어낸다.
  function loadAliases() {
    try {
      const parsed = JSON.parse(localStorage.getItem(ALIAS_KEY) || 'null');
      if (parsed && parsed.aliases && typeof parsed.aliases === 'object') return parsed.aliases;
    } catch (_) {}

    try {
      const whole = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const aliases = whole.aliases && typeof whole.aliases === 'object' ? whole.aliases : {};
      try {
        localStorage.setItem(ALIAS_KEY, JSON.stringify({ version: STATE_VERSION, aliases }));
      } catch (_) {}
      return aliases;
    } catch (_) {
      return {};
    }
  }

  // One authoritative alias map. An empty string is an explicit reset, not missing data.
  const hasOwn = (map, key) => Object.prototype.hasOwnProperty.call(map, key);
  let lastSavedAliases = null;
  function aliasFor(key, legacy = '') {
    return normalizeText(hasOwn(state.aliases, key) ? state.aliases[key] : legacy);
  }
  function entryAlias(entry) {
    if (!entry) return '';
    return entry.type && entry.id ? aliasFor(keyOf(entry.type, entry.id), entry.alias) : normalizeText(entry.alias);
  }
  function rememberLegacyAlias(key, alias) {
    if (!alias || hasOwn(state.aliases, key)) return;
    state.aliases[key] = alias;
    searchRevision++;
  }
  function saveAliasesNow() {
    try {
      const json = JSON.stringify({ version: STATE_VERSION, aliases: state.aliases });
      if (json !== lastSavedAliases) {
        localStorage.setItem(ALIAS_KEY, json);
        lastSavedAliases = json;
      }
      return true;
    } catch (_) { return indexMode==='IndexedDB'; }
  }
  function setAlias(key, value) {
    if(indexMode==='read-only'||indexConflict||indexResetting)return false;
    const had = hasOwn(state.aliases, key), before = state.aliases[key];
    const alias = normalizeText(value);
    state.aliases[key] = alias;
    if (!saveAliasesNow()) {
      if (had) state.aliases[key] = before;
      else delete state.aliases[key];
      return false;
    }
    if (!had || before !== alias) {
      searchRevision++;
      if(indexMode==='IndexedDB'){stateDirty=true;saveStateNow(true);}
    }
    return true;
  }
  function indexWithAliases(index) {
    return Object.fromEntries(Object.entries(index).map(([key, entry]) =>
      [key, entry && typeof entry === 'object' ? { ...entry, alias: aliasFor(key, entry.alias) } : entry]));
  }

  // 화면에서 주운 항목을 저장본과 합친다. 저장본의 이름을 지우지 않는다.
  function mergeHarvestedEntry(stored, fresh) {
    if (!stored) return fresh;
    const merged = {
      ...stored,
      ...fresh,
      href: fresh.href || stored.href || '',
      image: fresh.image || stored.image || '',
      plotId: fresh.plotId || stored.plotId || '',
      originatedId: fresh.originatedId || stored.originatedId || '',
      characterNames: uniqueTexts(fresh.characterNames, stored.characterNames),
      creatorNames: uniqueTexts(fresh.creatorNames, stored.creatorNames)
    };
    if (!(stored.needsProfileRefresh || fresh.needsProfileRefresh)) delete merged.needsProfileRefresh;
    else merged.needsProfileRefresh = true;
    return merged;
  }

  // 큰 덩어리를 아직 안 읽었으면 화면에서 주운 건 잠시 손에 들고 있는다.
  function peekEntry(key) {
    return (dataLoaded ? dataIndex[key] : pendingIndex[key]) || null;
  }

  function isRecentlyDeletedId(map, value) {
    const id = normalizeText(value);
    if (!id) return false;
    const until = Number(map.get(id) || 0);
    if (!until) return false;
    if (until <= Date.now()) {
      map.delete(id);
      return false;
    }
    return true;
  }

  function isRecentlyDeletedRoomId(roomId) {
    return isRecentlyDeletedId(recentlyDeletedRoomIds, roomId);
  }

  function isRecentlyDeletedPlotId(plotId) {
    return isRecentlyDeletedId(recentlyDeletedPlotIds, plotId);
  }

  function putEntry(key, value) {
    if (value?.type === 'room' && isRecentlyDeletedRoomId(value.id)) return;
    if (value?.type === 'plot' && isRecentlyDeletedPlotId(value.id)) return;
    searchRevision++;
    if (dataLoaded) dataIndex[key] = value;
    else pendingIndex[key] = value;
  }

  function peekMeta(id) {
    if (!id) return null;
    return (dataLoaded ? dataPlotMeta[id] : pendingPlotMeta[id]) || null;
  }

  function putMeta(id, value) {
    searchRevision++;
    if (dataLoaded) dataPlotMeta[id] = value;
    else pendingPlotMeta[id] = value;
    plotLookupDirty = true;
  }

  function ensureDataLoaded() {
    if (dataLoaded) return;
    // 아래에서 state.index를 다시 건드려도 여기로 되돌아오지 않게 먼저 세운다.
    dataLoaded = true;
    searchRevision++;

    const loaded = loadStoredData();
    dataIndex = loaded.index;
    dataPlotMeta = loaded.plotMeta;
    collectionCompletion = loaded.collectionCompletion;
    if (loaded.migratedCompletion) stateDirty = true;

    const hadPendingEntries = Object.keys(pendingIndex).length > 0;
    for (const [key, entry] of Object.entries(pendingIndex)) {
      dataIndex[key] = mergeHarvestedEntry(dataIndex[key], entry);
      delete pendingIndex[key];
    }
    const heldMeta = Object.entries(pendingPlotMeta);
    for (const [id, meta] of heldMeta) {
      dataPlotMeta[id] = mergeHarvestedEntry(dataPlotMeta[id], meta);
      delete pendingPlotMeta[id];
    }
    plotLookup = null;
    plotLookupDirty = true;
    // Restore links from previously collected metadata as well as this page's pending data.
    for (const entry of Object.values(dataIndex)) {
      if (!entry || entry.type !== 'room') continue;
      const meta = dataPlotMeta[canonicalPlotId(entry.plotId, entry.originatedId)]
        || dataPlotMeta[entry.plotId] || dataPlotMeta[entry.originatedId];
      if (!meta) continue;
      entry.characterNames = uniqueTexts(entry.characterNames, meta.characterNames);
      entry.creatorNames = uniqueTexts(entry.creatorNames, meta.creatorNames);
    }
    // 대화방에서 주운 이름은 같은 플롯을 쓰는 다른 방에도 퍼뜨려야 한다.
    for (const [, meta] of heldMeta) mergeMetaIntoIndex(dataPlotMeta[meta.canonicalId] || meta);

    // 한 번만 도는 정리 작업도 여기서 돈다. 시작할 때 돌리면 큰 덩어리를 읽게 된다.
    if(indexMode!=='read-only'){try{cleanupLegacyState();cleanupOldApiFlags();}catch(e){console.warn('[Room Manager]',e?.message);}}
    if (hadPendingEntries || heldMeta.length || loaded.migratedCompletion && (collectionCompletion.room || collectionCompletion.plot)) saveState();
  }

  // Completion and index share a single atomic storage record.
  function normalizeCollectionCompletion(value) {
    const stamp=v=>Number.isFinite(Number(v))&&Number(v)>0&&Number(v)<=Date.now()+86400000?Number(v):0;
    return {room:stamp(value?.room),plot:stamp(value?.plot)};
  }
  function readLegacyCompletion(index) {
    const entries=Object.values(index||{});
    const read=(type,key)=>{
      if(!entries.some(e=>e?.type===type&&e.id))return 0;
      try{return localStorage.getItem(key)||0;}catch(_){return 0;}
    };
    return normalizeCollectionCompletion({room:read('room',ROOM_COLLECTION_STAMP_KEY),plot:read('plot',PLOT_COLLECTION_STAMP_KEY)});
  }
  function collectionIsComplete(type) {
    ensureDataLoaded();
    return !!collectionCompletion[type];
  }
  function storageErrorMessage(error) {
    return error?.name==='QuotaExceededError'||error?.name==='NS_ERROR_DOM_QUOTA_REACHED'
      ? '브라우저 저장 공간 부족 · Room Manager 백업 후 공간을 확인해 주세요.'
      : '브라우저 저장 실패 · 백업 후 저장 권한 또는 브라우저 설정을 확인해 주세요.';
  }
  async function finishCollectionSave(type) {
    ensureDataLoaded();
    const previous=collectionCompletion;
    collectionCompletion={...previous,[type]:Date.now()};
    stateDirty=true;
    if(!await saveIndexDurably()){
      collectionCompletion=previous;stateDirty=true;return false;
    }
    try{localStorage.setItem(type==='room'?ROOM_COLLECTION_STAMP_KEY:PLOT_COLLECTION_STAMP_KEY,String(collectionCompletion[type]));}catch(_){}
    return true;
  }
  function collectionSearchNotice(type,emptyMessage) {
    ensureDataLoaded();
    if(storageReadError||storageWriteError)return storageReadError||storageWriteError;
    if(indexInitNote&&indexMode!=='localStorage')return indexInitNote;
    if(collectionIsComplete(type))return '';
    const count=type==='room'?roomCollectionCount():plotCollectionCount();
    if(count)return '저장된 '+(type==='room'?'대화방':'플롯')+' '+count.toLocaleString()+'개에서 검색했어요. 전체 범위 확인이 필요할 때만 갱신하세요.';
    return emptyMessage;
  }
  function loadStoredData() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)||(parsed.index!=null&&(typeof parsed.index!=='object'||Array.isArray(parsed.index))))throw new Error('invalid index');
      storageReadError='';
      const loaded = {
        version: STATE_VERSION,
        index: parsed.index && typeof parsed.index === 'object' ? parsed.index : {},
        plotMeta: parsed.plotMeta && typeof parsed.plotMeta === 'object' ? parsed.plotMeta : {}
      };

      // v1 인덱스에는 화면에서 긁어온 캐릭터·제작자 이름이 섞여 있다.
      // 페이지 전역 정보가 모든 항목에 붙어 검색이 전부 매칭되므로 한 번 비우고
      // API 기반 정보(plotMeta)로 다시 채운다. 별명은 그대로 둔다.
      // v3: 제작자명이 "@" 한 글자로만 저장된 항목이 있다. 쓸모없는 조각을 지운다.
      if (Number(parsed.version || 1) < 3) {
        const clean = list => Array.isArray(list)
          ? list.filter(value => {
              const text = String(value || '').trim();
              return text && text !== '@' && /[0-9A-Za-z가-힣]/.test(text.replace(/^@/, ''));
            })
          : list;
        for (const entry of Object.values(loaded.index)) {
          if (entry && typeof entry === 'object') entry.creatorNames = clean(entry.creatorNames);
        }
        for (const meta of Object.values(loaded.plotMeta)) {
          if (meta && typeof meta === 'object') meta.creatorNames = clean(meta.creatorNames);
        }
      }

      if (Number(parsed.version || 1) < 2) {
        for (const entry of Object.values(loaded.index)) {
          if (!entry || typeof entry !== 'object') continue;
          delete entry.characterNames;
          delete entry.creatorNames;
        }
        try {
          localStorage.removeItem(BACKGROUND_INDEX_STAMP_KEY);
        } catch (_) {}
      }

      loaded.migratedCompletion=!hasOwn(parsed,'collectionCompletion');
      loaded.collectionCompletion=loaded.migratedCompletion?readLegacyCompletion(loaded.index):normalizeCollectionCompletion(parsed.collectionCompletion);
      return loaded;
    } catch (_) {
      storageReadError='저장된 Room Manager 데이터를 읽지 못했어요. 기존 데이터를 덮어쓰지 않았습니다.';
      return {version:STATE_VERSION,aliases:{},index:{},plotMeta:{},collectionCompletion:{room:0,plot:0}};
    }
  }

  let saveTimer = null;
  let stateDirty = false;

  let lastListScrollAt = 0;
  const LIST_SCROLL_QUIET_MS = 650;

  function listScrollWait() {
    return Math.max(0, LIST_SCROLL_QUIET_MS - (Date.now() - lastListScrollAt));
  }

  function hasPendingCollectedData() {
    return Object.keys(pendingIndex).length > 0 || Object.keys(pendingPlotMeta).length > 0;
  }

  function saveStateNow(force = false) {
    // Normal rendering remains lazy. Explicit final saves must not abandon collected metadata.
    if (force === true && !dataLoaded && hasPendingCollectedData()) {
      ensureDataLoaded();
      stateDirty = true;
    }
    if (force !== true) { stateDirty = true; searchRevision++; }
    clearTimeout(saveTimer);
    saveTimer = null;
    if(indexMode==='read-only'||indexResetting||storageReadError)return false;
    const aliasesSaved=saveAliasesNow();
    if(!stateDirty)return aliasesSaved&&!storageWriteError;
    if(indexConflict)return false;
    // Explicit checkpoints bypass the ordinary rendering debounce.
    if((collectionRunning()||convertRunning)&&force!==true)return false;
    if (force !== true && listScrollWait()) {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveStateNow, listScrollWait());
      return;
    }
    clearTimeout(saveTimer);
    saveTimer = null;
    // 아직 안 읽은 덩어리는 건드리지 않는다. 저장본이 그대로 남아 있어야 한다.
    if (!dataLoaded) {
      stateDirty=hasPendingCollectedData();
      return !stateDirty&&aliasesSaved;
    }
    if(indexMode==='IndexedDB')return queueIndexSave();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: STATE_VERSION,
        aliases: state.aliases,
        index: indexWithAliases(dataIndex),
        plotMeta:dataPlotMeta,collectionCompletion
      }));
      stateDirty=false;storageWriteError='';
      return true;
    }catch(error){
      stateDirty=true;storageWriteError=storageErrorMessage(error);
      console.warn('[Room Manager]',storageWriteError);return false;
    }
  }

  // 인덱스가 커지면 JSON.stringify 비용이 커진다.
  // 렌더 루프에서 매번 저장하면 검색 입력이 눈에 띄게 끊기므로 묶어서 저장한다.
  function saveState() {
    searchRevision++;
    stateDirty = true;
    if (collectionRunning() || convertRunning || saveTimer) return;
    saveTimer = setTimeout(saveStateNow, 400);
  }


  // IndexedDB is authoritative; the pre-migration localStorage index is retained.
  const INDEX_DB='zeta-room-manager-index-v1', INDEX_STORE='snapshots';
  const INDEX_MARKER='zeta-room-manager:idb-authoritative:v1';
  let indexDb=null,indexMode='localStorage',indexBaseline=null,indexEpoch=0,indexRevision=0;
  let indexSavedAt=0,indexRecovered=false,indexInitNote='',indexPending=null,indexPump=null,indexSyncing=false,indexResetting=false,indexChannel=null;
  let indexConflict=false;
  const cloneIndex=value=>JSON.parse(JSON.stringify(value));
  const sameIndexValue=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const objectIndex=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  function validIndexSnapshot(r){
    return objectIndex(r)&&Number.isSafeInteger(r.rev)&&r.rev>=1&&Number.isSafeInteger(r.epoch)&&r.epoch>=0&&
      objectIndex(r.data)&&['aliases','index','plotMeta','collectionCompletion'].every(k=>objectIndex(r.data[k]));
  }
  function indexSnapshot(){
    return cloneIndex({version:STATE_VERSION,aliases:state.aliases,index:indexWithAliases(dataIndex),plotMeta:dataPlotMeta,collectionCompletion});
  }
  function mergeIndexSnapshots(base,local,remote){
    const result={version:STATE_VERSION};
    for(const field of ['aliases','index','plotMeta','collectionCompletion']){
      const b=base[field]||{},l=local[field]||{},r=remote[field]||{},out={...r};
      for(const key of new Set([...Object.keys(b),...Object.keys(l)])){
        if(sameIndexValue(b[key],l[key]))continue;
        if(!sameIndexValue(b[key],r[key])&&!sameIndexValue(l[key],r[key])){
          if(field==='collectionCompletion'&&Number(l[key])>0&&Number(r[key])>0){out[key]=Math.max(l[key],r[key]);continue;}
          throw Object.assign(new Error('다른 탭에서 같은 기록을 수정했어요. 백업 후 다른 탭을 닫고 다시 접속해 주세요.'),{zrmConflict:true});
        }
        if(Object.prototype.hasOwnProperty.call(l,key))Object.defineProperty(out,key,{value:l[key],enumerable:true,writable:true,configurable:true});
        else delete out[key];
      }
      result[field]=out;
    }
    return result;
  }
  function openIndexDb(){
    return new Promise((resolve,reject)=>{
      let done=false,req;
      const finish=(error,db)=>{if(done){db?.close();return;}done=true;clearTimeout(timer);error?reject(error):resolve(db);};
      const timer=setTimeout(()=>finish(new Error('IndexedDB 연결 시간 초과')),4500);
      try{
        req=window.indexedDB.open(INDEX_DB,1);
        req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(INDEX_STORE))req.result.createObjectStore(INDEX_STORE);};
        req.onsuccess=()=>finish(null,req.result);
        req.onerror=()=>finish(req.error||new Error('IndexedDB 연결 실패'));
        req.onblocked=()=>finish(new Error('다른 탭의 저장소 연결이 열려 있어요.'));
      }catch(e){finish(e);}
    });
  }
  // All writes read and update the same store within a single readwrite transaction.
  function indexTransaction(mode,handler){
    return new Promise((resolve,reject)=>{
      let tx,result,error,timer;
      try{
        tx=indexDb.transaction(INDEX_STORE,mode);
        const store=tx.objectStore(INDEX_STORE);
        tx.oncomplete=()=>{clearTimeout(timer);resolve(result);};
        tx.onabort=()=>{clearTimeout(timer);reject(error||tx.error||new Error('IndexedDB 저장 중단'));};
        tx.onerror=()=>{error=error||tx.error;};
        timer=setTimeout(()=>{error=new Error('IndexedDB 처리 시간 초과');try{tx.abort();}catch(_){reject(error);}},10000);
        const a=store.get('current'),b=store.get('previous');let count=0;
        const ready=()=>{if(++count!==2)return;try{result=handler(store,a.result,b.result);}catch(e){error=e;try{tx.abort();}catch(_){clearTimeout(timer);reject(e);}}};
        a.onsuccess=ready;b.onsuccess=ready;
      }catch(e){clearTimeout(timer);reject(e);}
    });
  }
  function recordFromLegacy(){
    const old=loadStoredData();
    if(storageReadError)throw new Error(storageReadError);
    return cloneIndex({version:STATE_VERSION,aliases:state.aliases,index:indexWithAliases(old.index),plotMeta:old.plotMeta,collectionCompletion:old.collectionCompletion});
  }
  function rememberIndexRecord(record,adopt){
    indexRevision=record.rev;indexEpoch=record.epoch;indexSavedAt=record.savedAt||0;
    if(!adopt)return;
    const d=cloneIndex(record.data);
    indexBaseline=cloneIndex(d);
    state.aliases=d.aliases;dataIndex=d.index;dataPlotMeta=d.plotMeta;
    collectionCompletion=normalizeCollectionCompletion(d.collectionCompletion);
    dataLoaded=true;storageReadError='';storageWriteError='';
    plotLookup=null;plotLookupDirty=true;searchRevision++;
    // Keep the small legacy alias cache useful if IDB is temporarily inaccessible.
    try{const raw=JSON.stringify({version:STATE_VERSION,aliases:state.aliases});localStorage.setItem(ALIAS_KEY,raw);lastSavedAliases=raw;}catch(_){}
  }
  async function initIndexStorage(){
    let hadPrimary=false;
    try{hadPrimary=!!localStorage.getItem(INDEX_MARKER);}catch(_){}
    try{
      indexDb=await openIndexDb();
      indexDb.onversionchange=()=>{indexDb.close();storageWriteError='저장소 버전이 바뀌었어요. 새로고침해 주세요.';};
      const loaded=await indexTransaction('readwrite',(store,current,previous)=>{
        if(validIndexSnapshot(current))return {record:current};
        if(validIndexSnapshot(previous)){
          const restored={...previous,rev:previous.rev+1,savedAt:Date.now()};
          store.put(restored,'current');return {record:restored,recovered:true};
        }
        if(current!==undefined||previous!==undefined)throw new Error('저장된 IndexedDB 인덱스가 손상됐어요.');
        const data=recordFromLegacy();
        const record={rev:1,epoch:Date.now(),savedAt:Date.now(),data};
        store.put(record,'current');return {record,migrated:true};
      });
      indexMode='IndexedDB';indexRecovered=!!loaded.recovered;
      rememberIndexRecord(loaded.record,true);
      if(hadPrimary&&loaded.migrated)indexInitNote='IndexedDB 원본을 찾지 못해 남아 있는 이전 저장본을 사용했어요. 최신 기록이 아닐 수 있습니다.';
      if(indexRecovered)indexInitNote='손상된 현재 저장본 대신 직전 저장본을 복원했어요.';
      try{localStorage.setItem(INDEX_MARKER,String(indexRevision));}catch(_){}
      try{if(typeof BroadcastChannel==='function'){indexChannel=new BroadcastChannel(INDEX_DB);indexChannel.onmessage=()=>void syncIndexStorage();}}catch(_){}
      window.addEventListener('storage',e=>{if(e.key===INDEX_MARKER)void syncIndexStorage();});
    }catch(e){
      indexDb?.close();indexDb=null;
      indexMode=hadPrimary?'read-only':'localStorage';
      indexInitNote=hadPrimary?'IndexedDB에 연결하지 못했어요. 이전 저장본만 표시하며 덮어쓰지 않습니다. 새로고침하거나 백업을 확인해 주세요.':'IndexedDB 연결 실패 · 기존 localStorage 방식으로 저장합니다.';
      if(hadPrimary)storageWriteError=indexInitNote;
      console.warn('[Room Manager]',indexInitNote,e?.message);
    }
  }
  function queueIndexSave(){
    if(indexMode!=='IndexedDB'||indexResetting)return false;
    if(indexConflict){stateDirty=true;return false;}
    indexPending=indexSnapshot();stateDirty=false;
    drainIndexQueue();return true;
  }
  function drainIndexQueue(){
    if(!indexPump&&indexPending&&!indexResetting){
      indexPump=(async()=>{
        while(indexPending){
          const local=indexPending;indexPending=null;
          const base=indexBaseline,epoch=indexEpoch;
          try{
            const committed=await indexTransaction('readwrite',(store,current)=>{
              if(!validIndexSnapshot(current)||current.epoch!==epoch)throw Object.assign(new Error('다른 탭에서 저장소를 초기화했어요. 백업 후 새로고침해 주세요.'),{zrmConflict:true});
              const data=mergeIndexSnapshots(base,local,current.data);
              const next={rev:current.rev+1,epoch:current.epoch,savedAt:Date.now(),data};
              store.put(current,'previous');store.put(next,'current');return next;
            });
            // Baseline represents the local snapshot submitted, so unseen remote keys
            // cannot be accidentally treated as locally deleted in a following write.
            indexBaseline=local;rememberIndexRecord(committed,false);
            storageWriteError='';
            if(!indexPending&&!stateDirty)rememberIndexRecord(committed,true);
            signalIndexUpdate();
          }catch(e){
            stateDirty=true;indexPending=null;indexConflict=!!e.zrmConflict;
            storageWriteError=e.zrmConflict?e.message:storageErrorMessage(e);
            console.warn('[Room Manager]',storageWriteError);break;
          }
        }
        return !storageWriteError;
      })().finally(()=>{indexPump=null;if(indexPending&&!indexResetting)drainIndexQueue();});
    }
  }
  function signalIndexUpdate(){
    try{localStorage.setItem(INDEX_MARKER,String(indexRevision));}catch(_){}
    try{indexChannel?.postMessage({rev:indexRevision});}catch(_){}
  }
  async function syncIndexStorage(){
    if(indexMode!=='IndexedDB'||indexSyncing||indexResetting||indexPump||stateDirty||collectionBusy()||indexConflict)return;
    indexSyncing=true;
    try{
      const r=await indexTransaction('readonly',(_,current)=>current);
      if(!validIndexSnapshot(r))throw new Error('IndexedDB 저장본 확인 실패');
      if(r.rev>indexRevision&&!indexPump&&!stateDirty&&!collectionBusy()&&!indexResetting){
        rememberIndexRecord(r,true);scheduleRefresh(true);
      }
    }catch(e){storageWriteError=storageErrorMessage(e);}
    finally{indexSyncing=false;}
  }
  async function saveIndexDurably(){
    const queued=saveStateNow(true);
    if(indexMode!=='IndexedDB')return !!queued;
    if(!queued)return false;
    while(indexPump)await indexPump;
    return !storageWriteError&&!stateDirty&&!indexPending;
  }
  async function replaceIndexStorage(all){
    if(indexMode==='read-only'){alert(indexInitNote);return false;}
    if(indexMode!=='IndexedDB')return true;
    indexResetting=true;
    try{
      if(indexPump)await indexPump;
      const next=await indexTransaction('readwrite',(store,current)=>{
        if(!validIndexSnapshot(current))throw new Error('저장본을 확인하지 못했어요.');
        const data={version:STATE_VERSION,aliases:all?{}:{...current.data.aliases,...state.aliases},index:{},plotMeta:{},collectionCompletion:{room:0,plot:0}};
        const r={rev:current.rev+1,epoch:current.epoch+1,savedAt:Date.now(),data};
        // Deliberate deletion must never be undone by automatic previous-copy recovery.
        store.put(r,'current');store.put(r,'previous');return r;
      });
      stateDirty=false;indexConflict=false;indexPending=null;rememberIndexRecord(next,true);
      try{localStorage.removeItem(STORAGE_KEY);}catch(_){}
      signalIndexUpdate();return true;
    }catch(e){alert('저장소 초기화 실패 · '+(e?.message||e));return false;}
    finally{indexResetting=false;}
  }
  async function showIndexStorageDiagnostics(){
    ensureDataLoaded();
    let persisted='지원 안 함',usage='확인 불가';
    try{
      if(navigator.storage?.persisted){
        let yes=await navigator.storage.persisted();
        if(!yes&&navigator.storage.persist)yes=await navigator.storage.persist();
        persisted=yes?'허용':'미허용';
      }
    }catch(_){persisted='확인 실패';}
    try{const e=await navigator.storage?.estimate?.();if(e?.quota)usage=(e.usage/1048576).toFixed(2)+' / '+(e.quota/1048576).toFixed(2)+' MiB (사이트 전체)';}catch(_){}
    const saved=await saveIndexDurably();
    let persistedCounts='확인 불가', ownSize='확인 불가';
    try{
      const disk=indexMode==='IndexedDB'?(await indexTransaction('readonly',(_,current)=>current))?.data:JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
      if(disk?.index){const entries=Object.values(disk.index);persistedCounts='대화방 '+entries.filter(e=>e?.type==='room').length+'개 / 플롯 '+entries.filter(e=>e?.type==='plot').length+'개';ownSize=(new Blob([JSON.stringify(disk)]).size/1048576).toFixed(2)+' MiB (직렬화 기준)';}
    }catch(_){}
    const report=['Room Manager 저장 진단','저장소: '+indexMode,'저장 상태: '+(saved?'정상':'확인 필요'),'대화방: '+roomCollectionCount()+'개 / 플롯: '+plotCollectionCount()+'개','별명: '+Object.keys(state.aliases).length+'개','전체 수집: 대화방 '+(collectionCompletion.room?'완료':'미확인')+' / 플롯 '+(collectionCompletion.plot?'완료':'미확인'),'최근 IndexedDB 저장: '+(indexSavedAt?new Date(indexSavedAt).toLocaleString():'없음'),'저장본 버전: '+indexRevision,'복구: '+(indexRecovered?'직전 저장본':'없음'),'영속 저장: '+persisted,'디스크 저장본: '+persistedCounts,'Room Manager 저장본 크기: '+ownSize,'저장 용량: '+usage,'오류: '+(storageReadError||storageWriteError||'없음'),indexInitNote].filter(Boolean).join('\n');
    if(typeof prompt==='function')prompt('진단 내용을 복사해 제보할 수 있어요.',report);else alert(report);
  }

  function keyOf(type, id) {
    return `${type}:${id}`;
  }

  // 0.7.0까지는 삭제된 원본(originatedId)을 캐시 키로 삼아, 내 플롯이 살아있어도
  // 캐릭터명을 못 받는 방이 생겼다. 그 흔적을 한 번만 비워 다시 수집하게 한다.
  const CLEANUP_STAMP_KEY = 'zeta-room-manager:cleanup:v071';
  function cleanupLegacyState() {
    if (localStorage.getItem(CLEANUP_STAMP_KEY)) return;

    for (const [plotId, meta] of Object.entries(state.plotMeta || {})) {
      if (!meta) continue;
      const hasNames = (meta.characterNames || []).length || (meta.creatorNames || []).length;
      if (meta.failedAt || meta.missing || !hasNames) delete state.plotMeta[plotId];
    }

    for (const [key, entry] of Object.entries(state.index || {})) {
      if (!entry || entry.type !== 'room') continue;
      delete entry.missingSince;
      delete entry.plotMissing;
    }

    localStorage.setItem(CLEANUP_STAMP_KEY, String(Date.now()));
    localStorage.removeItem('zeta-room-manager:last-full-index-at:v3');
    saveStateNow();
  }

  // 수집 데이터만 비운다. 사용자가 붙인 별명은 유지한다.
  async function resetCollectedIndex() {
    if(!await replaceIndexStorage(false))return false;
    state.index = {};
    state.plotMeta = {};
    collectionCompletion={room:0,plot:0};
    storageReadError='';storageWriteError='';
    plotLookup = null;
    plotLookupDirty = true;
    localStorage.removeItem('zeta-room-manager:last-full-index-at:v3');
    localStorage.removeItem('zeta-room-manager:last-plot-index-at:v1');
    localStorage.removeItem('zeta-room-manager:last-plot-index-at:v2');
    localStorage.removeItem(PLOT_COLLECTION_STAMP_KEY);
    localStorage.removeItem(ROOM_COLLECTION_STAMP_KEY);
    localStorage.removeItem(ROOM_API_BACKFILL_LOCK_KEY);
    localStorage.removeItem(LEGACY_ROOM_API_BACKFILL_LOCK_KEY);
    localStorage.removeItem(CLEANUP_STAMP_KEY);
    stateDirty=true;return await saveIndexDurably();
  }

  // 전부 지우고 처음부터 다시 수집한다. 별명은 유지된다.
  window.zrmResetIndex = async function () {
    if (!requireCollectionIdle()) return '작업 진행 중';
    if(!await resetCollectedIndex())return '인덱스 초기화 실패';
    return '인덱스를 비웠습니다. 별명은 그대로입니다. 대화방/플롯 목록에서 전체 수집을 다시 실행해 주세요.';
  };

  async function deleteAllRoomManagerData() {
    if (collectionBusy()) {
      alert('수집 중에는 데이터를 삭제할 수 없습니다. 먼저 중지를 눌러 주세요.');
      return false;
    }

    if (!confirm(
      'Room Manager 데이터를 전부 삭제할까요?' +
      '\n\n삭제되는 항목' +
      '\n· 저장된 대화방/플롯' +
      '\n· 캐릭터명/제작자명' +
      '\n· 별명' +
      '\n· 수집 기록' +
      '\n\n이 작업은 되돌릴 수 없습니다.'
    )) return false;

    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }

    if(!await replaceIndexStorage(true))return false;
    state.aliases = {};
    state.index = {};
    state.plotMeta = {};
    collectionCompletion={room:0,plot:0};
    storageReadError='';storageWriteError='';
    plotLookup = null;
    plotLookupDirty = true;

    const keys = [
      STORAGE_KEY,
      ALIAS_KEY,
      BACKGROUND_INDEX_STAMP_KEY,
      PLOT_COLLECTION_STAMP_KEY,
      ROOM_COLLECTION_STAMP_KEY,
      ROOM_API_BACKFILL_LOCK_KEY,
      LEGACY_ROOM_API_BACKFILL_LOCK_KEY,
      CLEANUP_STAMP_KEY,
      NO_API_CLEANUP_STAMP_KEY,
      'zeta-room-manager:last-plot-index-at:v1',
      'zeta-room-manager:last-plot-index-at:v2'
    ];
    for (const key of keys) {
      try { localStorage.removeItem(key); } catch (_) {}
    }

    lastSavedAliases = null;
    stateDirty = false;
    searchRevision++;
    roomCollectionProgress = { running: false, count: 0 };
    plotCollectionProgress = { running: false, count: 0 };
    renderCollectionTools();
    scheduleRefresh();
    alert('Room Manager 데이터를 전부 삭제했습니다.');
    return true;
  }

  window.zrmDeleteAllData = deleteAllRoomManagerData;

  const NO_API_CLEANUP_STAMP_KEY = 'zeta-room-manager:no-api-cleanup:v1';
  function cleanupOldApiFlags() {
    if (localStorage.getItem(NO_API_CLEANUP_STAMP_KEY)) return;
    for (const entry of Object.values(state.index || {})) {
      if (!entry || typeof entry !== 'object') continue;
      delete entry.missingSince;
      delete entry.plotMissing;
    }
    for (const meta of Object.values(state.plotMeta || {})) {
      if (!meta || typeof meta !== 'object') continue;
      delete meta.failedAt;
      delete meta.failCount;
      delete meta.missing;
      delete meta.missingAt;
      delete meta.emptyDetail;
      delete meta.detailFetchedAt;
    }
    localStorage.setItem(NO_API_CLEANUP_STAMP_KEY, String(Date.now()));
    saveStateNow();
  }

  function normalizeText(value) {
    // 제타에서 제목이 빈 플롯은 한글 채움문자(ㅤ) 등으로 채워져 있다.
    return String(value || '')
      .replace(/[\u115F\u1160\u3164\u2800\uFFA0\u200B-\u200D\uFEFF]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function collectSearchMeta(item, titleEl) {
    const characterNames = [];
    const creatorNames = [];
    const originalTitle = normalizeText(titleEl?.dataset?.zrmOriginalTitle || titleEl?.textContent);

    const addUnique = (list, value) => {
      const text = normalizeText(value);
      if (!text || text === originalTitle || text.length > 100) return;
      if (/^(?:이미지|썸네일|프로필|avatar|image|thumbnail)$/i.test(text)) return;
      if (!list.includes(text)) list.push(text);
    };

    const elements = [item, ...Array.from(item?.querySelectorAll?.('*') || []).slice(0, 180)];
    for (const el of elements) {
      if (!el) continue;

      for (const [key, value] of Object.entries(el.dataset || {})) {
        const compact = key.toLowerCase().replace(/[_-]/g, '');
        if (compact.includes('character') && /(name|nickname|display)/.test(compact)) addUnique(characterNames, value);
        if (
          (compact.includes('creator') || compact.includes('author') || compact.includes('writer')) &&
          /(name|nickname|display|username|handle)/.test(compact)
        ) addUnique(creatorNames, value);
      }

      const component = String(el.dataset?.sentryComponent || '').toLowerCase();
      if (component.includes('character')) addUnique(characterNames, el.getAttribute?.('aria-label'));
      if (component.includes('creator') || component.includes('author')) addUnique(creatorNames, el.getAttribute?.('aria-label'));

      if (el.matches?.('img[alt]')) addUnique(characterNames, el.getAttribute('alt'));
      if (el.matches?.('[aria-label*="캐릭터"], [aria-label*="character" i]')) addUnique(characterNames, el.getAttribute('aria-label'));
      if (el.matches?.('[aria-label*="제작자"], [aria-label*="creator" i], [aria-label*="author" i]')) addUnique(creatorNames, el.getAttribute('aria-label'));
      if (el.matches?.('a[href*="/character/"], a[href*="/characters/"]')) addUnique(characterNames, el.textContent);
      if (el.matches?.('a[href*="/creator/"], a[href*="/creators/"], a[href*="/author/"], a[href*="/authors/"]')) {
        addUnique(creatorNames, el.textContent);
      }
    }

    const fiberKey = Object.keys(item || {}).find(key => key.startsWith('__reactFiber'));
    let fiber = fiberKey ? item[fiberKey] : null;
    const seen = new WeakSet();
    let inspected = 0;

    const cleanKey = value => String(value || '').toLowerCase().replace(/[_-]/g, '');

    const inspect = (value, path = [], depth = 0) => {
      if (value == null || depth > 7 || inspected > 1200) return;

      if (typeof value === 'string') {
        const leaf = cleanKey(path[path.length - 1]);
        const context = path.map(cleanKey).join('.');
        // persona/user 는 "로그인한 나"를 가리키는 경우가 많아 캐릭터로 보지 않는다.
        const charContext = /character|characters|charprofile|chatprofile/.test(context);
        const creatorContext = /creator|author|writer/.test(context);
        const nameLeaf = /^(?:name|nickname|displayname|username|handle|charactername|charname|characternickname|characterdisplayname)$/.test(leaf);

        if (
          /^(?:charactername|charname|characternickname|characterdisplayname)$/.test(leaf) ||
          (charContext && nameLeaf)
        ) addUnique(characterNames, value);

        if (
          /^(?:creatorname|creatornickname|creatordisplayname|authorname|authornickname|writername|writernickname)$/.test(leaf) ||
          (creatorContext && nameLeaf)
        ) addUnique(creatorNames, value);

        return;
      }

      if (typeof value !== 'object' || seen.has(value)) return;
      seen.add(value);
      inspected++;

      if (Array.isArray(value)) {
        for (let i = 0; i < Math.min(value.length, 60); i++) {
          inspect(value[i], path.concat(String(i)), depth + 1);
          if (inspected > 1200) break;
        }
        return;
      }

      for (const [key, child] of Object.entries(value)) {
        if (['children', 'ref', '_owner', 'return', 'stateNode'].includes(key)) continue;
        inspect(child, path.concat(key), depth + 1);
        if (inspected > 1200) break;
      }
    };

    // 이 항목 자체를 렌더한 컴포넌트의 props 중, 항목에 속한 값만 본다.
    // 조상으로 멀리 올라가면 로그인 사용자·페르소나·목록 전체 데이터가 걸려서
    // 모든 항목에 똑같은 캐릭터명이 붙고, 그 이름으로 검색하면 전부 매칭된다.
    const ITEM_SCOPED = /^(?:plot|room|character|characters|chatprofile|chatprofiles|characterprofiles)$/;

    for (let depth = 0; fiber && depth < 4; depth++, fiber = fiber.return) {
      for (const props of [fiber.memoizedProps, fiber.pendingProps]) {
        if (!props || typeof props !== 'object' || Array.isArray(props)) continue;

        // props 자체가 플롯/캐릭터 객체인 경우(펼쳐서 넘긴 경우)
        if (props.characters || props.chatProfiles) inspect(props, ['props'], 0);

        for (const [key, value] of Object.entries(props)) {
          if (!ITEM_SCOPED.test(cleanKey(key))) continue;
          inspect(value, ['props', key], 1);
        }
      }
      if (characterNames.length && creatorNames.length) break;
    }

    return {
      characterNames: characterNames.slice(0, 10),
      creatorNames: creatorNames.slice(0, 10)
    };
  }

  function reactRoomPlotMeta(item) {
    const fiberKey = Object.keys(item || {}).find(key => key.startsWith('__reactFiber$'));
    const root = fiberKey ? item[fiberKey] : null;
    if (!root) return null;

    const queue = [root];
    const seen = new Set();
    let inspected = 0;

    while (queue.length && inspected < 220) {
      const fiber = queue.shift();
      if (!fiber || seen.has(fiber)) continue;
      seen.add(fiber);
      inspected++;

      for (const props of [fiber.pendingProps, fiber.memoizedProps]) {
        const plot = props && (props.plot || props.room?.plot || props.initialRoom?.plot || props.data?.room?.plot);
        if (plot && typeof plot === 'object' && normalizeText(plot.id || plot.plotId)) return plot;
      }

      if (fiber.child) queue.push(fiber.child);
      if (fiber.sibling) queue.push(fiber.sibling);
    }
    return null;
  }

  function uniqueTexts() {
    const out = [];
    for (const list of arguments) {
      for (const value of Array.isArray(list) ? list : []) {
        const text = normalizeText(value);
        if (text && !out.includes(text)) out.push(text);
      }
    }
    return out;
  }

  function plotCharacterNames(plot) {
    const names = [];
    const add = value => {
      const text = normalizeText(value);
      if (text && !names.includes(text)) names.push(text);
    };
    const push = list => {
      for (const character of Array.isArray(list) ? list : []) {
        add(character && (
          character.name ||
          character.nickname ||
          character.displayName ||
          character.display_name ||
          character.characterName
        ));
      }
    };

    add(plot && plot.firstCharacterName);
    add(plot && plot.characterName);
    push(plot && plot.characters);
    push(plot && plot.characterProfiles);
    push(plot && plot.chatProfiles);
    push(plot && plot.plotCharacters);
    push(plot && plot.about && plot.about.characters);
    push(plot && plot.draft && plot.draft.characters);
    push(plot && plot.draft && plot.draft.characterProfiles);
    push(plot && plot.draft && plot.draft.chatProfiles);
    push(plot && plot.draft && plot.draft.about && plot.draft.about.characters);

    return names.slice(0, 20);
  }

  function plotCreatorNames(plot) {
    const names = [];
    const add = value => {
      const text = normalizeText(value);
      if (text && !names.includes(text)) names.push(text);
    };
    const addObject = creator => {
      if (!creator || typeof creator !== 'object') return;
      add(creator.name);
      add(creator.nickname);
      add(creator.displayName);
      add(creator.display_name);
      add(creator.username);
      add(creator.handle);
      add(creator.creatorName);
      if (creator.profile && typeof creator.profile === 'object') {
        addObject(creator.profile);
      }
    };

    add(plot && plot.creatorName);
    add(plot && plot.creatorNickname);
    add(plot && plot.authorName);
    add(plot && plot.writerName);

    addObject(plot && plot.creator);
    addObject(plot && plot.author);
    addObject(plot && plot.writer);
    addObject(plot && plot.owner);
    addObject(plot && plot.user);
    addObject(plot && plot.creatorUser);

    return names.slice(0, 10);
  }

  function looksLikePlotData(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const id = normalizeText(value.id || value.plotId);
    if (!id) return false;
    return Boolean(
      value.originatedId || value.originalId ||
      value.creator || value.author || value.writer || value.creatorUser ||
      value.creatorName || value.creatorNickname || value.authorName || value.writerName ||
      Array.isArray(value.characters) || Array.isArray(value.characterProfiles) ||
      Array.isArray(value.chatProfiles) || Array.isArray(value.plotCharacters) ||
      value.draft || value.about ||
      value.initialRoomImageUrl || value.shortDescription || value.longDescription ||
      value.mode || value.status
    );
  }

  function mergeMetaIntoIndex(meta, options = {}) {
    if (!meta) return;
    const ids = new Set([
      normalizeText(meta.canonicalId),
      normalizeText(meta.plotId),
      normalizeText(meta.sourcePlotId),
      normalizeText(meta.originatedId)
    ].filter(Boolean));
    const metaName = normalizeText(meta.name).toLocaleLowerCase('ko-KR');
    const metaImage = imageKeyOf(meta.image);
    const replaceNames = Boolean(options.replaceNames);
    const strictIds = Boolean(options.strictIds);

    for (const entry of Object.values(state.index || {})) {
      if (!entry || typeof entry !== 'object') continue;
      const entryIds = [
        normalizeText(entry.type === 'plot' ? entry.id : ''),
        normalizeText(entry.plotId),
        normalizeText(entry.originatedId)
      ].filter(Boolean);
      const linkedById = entryIds.some(id => ids.has(id));
      const linkedByName = !strictIds && !linkedById
        && metaName
        && normalizeText(entry.original).toLocaleLowerCase('ko-KR') === metaName;
      const linkedByImage = !strictIds && !linkedById && !linkedByName
        && metaImage
        && imageKeyOf(entry.image) === metaImage;
      if (!linkedById && !linkedByName && !linkedByImage) continue;

      if (replaceNames) {
        entry.characterNames = uniqueTexts(meta.characterNames);
        entry.creatorNames = uniqueTexts(meta.creatorNames);
        delete entry.needsProfileRefresh;
      } else {
        entry.characterNames = uniqueTexts(entry.characterNames, meta.characterNames);
        entry.creatorNames = uniqueTexts(entry.creatorNames, meta.creatorNames);
      }
    }
  }

  function harvestPlotDataTree(root, options = {}) {
    if (!root || typeof root !== 'object') return 0;
    const seen = new WeakSet();
    const stack = [{ value: root, depth: 0 }];
    const maxDepth = Number(options.maxDepth || 9);
    const maxNodes = Number(options.maxNodes || 5000);
    let nodes = 0;
    let harvested = 0;

    while (stack.length && nodes < maxNodes) {
      const current = stack.pop();
      const value = current.value;
      if (!value || typeof value !== 'object' || seen.has(value)) continue;
      seen.add(value);
      nodes++;

      if (looksLikePlotData(value)) {
        const meta = ingestPlotMeta(value, value.id || value.plotId, value.originatedId || value.originalId);
        if (meta) {
          mergeMetaIntoIndex(meta);
          harvested++;
        }
      }

      if (current.depth >= maxDepth) continue;
      if (Array.isArray(value)) {
        for (let i = Math.min(value.length, 120) - 1; i >= 0; i--) {
          const child = value[i];
          if (child && typeof child === 'object') stack.push({ value: child, depth: current.depth + 1 });
        }
        continue;
      }

      for (const [key, child] of Object.entries(value)) {
        if (['children', 'ref', '_owner', 'return', 'stateNode'].includes(key)) continue;
        if (child && typeof child === 'object') stack.push({ value: child, depth: current.depth + 1 });
      }
    }

    if (harvested) saveState();
    return harvested;
  }

  function harvestReactPlotData(item) {
    const fiberKey = Object.keys(item || {}).find(key => key.startsWith('__reactFiber$'));
    let fiber = fiberKey ? item[fiberKey] : null;
    if (!fiber) return 0;

    let harvested = 0;
    for (let depth = 0; fiber && depth < 10; depth++, fiber = fiber.return) {
      for (const props of [fiber.memoizedProps, fiber.pendingProps]) {
        if (!props || typeof props !== 'object') continue;
        harvested += harvestPlotDataTree(props, { maxDepth: 7, maxNodes: 1800 });
      }
      if (harvested > 6) break;
    }
    return harvested;
  }

  function shouldInspectNativeResponse(url) {
    const text = String(url || '');
    return /(?:api\.zeta-ai\.io|zeta-ai\.io).*\/(?:v1\/plots|v2\/rooms)(?:[/?#]|$)/i.test(text);
  }

  function inspectNativeResponsePayload(payload) {
    if (!collectionRunning()) return;
    const count = harvestPlotDataTree(payload, { maxDepth: 10, maxNodes: 12000 });
    if (count) saveState();
  }

  // 페이지가 보낸 요청 헤더에서 클라이언트 버전을 주워 담는다.
  // 제타가 버전을 올려도 스크립트를 고칠 필요가 없다.
  function rememberClientVersion(value) {
    const version = normalizeText(value);
    if (!version || !/^[\d.]+$/.test(version)) return;
    if (version === observedClientVersion) return;
    observedClientVersion = version;
    try { localStorage.setItem(CLIENT_VERSION_KEY, version); } catch (_) {}
  }

  function clientVersion() {
    if (observedClientVersion) return observedClientVersion;
    try {
      const stored = normalizeText(localStorage.getItem(CLIENT_VERSION_KEY));
      if (stored) {
        observedClientVersion = stored;
        return stored;
      }
    } catch (_) {}
    return WEB_CLIENT_VERSION_FALLBACK;
  }

  function captureClientVersionFromHeaders(init) {
    try {
      const headers = init && init.headers;
      if (!headers) return;
      if (typeof headers.get === 'function') {
        rememberClientVersion(headers.get('X-Client-Version'));
        return;
      }
      if (Array.isArray(headers)) {
        for (const pair of headers) {
          if (pair && /^x-client-version$/i.test(pair[0])) rememberClientVersion(pair[1]);
        }
        return;
      }
      for (const [name, value] of Object.entries(headers)) {
        if (/^x-client-version$/i.test(name)) rememberClientVersion(value);
      }
    } catch (_) {}
  }

  function nativeDeletedRoomId(method, url) {
    if (String(method || 'GET').toUpperCase() !== 'DELETE') return '';
    try {
      const parsed = new URL(String(url || ''), location.href);
      if (parsed.hostname.toLowerCase() !== 'api.zeta-ai.io') return '';
      const match = parsed.pathname.match(/^\/v1\/rooms\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i);
      return match ? match[1] : '';
    } catch (_) {
      return '';
    }
  }

  function applyNativeRoomDeletion(method, url, ok) {
    if (!ok) return false;
    const roomId = nativeDeletedRoomId(method, url);
    if (!roomId) return false;

    // 응답 직후 남아 있는 이전 DOM/대화 화면이 다시 putEntry() 하지 못하게 먼저 잠근다.
    recentlyDeletedRoomIds.set(roomId, Date.now() + 60000);
    const changed = removeRoomManagerRoom(roomId);

    lastRoomContextRecord = null;
    document.getElementById(NATIVE_RESULTS_ID)?.remove();

    // 라우팅/DOM 정리가 뒤늦게 일어나도 저장본에서 한 번 더 확실히 제거한다.
    setTimeout(() => removeRoomManagerRoom(roomId), 500);
    setTimeout(() => removeRoomManagerRoom(roomId), 1800);
    scheduleRefresh();
    return changed;
  }

  function requestJsonBody(body) {
    if (!body) return null;
    if (typeof body === 'string') {
      try { return JSON.parse(body); } catch (_) { return null; }
    }
    if (body instanceof URLSearchParams) {
      try { return Object.fromEntries(body.entries()); } catch (_) { return null; }
    }
    return null;
  }

  function nativeDeletedPlotId(method, url, body) {
    if (String(method || 'GET').toUpperCase() !== 'PATCH') return '';
    let parsed = null;
    try { parsed = new URL(String(url || ''), location.href); } catch (_) { return ''; }
    if (parsed.hostname.toLowerCase() !== 'api.zeta-ai.io') return '';
    const match = parsed.pathname.match(/^\/v1\/plots\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/status\/?$/i);
    if (!match) return '';
    const data = requestJsonBody(body);
    return normalizeText(data?.status).toUpperCase() === 'DELETE' ? match[1] : '';
  }

  function applyNativePlotDeletion(method, url, body, ok) {
    if (!ok) return false;
    const plotId = nativeDeletedPlotId(method, url, body);
    if (!plotId) return false;
    recentlyDeletedPlotIds.set(plotId, Date.now() + 60000);
    removeDeletedPlotFromRoomManager(plotId);
    if (!plotDeleting) saveStateNow();
    document.getElementById(PLOT_NATIVE_RESULTS_ID)?.remove();
    setTimeout(() => removeDeletedPlotFromRoomManager(plotId), 500);
    setTimeout(() => removeDeletedPlotFromRoomManager(plotId), 1800);
    scheduleRefresh();
    return true;
  }

  function installPassiveNativeDataCapture() {
    if (window.__zrmPassiveNativeCaptureVersion === SCRIPT_VERSION) return;
    window.__zrmPassiveNativeCaptureVersion = SCRIPT_VERSION;

    // 새 요청은 만들지 않는다. 제타 페이지가 원래 보내는 fetch/XHR 응답만 복사해 읽는다.
    const originalFetch = window.fetch;
    if (typeof originalFetch === 'function') {
      window.fetch = async function () {
        let requestMethod = 'GET';
        let requestUrl = '';
        let requestBody = null;
        try {
          const first = arguments[0];
          const init = arguments[1] || {};
          if (first && typeof first !== 'string' && first.headers) captureClientVersionFromHeaders(first);
          captureClientVersionFromHeaders(init);
          requestMethod = String(init.method || (first && typeof first !== 'string' && first.method) || 'GET').toUpperCase();
          requestUrl = typeof first === 'string' ? first : first && first.url;
          requestBody = init.body ?? null;
        } catch (_) {}

        const tracked = requestMethod === 'GET' && /\/v2\/rooms(?:[/?#]|$)/i.test(requestUrl || '');
        const ticket = tracked ? {} : null;
        if (ticket) pendingRoomListRequests.add(ticket);
        let response;
        try {
          response = await originalFetch.apply(this, arguments);
        } finally {
          if (ticket) pendingRoomListRequests.delete(ticket);
        }
        try {
          applyNativeRoomDeletion(requestMethod, requestUrl, response.ok);
          applyNativePlotDeletion(requestMethod, requestUrl, requestBody, response.ok);
          if (collectionRunning() && shouldInspectNativeResponse(requestUrl)) {
            const clone = response.clone();
            clone.json().then(inspectNativeResponsePayload).catch(() => {});
          }
        } catch (_) {}
        return response;
      };
    }

    const xhrOpen = XMLHttpRequest.prototype.open;
    const xhrSend = XMLHttpRequest.prototype.send;
    const xhrSetHeader = XMLHttpRequest.prototype.setRequestHeader;
    const xhrUrl = new WeakMap();
    const xhrMethod = new WeakMap();

    XMLHttpRequest.prototype.open = function (method, url) {
      try {
        xhrUrl.set(this, String(url || ''));
        xhrMethod.set(this, String(method || 'GET').toUpperCase());
      } catch (_) {}
      return xhrOpen.apply(this, arguments);
    };

    XMLHttpRequest.prototype.setRequestHeader = function (name, value) {
      if (/^x-client-version$/i.test(String(name || ''))) rememberClientVersion(value);
      return xhrSetHeader.apply(this, arguments);
    };

    XMLHttpRequest.prototype.send = function (body) {
      const xhr = this;
      const url = xhrUrl.get(xhr) || '';
      const method = xhrMethod.get(xhr) || 'GET';

      xhr.addEventListener('load', () => {
        try {
          const ok = xhr.status >= 200 && xhr.status < 300;
          applyNativeRoomDeletion(method, url, ok);
          applyNativePlotDeletion(method, url, body, ok);

          if (!collectionRunning() || !shouldInspectNativeResponse(url)) return;
          if (xhr.responseType === 'json' && xhr.response) {
            inspectNativeResponsePayload(xhr.response);
            return;
          }
          if (!xhr.responseType || xhr.responseType === 'text') {
            const responseBody = xhr.responseText;
            if (responseBody && /^[\s]*[\[{]/.test(responseBody)) {
              inspectNativeResponsePayload(JSON.parse(responseBody));
            }
          }
        } catch (_) {}
      }, { once: true });

      const tracked = method === 'GET' && /\/v2\/rooms(?:[/?#]|$)/i.test(url);
      const ticket = tracked ? {} : null;
      if (ticket) {
        pendingRoomListRequests.add(ticket);
        xhr.addEventListener('loadend', () => pendingRoomListRequests.delete(ticket), { once: true });
      }
      try {
        return xhrSend.apply(this, arguments);
      } catch (error) {
        if (ticket) pendingRoomListRequests.delete(ticket);
        throw error;
      }
    };
  }


  // ── 대화방 이름 API 보충 ─────────────────────────────────────────────
  // 옛 API 인덱서에서 검증했던 인증/GET 부분만 복구한다.
  // /v2/rooms 로 방 목록을 가져오지 않고, 스크롤로 수집된 방의 /v1/plots/{id}만 조회한다.
  function readCookie(name) {
    try {
      const wanted = name + '=';
      for (const part of String(document.cookie || '').split(';')) {
        const text = part.trim();
        if (text.startsWith(wanted)) return decodeURIComponent(text.slice(wanted.length));
      }
    } catch (_) {}
    return '';
  }

  function tokenFromValue(value) {
    let text = normalizeText(value);
    if (!text) return '';
    try {
      const parsed = JSON.parse(text);
      if (typeof parsed === 'string') text = parsed;
      else if (parsed && typeof parsed === 'object') {
        text = normalizeText(parsed.accessToken || parsed.access_token || parsed.token || parsed.TOKEN);
      }
    } catch (_) {}
    text = text.replace(/^Bearer\s+/i, '');
    const match = text.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/);
    return match ? match[0] : '';
  }

  function findStorageToken() {
    for (const storage of [localStorage, sessionStorage]) {
      try {
        for (let i = 0; i < storage.length; i++) {
          const key = storage.key(i) || '';
          if (!/token|auth|session/i.test(key)) continue;
          const token = tokenFromValue(storage.getItem(key));
          if (token) return token;
        }
      } catch (_) {}
    }
    return '';
  }

  function zetaAccessToken() {
    return tokenFromValue(readCookie('TOKEN')) || findStorageToken();
  }

  function jwtPayload(token) {
    try {
      const part = token.split('.')[1];
      if (!part) return {};
      const padded = part.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - part.length % 4) % 4);
      const binary = atob(padded);
      const bytes = Array.from(binary, ch => '%' + ('00' + ch.charCodeAt(0).toString(16)).slice(-2)).join('');
      return JSON.parse(decodeURIComponent(bytes));
    } catch (_) {
      return {};
    }
  }

  function zetaDeviceId(token) {
    const cookie = normalizeText(readCookie('DEVICE_ID'));
    if (cookie) return cookie;
    for (const storage of [localStorage, sessionStorage]) {
      for (const key of ['DEVICE_ID', 'deviceId', 'device_id']) {
        try {
          const value = normalizeText(storage.getItem(key));
          if (value) return value.replace(/^"|"$/g, '');
        } catch (_) {}
      }
    }
    return normalizeText(jwtPayload(token).did);
  }

  function roomApiHeaders() {
    const token = zetaAccessToken();
    const deviceId = zetaDeviceId(token);
    const version = clientVersion();
    const headers = {
      Accept: 'application/json',
      'X-Client-Version': version,
      'X-Client-Native-Version': version,
      'X-Client-Type': 'web',
      'X-Device-Type': /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'web' : 'pc_web',
      'X-User-Language': 'KOREAN'
    };
    if (token) headers.Authorization = 'Bearer ' + token;
    if (deviceId) headers['X-Sticky'] = deviceId;
    return headers;
  }

  async function roomApiRequest(plotId) {
    if (Date.now() < roomApiUnavailableUntil) {
      return { ok: false, status: 0, data: null, blocked: true };
    }

    try {
      const response = await fetch(API_BASE + '/v1/plots/' + encodeURIComponent(plotId), {
        method: 'GET',
        headers: roomApiHeaders(),
        credentials: 'include',
        cache: 'no-store'
      });

      if (response.status === 401 || response.status === 403) {
        roomApiUnavailableUntil = Date.now() + 60000;
        return { ok: false, status: response.status, data: null, blocked: true };
      }
      if (response.status === 429) {
        roomApiUnavailableUntil = Date.now() + 30000;
        return { ok: false, status: 429, data: null, blocked: true };
      }
      if (!response.ok) return { ok: false, status: response.status, data: null };
      return { ok: true, status: response.status, data: await response.json() };
    } catch (_) {
      roomApiUnavailableUntil = Date.now() + 30000;
      return { ok: false, status: 0, data: null, blocked: true };
    }
  }

  function unwrapRoomApi(payload) {
    if (!payload || typeof payload !== 'object') return payload;
    if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) return payload.data;
    return payload;
  }

  function canonicalPlotId(plotId, originatedId) {
    // 내 계정에 있는 실제 플롯(plot.id)을 우선한다.
    // originatedId는 원본이며, 원본이 삭제된 경우 조회가 영구 실패한다.
    return normalizeText(plotId) || normalizeText(originatedId);
  }

  // 방 목록 데이터에는 플롯 ID가 없는 경우가 많다. 그러면 내 플롯에서 모은
  // 캐릭터·제작자명이 방으로 흘러가지 못한다. ID가 없을 때는 이름으로 잇는다.
  // 같은 이름의 플롯이 둘 이상이면 어느 쪽인지 알 수 없으므로 잇지 않는다.
  // 썸네일 주소는 플롯마다 고유한 UUID 경로다.
  //   https://image.zeta-ai.io/plot-cover-image/<uuid>/<uuid>.png?w=96&q=75&f=webp
  // 표시 크기에 따라 쿼리만 달라지므로 경로만 비교하면 같은 플롯인지 알 수 있다.
  function imageKeyOf(value) {
    const text = normalizeText(value).split('?')[0];
    if (!text) return '';
    const match = text.match(/^https?:\/\/[^/]+\/(.+)$/);
    const path = match ? match[1] : text;
    return path.length < 8 ? '' : path.toLocaleLowerCase('ko-KR');
  }

  let plotLookup = null;
  let plotLookupDirty = true;

  function plotLookupTables() {
    if (plotLookup && !plotLookupDirty) return plotLookup;

    const byName = new Map();
    const byImage = new Map();
    const add = (map, key, meta) => {
      if (!key) return;
      if (map.has(key) && map.get(key) !== meta) map.set(key, 'ambiguous');
      else map.set(key, meta);
    };

    for (const meta of Object.values(state.plotMeta || {})) {
      if (!meta) continue;
      add(byName, normalizeText(meta.name).toLocaleLowerCase('ko-KR'), meta);
      add(byImage, imageKeyOf(meta.image), meta);
    }

    plotLookup = { byName, byImage };
    plotLookupDirty = false;
    return plotLookup;
  }

  function plotMetaByName(name) {
    const wanted = normalizeText(name).toLocaleLowerCase('ko-KR');
    if (!wanted) return null;
    const hit = plotLookupTables().byName.get(wanted);
    return hit && hit !== 'ambiguous' ? hit : null;
  }

  // 방 제목을 바꿨거나 플롯명과 달라도, 썸네일이 같으면 같은 플롯이다.
  function plotMetaByImage(image) {
    const wanted = imageKeyOf(image);
    if (!wanted) return null;
    const hit = plotLookupTables().byImage.get(wanted);
    return hit && hit !== 'ambiguous' ? hit : null;
  }

  function plotMetaForEntry(entry) {
    if (!entry) return null;
    const canonical = canonicalPlotId(entry.plotId, entry.originatedId);
    return (canonical && state.plotMeta[canonical])
      || (entry.plotId && state.plotMeta[entry.plotId])
      || (entry.originatedId && state.plotMeta[entry.originatedId])
      || plotMetaByName(entry.original)
      || plotMetaByImage(entry.image)
      || null;
  }

  function searchValues(entry) {
    const characters = Array.isArray(entry?.characterNames) ? entry.characterNames : [];
    const creators = Array.isArray(entry?.creatorNames) ? entry.creatorNames : [];
    const meta = plotMetaForEntry(entry);
    const metaCharacters = Array.isArray(meta?.characterNames) ? meta.characterNames : [];
    const metaCreators = Array.isArray(meta?.creatorNames) ? meta.creatorNames : [];
    return [
      entryAlias(entry),
      entry?.original,
      meta?.name,
      ...characters,
      ...creators,
      ...metaCharacters,
      ...metaCreators
    ].map(normalizeText).filter(Boolean);
  }

  function matchesSearch(entry, query) {
    return searchValues(entry).some(value => value.toLocaleLowerCase('ko-KR').includes(query));
  }

  // 제타에는 제목이 공백인 플롯·방이 실제로 존재한다.
  // 숨기면 영영 찾을 수 없으므로, 플롯명 → 대체 표기 순으로 보여준다.
  function entryTitle(entry) {
    const meta = plotMetaForEntry(entry);
    return entryAlias(entry)
      || normalizeText(entry?.original)
      || normalizeText(meta && meta.name)
      || '(제목 없음)';
  }

  // 플롯이 삭제됐거나 제타 목록에서 사라진 방은 눌러도 "없는 페이지"로 간다.
  function isDeadEntry(entry) {
    if (!entry) return true;
    // 크리에이터 센터의 내 플롯은 비공개라 API가 404를 줄 수 있으므로 숨기지 않는다.
    if (entry.type !== 'room') return false;
    if (entry.missingSince) return true;
    if (entry.plotMissing) return true;
    const meta = plotMetaForEntry(entry);
    return Boolean(meta && meta.missing);
  }


  // 전체 검색 범위는 사용자가 한 번 수동 수집한 로컬 인덱스 기준이다.
  function indexStatusText() {
    if (roomCollectionProgress.running) {
      return '대화방 전체 수집 중 · 현재 ' + roomCollectionProgress.count + '개 저장됨';
    }
    return collectionSearchNotice('room','저장된 대화방이 없어요. Room Manager의 ‘전체 수집’을 한 번 실행해 주세요.');
  }

  function noteElement(text) {
    const note = document.createElement('div');
    note.className = 'zrm-native-note';
    note.textContent = text;
    return note;
  }

  function searchDetail(entry, fallback) {
    const parts = [];
    const alias = entryAlias(entry);
    if (alias && normalizeText(entry?.original) && alias !== entry.original) {
      parts.push(entry.original);
    }
    const meta = plotMetaForEntry(entry);
    const characterName = uniqueTexts(entry?.characterNames, meta && meta.characterNames)[0];
    const creatorName = uniqueTexts(entry?.creatorNames, meta && meta.creatorNames)[0];
    if (characterName) parts.push('캐릭터: ' + characterName);
    if (creatorName) parts.push('제작자: ' + creatorName);
    return parts.join(' · ') || fallback;
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function roomItemsFromDocument(doc) {
    const scope = doc.querySelector('[data-sentry-component="RoomList"]') || doc;
    const roomItems = new Set(scope.querySelectorAll('[data-sentry-component="SwipeableRoomListItem"]'));
    scope.querySelectorAll('a[href*="/rooms/"]').forEach(link => {
      const item = link.closest('[data-sentry-component="SwipeableRoomListItem"], li, [role="listitem"]')
        || (link.parentElement && link.parentElement.parentElement);
      if (item) roomItems.add(item);
    });
    return Array.from(roomItems);
  }

  function harvestRoomDocument(doc) {
    let harvested = 0;
    for (const item of roomItemsFromDocument(doc)) {
      const record = parseItem(item, 'room', true);
      if (!record) continue;
      if (forceReconcileSeenRoomKeys) forceReconcileSeenRoomKeys.add(record.key);
      applyAlias(record);
      harvested++;
    }
    if (harvested) saveState();
    return harvested;
  }

  function ingestPlotMeta(plot, plotIdHint, originatedIdHint) {
    if (!plot || typeof plot !== 'object') return null;

    const plotId = normalizeText(plot.id || plot.plotId || plotIdHint);
    const originatedId = normalizeText(plot.originatedId || plot.originalId || originatedIdHint);
    const canonicalId = canonicalPlotId(plotIdHint || plotId, originatedId);
    if (!canonicalId) return null;

    const previous = peekMeta(canonicalId) || (plotId && peekMeta(plotId)) || {};
    const characters = plotCharacterNames(plot);
    const creators = plotCreatorNames(plot);

    const next = {
      ...previous,
      canonicalId,
      plotId: normalizeText(plotIdHint || plotId || previous.plotId),
      sourcePlotId: plotId || previous.sourcePlotId || '',
      originatedId: originatedId || previous.originatedId || '',
      name: normalizeText(plot.name || plot.title || previous.name),
      image: normalizeText(plot.imageUrl || plot.initialRoomImageUrl || previous.image),
      characterNames: characters.length ? characters : (previous.characterNames || []),
      creatorNames: creators.length ? creators : (previous.creatorNames || []),
      updatedAt: Date.now()
    };

    delete next.failedAt;
    delete next.missing;
    delete next.missingAt;
    delete next.emptyDetail;

    putMeta(canonicalId, next);
    plotLookupDirty = true;
    if (plotId && plotId !== canonicalId && peekMeta(plotId)) {
      if (dataLoaded) delete dataPlotMeta[plotId];
      else delete pendingPlotMeta[plotId];
    }
    return next;
  }

  // ── 대화방 수동 전체 수집 ───────────────────────────────────────────
  // 방 목록 자체는 API로 가져오지 않는다. 사용자가 버튼을 눌렀을 때 실제 목록을
  // 끝까지 스크롤해 저장하고, 그 뒤 수집된 방의 고유 plotId만 제한적으로 API 조회한다.

  function removeRoomManagerRoom(roomId) {
    const id = normalizeText(roomId);
    if (!id) return false;
    const key = keyOf('room', id);
    let changed = false;

    try {
      ensureDataLoaded();
      if (Object.prototype.hasOwnProperty.call(dataIndex, key)) {
        delete dataIndex[key];
        changed = true;
      }
    } catch (_) {}
    if (Object.prototype.hasOwnProperty.call(pendingIndex, key)) {
      delete pendingIndex[key];
      changed = true;
    }
    if (Object.prototype.hasOwnProperty.call(state.aliases, key)) {
      delete state.aliases[key];
      changed = true;
    }

    if (changed) saveStateNow();
    return changed;
  }

  function reconcileStoredRooms(seenKeys) {
    if (!(seenKeys instanceof Set)) return 0;
    ensureDataLoaded();

    let removed = 0;
    for (const [key, entry] of Object.entries(dataIndex)) {
      if (!entry || entry.type !== 'room') continue;
      if (seenKeys.has(key)) continue;
      delete dataIndex[key];
      delete state.aliases[key];
      removed++;
    }
    if (removed) saveStateNow();
    return removed;
  }

  function reconcileStoredPlots(seenKeys) {
    if (!(seenKeys instanceof Set)) return 0;
    ensureDataLoaded();

    let removed = 0;
    for (const [key, entry] of Object.entries(dataIndex)) {
      if (!entry || entry.type !== 'plot') continue;
      if (seenKeys.has(key)) continue;

      delete dataIndex[key];
      delete state.aliases[key];
      if (entry.id) delete dataPlotMeta[entry.id];
      removed++;
    }

    if (removed) {
      plotLookup = null;
      plotLookupDirty = true;
      saveStateNow();
    }
    return removed;
  }

  function roomCollectionCount() {
    return Object.values(state.index).filter(entry => entry && entry.type === 'room' && entry.id).length;
  }

  // 수집 중 React가 스크롤 DOM을 교체하지 않았다면 매번 전체 목록과
  // 모든 후보 요소의 computed style을 다시 훑지 않는다.
  let roomCollectionHostCache = null;
  function roomCollectionScrollHost() {
    const cached = roomCollectionHostCache;
    if (cached && cached.isConnected &&
        cached !== document.scrollingElement &&
        cached !== document.documentElement && cached !== document.body &&
        cached.scrollHeight > cached.clientHeight + 20) {
      const visibleItem = document.querySelector('[data-sentry-component="SwipeableRoomListItem"]');
      if (visibleItem && cached.contains(visibleItem)) return cached;
    }
    const first = roomItemsFromDocument(document)[0];
    let node = first && first.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = getComputedStyle(node);
      if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 20) return (roomCollectionHostCache = node);
      node = node.parentElement;
    }

    const roomList = document.querySelector('[data-sentry-component="RoomList"]');
    if (roomList) {
      const candidates = Array.from(roomList.querySelectorAll('*')).filter(el => {
        const style = getComputedStyle(el);
        return /(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 20;
      });
      candidates.sort((x, y) => y.scrollHeight - x.scrollHeight);
      if (candidates[0]) return (roomCollectionHostCache = candidates[0]);
    }
    return (roomCollectionHostCache = document.scrollingElement || document.documentElement);
  }


  // ── 대화방 수집 공용 상태 ─────────────────────────────────────────────
  const ROOM_UUID = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
  const pendingRoomListRequests = new Set();
  let collectionAborted = false;
  let forceReconcileSeenRoomKeys = null;
  let wakeLock = null;
  let wakeStatus = '';

  function collectionRunning() {
    return Boolean(roomCollectionProgress.running || plotCollectionProgress.running);
  }

  function collectionBusy() {
    return Boolean(indexResetting || roomCollectionPromise || plotCollectionPromise || collectionRunning() || convertRunning || plotDeleting);
  }
  function requireCollectionIdle() {
    if (!collectionBusy()) return true;
    alert('다른 수집 또는 삭제 작업이 진행 중입니다. 먼저 작업을 끝내거나 중지해 주세요.');
    return false;
  }

  async function holdScreenAwake() {
    if (!navigator.wakeLock || !navigator.wakeLock.request) {
      wakeStatus = '이 브라우저는 화면 꺼짐 방지를 지원하지 않아요. 화면이 꺼지면 멈춥니다.';
      return;
    }
    if (wakeLock || document.visibilityState !== 'visible') return;

    try {
      const lock = await navigator.wakeLock.request('screen');
      wakeLock = lock;
      wakeStatus = '';
      lock.addEventListener('release', () => {
        if (wakeLock === lock) wakeLock = null;
      }, { once: true });
    } catch (_) {
      wakeStatus = '화면 꺼짐 방지를 켜지 못했습니다. 수집 중에는 화면을 켜 두세요.';
    }
  }

  async function releaseScreenAwake() {
    const lock = wakeLock;
    wakeLock = null;
    wakeStatus = '';
    if (lock) {
      try { await lock.release(); } catch (_) {}
    }
  }

  function localeSegment() {
    const first = location.pathname.split('/').filter(Boolean)[0] || 'ko';
    return /^[a-z]{2}(?:-[a-z]{2})?$/i.test(first) ? first : 'ko';
  }

  function abortCollection() {
    collectionAborted = true;
    saveStateNow();

    if (roomCollectionProgress.running) {
      roomCollectionProgress.note = '중지 요청됨 · 현재 작업을 정리하는 중';
    }
    if (plotCollectionProgress.running) {
      plotCollectionProgress.note = '중지 요청됨 · 현재 작업을 정리하는 중';
    }
    renderCollectionTools();
  }

  function roomMetaSettled(entry, meta, characters, creators) {
    const creatorDone = creators.length > 0 ||
      Boolean((meta && meta.creatorUnavailable) || (entry && entry.creatorUnavailable));
    const characterDone = characters.length > 0 ||
      Boolean((meta && meta.characterUnavailable) || (entry && entry.characterUnavailable));
    return creatorDone && characterDone;
  }

  function isMobileCollectionDevice() {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  }

  // ── 실패한 방 직접 열어 이름 수집 ─────────────────────────────────────
  // 제타는 방 주소로 바로 들어가는 딥링크가 막혀 있다.
  // 대신 앱 내부 라우터로 옮겨 다니면 페이지가 새로 뜨지 않아 스크립트도 살아 있다.
  let convertAborted = false;
  let convertRunning = false;

  function routerNavigate(path) {
    const router = window.next && window.next.router;
    if (router && typeof router.push === 'function') {
      try {
        router.push(path);
        return true;
      } catch (_) {}
    }
    try {
      history.pushState({}, '', path);
      dispatchEvent(new PopStateEvent('popstate'));
      return true;
    } catch (_) {}
    return false;
  }

  // 화면이 바뀌는 순간을 놓치지 않게 촘촘히 확인한다.
  async function waitFor(check, timeout = 12000, step = 60) {
    const until = Date.now() + timeout;
    while (Date.now() < until) {
      if (convertAborted) return null;
      const hit = check();
      if (hit) return hit;
      await sleep(step);
    }
    return null;
  }

  // 방을 열어보는 것만으로 캐릭터명이 쌓인다. 전환도, API 요청도 하지 않는다.
  function headerCharacterName() {
    const header = document.querySelector('[data-testid="chat-header-profile"]');
    const text = normalizeText(header && header.textContent);
    return text && text.length <= 40 ? text : '';
  }

  function roomCharacterNames(roomId) {
    const entry = peekEntry(keyOf('room', roomId));
    return entry && Array.isArray(entry.characterNames) ? entry.characterNames : [];
  }

  async function collectOneRoom(item) {
    const path = (() => {
      try { return new URL(item.url, location.origin).pathname; } catch (_) { return ''; }
    })();
    if (!path) return { ok: false, reason: '방 주소를 만들지 못했습니다' };

    const roomId = (path.match(/\/rooms\/([^/?#]+)/i) || [])[1] || '';
    if (!roomId) return { ok: false, reason: '방 주소를 만들지 못했습니다' };

    if (!routerNavigate(path)) return { ok: false, reason: '방으로 이동하지 못했습니다' };

    // 주소가 실제로 바뀌기 전에 읽으면 앞 방의 이름이 들어간다.
    const moved = await waitFor(() => (location.pathname === path ? true : null), 8000);
    if (convertAborted) return { ok: false, reason: '중지됨' };
    if (!moved) return { ok: false, reason: '방으로 이동하지 못했습니다' };

    // 헤더의 캐릭터명이나 말풍선이 그려질 때까지 기다린다.
    const rendered = await waitFor(
      () => (headerCharacterName() || bubbleCharacterNames().length ? true : null),
      12000
    );
    if (convertAborted) return { ok: false, reason: '중지됨' };
    if (!rendered) return { ok: false, reason: '방 내용이 뜨지 않았습니다' };

    // 방당 한 번만 읽는 제한을 피해 지금 방을 바로 읽게 한다.
    lastChatHarvest = { roomId: '', at: 0 };
    harvestChatRoom();

    const header = headerCharacterName();
    if (header) {
      const key = keyOf('room', roomId);
      const previous = peekEntry(key) || {};
      putEntry(key, {
        ...previous,
        type: 'room',
        id: roomId,
        href: previous.href || location.pathname,
        characterNames: uniqueTexts([header], previous.characterNames)
      });
      saveState();
    }

    const collected = roomCharacterNames(roomId);
    if (!collected.length) return { ok: false, reason: '캐릭터명을 찾지 못했습니다' };
    return { ok: true, names: collected };
  }

  function showConvertProgress(current, total, name) {
    ensureCollectionResultStyle();
    let modal = document.getElementById(CONVERT_PROGRESS_ID);
    if (!modal) {
      modal = document.createElement('div');
      modal.id = CONVERT_PROGRESS_ID;
      modal.className = 'zrm-modal';
      modal.innerHTML =
        '<div class="zrm-result-card" role="status" aria-live="polite">' +
          '<div class="zrm-result-title">방 열어 이름 수집 중</div>' +
          '<div class="zrm-convert-count"></div>' +
          '<div class="zrm-convert-name"></div>' +
          '<div class="zrm-result-buttons">' +
            '<button type="button" class="zrm-result-close">중지</button>' +
          '</div>' +
        '</div>';
      modal.querySelector('.zrm-result-close').addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        convertAborted = true;
        modal.querySelector('.zrm-result-title').textContent = '중지하는 중…';
      });
      document.body.appendChild(modal);
    }
    modal.querySelector('.zrm-convert-count').textContent = current + ' / ' + total;
    modal.querySelector('.zrm-convert-name').textContent = name || '';
  }

  // 확인 창도 브라우저 기본 팝업을 쓰지 않는다.
  function askCollectionConfirm({ title, lines, okLabel }) {
    ensureCollectionResultStyle();
    return new Promise(resolve => {
      const modal = document.createElement('div');
      modal.id = COLLECTION_RESULT_ID;
      modal.className = 'zrm-modal';

      const card = document.createElement('div');
      card.className = 'zrm-result-card';
      card.setAttribute('role', 'dialog');
      card.setAttribute('aria-modal', 'true');

      const titleEl = document.createElement('div');
      titleEl.className = 'zrm-result-title';
      titleEl.textContent = title;
      card.appendChild(titleEl);

      const box = document.createElement('div');
      box.className = 'zrm-result-list';
      for (const line of lines || []) {
        const row = document.createElement('div');
        row.className = 'zrm-result-item';
        row.textContent = line;
        box.appendChild(row);
      }
      card.appendChild(box);

      const buttons = document.createElement('div');
      buttons.className = 'zrm-result-buttons';
      buttons.innerHTML =
        '<button type="button" class="zrm-result-close">취소</button>' +
        '<button type="button" class="zrm-result-copy">' + (okLabel || '확인') + '</button>';
      card.appendChild(buttons);

      const finish = answer => {
        modal.remove();
        resolve(answer);
      };
      buttons.querySelector('.zrm-result-close').addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        finish(false);
      });
      buttons.querySelector('.zrm-result-copy').addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        finish(true);
      });
      modal.addEventListener('click', event => {
        if (event.target === modal) finish(false);
      });

      modal.appendChild(card);
      document.body.appendChild(modal);
    });
  }

  async function collectFailedRooms(failures) {
    const list = (Array.isArray(failures) ? failures : []).filter(item => item && item.url);
    if (!list.length) return;
    if (convertRunning || !requireCollectionIdle()) return;
    const agreed = await askCollectionConfirm({
      title: '실패한 방 ' + list.length + '개를 직접 열어 이름을 수집할까요?',
      lines: [
        '방을 순서대로 열어 화면에 뜬 캐릭터명만 읽습니다.',
        '대화를 보내거나 방을 바꾸지는 않습니다.',
        '진행 중에는 이 탭을 그대로 두세요. 끝나면 원래 화면으로 돌아옵니다.'
      ],
      okLabel: '수집 시작'
    });
    if (!agreed || !requireCollectionIdle()) return;

    convertRunning = true;
    convertAborted = false;
    // 방을 빠르게 옮기는 동안 목록 갱신까지 돌면 폰에서 눈에 띄게 느려진다.
    suspendObserverRefresh = true;
    document.getElementById(COLLECTION_RESULT_ID)?.remove();

    const startedAt = location.pathname + location.search;
    const failed = [];
    const collected = [];
    let done = 0;
    let skipped = 0;

    try {
      for (let i = 0; i < list.length; i++) {
        if (convertAborted) break;
        const item = list[i];
        showConvertProgress(i + 1, list.length, item.name || '(제목 없음)');
        const result = await collectOneRoom(item);
        if (result.ok) {
          done++;
          if (result.skipped) skipped++;
          if (result.names && result.names.length) {
            collected.push({ room: item.name, names: result.names });
          }
        } else if (result.reason !== '중지됨') {
          failed.push({ name: item.name, url: item.url, reason: result.reason });
        }
        // 우리가 요청을 보내는 게 아니라 화면만 읽으므로 짧게만 쉰다.
        await sleep(250);
      }
    } finally {
      document.getElementById(CONVERT_PROGRESS_ID)?.remove();
      convertRunning = false;
      saveStateNow(true);
      suspendObserverRefresh = false;
      routerNavigate(startedAt);
      scheduleRefresh();
    }

    showCollectionResult({
      title: convertAborted ? '이름 수집 중지됨' : '이름 수집 완료',
      okLabel: '수집 완료',
      okCount: done,
      failCount: failed.length,
      failures: failed,
      failuresLabel: '이름을 못 받은 대화방',
      collected
    });
  }

  // ── 수집 결과 팝업 ───────────────────────────────────────────────────
  // 브라우저 기본 alert 대신 수집 중 배너와 같은 모양의 팝업으로 보여준다.
  // 실패한 항목은 잘라내지 않고 전부 담고, 전체 내용을 복사할 수 있게 한다.
  const COLLECTION_RESULT_ID = 'zeta-room-manager-collection-result';
  const COLLECTION_RESULT_STYLE_ID = 'zeta-room-manager-collection-result-style';
  const CONVERT_PROGRESS_ID = 'zeta-room-manager-convert-progress';

  function ensureCollectionResultStyle() {
    if (document.getElementById(COLLECTION_RESULT_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = COLLECTION_RESULT_STYLE_ID;
    style.textContent = `
      .zrm-modal {
        position: fixed;
        inset: 0;
        z-index: 2147483646;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(0,0,0,.45);
        box-sizing: border-box;
      }
      .zrm-modal .zrm-result-card {
        width: min(340px, 100%);
        max-height: min(78vh, 560px);
        display: flex;
        flex-direction: column;
        padding: 20px 18px 16px;
        border-radius: 16px;
        background: #fff;
        color: #1b1b1f;
        text-align: center;
        font: 500 12px/1.5 system-ui, -apple-system, sans-serif;
        box-shadow: 0 20px 60px rgba(0,0,0,.4);
        box-sizing: border-box;
      }
      .zrm-modal .zrm-result-title { flex: 0 0 auto; font-size: 13px; font-weight: 700; }
      .zrm-modal .zrm-result-stats {
        flex: 0 0 auto;
        display: flex;
        gap: 10px;
        margin: 12px 0 4px;
      }
      .zrm-modal .zrm-result-stat {
        flex: 1 1 0;
        padding: 10px 6px;
        border-radius: 12px;
        background: #f5f4ff;
      }
      .zrm-modal .zrm-result-stat.zrm-result-fail { background: #fff1f1; }
      .zrm-modal .zrm-result-stat-label {
        font-size: 11px;
        font-weight: 600;
        color: #6b6b74;
      }
      .zrm-modal .zrm-result-stat-value {
        margin-top: 4px;
        font-size: 20px;
        font-weight: 800;
        letter-spacing: -.02em;
        color: #6d52ff;
      }
      .zrm-modal .zrm-result-fail .zrm-result-stat-value { color: #b4232a; }
      .zrm-modal .zrm-result-body {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        -webkit-overflow-scrolling: touch;
      }
      .zrm-modal .zrm-result-list {
        display: block;
        margin-top: 12px;
        padding: 10px;
        border-radius: 12px;
        background: #f7f7fa;
        text-align: left;
      }
      .zrm-modal .zrm-result-list-title {
        margin-bottom: 6px;
        font-size: 11px;
        font-weight: 700;
        color: #45454e;
      }
      .zrm-modal .zrm-result-item {
        padding: 6px 0;
        border-top: 1px solid #e7e7ec;
        font-size: 11px;
        line-height: 1.45;
        word-break: break-all;
      }
      .zrm-modal .zrm-result-item:first-child { border-top: 0; }
      .zrm-modal .zrm-result-item b { font-weight: 700; }
      .zrm-modal .zrm-result-item span { color: #6b6b74; }
      .zrm-modal .zrm-result-buttons {
        display: flex;
        flex: 0 0 auto;
        gap: 8px;
        margin-top: 14px;
      }
      .zrm-modal button {
        flex: 1 1 0;
        height: 40px;
        border: 0;
        border-radius: 10px;
        font: 700 12px/1 system-ui, sans-serif;
        cursor: pointer;
      }
      .zrm-modal .zrm-result-action {
        flex: 0 0 40px;
        width: 100%;
        height: 40px;
        min-height: 40px;
        margin-top: 12px;
        border: 0;
        border-radius: 10px;
        background: #f3f1ff;
        color: #4b33d6;
        font: 700 12px/1 system-ui, sans-serif;
        cursor: pointer;
      }
      .zrm-modal .zrm-convert-count {
        margin: 12px 0 4px;
        font-size: 20px;
        font-weight: 800;
        letter-spacing: -.02em;
        color: #6d52ff;
      }
      .zrm-modal .zrm-convert-name {
        color: #6b6b74;
        font-size: 11px;
        word-break: break-all;
      }
      .zrm-modal .zrm-result-copy { background: #6d52ff; color: #fff; }
      .zrm-modal .zrm-result-close { background: #f0f0f3; color: #45454e; }
      @media (max-width: 600px) {
        .zrm-modal { padding: 14px; }
        .zrm-modal .zrm-result-card {
          width: min(300px, 100%);
          padding: 17px 15px 14px;
          font-size: 11px;
        }
        .zrm-modal .zrm-result-title { font-size: 12px; }
        .zrm-modal .zrm-result-stat-value { font-size: 18px; }
        .zrm-modal button { height: 36px; font-size: 11px; }
        .zrm-modal .zrm-result-action { flex-basis: 36px; min-height: 36px; }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  async function copyCollectionResultText(text, button) {
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_) { copied = false; }

    if (!copied) {
      // iOS 사파리 등 clipboard API가 막힌 환경을 위한 대비책.
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', 'readonly');
      area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, text.length);
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
      area.remove();
    }

    if (button) {
      const original = button.dataset.zrmLabel || button.textContent;
      button.dataset.zrmLabel = original;
      button.textContent = copied ? '복사됨' : '복사 실패';
      setTimeout(() => { button.textContent = original; }, 1500);
    }
  }

  // title: 팝업 제목, okCount/failCount: 수집 완료·실패 개수, failures: 실패 목록 전체.
  function showCollectionResult({ title, okLabel, okCount, failCount, failures, failuresLabel, action, collected, note }) {
    ensureCollectionResultStyle();
    document.getElementById(COLLECTION_RESULT_ID)?.remove();

    const list = Array.isArray(failures) ? failures : [];
    const found = (Array.isArray(collected) ? collected : []).filter(item => item && item.names && item.names.length);
    const modal = document.createElement('div');
    modal.id = COLLECTION_RESULT_ID;
    modal.className = 'zrm-modal';

    const card = document.createElement('div');
    card.className = 'zrm-result-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');

    const titleEl = document.createElement('div');
    titleEl.className = 'zrm-result-title';
    titleEl.textContent = title;
    card.appendChild(titleEl);

    const stats = document.createElement('div');
    stats.className = 'zrm-result-stats';
    stats.innerHTML =
      '<div class="zrm-result-stat">' +
        '<div class="zrm-result-stat-label"></div>' +
        '<div class="zrm-result-stat-value"></div>' +
      '</div>' +
      '<div class="zrm-result-stat zrm-result-fail">' +
        '<div class="zrm-result-stat-label">실패</div>' +
        '<div class="zrm-result-stat-value"></div>' +
      '</div>';
    const statValues = stats.querySelectorAll('.zrm-result-stat-value');
    stats.querySelector('.zrm-result-stat-label').textContent = okLabel || '수집 완료';
    statValues[0].textContent = okCount + '개';
    statValues[1].textContent = failCount + '개';
    card.appendChild(stats);
    if(note){const detail=document.createElement('div');detail.className='zrm-native-note';detail.textContent=note;card.appendChild(detail);}

    const resultBody = document.createElement('div');
    resultBody.className = 'zrm-result-body';
    if (found.length || list.length) card.appendChild(resultBody);

    if (found.length) {
      const box = document.createElement('div');
      box.className = 'zrm-result-list';
      const boxTitle = document.createElement('div');
      boxTitle.className = 'zrm-result-list-title';
      boxTitle.textContent = '수집한 이름 ' + found.length + '개';
      box.appendChild(boxTitle);
      for (const item of found) {
        const row = document.createElement('div');
        row.className = 'zrm-result-item';
        const room = document.createElement('b');
        room.textContent = item.room || '(제목 없음)';
        const names = document.createElement('span');
        names.textContent = item.names.join(', ');
        row.append(room, document.createElement('br'), names);
        box.appendChild(row);
      }
      resultBody.appendChild(box);
    }

    if (list.length) {
      const box = document.createElement('div');
      box.className = 'zrm-result-list';
      const listTitle = document.createElement('div');
      listTitle.className = 'zrm-result-list-title';
      listTitle.textContent = (failuresLabel || '실패한 대화방') + ' ' + list.length + '개';
      box.appendChild(listTitle);
      for (const item of list) {
        const row = document.createElement('div');
        row.className = 'zrm-result-item';
        const name = document.createElement('b');
        name.textContent = item.name || '(제목 없음)';
        const url = document.createElement('span');
        url.textContent = item.url || '';
        row.append(name, document.createElement('br'), url);
        box.appendChild(row);
      }
      // Failed rows need attention; show them before the long success list.
      resultBody.prepend(box);
    }

    const copyText = [
      title,
      (okLabel || '수집 완료') + ' ' + okCount + '개 · 실패 ' + failCount + '개'
    ].concat(
      found.length
        ? ['', '수집한 이름 ' + found.length + '개'].concat(
            found.map(item => '· ' + (item.room || '(제목 없음)') + '\n  ' + item.names.join(', '))
          )
        : []
    ).concat(
      list.length
        ? ['', (failuresLabel || '실패한 대화방') + ' ' + list.length + '개'].concat(
            list.map(item => '· ' + (item.name || '(제목 없음)') + '\n  ' + (item.url || ''))
          )
        : []
    ).join('\n');

    // 복사할 실패 목록이 없으면 복사 버튼도 띄우지 않는다.
    const buttons = document.createElement('div');
    buttons.className = 'zrm-result-buttons';
    buttons.innerHTML =
      (list.length || found.length ? '<button type="button" class="zrm-result-copy">복사</button>' : '') +
      '<button type="button" class="zrm-result-close">닫기</button>';
    card.appendChild(buttons);

    const close = () => modal.remove();

    if (action && action.label && typeof action.run === 'function') {
      const extra = document.createElement('button');
      extra.type = 'button';
      extra.className = 'zrm-result-action';
      extra.textContent = action.label;
      card.insertBefore(extra, buttons);
      extra.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        close();
        void action.run();
      });
    }
    buttons.querySelector('.zrm-result-copy')?.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      void copyCollectionResultText(copyText, event.currentTarget);
    });
    buttons.querySelector('.zrm-result-close').addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      close();
    });
    modal.addEventListener('click', event => {
      if (event.target === modal) close();
    });

    modal.appendChild(card);
    document.body.appendChild(modal);
  }

  function describeFailure(target, reason) {
    const entry = state.index[keyOf('room', target.roomId)];
    const meta = entry ? plotMetaForEntry(entry) : null;
    const name = (entry ? entryTitle(entry) : '') || normalizeText(meta && meta.name) || '(제목 없음)';
    const path = normalizeText(entry && entry.href) || ('/' + localeSegment() + '/rooms/' + target.roomId);

    return {
      name,
      url: path.startsWith('http') ? path : location.origin + path,
      plotId: target.plotId || '',
      roomId: target.roomId,
      reason
    };
  }

  function roomApiCollectionTargets(force = false, roomKeys = null) {
    const seenPlots = new Set();
    const targets = [];
    let noPlotId = 0;

    for (const [entryKey, entry] of Object.entries(state.index || {})) {
      if (!entry || entry.type !== 'room' || !ROOM_UUID.test(entry.id || '')) continue;
      if (roomKeys && !roomKeys.has(entryKey)) continue;

      const plotId = normalizeText(entry.plotId);
      const originatedId = normalizeText(entry.originatedId);
      const canonicalId = canonicalPlotId(plotId, originatedId);
      if (!canonicalId) {
        noPlotId++;
        continue;
      }
      if (seenPlots.has(canonicalId)) continue;
      seenPlots.add(canonicalId);

      if (!force) {
        const meta = plotMetaForEntry(entry);
        const characters = uniqueTexts(entry.characterNames, meta && meta.characterNames);
        const creators = uniqueTexts(entry.creatorNames, meta && meta.creatorNames);
        if (roomMetaSettled(entry, meta, characters, creators)) continue;
      }

      targets.push({
        roomId: entry.id,
        plotId,
        originatedId,
        canonicalId
      });
    }

    return { targets, noPlotId };
  }

  async function collectRoomMetaViaApi(force = false, roomKeys = null) {
    const picked = roomApiCollectionTargets(force, roomKeys);
    const targets = picked.targets;

    if (!collectionIsComplete('plot')) {
      return {
        locked: false, waitingForPlotCollection: true, lockCreated: false,
        targets: targets.length, attempted: 0, done: 0, failed: 0,
        remaining: targets.length, failures: [], noPlotId: picked.noPlotId
      };
    }

    const locked = !force && Boolean(localStorage.getItem(ROOM_API_BACKFILL_LOCK_KEY));
    if (locked) {
      return {
        locked: true, waitingForPlotCollection: false, lockCreated: false,
        targets: targets.length, attempted: 0, done: 0, failed: 0,
        remaining: targets.length, failures: [], noPlotId: picked.noPlotId
      };
    }

    const failures = [];
    let nextIndex = 0;
    let attempted = 0;
    let done = 0;
    let failed = 0;
    let stop = false;

    roomCollectionProgress = {
      running: true,
      count: roomCollectionCount(),
      stage: 'names',
      current: 0,
      total: targets.length
    };
    renderCollectionTools();

    const worker = async () => {
      while (!stop && !collectionAborted) {
        const index = nextIndex++;
        if (index >= targets.length) return;

        const target = targets[index];
        const lookupId = target.plotId || target.originatedId;
        if (!lookupId) continue;

        const result = await roomApiRequest(lookupId);
        attempted++;

        if (result.ok) {
          const plot = unwrapRoomApi(result.data);
          const meta = ingestPlotMeta(plot, target.plotId || lookupId, target.originatedId);
          if (meta) {
            mergeMetaIntoIndex(meta, { replaceNames: force, strictIds: true });
            const roomEntry = state.index[keyOf('room', target.roomId)];
            if (roomEntry && roomEntry.needsProfileRefresh) delete roomEntry.needsProfileRefresh;
            done++;
          } else {
            failed++;
            failures.push(describeFailure(target, 'API 응답에서 플롯 정보를 읽지 못했습니다'));
          }
        } else {
          failed++;
          const reason = result.status
            ? 'API HTTP ' + result.status
            : (result.blocked ? 'API 인증/속도 제한 또는 네트워크 문제' : 'API 요청 실패');
          failures.push(describeFailure(target, reason));
          if (result.blocked) stop = true;
        }

        roomCollectionProgress.current = attempted;
        if (attempted % 5 === 0 || attempted === targets.length) {
          saveStateNow();
          renderCollectionTools();
        }
        await sleep(120);
      }
    };

    // 예전 3 worker보다 보수적으로 2개만 사용한다. 요청 수는 고유 plotId당 최대 1회다.
    await Promise.all([worker(), worker()]);
    saveStateNow();

    const remainingPicked = roomApiCollectionTargets(false, roomKeys);
    const remaining = remainingPicked.targets.length;
    // 요청한 API 회차가 끝까지 성공하고 빈 이름도 없어졌을 때만 잠근다.
    const completed = !collectionAborted && !stop && failed === 0
      && attempted === targets.length && remaining === 0;
    try {
      if (completed) localStorage.setItem(ROOM_API_BACKFILL_LOCK_KEY, String(Date.now()));
      else localStorage.removeItem(ROOM_API_BACKFILL_LOCK_KEY);
    } catch (_) {}

    return {
      locked: false,
      waitingForPlotCollection: false,
      lockCreated: completed,
      targets: targets.length,
      attempted,
      done,
      failed,
      remaining,
      failures,
      noPlotId: picked.noPlotId
    };
  }

  async function collectAllRoomsByScrolling(options = {}) {
    const force = Boolean(options && options.force);
    if (currentSection() !== 'room') {
      alert('대화방 목록에서 실행해 주세요.');
      return false;
    }
    if (roomCollectionPromise) return roomCollectionPromise;
    if (!requireCollectionIdle()) return false;

    roomCollectionPromise = (async () => {
      collectionAborted = false;
      harvestedItems.clear();
      roomCollectionHostCache = null;
      void holdScreenAwake();

      // 끝까지 정상 수집한 회차는 실제 방 목록을 기준으로 오래된 삭제 방도 정리한다.
      // 다시 전체 수집에서는 같은 목록을 API 재검증 범위에도 사용한다.
      forceReconcileSeenRoomKeys = new Set();
      // 수집 중 MutationObserver → refresh → renderedItems 중복 분석을 막는다.
      suspendObserverRefresh = true;
      observer?.disconnect();
      roomCollectionProgress = {
        running: true,
        count: roomCollectionCount(),
        stage: 'room-list',
        current: 0,
        total: 0,
        force
      };
      renderCollectionTools();

      const mobileList = isMobileCollectionDevice();
      let host = roomCollectionScrollHost();
      const originalTop = scrollMetrics(host).top;
      let listCompleted = false;
      let stableBottomRounds = 0;
      let checkpointAt = Date.now();
      let checkpointCount = roomCollectionCount();

      if (originalTop > 1) {
        const moved = await moveAndWaitForCollection(
          'room', roomCollectionScrollHost, host, () => setScrollTop(host, 0),
          ROOM_COLLECTION_CHANGE_TIMEOUT_MS
        );
        host = moved.host;
        if (moved.changed) await sleep(ROOM_COLLECTION_SETTLE_MS);
      } else {
        setScrollTop(host, 0);
        await sleep(ROOM_COLLECTION_SETTLE_MS);
      }
      harvestRoomDocument(document);
      updateListCollectionProgress('room', host);
      renderCollectionTools();

      for (let round = 0; round < 2400; round++) {
        if (collectionAborted) break;

        // 제타가 가상 목록의 scroll host를 갈아끼우면 매 이동 전에 새 host로 이어간다.
        const liveHost = roomCollectionScrollHost();
        if (liveHost && liveHost !== host) {
          const oldTop = scrollMetrics(host).top;
          host = liveHost;
          const live = scrollMetrics(host);
          setScrollTop(host, Math.min(live.height, Math.max(live.top, oldTop)));
        }

        // Catch rows rendered after the previous wait or a scroll host replacement.
        harvestRoomDocument(document);
        const before = collectionSnapshot('room', host);
        const count = roomCollectionCount();
        roomCollectionProgress.count = count;
        updateListCollectionProgress('room', host, before);
        if (!mobileList || round % 4 === 0 || count !== checkpointCount) renderCollectionTools();

        if (count - checkpointCount >= 20 || Date.now() - checkpointAt >= 2000) {
          saveStateNow(true);
          checkpointAt = Date.now();
          checkpointCount = count;
        }

        const nearBottom = before.top + before.client >= before.height - Math.max(80, before.client * 0.15);
        if (nearBottom) {
          const waited = await moveAndWaitForCollection(
            'room', roomCollectionScrollHost, host,
            () => setScrollTop(host, before.height),
            ROOM_COLLECTION_BOTTOM_TIMEOUT_MS
          );
          if (collectionAborted) break;
          host = waited.host;
          if (waited.changed) await sleep(ROOM_COLLECTION_SETTLE_MS);
          harvestRoomDocument(document);
          const after = collectionSnapshot('room', host);
          const stillBottom = after.top + after.client >= after.height - 4;
          if (!waited.changed && stillBottom && !pendingRoomListRequests.size
              && Math.abs(before.top - after.top) <= 2
              && sameCollectionWindow(before, after)) {
            stableBottomRounds += 1;
            if (stableBottomRounds >= 4) {
              listCompleted = true;
              break;
            }
            await sleep(ROOM_COLLECTION_SETTLE_MS);
          } else {
            stableBottomRounds = 0;
          }
        } else {
          stableBottomRounds = 0;
          const roomStepRatio = mobileList ? MOBILE_ROOM_COLLECTION_STEP_RATIO : COLLECTION_STEP_RATIO;
          const step = Math.max(1, Math.floor(before.client * roomStepRatio));
          const targetTop = Math.min(before.height, before.top + step);
          const waited = await moveAndWaitForCollection(
            'room', roomCollectionScrollHost, host,
            () => setScrollTop(host, targetTop),
            ROOM_COLLECTION_CHANGE_TIMEOUT_MS
          );
          if (collectionAborted) break;
          host = waited.host;
          if (waited.changed) await sleep(ROOM_COLLECTION_SETTLE_MS);
          harvestRoomDocument(document);
        }
      }

      harvestRoomDocument(document);
      saveStateNow(true);
      setScrollTop(host, originalTop);

      const seenRoomKeys = forceReconcileSeenRoomKeys
        ? new Set(forceReconcileSeenRoomKeys)
        : null;
      forceReconcileSeenRoomKeys = null;

      // 목록 끝까지 실제로 확인한 경우에만 누적 인덱스를 현재 목록과 맞춘다.
      // 중지/목록 끝 확인 실패 때는 오래된 데이터를 지우지 않는다.
      if (!collectionAborted && listCompleted && seenRoomKeys) {
        reconcileStoredRooms(seenRoomKeys);
      }

      // 방 목록은 여기까지 스크롤로만 수집했다.
      // 이름/제작자 보충은 일반 수집 최초 1회 또는 '다시 전체 수집'을 누른 그 회차에만 API를 쓴다.
      const apiProfiles = collectionAborted || !listCompleted
        ? {
            locked: false, waitingForPlotCollection: false, lockCreated: false,
            waitingForRoomCollection: !collectionAborted && !listCompleted,
            targets: 0, attempted: 0, done: 0, failed: 0,
            remaining: 0, failures: [], noPlotId: 0
          }
        : await collectRoomMetaViaApi(force, force ? seenRoomKeys : null);

      const roomSaved=await (!collectionAborted&&listCompleted?finishCollectionSave('room'):saveIndexDurably());
      const profiles = {
        targets: apiProfiles.targets,
        attempted: apiProfiles.attempted,
        done: apiProfiles.done,
        failed: apiProfiles.failed,
        remaining: apiProfiles.remaining,
        failures: apiProfiles.failures,
        apiLocked: apiProfiles.locked,
        apiLockCreated: apiProfiles.lockCreated,
        waitingForPlotCollection: apiProfiles.waitingForPlotCollection,
        waitingForRoomCollection: apiProfiles.waitingForRoomCollection,
        noPlotId: apiProfiles.noPlotId
      };

      const total = roomCollectionCount();
      roomCollectionProgress = { running: false, count: total };
      renderCollectionTools();

      const resultTitle = !roomSaved ? '대화방 수집 · 브라우저 저장 실패' : collectionAborted
        ? (force ? '다시 전체 수집 중지됨' : '대화방 수집 중지됨')
        : (!listCompleted
            ? (force ? '다시 전체 수집 일부 완료' : '대화방 목록 끝 확인 실패')
            : (force ? '다시 전체 수집 완료' : '대화방 전체 수집 완료'));
      showCollectionResult({
        title: resultTitle,
        note:roomSaved?'':(storageReadError||storageWriteError||'저장 실패 · 백업을 권장합니다.'),
        okLabel:roomSaved?'수집 완료':'메모리 수집',
        okCount: total,
        failCount: profiles.failed,
        failures: profiles.failures,
        action: profiles.failures.length
          ? {
              label: '실패한 방 직접 열어 이름 수집',
              run: () => collectFailedRooms(profiles.failures)
            }
          : null
      });
      return true;
    })().finally(() => {
      forceReconcileSeenRoomKeys = null;
      roomCollectionPromise = null;
      roomCollectionHostCache = null;
      roomCollectionProgress.running = false;
      saveStateNow(true);
      suspendObserverRefresh = false;
      void releaseScreenAwake();
      renderCollectionTools();
      scheduleRefresh();
    });

    return roomCollectionPromise;
  }

  // ── 내 플롯 수동 전체 수집 / 백업 ───────────────────────────────────
  // 비공개/내 플롯 수집 경로는 API를 직접 호출하지 않는다.
  // 사용자가 '전체 수집'을 눌렀을 때 Creator Center 목록을 실제로 스크롤하고,
  // 제타가 화면에 렌더링한 항목만 로컬 인덱스에 누적 저장한다.

  function plotCollectionCount() {
    return Object.values(state.index).filter(entry => entry && entry.type === 'plot' && entry.id).length;
  }

  function collectRenderedPlots(seenKeys = null) {
    let seen = 0;
    const items = document.querySelectorAll('[data-sentry-component="CreatorCenterMyPlotListItem"]');
    for (const item of items) {
      const record = parseItem(item, 'plot', true);
      if (!record) continue;
      if (seenKeys instanceof Set) seenKeys.add(record.key);
      applyAlias(record);
      seen++;
    }
    if (seen) saveState();
    return seen;
  }

  function plotCollectionScrollHost() {
    const first = document.querySelector('[data-sentry-component="CreatorCenterMyPlotListItem"]');
    let node = first && first.parentElement;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = getComputedStyle(node);
      if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 20) return node;
      node = node.parentElement;
    }

    const main = document.querySelector('main#contents, main, [role="main"]');
    if (main) {
      const candidates = Array.from(main.querySelectorAll('*')).filter(el => {
        const style = getComputedStyle(el);
        return /(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 20;
      });
      candidates.sort((x, y) => y.scrollHeight - x.scrollHeight);
      if (candidates[0]) return candidates[0];
    }
    return document.scrollingElement || document.documentElement;
  }

  function scrollMetrics(host) {
    const root = host === document.scrollingElement || host === document.documentElement || host === document.body;
    return {
      root,
      top: root ? (window.scrollY || document.documentElement.scrollTop || 0) : host.scrollTop,
      height: root ? Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) : host.scrollHeight,
      client: root ? window.innerHeight : host.clientHeight
    };
  }

  function updateListCollectionProgress(kind, host, metrics = scrollMetrics(host)) {
    const progress = kind === 'plot' ? plotCollectionProgress : roomCollectionProgress;
    const current = harvestedItems.size;
    const traversed = Math.max(1, metrics.top + metrics.client);
    const fraction = metrics.height > 0 ? Math.min(1, traversed / metrics.height) : 1;
    const estimatedTotal = fraction > 0 ? Math.max(current, Math.round(current / fraction)) : current;
    progress.current = current;
    progress.total = estimatedTotal;
  }

  function setScrollTop(host, value) {
    const root = host === document.scrollingElement || host === document.documentElement || host === document.body;
    // CSS smooth scrolling must not leave the collector reading an intermediate window.
    if (root) window.scrollTo({ top: value, left: 0, behavior: 'instant' });
    else if (typeof host.scrollTo === 'function') host.scrollTo({ top: value, behavior: 'instant' });
    else host.scrollTop = value;
  }

  // 방 목록은 이전 안정화판의 화면 겹침(15%)을 유지하면서 대기를 단축한다.
  // 플롯 수집의 보수적 설정은 이번 변경에서 건드리지 않는다.
  const COLLECTION_STEP_RATIO = 0.85;
  const MOBILE_ROOM_COLLECTION_STEP_RATIO = 0.85;
  const PLOT_COLLECTION_STEP_RATIO = 0.70;
  const PLOT_COLLECTION_SETTLE_MS = 160;
  const ROOM_COLLECTION_SETTLE_MS = 65;
  const ROOM_COLLECTION_CHANGE_TIMEOUT_MS = 300;
  const ROOM_COLLECTION_BOTTOM_TIMEOUT_MS = 1500;
  const COLLECTION_CHANGE_TIMEOUT_MS = 550;
  const COLLECTION_BOTTOM_TIMEOUT_MS = 1800;

  // 무거운 React 분석 없이 현재 렌더링된 목록 창의 정체만 빠르게 읽는다.
  // 새 창이 그려졌는지 판단하는 용도라 ID가 없는 플롯은 href/텍스트를 대체 토큰으로 쓴다.
  function collectionWindowTokens(kind) {
    const items = kind === 'room'
      ? roomItemsFromDocument(document)
      : Array.from(document.querySelectorAll('[data-sentry-component="CreatorCenterMyPlotListItem"]'));
    const out = [];
    const seen = new Set();

    for (const item of items) {
      const link = item.querySelector(kind === 'room' ? 'a[href*="/rooms/"]' : 'a[href*="/plots/"]');
      const token = extractId(link && link.href, kind)
        || normalizeText(item.getAttribute('data-plot-id'))
        || normalizeText(link && link.getAttribute('href'))
        || normalizeText(item.textContent).slice(0, 120);
      if (!token || seen.has(token)) continue;
      seen.add(token);
      out.push(token);
    }
    return out;
  }

  function collectionSnapshot(kind, host) {
    const metrics = scrollMetrics(host);
    const tokens = collectionWindowTokens(kind);
    return {
      host,
      ...metrics,
      tokens,
      last: tokens[tokens.length - 1] || '',
      signature: tokens.join('\u001f')
    };
  }

  function sameCollectionWindow(a, b) {
    return Boolean(a && b
      && Math.abs(a.height - b.height) <= 2
      && a.last === b.last
      && a.signature === b.signature);
  }

  // observer를 먼저 건 뒤 스크롤한다. 빠른 기기는 DOM 창이 바뀌는 즉시 반환하고,
  // 변화 신호를 놓친 경우에만 짧은 timeout을 fallback으로 사용한다.
  function moveAndWaitForCollection(kind, hostGetter, host, move, timeoutMs = COLLECTION_CHANGE_TIMEOUT_MS) {
    const before = collectionSnapshot(kind, host);

    return new Promise(resolve => {
      let done = false;
      let raf = 0;
      let resizeObserver = null;

      const finish = changed => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        cancelAnimationFrame(raf);
        mutationObserver.disconnect();
        resizeObserver?.disconnect();
        const liveHost = hostGetter() || host;
        resolve({ changed, host: liveHost, snapshot: collectionSnapshot(kind, liveHost) });
      };

      const check = () => {
        if (done) return;
        const liveHost = hostGetter() || host;
        const after = collectionSnapshot(kind, liveHost);
        if (liveHost !== host || !sameCollectionWindow(before, after)) finish(true);
      };

      const scheduleCheck = () => {
        if (done || raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          check();
        });
      };

      const mutationObserver = new MutationObserver(scheduleCheck);
      mutationObserver.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['href', 'data-plot-id', 'data-sentry-component']
      });

      if (window.ResizeObserver) {
        resizeObserver = new ResizeObserver(scheduleCheck);
        try { resizeObserver.observe(host); } catch (_) {}
        try {
          const content = host.querySelector?.('[data-sentry-component="RoomList"], :scope > div');
          if (content && content !== host) resizeObserver.observe(content);
        } catch (_) {}
      }

      const timer = setTimeout(() => finish(false), timeoutMs);
      try {
        move();
        requestAnimationFrame(() => requestAnimationFrame(check));
      } catch (_) {
        finish(false);
      }
    });
  }

  async function collectAllPlotsByScrolling() {
    const section = currentSection();
    if (section !== 'plot' && section !== 'plot-search') {
      alert('제작자센터의 플롯 목록에서 실행해 주세요.');
      return false;
    }
    if (plotCollectionPromise) return plotCollectionPromise;
    if (!requireCollectionIdle()) return false;

    plotCollectionPromise = (async () => {
      collectionAborted = false;
      harvestedItems.clear();
      void holdScreenAwake();
      suspendObserverRefresh = true;
      observer?.disconnect();
      plotCollectionProgress = {
        running: true,
        count: plotCollectionCount(),
        stage: 'plot-list',
        current: 0,
        total: 0
      };
      renderCollectionTools();

      const seenPlotKeys = new Set();
      let host = plotCollectionScrollHost();
      const originalTop = scrollMetrics(host).top;
      let listCompleted = false;
      let stableBottomRounds = 0;
      let checkpointAt = Date.now();
      let checkpointCount = plotCollectionCount();

      // 처음부터 훑어야 가상 목록에서 빠지는 항목이 없다.
      if (originalTop > 1) {
        const moved = await moveAndWaitForCollection(
          'plot', plotCollectionScrollHost, host, () => setScrollTop(host, 0)
        );
        host = moved.host;
        if (moved.changed) await sleep(PLOT_COLLECTION_SETTLE_MS);
      } else {
        setScrollTop(host, 0);
        await sleep(PLOT_COLLECTION_SETTLE_MS);
      }
      if (!collectionAborted) collectRenderedPlots(seenPlotKeys);
      updateListCollectionProgress('plot', host);
      renderCollectionTools();

      for (let round = 0; round < 2400; round++) {
        if (collectionAborted) break;

        const liveHost = plotCollectionScrollHost();
        if (liveHost && liveHost !== host) {
          const oldTop = scrollMetrics(host).top;
          host = liveHost;
          const live = scrollMetrics(host);
          setScrollTop(host, Math.min(live.height, Math.max(live.top, oldTop)));
        }

        collectRenderedPlots(seenPlotKeys);
        const before = collectionSnapshot('plot', host);
        const count = plotCollectionCount();

        plotCollectionProgress.count = count;
        updateListCollectionProgress('plot', host, before);
        renderCollectionTools();

        if (count - checkpointCount >= 20 || Date.now() - checkpointAt >= 2000) {
          saveStateNow(true);
          checkpointAt = Date.now();
          checkpointCount = count;
        }

        const nearBottom = before.top + before.client >= before.height - Math.max(80, before.client * 0.15);
        if (nearBottom) {
          const waited = await moveAndWaitForCollection(
            'plot', plotCollectionScrollHost, host,
            () => setScrollTop(host, before.height),
            COLLECTION_BOTTOM_TIMEOUT_MS
          );
          if (collectionAborted) break;
          host = waited.host;
          if (waited.changed) await sleep(PLOT_COLLECTION_SETTLE_MS);
          collectRenderedPlots(seenPlotKeys);

          const after = collectionSnapshot('plot', host);
          const stillBottom = after.top + after.client >= after.height - Math.max(80, after.client * 0.15);
          if (!waited.changed && stillBottom && sameCollectionWindow(before, after)) {
            stableBottomRounds += 1;
            if (stableBottomRounds >= 2) {
              listCompleted = true;
              break;
            }
            await sleep(PLOT_COLLECTION_SETTLE_MS);
          } else {
            stableBottomRounds = 0;
          }
        } else {
          stableBottomRounds = 0;
          const step = Math.max(280, Math.floor(before.client * PLOT_COLLECTION_STEP_RATIO));
          const targetTop = Math.min(before.height, before.top + step);
          const waited = await moveAndWaitForCollection(
            'plot', plotCollectionScrollHost, host,
            () => setScrollTop(host, targetTop)
          );
          if (collectionAborted) break;
          host = waited.host;
          if (waited.changed) await sleep(PLOT_COLLECTION_SETTLE_MS);
          collectRenderedPlots(seenPlotKeys);
        }
      }

      if (!collectionAborted) collectRenderedPlots(seenPlotKeys);
      if (!collectionAborted && listCompleted) {
        // 목록 끝까지 실제로 확인한 경우에만 누적 플롯 인덱스를 현재 목록과 맞춘다.
        // 중지/목록 끝 확인 실패 때는 기존 플롯 데이터를 지우지 않는다.
        reconcileStoredPlots(seenPlotKeys);
      }

      const plotSaved=await (!collectionAborted&&listCompleted?finishCollectionSave('plot'):saveIndexDurably());
      // 사용자가 보던 위치로 돌아간다.
      setScrollTop(host, originalTop);

      const total = plotCollectionCount();
      plotCollectionProgress = { running: false, count: total };
      renderCollectionTools();
      showCollectionResult({
        title:!plotSaved?'플롯 수집 · 브라우저 저장 실패':(collectionAborted?'전체 수집 중지됨':(listCompleted?'전체 수집 완료':'목록 끝 확인 실패')),
        okLabel:plotSaved?'수집 완료':'메모리 수집',
        okCount: total,
        failCount:0,failures:[],
        note:plotSaved?'':(storageReadError||storageWriteError||'저장 실패 · 백업을 권장합니다.')
      });
      return true;
    })().finally(() => {
      plotCollectionPromise = null;
      plotCollectionProgress.running = false;
      saveStateNow(true);
      suspendObserverRefresh = false;
      void releaseScreenAwake();
      renderCollectionTools();
      scheduleRefresh();
    });

    return plotCollectionPromise;
  }

  function exportRoomManagerData() {
    ensureDataLoaded();
    saveStateNow();
    const payload = {
      format: 'zeta-room-manager-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      state: {
        version: STATE_VERSION,
        aliases: state.aliases,
        index: indexWithAliases(state.index),
        plotMeta:state.plotMeta,collectionCompletion
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = 'zeta-room-manager-' + date + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Validate the complete backup before modifying any live data. Legacy raw state is supported.
  function parseRoomManagerBackup(parsed) {
    const incoming = parsed && parsed.format === 'zeta-room-manager-backup' ? parsed.state : parsed;
    const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
    const fail = () => { throw new Error('올바른 Room Manager 백업 파일이 아닙니다.'); };
    if (!record(incoming) || !['aliases','index','plotMeta'].some(k => hasOwn(incoming, k))) fail();
    if (parsed?.format === 'zeta-room-manager-backup' && parsed.version !== 1) fail();
    const safeKey = k => k && !['__proto__','constructor','prototype'].includes(k);
    const roomKey = k => /^(room|plot):.+$/.test(k);
    const map = (key, convert) => {
      if (!hasOwn(incoming, key)) return {};
      if (!record(incoming[key])) fail();
      return Object.fromEntries(Object.entries(incoming[key]).map(([k,v]) => {
        if (!safeKey(k)) fail();
        return [k, convert(k,v)];
      }));
    };
    const aliases = map('aliases',(k,v) => { if (!roomKey(k) || typeof v !== 'string') fail(); return v; });
    const index = map('index',(k,v) => {
      if (!roomKey(k) || !record(v)) fail();
      const split = k.indexOf(':'), type=k.slice(0,split), id=k.slice(split+1);
      if ((v.type != null && v.type !== type) || (v.id != null && String(v.id) !== id)) fail();
      if (v.href != null && (typeof v.href !== 'string' || (v.href.trim() && !/^(\/(?!\/)|https?:\/\/)/i.test(v.href.trim())))) fail();
      for (const name of ['characterNames','creatorNames']) if (v[name]!=null && !Array.isArray(v[name])) fail();
      return {...v,type,id};
    });
    const plotMeta = map('plotMeta',(k,v) => {
      if (!record(v)) fail();
      for (const name of ['characterNames','creatorNames']) if (v[name]!=null && !Array.isArray(v[name])) fail();
      return {...v};
    });
    return {aliases,index,plotMeta,collectionCompletion:normalizeCollectionCompletion(incoming.collectionCompletion)};
  }
  function mergeRoomManagerBackup(incoming) {
    ensureDataLoaded();
    const aliases={...state.aliases,...incoming.aliases};
    const index={...dataIndex,...incoming.index};
    const plotMeta={...dataPlotMeta,...incoming.plotMeta};
    // Explicit empty aliases must not be resurrected by older index copies.
    for(const [key,entry] of Object.entries(index)){
      const alias=normalizeText(entry && entry.alias);
      if(alias && !hasOwn(aliases,key)) aliases[key]=alias;
    }
    state.aliases=aliases;dataIndex=index;dataPlotMeta=plotMeta;
    collectionCompletion={room:Math.max(collectionCompletion.room,incoming.collectionCompletion.room),plot:Math.max(collectionCompletion.plot,incoming.collectionCompletion.plot)};
    plotLookup=null;plotLookupDirty=true;searchRevision++;
  }

  function importRoomManagerData() {
    if (!requireCollectionIdle()) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json,.json';
    input.style.display = 'none';
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      if (!file) return input.remove();
      try {
        const incoming = parseRoomManagerBackup(JSON.parse(await file.text()));
        if (!requireCollectionIdle()) return;
        mergeRoomManagerBackup(incoming);stateDirty=true;
        if(!await saveIndexDurably())throw new Error(storageReadError||storageWriteError||'브라우저 저장 실패');
        scheduleRefresh();
        alert('불러오기 완료 · 저장된 플롯 ' + plotCollectionCount() + '개');
      } catch (error) {
        alert('불러오기 실패: ' + (error && error.message ? error.message : error));
      } finally {
        input.remove();
      }
    }, { once: true });
    document.body.appendChild(input);
    input.click();
  }

  function plotIndexStatusText() {
    if (plotCollectionProgress.running) {
      return '전체 수집 중 · 현재 ' + plotCollectionProgress.count + '개 저장됨';
    }
    return collectionSearchNotice('plot','저장된 플롯이 없어요. Room Manager의 ‘전체 수집’을 한 번 실행해 주세요.');
  }

  // 다른 유저스크립트가 띄운 떠 있는 버튼(진단 런처 등)을 제타 헤더의
  // 버튼으로 착각하면, 그 버튼의 부모 안에 룸매니저 ⋯ 이 들어가 버린다.
  function foreignScriptUi(el) {
    return Boolean(el && el.closest && el.closest(
      '[id^="zrm-"], [id^="zeta-rm"], [id^="zeta-room-manager"], [id^="zeta-diag"], [id^="tm-"]'
    ));
  }

  function visibleControl(el) {
    if (foreignScriptUi(el)) return false;
    if (!el || !el.getBoundingClientRect) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 18 || rect.height < 18) return false;
    if (rect.bottom < 0 || rect.top > window.innerHeight) return false;
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function roomSearchControl() {
    if (currentSection() !== 'room') return null;

    const controls = Array.from(document.querySelectorAll('button, a, [role="button"]'))
      .filter(visibleControl)
      .filter(el => !el.closest('#' + PLOT_TOOLS_ID));

    const labeled = controls.find(el => {
      const hint = [
        el.getAttribute('aria-label'),
        el.getAttribute('title'),
        el.getAttribute('data-testid'),
        el.getAttribute('testid'),
        el.textContent
      ].map(value => normalizeText(value)).join(' ');
      return /검색|search/i.test(hint);
    });
    if (labeled) return labeled;

    // 라벨이 없는 아이콘 버튼인 경우: '대화' 제목과 같은 상단 행의 우측 버튼 중
    // 첫 번째를 검색 버튼으로 본다. 현재 제타 헤더에서 검색이 가장 왼쪽 액션이다.
    const title = Array.from(document.querySelectorAll('h1,h2,h3,div,span'))
      .find(el => el.children.length <= 2 && normalizeText(el.textContent) === '대화' && visibleControl(el));
    if (!title) return null;

    const titleRect = title.getBoundingClientRect();
    return controls
      .filter(el => {
        const r = el.getBoundingClientRect();
        const cy = r.top + r.height / 2;
        const ty = titleRect.top + titleRect.height / 2;
        return Math.abs(cy - ty) < 38 && r.left > titleRect.right && r.top < 140;
      })
      .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)[0] || null;
  }

  function roomHeaderActionHost() {
    if (currentSection() !== 'room') return null;

    const title = Array.from(document.querySelectorAll('h1,h2,h3,div,span'))
      .find(el => el.children.length <= 2 && normalizeText(el.textContent) === '대화' && visibleControl(el));
    if (!title) return null;

    const titleRect = title.getBoundingClientRect();
    let row = title.parentElement;

    for (let depth = 0; row && depth < 6; depth++, row = row.parentElement) {
      const rect = row.getBoundingClientRect();
      if (rect.height > 120 || rect.width < 180) continue;

      const controls = Array.from(row.querySelectorAll('button, a'))
        .filter(visibleControl)
        .filter(el => {
          const r = el.getBoundingClientRect();
          const cy = r.top + r.height / 2;
          const ty = titleRect.top + titleRect.height / 2;
          return Math.abs(cy - ty) < 40 && r.left > titleRect.right;
        })
        .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);

      if (controls.length) {
        const parent = controls[0].parentElement;
        if (parent && parent !== row && parent.children.length <= 8) return parent;
        return row;
      }
    }
    return null;
  }

  function creatorCenterSearchLink() {
    return Array.from(document.querySelectorAll('a[href*="/creator-center/search"]'))
      .filter(el => !el.closest('#' + PLOT_TOOLS_ID))
      .filter(visibleControl)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0] || null;
  }


  function isStandalonePlotProfileView() {
    return /^\/(?:[^/]+\/)?plots\/[a-f\d-]{36}\/profile\/?$/i.test(location.pathname)
      || Boolean(document.querySelector('[data-sentry-component="PlotProfile"]'));
  }

  function renderStandalonePlotProfileTools() {
    const id = 'zeta-room-manager-private-profile-tools';
    let tools = document.getElementById(id);

    if (!isStandalonePlotProfileView()) {
      tools?.remove();
      return;
    }

    if (!tools) {
      tools = document.createElement('div');
      tools.id = id;
      tools.className = 'zrm-tools-fallback';
      tools.innerHTML =
        '<button type="button" class="zrm-tools-trigger" aria-label="Room Manager 메뉴">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true">' +
            '<circle cx="5" cy="12" r="1.7" fill="currentColor"></circle>' +
            '<circle cx="12" cy="12" r="1.7" fill="currentColor"></circle>' +
            '<circle cx="19" cy="12" r="1.7" fill="currentColor"></circle>' +
          '</svg>' +
        '</button>';

    }

    const trigger = tools.querySelector('.zrm-tools-trigger');
    if (trigger && trigger.dataset.zrmBoundVersion !== SCRIPT_VERSION) {
      const replacement = trigger.cloneNode(true);
      replacement.dataset.zrmBoundVersion = SCRIPT_VERSION;
      trigger.replaceWith(replacement);
      replacement.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        closeCollectionPopup();

        const modal = document.createElement('div');
        modal.id = COLLECTION_MODAL_ID;
        modal.innerHTML =
          '<div class="zrm-collection-dialog" role="dialog" aria-modal="true" aria-label="Room Manager">' +
            '<div class="zrm-collection-head">' +
              '<div class="zrm-collection-title">Room Manager</div>' +
              '<button type="button" class="zrm-collection-close" aria-label="닫기">×</button>' +
            '</div>' +
            '<div class="zrm-collection-count">플롯 프로필</div>' +
            '<div class="zrm-collection-actions">' +
              '<button type="button" data-zrm-action="export">내보내기</button>' +
              '<button type="button" data-zrm-action="import">불러오기</button>' +
              '<button type="button" data-zrm-action="storage-diag">저장 진단</button>' +
              '<button type="button" data-zrm-action="delete">데이터 삭제</button>' +
            '</div>' +
          '</div>';

        modal.querySelector('.zrm-collection-close').addEventListener('click', closeCollectionPopup);
        modal.addEventListener('click', e => {
          if (e.target === modal) closeCollectionPopup();
        });
        modal.querySelector('[data-zrm-action="export"]').addEventListener('click', () => {
          closeCollectionPopup();
          exportRoomManagerData();
        });
        modal.querySelector('[data-zrm-action="storage-diag"]').addEventListener('click', () => {closeCollectionPopup();void showIndexStorageDiagnostics();});
        modal.querySelector('[data-zrm-action="import"]').addEventListener('click', () => {
          closeCollectionPopup();
          importRoomManagerData();
        });
        modal.querySelector('[data-zrm-action="delete"]').addEventListener('click', () => {
          closeCollectionPopup();
          deleteAllRoomManagerData();
        });
        document.body.appendChild(modal);
      });
    }

    if (tools.parentElement !== document.body) document.body.appendChild(tools);
  }

  function plotDeleteId(item) {
    const link = item?.querySelector('a[href*="/plots/"]');
    const href = link?.href || '';
    return href.match(/\/plots\/([0-9a-f-]{20,})/i)?.[1] || '';
  }

  function plotDeleteName(item) {
    return normalizeText(
      item?.querySelector('[data-zrm-original-title]')?.textContent
      || item?.querySelector('.line-clamp-1')?.textContent
      || item?.querySelector('img')?.alt
    ) || plotDeleteId(item) || '플롯';
  }

  function updatePlotDeleteToolbar() {
    const toolbar = document.getElementById(PLOT_DELETE_TOOLBAR_ID);
    if (!toolbar) return;
    const cancel = toolbar.querySelector('.zrm-plot-delete-cancel');
    const submit = toolbar.querySelector('.zrm-plot-delete-submit');
    const count = plotDeleteSelectedIds.size;
    if (cancel) cancel.disabled = plotDeleting;
    if (submit) {
      submit.disabled = plotDeleting || count === 0;
      if (!plotDeleting) submit.textContent = count ? count + '개 선택 삭제' : '선택 삭제';
    }
    document.querySelectorAll('.zrm-plot-delete-check').forEach(input => {
      input.disabled = plotDeleting;
    });
  }

  function ensurePlotDeleteToolbar() {
    let toolbar = document.getElementById(PLOT_DELETE_TOOLBAR_ID);
    if (toolbar) {
      updatePlotDeleteToolbar();
      return toolbar;
    }

    toolbar = document.createElement('div');
    toolbar.id = PLOT_DELETE_TOOLBAR_ID;
    toolbar.innerHTML =
      '<button type="button" class="zrm-plot-delete-cancel">취소</button>' +
      '<button type="button" class="zrm-plot-delete-submit">선택 삭제</button>';

    toolbar.querySelector('.zrm-plot-delete-cancel').addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      if (plotDeleting) return;
      stopPlotDeleteMode(true);
    });
    toolbar.querySelector('.zrm-plot-delete-submit').addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      void startSelectedPlotDelete();
    });

    document.body.appendChild(toolbar);
    updatePlotDeleteToolbar();
    return toolbar;
  }

  function injectPlotDeleteCheckbox(item) {
    if (!plotDeleteMode || !item) return;
    const id = plotDeleteId(item);
    if (!id) return;

    let wrap = item.querySelector('.zrm-plot-delete-check-wrap');
    let input = wrap?.querySelector('.zrm-plot-delete-check');
    const host = item.querySelector('a[href*="/plots/"]');
    if (!host) return;

    item.classList.add('zrm-plot-delete-item');
    host.classList.add('zrm-plot-delete-host');

    if (!wrap) {
      wrap = document.createElement('label');
      wrap.className = 'zrm-plot-delete-check-wrap';
      wrap.title = '삭제할 플롯 선택';

      input = document.createElement('input');
      input.type = 'checkbox';
      input.className = 'zrm-plot-delete-check';
      input.dataset.plotId = id;

      for (const type of ['click', 'mousedown', 'pointerdown', 'touchstart']) {
        wrap.addEventListener(type, event => event.stopPropagation(), { passive: type === 'touchstart' });
      }
      input.addEventListener('change', event => {
        event.stopPropagation();
        if (input.checked) {
          plotDeleteSelectedIds.add(id);
          plotDeleteSelectedNames.set(id, plotDeleteName(item));
        } else {
          plotDeleteSelectedIds.delete(id);
          plotDeleteSelectedNames.delete(id);
        }
        updatePlotDeleteToolbar();
      });

      wrap.appendChild(input);
      host.appendChild(wrap);
    }

    input.dataset.plotId = id;
    input.checked = plotDeleteSelectedIds.has(id);
    input.disabled = plotDeleting;
  }

  function refreshPlotDeleteMode() {
    if (!plotDeleteMode || currentSection() !== 'plot') return;
    ensurePlotDeleteToolbar();
    document.querySelectorAll('[data-sentry-component="CreatorCenterMyPlotListItem"]')
      .forEach(injectPlotDeleteCheckbox);
    updatePlotDeleteToolbar();
  }

  function stopPlotDeleteMode(clearSelection = true) {
    plotDeleteMode = false;
    plotDeleting = false;
    document.getElementById(PLOT_DELETE_TOOLBAR_ID)?.remove();
    document.querySelectorAll('.zrm-plot-delete-check-wrap').forEach(el => el.remove());
    document.querySelectorAll('.zrm-plot-delete-item').forEach(el => el.classList.remove('zrm-plot-delete-item'));
    document.querySelectorAll('.zrm-plot-delete-host').forEach(el => el.classList.remove('zrm-plot-delete-host'));
    if (clearSelection) {
      plotDeleteSelectedIds.clear();
      plotDeleteSelectedNames.clear();
    }
  }

  function startPlotDeleteMode() {
    if (currentSection() !== 'plot' || collectionRunning()) return;
    plotDeleteSelectedIds.clear();
    plotDeleteSelectedNames.clear();
    plotDeleteMode = true;
    plotDeleting = false;
    refreshPlotDeleteMode();
  }

  async function deletePlotById(id) {
    try {
      const headers = { ...roomApiHeaders(), 'Content-Type': 'application/json' };
      const response = await fetch(API_BASE + '/v1/plots/' + encodeURIComponent(id) + '/status', {
        method: 'PATCH',
        headers,
        credentials: 'include',
        cache: 'no-store',
        body: JSON.stringify({ status: 'DELETE' })
      });
      let data = null;
      try { data = await response.json(); } catch (_) {}
      if (!response.ok) {
        const message = normalizeText(data?.message || data?.error) || ('HTTP ' + response.status);
        return { ok: false, reason: message };
      }
      return { ok: true, data };
    } catch (error) {
      return { ok: false, reason: error?.message || '삭제 요청 실패' };
    }
  }

  function removeDeletedPlotFromRoomManager(id) {
    const key = keyOf('plot', id);
    try {
      ensureDataLoaded();
      delete dataIndex[key];
      delete dataPlotMeta[id];
      delete state.aliases[key];
      plotLookup = null;
      plotLookupDirty = true;
    } catch (_) {}

    const visible = Array.from(document.querySelectorAll('[data-sentry-component="CreatorCenterMyPlotListItem"]'))
      .find(item => plotDeleteId(item) === id);
    visible?.remove();
  }

  async function startSelectedPlotDelete() {
    if (!plotDeleteMode || plotDeleting || !requireCollectionIdle()) return;
    const targets = [...plotDeleteSelectedIds].map(id => ({
      id,
      name: plotDeleteSelectedNames.get(id) || id
    }));
    if (!targets.length) return;

    const agreed = await askCollectionConfirm({
      title: '선택한 플롯 ' + targets.length + '개를 삭제할까요?',
      lines: [
        '선택한 플롯을 순서대로 삭제합니다.',
        '삭제한 플롯은 되돌릴 수 없습니다.'
      ],
      okLabel: '삭제'
    });
    if (!agreed || !plotDeleteMode || !requireCollectionIdle()) return;

    plotDeleting = true;
    const previousObserverSuspend = suspendObserverRefresh;
    suspendObserverRefresh = true;
    observer?.disconnect();
    updatePlotDeleteToolbar();

    let success = 0;
    const failures = [];
    try {
      for (let i = 0; i < targets.length; i++) {
        const target = targets[i];
        const submit = document.querySelector('#' + PLOT_DELETE_TOOLBAR_ID + ' .zrm-plot-delete-submit');
        if (submit) submit.textContent = (i + 1) + ' / ' + targets.length + ' 삭제 중';

        const result = await deletePlotById(target.id);
        if (!result.ok) {
          failures.push({
            name: target.name,
            url: '',
            reason: result.reason || '삭제 실패'
          });
          break;
        }

        success++;
        plotDeleteSelectedIds.delete(target.id);
        plotDeleteSelectedNames.delete(target.id);
        removeDeletedPlotFromRoomManager(target.id);
        await sleep(350);
      }
    } finally {
      saveStateNow();
      stopPlotDeleteMode(true);
      suspendObserverRefresh = previousObserverSuspend;
      if (!previousObserverSuspend) scheduleRefresh();
    }

    showCollectionResult({
      title: failures.length ? '선택 삭제 중 일부 실패' : '선택 삭제 완료',
      okLabel: '삭제 완료',
      okCount: success,
      failCount: failures.length,
      failures,
      failuresLabel: '삭제 실패'
    });
  }

  function closeCollectionPopup() {
    document.getElementById(COLLECTION_MODAL_ID)?.remove();
  }

  function openCollectionPopup() {
    closeCollectionPopup();

    const section = currentSection();
    if (!['room', 'plot'].includes(section)) return;

    const isRoom = section === 'room';
    const progress = isRoom ? roomCollectionProgress : plotCollectionProgress;
    const countValue = isRoom ? roomCollectionCount() : plotCollectionCount();

    const modal = document.createElement('div');
    modal.id = COLLECTION_MODAL_ID;
    modal.innerHTML =
      '<div class="zrm-collection-dialog" role="dialog" aria-modal="true" aria-label="Room Manager">' +
        '<div class="zrm-collection-head">' +
          '<div class="zrm-collection-title">Room Manager</div>' +
          '<button type="button" class="zrm-collection-close" aria-label="닫기">×</button>' +
        '</div>' +
        '<div class="zrm-collection-count"></div>' +
        '<div class="zrm-collection-actions">' +
          '<button type="button" data-zrm-action="collect"></button>' +
          (isRoom ? '<button type="button" data-zrm-action="force-collect">다시 전체 수집</button>' : '') +
          '<button type="button" data-zrm-action="export">내보내기</button>' +
          '<button type="button" data-zrm-action="import">불러오기</button>' +
              '<button type="button" data-zrm-action="storage-diag">저장 진단</button>' +
          '<button type="button" data-zrm-action="delete">데이터 삭제</button>' +
          (!isRoom ? '<button type="button" data-zrm-action="plot-delete">선택 삭제</button>' : '') +
        '</div>' +
      '</div>';

    modal.querySelector('.zrm-collection-count').textContent =
      (isRoom ? '저장된 대화방 ' : '저장된 플롯 ') + countValue + '개' +
      (progress.running && progress.phase ? ' · ' + progress.phase : '') + (storageReadError||storageWriteError?' · 저장 확인 필요':'');

    const collect = modal.querySelector('[data-zrm-action="collect"]');
    const forceCollect = modal.querySelector('[data-zrm-action="force-collect"]');
    const deleteButton = modal.querySelector('[data-zrm-action="delete"]');
    const plotDeleteButton = modal.querySelector('[data-zrm-action="plot-delete"]');
    collect.disabled = false;
    collect.textContent = progress.running ? '중지' : (isRoom ? '일반 전체 수집' : '전체 수집');
    if (forceCollect) forceCollect.disabled = progress.running;
    if (deleteButton) deleteButton.disabled = progress.running;
    if (plotDeleteButton) plotDeleteButton.disabled = progress.running;

    modal.querySelector('.zrm-collection-close').addEventListener('click', closeCollectionPopup);
    modal.addEventListener('click', event => {
      if (event.target === modal) closeCollectionPopup();
    });
    collect.addEventListener('click', () => {
      closeCollectionPopup();
      if (progress.running) {
        abortCollection();
        return;
      }
      if (isRoom) collectAllRoomsByScrolling({ force: false });
      else collectAllPlotsByScrolling();
    });
    forceCollect?.addEventListener('click', () => {
      closeCollectionPopup();
      if (progress.running) return;
      collectAllRoomsByScrolling({ force: true });
    });
    modal.querySelector('[data-zrm-action="export"]').addEventListener('click', () => {
      closeCollectionPopup();
      exportRoomManagerData();
    });
    modal.querySelector('[data-zrm-action="storage-diag"]').addEventListener('click', () => {closeCollectionPopup();void showIndexStorageDiagnostics();});
        modal.querySelector('[data-zrm-action="import"]').addEventListener('click', () => {
      closeCollectionPopup();
      importRoomManagerData();
    });
    deleteButton?.addEventListener('click', () => {
      closeCollectionPopup();
      deleteAllRoomManagerData();
    });
    plotDeleteButton?.addEventListener('click', () => {
      closeCollectionPopup();
      startPlotDeleteMode();
    });

    document.body.appendChild(modal);
  }

  // 수집은 이 화면에서 돈다. 닫으면 멈추므로 진행 중에는 화면 가운데에 띄운다.
  function renderCollectionBanner() {
    const progress = currentSection() === 'plot' ? plotCollectionProgress : roomCollectionProgress;
    let banner = document.getElementById(COLLECTION_BANNER_ID);

    if (!progress.running) {
      banner?.remove();
      return;
    }

    if (!banner) {
      banner = document.createElement('div');
      banner.id = COLLECTION_BANNER_ID;
      banner.innerHTML =
        '<div class="zrm-banner-card" role="status" aria-live="polite">' +
          '<div class="zrm-banner-title"></div>' +
          '<div class="zrm-banner-count"></div>' +
          '<div class="zrm-banner-note">이 화면을 닫거나 다른 곳으로 이동하면 멈춰요.<br>중간 저장되며 다시 실행해도 저장된 데이터는 유지됩니다.</div>' +
          '<button type="button" class="zrm-banner-stop">중지</button>' +
        '</div>';
      banner.querySelector('.zrm-banner-stop').addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        abortCollection();
        banner.querySelector('.zrm-banner-title').textContent = '중지하는 중…';
      });
      document.body.appendChild(banner);
    }

    if (banner.parentElement !== document.body) document.body.appendChild(banner);

    if (!collectionAborted) {
      banner.querySelector('.zrm-banner-title').textContent = progress.stage === 'names'
        ? '캐릭터명 및 제작자명 수집 중'
        : progress.stage === 'plot-list'
          ? '플롯 수집 중'
          : '대화방 수집 중';
    }
    const current = Number(progress.current || 0);
    const total = Math.max(current, Number(progress.total || current));
    banner.querySelector('.zrm-banner-count').textContent = current + ' / ' + total;

    const note = banner.querySelector('.zrm-banner-note');
    let eta = banner.querySelector('.zrm-banner-eta');
    if (progress.note) {
      if (!eta) {
        eta = document.createElement('div');
        eta.className = 'zrm-banner-eta';
        note.before(eta);
      }
      eta.textContent = progress.note;
    } else if (eta) {
      eta.remove();
    }

    let warn = banner.querySelector('.zrm-banner-warn');
    if (wakeStatus) {
      if (!warn) {
        warn = document.createElement('div');
        warn.className = 'zrm-banner-warn';
        banner.querySelector('.zrm-banner-note').after(warn);
      }
      warn.textContent = wakeStatus;
    } else if (warn) {
      warn.remove();
    }
  }

  function renderCollectionTools() {
    const section = currentSection();
    let tools = document.getElementById(PLOT_TOOLS_ID);
    if (!['room', 'plot'].includes(section)) {
      tools?.remove();
      closeCollectionPopup();
      return;
    }

    if (!tools) {
      tools = document.createElement('div');
      tools.id = PLOT_TOOLS_ID;
      tools.innerHTML =
        '<button type="button" class="zrm-tools-trigger" aria-label="Room Manager 메뉴">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true">' +
            '<circle cx="5" cy="12" r="1.7" fill="currentColor"></circle>' +
            '<circle cx="12" cy="12" r="1.7" fill="currentColor"></circle>' +
            '<circle cx="19" cy="12" r="1.7" fill="currentColor"></circle>' +
          '</svg>' +
        '</button>';
    }

    const trigger = tools.querySelector('.zrm-tools-trigger');
    if (trigger && trigger.dataset.zrmBoundVersion !== SCRIPT_VERSION) {
      const replacement = trigger.cloneNode(true);
      replacement.dataset.zrmBoundVersion = SCRIPT_VERSION;
      trigger.replaceWith(replacement);
      replacement.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        openCollectionPopup();
      });
    }

    renderCollectionBanner();

    // 제타 헤더 안에 끼워 넣으면 목록을 다시 그릴 때마다 버튼이 딸려
    // 움직인다. 화면에 고정해 두고 헤더 옆자리에 맞춰 놓기만 한다.
    tools.classList.remove('zrm-tools-fallback');
    tools.classList.add('zrm-tools-fixed');
    if (tools.parentElement !== document.body) document.body.appendChild(tools);

    // 목록 DOM은 스크롤/가상화 중 계속 바뀐다. 같은 헤더 기준으로는
    // 매 refresh마다 getComputedStyle/getBoundingClientRect를 다시 하지 않는다.
    const anchor = roomSearchControl() || creatorCenterSearchLink() || null;
    const themeKey = document.documentElement.className + '|' +
      (document.documentElement.getAttribute('style') || '');
    if (
      tools.__zrmPlacementAnchor !== anchor ||
      tools.dataset.zrmPlacementSection !== section ||
      tools.dataset.zrmThemeKey !== themeKey ||
      !tools.dataset.zrmTop ||
      !tools.dataset.zrmLeft
    ) {
      tools.__zrmPlacementAnchor = anchor;
      tools.dataset.zrmPlacementSection = section;
      tools.dataset.zrmThemeKey = themeKey;
      placeCollectionTools(tools, anchor);
    }
  }

  // Room Manager 아이콘은 옆의 ZETA 기본 헤더 아이콘 색을 그대로 따라간다.
  // 어두운 기본 헤더에서는 흰색, 카톡 테마의 흰 헤더에서는 진회색이 되어 항상 대비를 유지한다.
  function syncCollectionToolsContrast(tools, anchor) {
    const source = anchor?.querySelector?.('svg') || anchor;
    let color = '';
    try { color = source ? getComputedStyle(source).color : ''; } catch (_) {}

    if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') {
      if (tools.style.getPropertyValue('--zrm-tools-icon-color')) {
        tools.style.removeProperty('--zrm-tools-icon-color');
        tools.style.removeProperty('--zrm-tools-hover-bg');
      }
      return;
    }

    if (tools.style.getPropertyValue('--zrm-tools-icon-color') !== color) {
      tools.style.setProperty('--zrm-tools-icon-color', color);
    }

    const rgb = color.match(/rgba?\(\s*(\d+(?:\.\d+)?)\D+(\d+(?:\.\d+)?)\D+(\d+(?:\.\d+)?)/i);
    if (rgb) {
      const luminance = 0.2126 * Number(rgb[1]) + 0.7152 * Number(rgb[2]) + 0.0722 * Number(rgb[3]);
      const hover = luminance < 150 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.08)';
      if (tools.style.getPropertyValue('--zrm-tools-hover-bg') !== hover) {
        tools.style.setProperty('--zrm-tools-hover-bg', hover);
      }
    }
  }

  // 헤더의 검색 버튼 왼쪽에 나란히 세운다. 헤더가 없으면 화면 구석에 둔다.
  function placeCollectionTools(tools, providedAnchor = null) {
    const anchor = providedAnchor || roomSearchControl() || creatorCenterSearchLink() || null;
    syncCollectionToolsContrast(tools, anchor);
    const rect = anchor ? anchor.getBoundingClientRect() : null;

    const spot = rect && rect.width && rect.height
      ? {
          top: Math.max(4, Math.round(rect.top + (rect.height - TOOLS_BUTTON_SIZE) / 2)),
          left: Math.max(4, Math.round(rect.left - TOOLS_BUTTON_SIZE - 6))
        }
      : { top: 14, left: Math.max(4, window.innerWidth - TOOLS_BUTTON_SIZE - 88) };

    // 같은 값을 다시 쓰면 그것만으로도 화면이 한 번 흔들린다.
    if (tools.dataset.zrmTop !== String(spot.top)) {
      tools.dataset.zrmTop = String(spot.top);
      tools.style.top = spot.top + 'px';
    }
    if (tools.dataset.zrmLeft !== String(spot.left)) {
      tools.dataset.zrmLeft = String(spot.left);
      tools.style.left = spot.left + 'px';
    }
  }

  function extractId(href, type) {
    if (!href) return null;
    const re = type === 'room'
      ? /\/rooms\/([^/?#]+)/i
      : /\/plots\/([^/?#]+)(?:\/|$)/i;
    return href.match(re)?.[1] || null;
  }

  function stableLocalId(value) {
    let hash = 2166136261;
    const text = String(value || '');
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return `local-${(hash >>> 0).toString(36)}`;
  }

  // 제목도 이미지도 없으면 항목을 구분할 근거가 없다.
  // 그래도 해시를 만들면 빈 항목이 전부 같은 키로 뭉쳐서, 서로 무관한
  // (예: 탈퇴한 제작자의) 캐릭터명이 한 항목에 계속 쌓인다.
  // 항목의 ID와 일치하는 객체만 골라낸다.
  // ID로 못을 박으므로 조상까지 넉넉히 올라가도 남의 항목이나
  // 페이지 전역 정보(로그인한 나·페르소나)가 섞일 수 없다.
  function reactEntityForId(item, wantedId) {
    const id = normalizeText(wantedId);
    if (!id || id.startsWith('local-')) return null;

    const fiberKey = Object.keys(item || {}).find(key => key.startsWith('__reactFiber$'));
    let fiber = fiberKey ? item[fiberKey] : null;

    const isMatch = value => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
      return [value.id, value.plotId, value.originatedId, value.originalId]
        .some(candidate => normalizeText(candidate) === id);
    };

    for (let depth = 0; fiber && depth < 16; depth++, fiber = fiber.return) {
      for (const props of [fiber.memoizedProps, fiber.pendingProps]) {
        if (!props || typeof props !== 'object' || Array.isArray(props)) continue;
        if (isMatch(props)) return props;

        for (const value of Object.values(props)) {
          if (isMatch(value)) return value;
          if (value && typeof value === 'object' && isMatch(value.plot)) return value.plot;
          // 목록 배열이 걸리면 그 안에서 이 항목에 해당하는 것만 꺼낸다.
          if (Array.isArray(value)) {
            const hit = value.find(isMatch);
            if (hit) return hit;
          }
        }
      }
    }
    return null;
  }

  function localFallbackId(original, image) {
    const title = normalizeText(original);
    const picture = normalizeText(image).split('?')[0];
    if (!title && !picture) return null;
    return stableLocalId(title + '\n' + picture);
  }

  function reactPlotId(item) {
    const fiberKey = Object.keys(item || {}).find(key => key.startsWith('__reactFiber$'));
    let fiber = fiberKey ? item[fiberKey] : null;
    const uuid = /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i;
    for (let depth = 0; fiber && depth < 18; depth++, fiber = fiber.return) {
      const props = fiber.memoizedProps || fiber.pendingProps;
      for (const candidate of [props?.plotId, props?.plot_id, props?.id, props?.plot?.id, props?.plot?.plotId]) {
        if (typeof candidate === 'string' && uuid.test(candidate)) return candidate;
      }
    }
    return null;
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${NATIVE_RESULTS_ID} {
        flex: 0 0 auto;
      }
      #${NATIVE_RESULTS_ID}:empty { display: none; }
      #${NATIVE_RESULTS_ID} .zrm-native-avatar {
        width: 42px;
        height: 56px;
        object-fit: cover;
        border-radius: 7px;
        background: #2a2a2e;
      }
      #${NATIVE_RESULTS_ID} .zrm-native-avatar-placeholder {
        width: 42px;
        height: 56px;
        border-radius: 7px;
        background: #2a2a2e;
      }
      #${NATIVE_RESULTS_ID} .zrm-native-note,
      #${PLOT_NATIVE_RESULTS_ID} .zrm-native-note {
        padding: 10px 16px;
        color: rgba(255,255,255,.45);
        font-size: 11px;
        line-height: 1.5;
        white-space: pre-wrap;
      }
      #${CHAT_RENAME_ID} { width: 100%; cursor: pointer; }
      [data-zrm-dead="1"] a[href*="/rooms/"] { opacity: .45; }
      [data-zrm-dead="1"] a[href*="/rooms/"]::after {
        content: '플롯 삭제됨';
        align-self: center;
        flex: 0 0 auto;
        margin-left: 6px;
        padding: 2px 6px;
        border-radius: 6px;
        background: rgba(255,120,120,.16);
        color: #ff9a9a;
        font-size: 10px;
        white-space: nowrap;
      }
      #${PLOT_NATIVE_RESULTS_ID} { flex: 0 0 auto; padding: 0 16px; }
      #${PLOT_NATIVE_RESULTS_ID}:empty { display: none; }
      #${PLOT_NATIVE_RESULTS_ID} .zrm-plot-avatar,
      #${PLOT_NATIVE_RESULTS_ID} .zrm-plot-avatar-placeholder {
        width: 39px;
        height: 52px;
        flex: 0 0 auto;
        border-radius: 6px;
        object-fit: cover;
        background: #2a2a2e;
      }

      /* 제타 기본 모션으로 열린 뒤 스크롤 재렌더링에도 168px 상태를 유지한다. */
      .zrm-room-item > a[href*="/rooms/"] { padding-right: 16px !important; }
      .zrm-room-item.zrm-swipe-open {
        transform: translateX(-168px) !important;
      }
      .zrm-room-actions > button {
        width: 56px !important;
        min-width: 56px !important;
        gap: 6px !important;
      }
      .zrm-room-actions > button > span {
        font-size: 10px !important;
        white-space: nowrap;
      }
      .zrm-room-rename {
        display: flex !important;
        width: 56px !important;
        min-width: 56px !important;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
        border: 0;
        background: #6957d9;
        color: #fff;
      }
      .zrm-room-rename svg { width: 16px; height: 16px; flex: 0 0 auto; }
      .zrm-room-rename span { font-size: 10px; white-space: nowrap; }
      .zrm-context-rename svg { flex: 0 0 auto; }
      .zrm-plot-rename {
        height: 30px;
        padding: 0 8px;
        border: 0;
        border-radius: 7px;
        background: rgba(255,255,255,.07);
        color: rgba(255,255,255,.64);
        cursor: pointer;
        font-size: 11px;
        white-space: nowrap;
      }
      .zrm-plot-rename:hover { background: rgba(255,255,255,.12); color: #fff; }

      #${PLOT_TOOLS_ID} {
        position: relative;
        width: 34px;
        min-width: 34px;
        max-width: 34px;
        z-index: 2147483000;
        display: inline-flex;
        align-items: center;
        flex: 0 0 auto;
      }
      #${COLLECTION_BANNER_ID} {
        position: fixed;
        inset: 0;
        z-index: 2147483645;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(0,0,0,.45);
        box-sizing: border-box;
      }
      #${COLLECTION_BANNER_ID} .zrm-banner-card {
        width: min(300px, 100%);
        padding: 22px 20px 18px;
        border-radius: 16px;
        background: #fff;
        color: #1b1b1f;
        text-align: center;
        font: 500 12px/1.5 system-ui, -apple-system, sans-serif;
        box-shadow: 0 20px 60px rgba(0,0,0,.4);
        box-sizing: border-box;
      }
      #${COLLECTION_BANNER_ID} .zrm-banner-title { font-size: 13px; font-weight: 700; }
      #${COLLECTION_BANNER_ID} .zrm-banner-count {
        margin: 10px 0 12px;
        font-size: 20px;
        font-weight: 800;
        letter-spacing: -.02em;
        color: #6d52ff;
      }
      #${COLLECTION_BANNER_ID} .zrm-banner-eta {
        margin: -6px 0 12px;
        color: #45454e;
        font-size: 11px;
        font-weight: 600;
      }
      #${COLLECTION_BANNER_ID} .zrm-banner-note { color: #6b6b74; font-size: 11px; }
      #${COLLECTION_BANNER_ID} .zrm-banner-warn {
        margin-top: 8px;
        padding: 7px 9px;
        border-radius: 8px;
        background: #fff1f1;
        color: #b4232a;
        font-size: 10px;
        line-height: 1.45;
      }
      #${COLLECTION_BANNER_ID} .zrm-banner-stop {
        width: 100%;
        height: 40px;
        margin-top: 16px;
        border: 0;
        border-radius: 10px;
        background: #f0f0f3;
        color: #45454e;
        font: 700 12px/1 system-ui, sans-serif;
        cursor: pointer;
      }
      #${COLLECTION_BANNER_ID} .zrm-banner-stop:hover { background: #e6e6ea; }
      #${PLOT_TOOLS_ID}.zrm-tools-fixed {
        position: fixed;
        top: 14px;
        left: auto;
        right: auto;
      }
      #${PLOT_TOOLS_ID}.zrm-tools-fallback {
        position: fixed;
        top: 14px;
        right: 88px;
      }
      #${PLOT_TOOLS_ID} .zrm-tools-trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        padding: 0;
        border: 0;
        border-radius: 9px;
        background: transparent;
        color: var(--zrm-tools-icon-color, rgba(255,255,255,.92));
        font-size: 23px;
        font-weight: 700;
        line-height: 1;
        letter-spacing: 1px;
        cursor: pointer;
      }
      #${PLOT_TOOLS_ID} .zrm-tools-trigger svg {
        display: block;
        width: 24px;
        height: 24px;
        flex: 0 0 24px;
      }
      #${PLOT_TOOLS_ID} .zrm-tools-trigger:hover {
        background: var(--zrm-tools-hover-bg, rgba(255,255,255,.08));
      }

      #${COLLECTION_MODAL_ID} {
        position: fixed;
        inset: 0;
        z-index: 2147483645;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: rgba(0,0,0,.58);
        box-sizing: border-box;
      }
      #${COLLECTION_MODAL_ID} .zrm-collection-dialog {
        width: min(330px, 100%);
        overflow: hidden;
        border: 1px solid rgba(255,255,255,.10);
        border-radius: 16px;
        background: #202023;
        color: #fff;
        box-shadow: 0 20px 60px rgba(0,0,0,.38);
      }
      #${COLLECTION_MODAL_ID} .zrm-collection-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 16px 10px;
      }
      #${COLLECTION_MODAL_ID} .zrm-collection-title {
        font-size: 14px;
        font-weight: 700;
      }
      #${COLLECTION_MODAL_ID} .zrm-collection-close {
        width: 32px;
        height: 32px;
        padding: 0;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: rgba(255,255,255,.7);
        font-size: 20px;
        line-height: 1;
      }
      #${COLLECTION_MODAL_ID} .zrm-collection-count {
        padding: 0 16px 12px;
        color: rgba(255,255,255,.5);
        font-size: 11px;
      }
      #${COLLECTION_MODAL_ID} .zrm-collection-actions {
        display: grid;
        gap: 7px;
        padding: 0 16px 16px;
      }
      #${COLLECTION_MODAL_ID} .zrm-collection-actions button {
        width: 100%;
        height: 42px;
        padding: 0 12px;
        border: 0;
        border-radius: 10px;
        background: rgba(255,255,255,.08);
        color: #fff;
        font-size: 12px;
        text-align: left;
      }
      #${COLLECTION_MODAL_ID} .zrm-collection-actions button:disabled {
        opacity: .45;
      }
      #${COLLECTION_MODAL_ID} .zrm-collection-actions [data-zrm-action="plot-delete"] {
        color: #ff6b6b;
      }

      .zrm-plot-delete-item { position: relative !important; }
      .zrm-plot-delete-host { position: relative !important; }
      .zrm-plot-delete-check-wrap {
        position: absolute;
        left: 3px;
        top: 3px;
        z-index: 30;
        display: block;
        width: auto;
        height: auto;
        margin: 0;
        padding: 0;
        background: transparent;
        border: 0;
        box-shadow: none;
      }
      .zrm-plot-delete-check {
        width: 18px;
        height: 18px;
        margin: 0;
        accent-color: #fff;
        cursor: pointer;
      }
      #${PLOT_DELETE_TOOLBAR_ID} {
        position: fixed;
        right: max(16px, env(safe-area-inset-right));
        bottom: max(18px, calc(env(safe-area-inset-bottom) + 12px));
        z-index: 2147483644;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px;
        border: 1px solid rgba(255,255,255,.10);
        border-radius: 14px;
        background: rgba(28,28,31,.94);
        box-shadow: 0 8px 30px rgba(0,0,0,.38);
        backdrop-filter: blur(10px);
      }
      #${PLOT_DELETE_TOOLBAR_ID} button {
        border: 0;
        border-radius: 9px;
        padding: 9px 12px;
        font: 600 12px/1.2 system-ui, sans-serif;
        cursor: pointer;
        white-space: nowrap;
      }
      #${PLOT_DELETE_TOOLBAR_ID} .zrm-plot-delete-cancel {
        background: rgba(255,255,255,.08);
        color: #fff;
      }
      #${PLOT_DELETE_TOOLBAR_ID} .zrm-plot-delete-submit {
        background: #f05252;
        color: #fff;
      }
      #${PLOT_DELETE_TOOLBAR_ID} button:disabled {
        opacity: .45;
        cursor: default;
      }

      #${MODAL_ID} {
        position: fixed;
        inset: 0;
        z-index: 2147483646;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        background: rgba(0,0,0,.58);
        box-sizing: border-box;
      }
      #${MODAL_ID} .zrm-dialog {
        width: min(360px, 100%);
        border: 1px solid rgba(255,255,255,.10);
        border-radius: 16px;
        background: #202023;
        color: #fff;
        box-shadow: 0 20px 60px rgba(0,0,0,.35);
        overflow: hidden;
      }
      #${MODAL_ID} .zrm-dialog-body { padding: 18px; }
      #${MODAL_ID} h3 { margin: 0 0 6px; font-size: 15px; }
      #${MODAL_ID} p { margin: 0 0 13px; color: rgba(255,255,255,.55); font-size: 11px; line-height: 1.5; }
      #${MODAL_ID} input {
        width: 100%;
        height: 42px;
        box-sizing: border-box;
        border: 1px solid rgba(255,255,255,.12);
        border-radius: 10px;
        background: #2a2a2e;
        color: #fff;
        padding: 0 12px;
        outline: none;
        font: inherit;
      }
      #${MODAL_ID} input:focus { border-color: #7c67ff; }
      #${MODAL_ID} .zrm-actions {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: 8px;
        padding: 0 18px 18px;
      }
      #${MODAL_ID} button {
        height: 38px;
        border: 0;
        border-radius: 9px;
        cursor: pointer;
        font: inherit;
      }
      #${MODAL_ID} .zrm-cancel { background: #343438; color: #ddd; }
      #${MODAL_ID} .zrm-reset { background: #3a3030; color: #ffaaaa; }
      #${MODAL_ID} .zrm-save { background: #6d52ff; color: #fff; font-weight: 700; }

      /* 카카오톡 테마가 켜져 있으면 그 색을 따라간다.
         테마가 없으면 이 규칙은 아예 걸리지 않는다. */
      html.kt-chat-theme-active #${MODAL_ID} .zrm-dialog {
        border-color: var(--kt-line, #E7E7E7);
        background: var(--kt-white, #fff);
        color: var(--kt-text, #191919);
      }
      html.kt-chat-theme-active #${MODAL_ID} p { color: var(--kt-sub, #666); }
      html.kt-chat-theme-active #${MODAL_ID} input {
        border-color: var(--kt-line, #E7E7E7);
        background: var(--kt-soft, #F5F5F5);
        color: var(--kt-text, #191919);
      }
      html.kt-chat-theme-active #${MODAL_ID} input::placeholder { color: var(--kt-muted, #999); }
      html.kt-chat-theme-active #${MODAL_ID} .zrm-cancel {
        background: var(--kt-soft2, #EFEFEF);
        color: var(--kt-sub, #666);
      }
      html.kt-chat-theme-active #${MODAL_ID} .zrm-reset {
        background: transparent;
        box-shadow: inset 0 0 0 1px var(--kt-line, #E7E7E7);
        color: var(--kt-sub, #666);
      }
      html.kt-chat-theme-active #${MODAL_ID} .zrm-save {
        background: var(--kt-yellow, #FEE500);
        color: var(--kt-text, #191919);
      }
      @media (max-width: 600px) {
        #${COLLECTION_BANNER_ID} { padding: 14px; }
        #${COLLECTION_BANNER_ID} .zrm-banner-card {
          width: min(270px, 100%);
          padding: 18px 16px 15px;
          font-size: 11px;
        }
        #${COLLECTION_BANNER_ID} .zrm-banner-title { font-size: 12px; }
        #${COLLECTION_BANNER_ID} .zrm-banner-count {
          margin: 8px 0 10px;
          font-size: 18px;
        }
        #${COLLECTION_BANNER_ID} .zrm-banner-eta { font-size: 10px; }
        #${COLLECTION_BANNER_ID} .zrm-banner-note { font-size: 10px; }
        #${COLLECTION_BANNER_ID} .zrm-banner-warn { font-size: 9px; }
        #${COLLECTION_BANNER_ID} .zrm-banner-stop {
          height: 36px;
          margin-top: 13px;
          font-size: 11px;
        }

        #${COLLECTION_MODAL_ID} { padding: 14px; }
        #${COLLECTION_MODAL_ID} .zrm-collection-dialog { width: min(300px, 100%); }
        #${COLLECTION_MODAL_ID} .zrm-collection-head { padding: 13px 14px 8px; }
        #${COLLECTION_MODAL_ID} .zrm-collection-title { font-size: 14px; }
        #${COLLECTION_MODAL_ID} .zrm-collection-close {
          width: 28px;
          height: 28px;
          font-size: 19px;
        }
        #${COLLECTION_MODAL_ID} .zrm-collection-count {
          padding: 0 14px 10px;
          font-size: 10px;
        }
        #${COLLECTION_MODAL_ID} .zrm-collection-actions {
          gap: 6px;
          padding: 0 14px 14px;
        }
        #${COLLECTION_MODAL_ID} .zrm-collection-actions button {
          height: 38px;
          font-size: 11px;
        }

        #${MODAL_ID} .zrm-dialog { width: min(320px, 100%); }
        #${MODAL_ID} .zrm-dialog-body { padding: 15px; }
        #${MODAL_ID} h3 { font-size: 15px; }
        #${MODAL_ID} p { font-size: 10px; }
        #${MODAL_ID} input { height: 38px; font-size: 12px; }
        #${MODAL_ID} .zrm-actions { padding: 0 15px 15px; }
        #${MODAL_ID} button { height: 36px; font-size: 11px; }
      }
    `;
    document.documentElement.appendChild(style);
  }

  function titleElementForRoom(item, link) {
    return link?.querySelector('span.body1.font-medium')
      || link?.querySelector('.body1.font-medium')
      || link?.querySelector('[class*="line-clamp"]')
      || Array.from(link?.querySelectorAll('span, div') || []).find(el => !el.children.length && normalizeText(el.textContent))
      || null;
  }

  function titleElementForPlot(item, link) {
    const candidates = Array.from(link?.querySelectorAll('div.body1.font-medium') || []);
    return candidates.find(el => !el.querySelector('*'))
      || link?.querySelector('.line-clamp-1.body1.font-medium')
      || null;
  }

  // 이번 세션에서 무거운 탐색을 마친 항목. 키 → 그때의 제목.
  // 스크롤을 내리면 같은 방이 몇 번이고 다시 화면에 들어오는데, 그때마다
  // 항목당 수천 노드를 재탐색하는 것이 첫 목록 수집이 느린 가장 큰 이유였다.
  const harvestedItems = new Map();
  // 무거운 분석이 실제로 돌았는지 세어, 바뀐 게 없으면 저장을 건너뛴다.
  let heavyParses = 0;

  // Ordinary rendering applies saved aliases only. Deep parsing is explicit.
  function parseItem(item, type, enrich = false) {
    if (item.closest && item.closest('#' + NATIVE_RESULTS_ID + ', #' + PLOT_NATIVE_RESULTS_ID)) return null;
    const link = type === 'room'
      ? item.querySelector('a[href*="/rooms/"]')
      : item.querySelector('a[href*="/plots/"]');
    if (type === 'room' && !link) return null;

    const titleEl = type === 'room'
      ? titleElementForRoom(item, link)
      : titleElementForPlot(item, link || item);
    if (!titleEl) return null;

    let original = titleEl.dataset.zrmOriginalTitle || normalizeText(titleEl.textContent);
    const image = (link || item).querySelector('img')?.src || '';
    const id = extractId(link && link.href, type)
      || item.getAttribute('data-plot-id')
      || (type === 'plot' ? reactPlotId(item) : null)
      || localFallbackId(original, image);
    if (!id) return null;

    if (titleEl.dataset.zrmOriginalKey !== keyOf(type, id)) {
      if (titleEl.dataset.zrmOriginalKey) original = normalizeText(titleEl.textContent);
      titleEl.dataset.zrmOriginalTitle = original;
      titleEl.dataset.zrmOriginalKey = keyOf(type, id);
    }

    const key = keyOf(type, id);
    const previous = { ...(peekEntry(key) || {}) };
    const alias = aliasFor(key, previous.alias);
    rememberLegacyAlias(key, alias);
    // 제타가 실제로 그려준 방이면 사라진 방이 아니다.
    delete previous.missingSince;

    if (!enrich) {
      return { key, type, id, item, link, titleEl, original, alias };
    }

    // 각 수집 세션에서 방 하나당 한 번만 plot 연결을 얕게 확인한다.
    // 일반 전체 수집도 기존 방의 plot 연결이 바뀌었으면 정밀 분석/이름 재검증 대상으로 올린다.
    let quickPlot = null;
    let plotConnectionChanged = false;
    if (type === 'room' && harvestedItems.get(key) !== original) {
      quickPlot = reactRoomPlotMeta(item);
      const quickPlotId = normalizeText(quickPlot && (quickPlot.id || quickPlot.plotId));
      const quickOriginatedId = normalizeText(quickPlot && (quickPlot.originatedId || quickPlot.originalId));
      const previousPlotId = normalizeText(previous.plotId);
      const previousOriginatedId = normalizeText(previous.originatedId);

      plotConnectionChanged = Boolean(
        previous.type === 'room' && (
          (quickPlotId && quickPlotId !== previousPlotId) ||
          (quickOriginatedId && quickOriginatedId !== previousOriginatedId)
        )
      );
    }

    // 이번 세션에서 이미 훑은 항목은 즉시 통과한다.
    if (harvestedItems.get(key) === original) {
      previous.alias = alias;
      if (link && link.href) previous.href = link.href;
      if (image && normalizeText(previous.image) !== normalizeText(image)) previous.image = image;
      return {
        key, type, id, item, link, titleEl, original, alias
      };
    }

    // 이미 이름까지 수집됐고 plot 연결도 그대로면 무거운 React 전체 분석을 생략한다.
    if (previous.type === type
      && normalizeText(previous.original) === original
      && uniqueTexts(previous.characterNames).length
      && uniqueTexts(previous.creatorNames).length
      && !plotConnectionChanged) {
      harvestedItems.set(key, original);
      previous.alias = alias;
      if (link && link.href) previous.href = link.href;
      if (image && normalizeText(previous.image) !== normalizeText(image)) previous.image = image;
      return {
        key, type, id, item, link, titleEl, original, alias
      };
    }

    // 카드에 텍스트로 안 보여도 React props 안의 plot 데이터에서 이름을 보강한다.
    heavyParses++;
    // Room rows share list ancestors. Walking those ancestors for every row repeatedly
    // harvests unrelated plots and merges each one across the entire stored index.
    // Resolve the matching entity once; ingest its plot below for this room only.
    const ownEntity = reactEntityForId(item, id);
    if (collectionRunning() && type !== 'room') harvestReactPlotData(item);
    harvestedItems.set(key, original);
    const searchMeta = collectSearchMeta(item, titleEl);
    // 방 항목의 React 데이터는 조상 쪽에 room = {id, plot, ...} 형태로 있다.
    // reactEntityForId가 돌려주는 건 room 자체이므로 plot을 꺼내 써야 한다.
    // 그대로 쓰면 plotId 자리에 방 ID가 들어가 플롯 연결이 전부 어긋난다.
    const ownPlot = ownEntity && typeof ownEntity.plot === 'object' ? ownEntity.plot : null;
    const roomPlot = type === 'room' ? (ownPlot || quickPlot || reactRoomPlotMeta(item)) : null;
    const plotEntity = type === 'plot' ? ownEntity : null;
    const plotEntityMeta = plotEntity
      ? ingestPlotMeta(
          plotEntity,
          id,
          plotEntity.originatedId || plotEntity.originalId
        )
      : null;
    const roomPlotId = normalizeText((roomPlot && (roomPlot.id || roomPlot.plotId)) || previous.plotId);
    const roomOriginatedId = normalizeText(
      (roomPlot && (roomPlot.originatedId || roomPlot.originalId)) ||
      previous.originatedId
    );
    const roomCanonicalId = canonicalPlotId(roomPlotId, roomOriginatedId);
    const roomMeta = roomPlot
      ? ingestPlotMeta(roomPlot, roomPlotId, roomOriginatedId)
      : peekMeta(roomCanonicalId);

    const record = {
      ...previous,
      type: type,
      id: id,
      href: (link && link.href) || previous.href
        || (type === 'plot' && !id.startsWith('local-') ? '/ko/plots/' + id + '/edit' : ''),
      original: original,
      alias: alias,
      image: image || previous.image || '',
      plotId: type === 'room'
        ? (roomPlotId || previous.plotId || '')
        : (previous.plotId || (id.startsWith('local-') ? '' : id)),
      originatedId: type === 'room'
        ? (roomOriginatedId || previous.originatedId || '')
        : (previous.originatedId || ''),
      characterNames: uniqueTexts(
        searchMeta.characterNames,
        plotEntity && plotCharacterNames(plotEntity),
        plotEntityMeta && plotEntityMeta.characterNames,
        roomMeta && roomMeta.characterNames,
        previous.characterNames
      ),
      creatorNames: uniqueTexts(
        searchMeta.creatorNames,
        plotEntity && plotCreatorNames(plotEntity),
        plotEntityMeta && plotEntityMeta.creatorNames,
        roomMeta && roomMeta.creatorNames,
        previous.creatorNames
      )
    };

    // 저장본을 아직 안 읽었으면 '연결이 바뀌었다'고 단정할 수 없다.
    if (type === 'room' && plotConnectionChanged && dataLoaded) {
      record.needsProfileRefresh = true;
    }
    putEntry(key, record);

    return {
      key, type, id, item, link, titleEl, original, alias
    };
  }

  function renderedItems() {
    const out = [];
    // 대화방 화면에서는 RoomList 안만 찾는다. 전체 document를 매번 두 번 훑지 않는다.
    const roomScope = document.querySelector('[data-sentry-component="RoomList"]') || document;
    const roomItems = new Set(roomScope.querySelectorAll('[data-sentry-component="SwipeableRoomListItem"]'));
    roomScope.querySelectorAll('a[href*="/rooms/"]').forEach(link => {
      const item = link.closest('[data-sentry-component="SwipeableRoomListItem"], li, [role="listitem"]') || link.parentElement?.parentElement;
      if (item) roomItems.add(item);
    });
    roomItems.forEach(el => {
      const x = parseItem(el, 'room');
      if (x) out.push(x);
    });
    document.querySelectorAll('[data-sentry-component="CreatorCenterMyPlotListItem"]').forEach(el => {
      const x = parseItem(el, 'plot');
      if (x) out.push(x);
    });
    return out;
  }

  function applyAlias(record) {
    const indexed = peekEntry(record.key) || {};
    const alias = aliasFor(record.key, indexed.alias);
    rememberLegacyAlias(record.key, alias);
    record.alias = alias;
    const nextTitle = alias || record.original;
    if (normalizeText(record.titleEl.textContent) !== nextTitle) record.titleEl.textContent = nextTitle;
    record.titleEl.classList.toggle('zrm-has-alias', !!alias);

    const next = {
      ...indexed,
      type: record.type,
      id: record.id,
      href: record.link?.href || indexed.href || '',
      original: record.original,
      alias,
      image: (record.link || record.item).querySelector('img')?.src || indexed.image || ''
    };
    if (collectionRunning()) putEntry(record.key, next);

    // 삭제된 플롯의 방은 눌러도 열리지 않으므로 목록에서 미리 표시해 준다.
    if (record.type === 'room' && next.plotMissing) record.item.dataset.zrmDead = '1';
    else if (record.item.dataset.zrmDead) delete record.item.dataset.zrmDead;
  }

  function makeRenameButton(record) {
    if (record.type === 'room') {
      record.item.classList.add('zrm-room-item');
      const actions = record.item.querySelector(
        '[data-sentry-element="RoomListItemRightActions"], ' +
        '[data-sentry-source-file="SwipeableRoomListItem.tsx"].absolute.translate-x-full'
      );
      if (!actions) return;
      actions.classList.add('zrm-room-actions');
      if (actions.querySelector('.zrm-room-rename')) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'zrm-room-rename';
      btn.setAttribute('aria-label', `${record.original} 별명 편집`);
      btn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M21.675 7.905c.433-.433.433-1.155 0-1.566l-4.014-4.014c-.41-.433-1.133-.433-1.566 0L14.05 4.358l5.58 5.58M2.293 16.127a1 1 0 0 0-.293.707V21a1 1 0 0 0 1 1h4.166a1 1 0 0 0 .707-.293l10.58-10.591-5.58-5.58z"/>
        </svg>
        <span>별명</span>
      `;
      btn.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        openRenameModal(snapshotRecord(record));
      }, true);
      actions.prepend(btn);
      return;
    }

    if (record.item.querySelector(`.zrm-${record.type}-rename`)) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `zrm-${record.type}-rename`;
    btn.textContent = '별명';
    btn.setAttribute('aria-label', `${record.original} 별명 편집`);

    btn.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      openRenameModal(record);
    }, true);

    const row = record.link?.parentElement
      || record.item.querySelector(':scope > div.flex.flex-row.items-center')
      || record.item.firstElementChild;
    const actions = row?.lastElementChild;
    if (actions && actions !== record.link && actions !== row) actions.insertBefore(btn, actions.firstChild);
    else record.item.appendChild(btn);
  }

  function snapshotRecord(record) {
    if (!record) return null;
    return {
      key: record.key,
      type: record.type,
      id: record.id,
      item: record.item,
      link: record.link,
      titleEl: record.titleEl,
      original: record.original,
      alias: aliasFor(record.key, peekEntry(record.key)?.alias)
    };
  }

  function rememberRoomContextTarget(event) {
    const link = event.target?.closest?.('a[href*="/rooms/"]');
    const target = event.target?.closest?.('[data-sentry-component="SwipeableRoomListItem"], li, [role="listitem"]') || link?.parentElement?.parentElement;
    if (!target) return;
    const record = parseItem(target, 'room');
    if (record) lastRoomContextRecord = snapshotRecord(record);
  }

  function closeNativeRoomContextMenu(menu) {
    const layer = menu?.closest?.('[data-sentry-component="KeyboardAvoidingView"]');
    const backdrop = layer?.querySelector?.('[role="presentation"]');
    if (backdrop) {
      try { backdrop.click(); } catch (_) {}
    }
  }

  function injectRoomContextMenu() {
    const menus = new Set(document.querySelectorAll('[data-sentry-source-file="RoomListItemContextMenu.tsx"]'));
    document.querySelectorAll('[role="dialog"], [role="menu"]').forEach(menu => {
      if (Array.from(menu.querySelectorAll('button')).some(btn => normalizeText(btn.textContent) === '나가기')) menus.add(menu);
    });
    for (const menu of menus) {
      if (menu.querySelector('.zrm-context-rename')) continue;
      if (!lastRoomContextRecord) continue;

      const nativeButtons = Array.from(menu.querySelectorAll(':scope > button'));
      const template = nativeButtons[0];

      const button = document.createElement('button');
      button.type = 'button';
      button.className = template?.className
        || 'group flex flex-row gap-2.5 bg-gray-sub2 p-[18px] active:bg-gray-900 disabled:bg-gray-900 rounded-t-lg rounded-b-lg';
      button.classList.add('zrm-context-rename');
      button.setAttribute('aria-label', '별명 변경');
      button.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
             class="size-4 text-white group-disabled:text-white/20" aria-hidden="true">
          <path fill="currentColor"
                d="M21.675 7.905c.433-.433.433-1.155 0-1.566l-4.014-4.014c-.41-.433-1.133-.433-1.566 0L14.05 4.358l5.58 5.58M2.293 16.127a1 1 0 0 0-.293.707V21a1 1 0 0 0 1 1h4.166a1 1 0 0 0 .707-.293l10.58-10.591-5.58-5.58z"/>
        </svg>
        <span class="body14 font-medium text-white group-disabled:text-white/20">별명 변경</span>
      `;

      button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        const record = lastRoomContextRecord;
        if (!record) return;
        closeNativeRoomContextMenu(menu);
        setTimeout(() => openRenameModal(record), 30);
      }, true);

      const leaveButton = nativeButtons.find(btn => normalizeText(btn.textContent) === '나가기');
      menu.insertBefore(button, leaveButton || null);
    }
  }

  function openRenameModal(record) {
    document.getElementById(MODAL_ID)?.remove();

    const overlay = document.createElement('div');
    overlay.id = MODAL_ID;
    overlay.innerHTML = `
      <div class="zrm-dialog" role="dialog" aria-modal="true" aria-label="별명 편집">
        <div class="zrm-dialog-body">
          <h3>별명 바꾸기</h3>
          <p>원래 이름: <strong></strong><br>제타 서버의 실제 이름은 바뀌지 않고 이 브라우저에서만 보여요.</p>
          <input type="text" maxlength="80" placeholder="별명을 입력하세요">
        </div>
        <div class="zrm-actions">
          <button type="button" class="zrm-cancel">취소</button>
          <button type="button" class="zrm-reset">원래 이름</button>
          <button type="button" class="zrm-save">저장</button>
        </div>
      </div>
    `;

    const input = overlay.querySelector('input');
    overlay.querySelector('strong').textContent = record.original;
    input.value = aliasFor(record.key, peekEntry(record.key)?.alias);

    const close = () => overlay.remove();
    const commit = async value => {
      const alias = normalizeText(value);
      if (!setAlias(record.key, alias)) {
        alert('별명을 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.');
        return;
      }
      if (!dataLoaded && !peekEntry(record.key)?.href) ensureDataLoaded();
      const previous = peekEntry(record.key) || {};
      // Existing searchable entries read aliases from the authoritative map; no index rewrite needed.
      if (!previous.type || !previous.href) {
        putEntry(record.key, {
        ...previous, type: record.type, id: record.id,
        original: record.original, alias,
        href: record.link?.href || previous.href || (record.type === 'room' ? '/ko/rooms/' + record.id : ''),
        image: (record.link || record.item)?.querySelector('img')?.src || previous.image || ''
        });
        saveState();
      }
      if(indexMode==='IndexedDB'&&!await saveIndexDurably()){
        alert(storageWriteError||'별명 저장을 확인하지 못했어요. 백업을 권장합니다.');
        return;
      }
      close();
      refresh();
    };

    overlay.querySelector('.zrm-cancel').addEventListener('click', close);
    overlay.querySelector('.zrm-reset').addEventListener('click', () => commit(''));
    overlay.querySelector('.zrm-save').addEventListener('click', () => commit(input.value));
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') commit(input.value);
      if (e.key === 'Escape') close();
    });

    document.body.appendChild(overlay);
    setTimeout(() => { input.focus(); input.select(); }, 0);
  }


  // ── 대화창에서 별명 바꾸기 ───────────────────────────────────────────
  // 목록으로 돌아가지 않아도 지금 보고 있는 방의 별명을 고칠 수 있다.
  // 제타 사이드바 메뉴에 끼워 넣는다. 대화 검색 스크립트가 '대화 캡처'
  // 아래를 쓰므로, 그쪽이 있으면 그 아래에 서서 자리를 다투지 않는다.
  function chatMenuAnchor() {
    const scope = document.querySelector('[data-sentry-component="ChatSidebar"]') || document.body;
    const searchRow = scope.querySelector('#zeta-chat-search-menu');
    if (searchRow) return searchRow;
    for (const button of scope.querySelectorAll('button')) {
      if (normalizeText(button.textContent) === '대화 캡처') return button;
    }
    return null;
  }

  function renderChatAliasTools() {
    const roomId = currentRoomId();
    if (!roomId) {
      document.getElementById(CHAT_RENAME_ID)?.remove();
      return;
    }

    const key = keyOf('room', roomId);
    const entry = peekEntry(key) || {};
    const alias = aliasFor(key, entry.alias);
    rememberLegacyAlias(key, alias);

    // 헤더는 제타가 그린 원래 이름 그대로 둔다. 별명은 룸매니저 목록에서 관리한다.
    // 이전 버전이 씌워 둔 별명이 남아 있으면 원래 이름으로 되돌린다.
    const title = document.querySelector('[data-testid="chat-header-profile"] span');
    if (title && title.dataset.zrmOriginal) {
      const original = title.dataset.zrmOriginal;
      delete title.dataset.zrmOriginal;
      title.classList.remove('zrm-has-alias');
      if (normalizeText(title.textContent) !== original) title.textContent = original;
    }

    // 별명 편집은 룸매니저 목록에서만 제공한다. 기존 메뉴 항목도 정리한다.
    document.getElementById(CHAT_RENAME_ID)?.remove();
  }

  // ── 대화창에서 수집 ──────────────────────────────────────────────────
  // 대화방을 열어보는 것만으로 캐릭터명·제작자명이 쌓인다.
  // 요청은 보내지 않고, 이미 화면에 그려진 것만 읽는다.
  let lastChatHarvest = { roomId: '', at: 0 };

  function currentRoomId() {
    const match = location.pathname.match(/\/rooms\/([^/?#]+)/i);
    return match ? match[1] : null;
  }

  // 말풍선 위의 발화자 이름이 곧 캐릭터명이다.
  // 내 말풍선(RightTextContent)의 이름은 내 페르소나이므로 절대 넣지 않는다.
  // 이 구분은 zeta-full-chat-export.user.js가 쓰던 것과 같다.
  function bubbleCharacterNames() {
    const names = [];
    for (const el of document.querySelectorAll('[data-sentry-component="LeftTextContent"] .caption1')) {
      const text = normalizeText(el.textContent).replace(/^@+/, '').replace(/[:：]+$/, '').trim();
      if (!text || text.length > 40) continue;
      if (!names.includes(text)) names.push(text);
    }
    return names.slice(0, 20);
  }

  function profileCardCreatorNames() {
    const names = [];
    const links = document.querySelectorAll([
      '[data-sentry-component="PlotProfileCard"] a[href*="/profile"]',
      '[data-sentry-component="PlotProfileCard"] a[href*="/users/"]',
      '[data-sentry-component="ChatSidebar"] a[href*="/profile"]',
      '[data-sentry-component="ChatSidebar"] a[href*="/users/"]',
      'a[href*="/creator/"]',
      'a[href*="/creators/"]'
    ].join(','));

    for (const link of links) {
      const text = normalizeText(link.textContent).replace(/^@+/, '').trim();
      if (!text || text.length > 40) continue;
      if (!names.includes(text)) names.push(text);
    }
    return names.slice(0, 5);
  }

  function harvestChatRoom() {
    const roomId = currentRoomId();
    if (!roomId) return;

    // 대화 중에는 DOM이 계속 바뀌므로 방당 4초에 한 번만 수집한다.
    const now = Date.now();
    if (lastChatHarvest.roomId === roomId && now - lastChatHarvest.at < 4000) return;
    lastChatHarvest = { roomId, at: now };

    const anchor = document.querySelector(
      '[data-sentry-component="ChatRoomSceneRun"], [data-sentry-component="WebviewChatRoom"], [data-sentry-component="ChatMessageList"], [data-sentry-component="BodyView"], main#contents, main'
    ) || document.body;

    // 화면이 이미 들고 있는 플롯 데이터부터 줍는다(요청 아님).
    harvestReactPlotData(anchor);

    const roomEntity = reactEntityForId(anchor, roomId);
    const plot = (roomEntity && roomEntity.plot) || reactRoomPlotMeta(anchor) || null;
    const plotId = normalizeText(plot && (plot.id || plot.plotId));
    const originatedId = normalizeText(plot && (plot.originatedId || plot.originalId));
    const meta = plot ? ingestPlotMeta(plot, plotId, originatedId) : null;

    const characters = uniqueTexts(
      plot ? plotCharacterNames(plot) : [],
      bubbleCharacterNames()
    );
    const creators = uniqueTexts(
      plot ? plotCreatorNames(plot) : [],
      profileCardCreatorNames()
    );
    if (!characters.length && !creators.length && !meta) return;

    const key = keyOf('room', roomId);
    const previous = peekEntry(key) || {};

    putEntry(key, {
      ...previous,
      type: 'room',
      id: roomId,
      href: previous.href || location.pathname,
      original: normalizeText(previous.original || (plot && (plot.name || plot.title))),
      alias: aliasFor(key, previous.alias),
      image: previous.image || normalizeText(plot && (plot.imageUrl || plot.initialRoomImageUrl)) || '',
      plotId: plotId || previous.plotId || '',
      originatedId: originatedId || previous.originatedId || '',
      characterNames: uniqueTexts(characters, meta && meta.characterNames, previous.characterNames),
      creatorNames: uniqueTexts(creators, meta && meta.creatorNames, previous.creatorNames)
    });

    // 저장본을 안 읽었으면 퍼뜨릴 곳도 없다. 읽을 때 한꺼번에 퍼뜨린다.
    if (meta && dataLoaded) mergeMetaIntoIndex(meta);
    saveState();
  }

  function currentSection() {
    if (/^\/(?:[^/]+\/)?rooms\/?$/i.test(location.pathname)) return 'room';
    if (/^\/(?:[^/]+\/)?creator-center\/search\/?$/i.test(location.pathname)) return 'plot-search';
    if (/^\/(?:[^/]+\/)?creator-center(?:\/|$)/i.test(location.pathname)) return 'plot';
    if (currentRoomId()) return 'chat';
    return null;
  }



  function removeLegacyPanel() {
    // 이전 버전에서 삽입했던 별도 검색 패널이 남아 있으면 제거한다.
    document.getElementById(PANEL_ID)?.remove();
  }

  function usableInputs(scope) {
    return Array.from((scope || document).querySelectorAll('input')).filter(el => {
      if (el.closest('#' + MODAL_ID)) return false;
      if (el.type === 'hidden' || el.type === 'checkbox' || el.type === 'radio') return false;
      return true;
    });
  }

  function looksLikeSearchInput(el) {
    if (!el) return false;
    if (el.type === 'search') return true;
    const hints = [
      el.getAttribute('name'),
      el.getAttribute('placeholder'),
      el.getAttribute('aria-label'),
      el.getAttribute('id')
    ].map(value => String(value || ''));
    return hints.some(value => /검색|search/i.test(value));
  }

  // 제타가 마크업을 바꿔도 검색 입력을 놓치지 않도록 단계적으로 찾는다.
  function nativeRoomSearchInput() {
    const direct = document.querySelector('input[name="room-list-search-input"]');
    if (direct) return direct;

    const roomList = document.querySelector('[data-sentry-component="RoomList"]');
    return usableInputs(roomList).find(looksLikeSearchInput)
      || usableInputs(document).find(looksLikeSearchInput)
      || null;
  }

  function nativeRoomQuery() {
    const input = nativeRoomSearchInput();
    if (input) return input.value;
    try {
      return new URL(location.href).searchParams.get('query') || '';
    } catch (_) {
      return '';
    }
  }

  function anyRoomLink() {
    return Array.from(document.querySelectorAll('a[href*="/rooms/"]'))
      .find(link => !link.closest('#' + NATIVE_RESULTS_ID)) || null;
  }

  function nativeRoomListHost() {
    const roomList = document.querySelector('[data-sentry-component="RoomList"]');
    const input = nativeRoomSearchInput();

    if (roomList) {
      const inner = input?.closest('.flex.flex-col.grow')
        || roomList.querySelector('[data-sentry-component="WrappedDiv"][data-sentry-source-file="index.tsx"]')
        || roomList.querySelector('.overflow-y-auto');
      if (inner) return inner;
      return roomList;
    }

    // RoomList 컴포넌트 표식이 사라져도 검색 결과는 보여줄 수 있어야 한다.
    return input?.closest('.flex.flex-col.grow')
      || anyRoomLink()?.closest('.overflow-y-auto, main, [role="main"]')
      || document.querySelector('main#contents, main, [role="main"]')
      || null;
  }

  function renderNativeAliasResults(query) {
    const q = normalizeText(query).toLocaleLowerCase('ko-KR');
    let box = document.getElementById(NATIVE_RESULTS_ID);

    if (!q || currentSection() !== 'room') {
      box?.remove();
      return;
    }

    const nativeIds = new Set(
      Array.from(document.querySelectorAll('a[href*="/rooms/"]'))
        .filter(link => !link.closest(`#${NATIVE_RESULTS_ID}`))
        .filter(link => normalizeText(link.textContent).toLocaleLowerCase('ko-KR').includes(q))
        .map(link => extractId(link.href, 'room'))
        .filter(Boolean)
    );
    ensureDataLoaded();
    if (!roomSearchCache || roomSearchCache.query !== q || roomSearchCache.revision !== searchRevision) {
      roomSearchCache = { query: q, revision: searchRevision, entries: Object.values(dataIndex)
        .filter(entry => entry?.type === 'room' && entry.href)
        .filter(entry => matchesSearch(entry, q)) };
    }
    const found = roomSearchCache.entries.filter(entry => !nativeIds.has(entry.id));

    const alive = found.filter(entry => !isDeadEntry(entry));
    const matches = alive.slice(0, 20);
    const deadCount = found.length - alive.length;
    const status = matches.length ? '' : indexStatusText();

    if (!matches.length && !deadCount && !status) {
      box?.remove();
      return;
    }

    const host = nativeRoomListHost();
    if (!host) return;

    if (!box) {
      box = document.createElement('div');
      box.id = NATIVE_RESULTS_ID;
    }
    const input = nativeRoomSearchInput();
    const searchRow = input?.closest('.p-4');
    const searchBlock = searchRow?.parentElement;
    const renderHost = searchBlock || host;
    const renderKey = JSON.stringify([q, status, deadCount, matches.map(entry => [entry.id, entry.href, entryTitle(entry), searchDetail(entry, ''), entry.image])]);
    if (box.__zrmRenderKey === renderKey && box.parentElement === renderHost) return;
    box.__zrmRenderKey = renderKey;
    box.textContent = '';

    for (const entry of matches) {
      const row = document.createElement('div');
      row.className = 'flex w-full min-w-0 flex-col';
      row.dataset.zrmAliasResult = entry.id;

      const item = document.createElement('div');
      item.className = 'relative flex flex-col';

      const link = document.createElement('a');
      link.className = 'group flex min-w-[215px] flex-row items-center justify-between gap-3 px-4 py-2.5';
      link.href = entry.href;
      link.setAttribute('testid', `room-list-item-${entry.id}`);

      const content = document.createElement('div');
      content.className = 'flex flex-1 flex-row items-center gap-3';

      const avatarWrap = document.createElement('div');
      avatarWrap.className = 'relative shrink-0';
      if (entry.image) {
        const image = document.createElement('img');
        image.className = 'zrm-native-avatar';
        image.src = entry.image;
        image.alt = '';
        image.width = 42;
        image.height = 56;
        image.loading = 'lazy';
        avatarWrap.appendChild(image);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'zrm-native-avatar-placeholder';
        avatarWrap.appendChild(placeholder);
      }

      const text = document.createElement('div');
      text.className = 'flex min-w-0 flex-1 flex-col';
      const title = document.createElement('div');
      title.className = 'body1 font-medium text-white line-clamp-1';
      title.textContent = entryTitle(entry);
      const original = document.createElement('div');
      original.className = 'body12 text-white/50 line-clamp-1';
      original.textContent = searchDetail(entry, '검색으로 찾은 대화방');
      text.append(title, original);
      content.append(avatarWrap, text);
      link.appendChild(content);
      item.appendChild(link);
      row.appendChild(item);
      box.appendChild(row);
    }

    if (deadCount) {
      box.appendChild(noteElement(
        '제타에서 사라진 대화방 ' + deadCount + '개는 결과에서 숨겼어요. 눌러도 열리지 않는 방이에요.'
      ));
    }
    if (status) box.appendChild(noteElement(status));

    // ZETA의 virtualizer가 직접 관리하는 spacer / virtual item 형제 사이에는
    // Room Manager 노드를 절대 끼워 넣지 않는다.
    // 검색 영역 컨테이너 안에 붙이면 virtualizer의 형제 구조와 높이 계산을 건드리지 않는다.
    if (searchBlock) {
      if (box.parentElement !== searchBlock) searchBlock.appendChild(box);
    } else if (box.parentElement !== host) {
      host.prepend(box);
    }
  }

  let roomSearchFrame = null;
  function scheduleRoomSearch() {
    if (roomSearchFrame !== null) return;
    roomSearchFrame = requestAnimationFrame(() => {
      roomSearchFrame = null;
      if (currentSection() === 'room') renderNativeAliasResults(nativeRoomQuery());
    });
  }

  function bindNativeRoomSearch() {
    const input = nativeRoomSearchInput();
    if (!input || input.dataset.zrmAliasSearchBound === '1') return;
    input.dataset.zrmAliasSearchBound = '1';
    const update = () => scheduleRoomSearch();
    // 검색을 시작하려는 순간 읽어 둔다. 첫 글자에서 멈칫하지 않게.
    input.addEventListener('focus', ensureDataLoaded);
    input.addEventListener('pointerdown', ensureDataLoaded);
    input.addEventListener('input', update);
    input.addEventListener('search', update);
    input.addEventListener('change', update);
  }

  function nativePlotSearchInput() {
    if (currentSection() !== 'plot-search') return null;
    const direct = document.querySelector('input[name="creator-center-search"]');
    if (direct) return direct;
    const page = document.querySelector('[data-sentry-component="CreatorCenterSearchPage"]');
    const inputs = usableInputs(page || document);
    return inputs.find(looksLikeSearchInput) || inputs[0] || null;
  }

  function nativePlotResultsHost() {
    const page = document.querySelector('[data-sentry-component="CreatorCenterSearchPage"]');
    if (page) {
      const scroll = page.querySelector('[data-sentry-component="WrappedDiv"], .overflow-y-auto');
      if (scroll) {
        return scroll.querySelector(':scope > .grow, :scope > div') || scroll;
      }
      return page;
    }
    const main = document.querySelector('main#contents, main, [role="main"]');
    return main?.querySelector('[data-sentry-element="FlatList"], .overflow-y-auto') || main;
  }

  function renderNativePlotAliasResults(query) {
    const q = normalizeText(query).toLocaleLowerCase('ko-KR');
    let box = document.getElementById(PLOT_NATIVE_RESULTS_ID);
    if (!q || currentSection() !== 'plot-search') {
      box?.remove();
      return;
    }

    const nativeIds = new Set(
      Array.from(document.querySelectorAll('a[href*="/plots/"]'))
        .filter(link => !link.closest(`#${PLOT_NATIVE_RESULTS_ID}`))
        .filter(link => normalizeText(link.textContent).toLocaleLowerCase('ko-KR').includes(q))
        .map(link => extractId(link.href, 'plot'))
        .filter(Boolean)
    );
    ensureDataLoaded();
    if (!plotSearchCache || plotSearchCache.query !== q || plotSearchCache.revision !== searchRevision) {
      plotSearchCache = { query: q, revision: searchRevision, entries: Object.values(dataIndex)
        .filter(entry => entry?.type === 'plot' && entry.href)
        .filter(entry => matchesSearch(entry, q)) };
    }
    const matches = plotSearchCache.entries.filter(entry => !nativeIds.has(entry.id))
      .filter(entry => !isDeadEntry(entry)).slice(0, 20);

    const status = matches.length ? '' : plotIndexStatusText();

    if (!matches.length && !status) {
      box?.remove();
      return;
    }
    const host = nativePlotResultsHost();
    if (!host) return;
    if (!box) {
      box = document.createElement('div');
      box.id = PLOT_NATIVE_RESULTS_ID;
    }
    const renderKey = JSON.stringify([q, status, matches.map(entry => [entry.id, entry.href, entryTitle(entry), searchDetail(entry, ''), entry.image])]);
    if (box.__zrmRenderKey === renderKey && box.parentElement === host) return;
    box.__zrmRenderKey = renderKey;
    box.textContent = '';

    for (const entry of matches) {
      const row = document.createElement('div');
      row.className = 'flex flex-col gap-2 border-b border-b-white/[3%] py-3';
      const line = document.createElement('div');
      line.className = 'flex flex-row items-center';
      const link = document.createElement('a');
      link.className = 'flex flex-1 flex-row items-center gap-3 pr-2';
      link.href = entry.href;

      if (entry.image) {
        const image = document.createElement('img');
        image.className = 'zrm-plot-avatar';
        image.src = entry.image;
        image.alt = '';
        image.width = 39;
        image.height = 52;
        link.appendChild(image);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'zrm-plot-avatar-placeholder';
        link.appendChild(placeholder);
      }

      const text = document.createElement('div');
      text.className = 'flex shrink flex-col';
      const title = document.createElement('div');
      title.className = 'line-clamp-1 shrink body1 font-medium text-ellipsis';
      title.textContent = entryTitle(entry);
      const original = document.createElement('div');
      original.className = 'caption1 text-white/50';
      original.textContent = searchDetail(entry, '검색으로 찾은 플롯');
      text.append(title, original);
      link.appendChild(text);
      line.appendChild(link);
      row.appendChild(line);
      box.appendChild(row);
    }
    if (status) box.appendChild(noteElement(status));
    if (box.parentElement !== host) host.prepend(box);
  }

  function bindNativePlotSearch() {
    if (document.documentElement.dataset.zrmPlotSearchDelegated === '1') return;
    document.documentElement.dataset.zrmPlotSearchDelegated = '1';

    let searchFrame = null;
    const update = event => {
      if (currentSection() !== 'plot-search') return;
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      const input = nativePlotSearchInput();
      if (!input || target !== input) return;

      // React가 입력 이벤트 직후 검색 결과 영역을 다시 그릴 수 있으므로
      // 같은 프레임의 입력 이벤트를 묶어 React 갱신 뒤 한 번 그린다.
      if (searchFrame !== null) return;
      searchFrame = requestAnimationFrame(() => {
        searchFrame = null;
        if (currentSection() === 'plot-search') {
          renderNativePlotAliasResults(nativePlotSearchInput()?.value || '');
        }
      });
    };

    document.addEventListener('input', update, true);
    document.addEventListener('search', update, true);
    document.addEventListener('change', update, true);
  }

  function refresh() {
    observer?.disconnect();
    const section = currentSection();
    const incremental = !fullRefreshPending && ['room', 'plot', 'plot-search'].includes(section);
    const changedItems = [...dirtyListItems];
    dirtyListItems.clear();
    fullRefreshPending = false;
    if (incremental) {
      for (const item of changedItems) {
        if (!item.isConnected) continue;
        const type = item.matches('[data-sentry-component="CreatorCenterMyPlotListItem"]') ? 'plot' : 'room';
        const record = parseItem(item, type);
        if (record) { applyAlias(record); makeRenameButton(record); }
      }
      if (section === 'plot' && plotDeleteMode) refreshPlotDeleteMode();
      if (section === 'room') renderNativeAliasResults(nativeRoomQuery());
      if (section === 'plot-search') renderNativePlotAliasResults(nativePlotSearchInput()?.value || '');
      observer?.observe(document.documentElement, { childList: true, subtree: true });
      return;
    }
    removeLegacyPanel();

    if (plotDeleteMode && section !== 'plot') stopPlotDeleteMode(true);

    if (!section || section === 'chat') {
      if (section !== 'chat') document.getElementById(CHAT_RENAME_ID)?.remove();
      document.getElementById(NATIVE_RESULTS_ID)?.remove();
      document.getElementById(PLOT_NATIVE_RESULTS_ID)?.remove();
      document.getElementById(PLOT_TOOLS_ID)?.remove();
      closeCollectionPopup();

      if (!section && isStandalonePlotProfileView()) {
        renderStandalonePlotProfileTools();
        observer?.observe(document.documentElement, { childList: true, subtree: true });
        return;
      }

      document.getElementById('zeta-room-manager-private-profile-tools')?.remove();
      if (section === 'chat') {
        renderChatAliasTools();
        observer?.observe(document.documentElement, { childList: true, subtree: true });
      }
      return;
    }

    document.getElementById('zeta-room-manager-private-profile-tools')?.remove();

    injectStyle();
    renderCollectionTools();
    const records = renderedItems();

    for (const record of records) {
      applyAlias(record);
      makeRenameButton(record);
    }

    if (section === 'plot' && plotDeleteMode) refreshPlotDeleteMode();

    injectRoomContextMenu();

    if (section === 'room') {
      bindNativeRoomSearch();
      renderNativeAliasResults(nativeRoomQuery());
    } else if (section === 'plot-search') {
      bindNativePlotSearch();
      renderNativePlotAliasResults(nativePlotSearchInput()?.value || '');
    }
    observer?.observe(document.documentElement, { childList: true, subtree: true });
  }

  function swipeX(item) {
    const match = (item?.style?.transform || '').match(/translateX\((-?[\d.]+)px\)/);
    return match ? Number(match[1]) : 0;
  }

  function bindSwipeOpenLock() {
    document.addEventListener('touchstart', event => {
      const touch = event.touches?.[0];
      const item = event.target?.closest?.('[data-sentry-component="SwipeableRoomListItem"]');
      if (!touch || !item) {
        swipeGesture = null;
        return;
      }
      swipeGesture = { item, x: touch.clientX, y: touch.clientY, horizontal: false };
    }, { capture: true, passive: true });

    document.addEventListener('touchmove', event => {
      if (!swipeGesture) return;
      const touch = event.touches?.[0];
      if (!touch) return;
      const dx = touch.clientX - swipeGesture.x;
      const dy = touch.clientY - swipeGesture.y;
      if (!swipeGesture.horizontal && Math.abs(dx) > Math.abs(dy) + 6) {
        swipeGesture.horizontal = true;
        swipeGesture.item.classList.remove('zrm-swipe-open');
      }
    }, { capture: true, passive: true });

    document.addEventListener('touchend', event => {
      const gesture = swipeGesture;
      swipeGesture = null;
      if (!gesture) return;

      const touch = event.changedTouches?.[0];
      const dx = touch ? touch.clientX - gesture.x : 0;
      const dy = touch ? touch.clientY - gesture.y : 0;
      const horizontal = gesture.horizontal || Math.abs(dx) > Math.abs(dy) + 6;
      if (!horizontal) return;

      // 오른쪽으로 닫는 동작이면 즉시 해제한다.
      if (dx > 0) {
        gesture.item.classList.remove('zrm-swipe-open');
        return;
      }

      // 제타의 스프링 종료 시간이 기기마다 달라 여러 시점에서 열린 상태를 확인한다.
      const lockIfOpen = () => {
        if (swipeX(gesture.item) <= -90) gesture.item.classList.add('zrm-swipe-open');
      };
      lockIfOpen();
      setTimeout(lockIfOpen, 160);
      setTimeout(lockIfOpen, 320);
      setTimeout(lockIfOpen, 520);
    }, { capture: true, passive: true });
  }

  // 목록 가상화 중 연속 DOM 변경을 200ms마다 처리하지 않고,
  // 마지막 변화 뒤 한 번만 전체 refresh한다.
  const REFRESH_MIN_GAP = 200;
  const LIST_REFRESH_DEBOUNCE = 260;
  let refreshTimer = null;
  let lastRefreshAt = 0;

  function scheduleRefresh(force = false, incremental = false) {
    if (suspendObserverRefresh) return;
    if (!incremental) fullRefreshPending = true;

    const now = Date.now();
    const section = currentSection();
    const isVirtualList = section === 'room' || section === 'plot' || section === 'plot-search';

    if (refreshTimer) {
      if (!force && isVirtualList) clearTimeout(refreshTimer);
      else return;
      refreshTimer = null;
    }

    const cadenceGap = Math.max(0, REFRESH_MIN_GAP - (now - lastRefreshAt));
    const quietGap = !force && isVirtualList ? LIST_REFRESH_DEBOUNCE : 0;
    const wait = Math.max(cadenceGap, quietGap, isVirtualList ? listScrollWait() : 0);

    refreshTimer = setTimeout(() => {
      refreshTimer = null;
      if (isVirtualList && listScrollWait()) {
        scheduleRefresh(false, true);
        return;
      }
      lastRefreshAt = Date.now();
      refresh();
    }, wait);
  }

  function isOwnMutation(record, selector) {
    const target = record.target instanceof Element ? record.target : record.target.parentElement;
    if (target?.closest(selector)) return true;
    if (record.type !== 'childList') return false;
    const nodes = [...record.addedNodes, ...record.removedNodes];
    return nodes.length > 0 && nodes.every(node => node instanceof Element && node.matches(selector));
  }

  function needsRefresh(records) {
    const section = currentSection();
    const itemSelector = '[data-sentry-component="SwipeableRoomListItem"], [data-sentry-component="CreatorCenterMyPlotListItem"]';
    const structural = 'main#contents, #portal-container, [role="dialog"], [data-sentry-component="KeyboardAvoidingView"], [data-sentry-component="RoomList"], [data-sentry-component="CreatorCenterSearchPage"], input, header';
    let changed = false;
    for (const record of records) {
      if (isOwnMutation(record, '[id^="zeta-room-manager-"], [id^="zeta-chat-search-"], [id^="zeta-capture-"], [id^="zsnai-"], [id^="zs-inline-"]')) continue;
      const target = record.target instanceof Element ? record.target : record.target.parentElement;
      if (!target || target.closest('style, script, link')) continue;
      if (section === 'chat' && target.closest('[data-sentry-component="BodyView"], [role="log"][aria-label="Chat messages"]')) continue;
      const item = target.closest(itemSelector);
      if (item) { dirtyListItems.add(item); changed = true; continue; }
      const nodes = [...record.addedNodes, ...record.removedNodes].filter(node => node instanceof Element);
      let itemsChanged = false;
      for (const node of nodes) {
        if (node.matches(itemSelector)) { dirtyListItems.add(node); itemsChanged = true; }
        for (const row of node.querySelectorAll(itemSelector)) { dirtyListItems.add(row); itemsChanged = true; }
      }
      if (itemsChanged) changed = true;
      if (target.closest('#portal-container, [role="dialog"], [data-sentry-component="KeyboardAvoidingView"], header') ||
          nodes.some(node => node.matches(structural) || !!node.querySelector(structural)) ||
          (!itemsChanged && target.closest('main#contents') && nodes.length)) {
        fullRefreshPending = true;
        changed = true;
      }
    }
    return changed;
  }

  async function start() {
    await initIndexStorage();
    // v1은 API 실행 시작 시점에 너무 일찍 기록되던 잠금이므로 사용하지 않는다.
    try { localStorage.removeItem(LEGACY_ROOM_API_BACKFILL_LOCK_KEY); } catch (_) {}

    // 같은 탭에 새 버전을 다시 주입하면 남은 UI의 이전 이벤트를 새 버전으로 다시 묶는다.
    document.getElementById(PLOT_TOOLS_ID)?.remove();
    document.getElementById(PLOT_DELETE_TOOLBAR_ID)?.remove();
    document.querySelectorAll('.zrm-plot-delete-check-wrap').forEach(el => el.remove());
    document.querySelectorAll('.zrm-plot-delete-item').forEach(el => el.classList.remove('zrm-plot-delete-item'));
    document.querySelectorAll('.zrm-plot-delete-host').forEach(el => el.classList.remove('zrm-plot-delete-host'));
    document.getElementById(COLLECTION_MODAL_ID)?.remove();
    document.getElementById(COLLECTION_BANNER_ID)?.remove();
    document.getElementById(CHAT_RENAME_ID)?.remove();
    document.getElementById('zeta-room-manager-private-profile-tools')?.remove();
    document.getElementById(NATIVE_RESULTS_ID)?.remove();
    document.getElementById(PLOT_NATIVE_RESULTS_ID)?.remove();

    installPassiveNativeDataCapture();
    injectStyle();

    // 화면 크기나 방향이 바뀌면 헤더 위치도 바뀐다.
    window.addEventListener('resize', () => {
      const tools = document.getElementById(PLOT_TOOLS_ID);
      if (tools) placeCollectionTools(tools);
    });

    window.addEventListener('pagehide', () => saveStateNow(true));
    window.addEventListener('beforeunload', () => saveStateNow(true));

    document.addEventListener('visibilitychange', () => {
      if(document.visibilityState==='hidden')saveStateNow(true);
      else void syncIndexStorage();
      if (collectionRunning() && document.visibilityState === 'visible') void holdScreenAwake();
    });

    document.addEventListener('scroll', event => {
      const section = currentSection();
      if (!['room', 'plot', 'plot-search'].includes(section) || collectionRunning()) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('[id^="zeta-room-manager-"]')) return;
      lastListScrollAt = Date.now();
    }, { capture: true, passive: true });

    document.addEventListener('pointerdown', rememberRoomContextTarget, true);
    document.addEventListener('contextmenu', rememberRoomContextTarget, true);
    document.addEventListener('touchstart', rememberRoomContextTarget, { capture: true, passive: true });

    observer = new MutationObserver(records => {
      if (needsRefresh(records)) scheduleRefresh(false, true);
    });
    bindSwipeOpenLock();
    refresh();

    // Zeta SPA 이동 감지: 상시 500ms 폴링 대신 history/popstate 이벤트에서만 갱신한다.
    const notifyRouteChange = () => scheduleRefresh(true);
    const wrapHistory = method => {
      const original = history[method];
      if (typeof original !== 'function' || original.__zrmWrapped) return;
      const wrapped = function (...args) {
        const before = location.href;
        const result = original.apply(this, args);
        if (location.href !== before) notifyRouteChange();
        return result;
      };
      wrapped.__zrmWrapped = true;
      history[method] = wrapped;
    };
    wrapHistory('pushState');
    wrapHistory('replaceState');
    window.addEventListener('popstate', notifyRouteChange);
  }

  function bootRoomManager(){
    const mark="data-zeta-studio-rooms-state",root=document.documentElement;
    const managed=root.getAttribute(mark)==="starting";
    start().then(()=>{
      if(managed)root.setAttribute(mark,window.__zrmPassiveNativeCaptureVersion===SCRIPT_VERSION&&document.getElementById(STYLE_ID)?"ready":"incomplete");
    }).catch(error=>{
      if(managed)root.setAttribute(mark,"error");
      console.error("[Room Manager] initialization failed",error);
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootRoomManager,{once:true});
  else bootRoomManager();
})();

