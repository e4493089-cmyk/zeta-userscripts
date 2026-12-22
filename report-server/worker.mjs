// Diagnostic relay: structured diagnostics plus an optional user-written description.
// Chat content, cookies and account identifiers are never collected automatically.
const origins = new Set(['https://zeta-ai.io', 'https://frame.pingpong.ai']);
const fields = {
  description: 1000,
  themeVersion: 40, themeKind: 30, browserFamily: 30, browserVersion: 40,
  osFamily: 30, osVersion: 40, frameStatus: 60, styleStatus: 60,
  backgroundStatus: 60, textStatus: 60, inputStatus: 60,
  backgroundColor: 60,
  expectedBackgroundColor: 60,
  textColor: 60,
  expectedTextColor: 60,
  inputTextColor: 60,
  inputBackgroundColor: 60,
  inputTextStatus: 60,
  initializationStatus: 60,
  applyCount: 60,
  errorCount: 60,
  errorType: 60,
  errorStage: 60,
  documentState: 60,
  themeActive: 60,
  hasSelectorSupport: 60,
  diagnosticVersion: 60,
  executionContext: 60,
  hostCheck: 60,
  styleSheetStatus: 60,
  visibilityState: 60,
  lifecycleStatus: 60,
  cspScriptCount: 60,
  cspStyleCount: 60,
  stageHistory: 300,
  hostThemeVersion: 60,
  hostInitializationStatus: 60,
  hostStyleStatus: 60,
  hostErrorType: 60,
  hostErrorStage: 60,
  frameCount: 60,
  visibleFrameCount: 60,
  frameHostCheck: 60,
  frameSandboxStatus: 60,
  probeAttempts: 60,
  probeElapsedMs: 60,
  frameChangeStatus: 60,
  scriptManager: 60
};
// ZEROBOOK_REPORT_SCHEMA_BEGIN
  const ZEROBOOK_VERSION="1.9.49";
  const ADDON_ENGINE_VERSION=1;
  const DIAG_EVENTS=new Set(["lock-fallback","panel-section-error","ooc-error","echo-stream","echo-complete","echo-cleaned","echo-skipped","echo-error","api-request","boot","bridge-installed","bridge-room","bridge-timeout","carrier-context","carrier-error","carrier-parked","carrier-detached","carrier-reused","carrier-skipped","carrier-verified","classified-updated","cloud-backup-error","completion-error","diag-clear","diagnosis-readback","dom-start","fetch-error","fetch-hook","fetch-observed","frame-collect-error","frame-collect-ok","frame-collect-start","frame-completion-error","frame-completion-ok","frame-report-error","generation-response","generation-start","gm-error","import-analysis-error","import-analysis-start","import-complete","import-error","ledger-or-summary-error","ledger-verified","lifecycle-resume","memory-selection","menu-ready","migration-error","migration-ok","migration-start","multi-carrier-target","multi-verification-failed","multi-write-error","mutation-response","ooc","ooc-mask-start","own-script-error","own-script-rejection","prepare-error","reply-without-new-user","report-probe-error","reroll-stream","reroll-stream-error","room-api","room-api-error","room-entered","room-load-error","semantic-fallback","semantic-recall","snapshot-write-error","state-read","state-write","stream-complete","stream-incomplete","style-ready","summary-api-error","summary-api-start","summary-api-success","summary-draft-start","summary-draft-validated","turn-number-error","turn-number-verified","ui-error","ui-ready","edition-conflict","addon-init","addon-render","addon-error","addon-catalog-fetch","addon-memory-inject"]);
  const DIAG_NUMERIC=new Set(["elapsedMs","status","limit","originalChars","memoryChars","narrativeChars","loreChars","fixedChars","stateChars","classifiedChars","picked","skipped","wireChars","wireBytes","queryChars","count","chars","promptChars","parts","rows","turns","changed","added","number","bytes","events","errors","part","baseChars","maxChars","attempts","requestChars","responseChars","rooms","revision","cachedTurns","pendingBatches","pendingTurns","coverageCount","segmentCount","revisionCount","classifiedCount","loreCount","staleClassified","staleLore","manualCount","lockedCount","oocCount","fixedCount","stateCount","summaryRefs","summaryChars","completedRpTurns","completedTurns","ledgerRows","summaryInterval","configuredOocChars","statusChars","importedArchives","lastInjectionChars","verifiedLedgerAgeSec","carrierAgeSec","cloudAgeSec","summaryMax","summaryTarget","initialPart","initialParts","importPart","importParts","frameCount","visibleFrameCount","readyFrameCount","domRows","viewportWidth","viewportHeight","gmReadCount","gmReadErrors","gmReadMaxMs","gmWriteCount","gmWriteErrors","gmWriteMaxMs","observedFetches","generationFetches","mutationFetches","stateReadCount","stateReadErrors","stateReadMaxMs","stateWriteCount","stateWriteErrors","stateWriteMaxMs","apiCount","apiErrors","apiMaxMs","lastAckAgeSec","runtimeCount","roomLogCount","sourceRefCount","activeThreadCount"]);
  const DIAG_BOOLEAN=new Set(["maskStyle","keptPlugins","keptInfoBox","nonTextAsset","nonTextPluginId","ok","jsonMode","choice","keptChoices","keptAssets","pending","found","readOnly","experimental","reused","modelRecallVerified","userPresent","replyPresent","closed","truncated","enabled","oocAdded","statusAdded","statusSkipped","turnAdded","turnSkipped","added","skipped","full","summaryStale","carrierSupported","multiExperimental","carrierVerified","multiCarrier","statusEnabled","turnEnabled","autoSummary","verifiedLedger","draftPresent","draftStale","initialBuild","importBuild","carrierPresent","carrierPending","roomPresent","settingsReadable","stateReadable","keyConfigured","semanticKeyConfigured","semanticEnabled","reviewCards","cloudAuto","cloudLastOk","frameReady","roomKnown","inRoom","parentApi","hookMarker","hookPresent","unsafeWindowAvailable","sameWindow","gmGet","gmSet","gmDelete","gmRequest","gmStyle","gmMenu","gmModernGet","gmModernSet","gmModernRequest","gmModernStyle","gmModernMenu","idbAvailable","cryptoAvailable","gzipAvailable","messageChannelAvailable","online","documentHidden","hasLog","hasDock","hasInput","hasButton","hasOverlay","hasStyle","managerKnown","hasHostParam","frameHostMatch","storagePersisted","fetchAvailable","sourceRequestFound","stateMissing"]);
  const DIAG_ENUMS={"edition":["stable","beta"],"renderMode":["iframe","fallback","disabled"],"nonTextAt":["first","middle","last"],"section":["클라우드","의미 검색","저장 용량","방 이어가기","대화 수집","서사 기록","인물 관계","요약 지침","기억 카드","방 이름","주입 기록","API 설정","요약 검토","API 사용량"],"frame":["parent","iframe"],"kind":["send","reroll","regenerate","post-reply","post-select","select-or-edit","edit","delete","full","recent","visible","send-empty","manual","api","post-delete","restore","unknown","other"],"reason":["review-edit","content-blocked","browser-promise-denied","invalid-model-id","manual-draft-missing","manual-mode-mismatch","timeout","source-changed-or-mismatch","size-limit","response-format","lock-unavailable","api-auth-or-key","network","room-changed","readback-unverified","incomplete","other","target-not-latest","no-context-carrier","disabled","unsupported-or-unverified-multi-content","multi-disabled-or-blocked","no-room-memory","readback-match","echo-pause","info-box-paused","plugin-paused","info-box-unsupported","edition-conflict","older-context-not-editable","stale-summary","no-memory-or-budget","cycle-skip","response-mismatch","readback-mismatch","body-unavailable","iframe-transport","chat-complete-not-observed","cloud-backup-failed","gm-unavailable","storage-quota","storage-security","storage-unavailable","scene-request-unavailable","script-type-error","script-reference-error","script-syntax-error","script-abort-error","script-error","frame-unreachable","storage-conflict","not-observed","http-error","probe-failed","missing-fetch"],"stage":["startup","style","bridge","hook","menu","mask","migration","dom","room","report","runtime"],"provider":["none","openrouter","gemini","vertex","anthropic","openai","chatgpt","drive","r2","other"],"cloudProvider":["none","drive","r2","other"],"api":["openrouter","gemini","vertex","anthropic","openai","chatgpt","cloud","addon-catalog","other"],"resource":["messages","bookmarks"],"storage":["gm","idb","unknown"],"displayMode":["none","turn","status"],"turnPosition":["top","bottom","none"],"summaryState":["idle","pending","running","success","error","paused","unknown"],"phase":["verified","pending","prepared","parked","restore-pending","unknown"],"browserFamily":["Safari","Chrome","Edge","Firefox","Samsung","Other"],"osFamily":["iOS","iPadOS","Android","Windows","macOS","Linux","Other"],"manager":["Tampermonkey","Userscripts","Stay","Violentmonkey","Greasemonkey","unknown","other"],"documentState":["loading","interactive","complete","unknown"],"key":["state","settings","secrets","snapshot","journal","diagnostic","storage","other"],"operation":["read","write","delete","network","other"]};
  // Technical metadata only. Never accept free-text error messages, URLs, file names, or payloads.
  for(const e of ["ui-action-start","ui-action-end","ui-action-error","ui-action-blocked","summary-task-start","summary-task-stage","summary-task-wait","summary-task-end","summary-eligibility","archive-page-start","archive-page-end","archive-read-start","archive-read-end","archive-save-start","archive-save-end","archive-error","initial-part-stage","import-part-stage","manual-result-stage","api-transport-start","api-transport-end","report-probe"])DIAG_EVENTS.add(e);
  for(const k of ["taskNumber","actionNumber","step","stageElapsedMs","page","pageCount","pendingRpTurns","targetTurns","updateCount","resultCardCount","jsonChars","fileBytes","timeoutMs","userNoteChars","activeTaskAgeMs","activeActionAgeMs","activeTaskStep","remainingParts"])DIAG_NUMERIC.add(k);
  for(const k of ["taskActive","actionActive","hasMore","initialComplete","hasDraft","hasNarrative","force","hasApiKey","autoReview","uiBusy","archiveQueued","fullRead","requestStarted","requestSettled","reportFullTrace"])DIAG_BOOLEAN.add(k);
  DIAG_ENUMS.action=["summary-review-accept","api-help","api-paste","gpt-paste","gpt-login","gpt-finish","gpt-logout","copy-echo-original","close","refresh","save-user-note","save-status","open-legacy-ooc","collect-dialogue","draft-compare","batch-toggle","batch-all","batch-none","batch-apply","batch-delete","find-similar","merge-similar","new-spine","new-episode","new-record","record-edit","record-source","knowledge-save","build-story-records","apply-story-records","save-engine","analyze-lore","redo-narrative","reconcile-engine","generate-engine","manual-engine","text-packet","manual-packet","export-full-prompt","text-paste","manual-import","choose-result-file","save-text-build","apply-engine","discard-engine","export-bookmarks","export-chat","pin-bookmark","choose-chat-import","continue-chat-import","cancel-chat-import","cancel-initial","collect-full","collect-past","restore-carrier","copy-carrier-original","save-memory","summarize","delete-room","save-main","test-ai","new-card","edit-card","card-source","card-review","merge-exact","view-memory-revision","restore-memory-revision","compress-segments","save-card","delete-card","organize-cards","compress-cards","import-cards","memory-diag-check","memory-diag-report","memory-diag-clear","semantic-save","semantic-build","semantic-clear","cloud-save","cloud-upload","cloud-list","cloud-restore","storage-idb","storage-gm","storage-legacy","carry-room","backup","backup-room","restore","recover","chat-file-selected","result-file-selected","backup-file-selected","auto-summary","summary-review-save","summary-review-discard","summary-review-retry","cancel-aux-story","cancel-aux-lore","unknown"];
  DIAG_ENUMS.taskStage=["queue","collect","conditions","verify-source","api-wait","validate","verify-after","draft-save","apply-source","apply-save","review-ready","complete","initial-prepare","initial-api","initial-validate","initial-verify","initial-save","import-read","import-api","import-validate","import-save","manual-parse","manual-review","manual-save","archive-read","archive-save","request","response","body","probe","unknown"];
  DIAG_ENUMS.activeActionStage=DIAG_ENUMS.taskStage.slice();
  DIAG_ENUMS.outcome=["running","returned","success","error","blocked","idle","review","saved","manual-draft","stale-draft","busy","ready","cancelled","not-ready","unknown"];
  DIAG_ENUMS.blocker=["initial-in-progress","draft-stale","draft-review","draft-manual","initial-required","api-key-missing","auto-disabled","narrative-stale","source-mismatch","no-new-turns","interval-not-reached","busy","none"];
  DIAG_ENUMS.draftFormat=["narrative-api","narrative-manual","manual-json","text","other","none"];
  for(const k of ["textParts","nonTextParts","emptyParts","invalidPositionParts","invalidSpeakerParts","metadataParts","markerParts","inlineSpeakerParts","baseRefsCount","summaryFloor","reviewCount","segmentChars"])DIAG_NUMERIC.add(k);
  for(const k of ["multiBlocked","hasCyoa","hasVoice","hasSnapshot","hasFacialImage","hasPlugins","qualitySuspect"])DIAG_BOOLEAN.add(k);
  DIAG_ENUMS.carrierReject=["no-content","reply-attachment","non-text","empty-text","internal-marker","inline-speaker","position","speaker","part-metadata","multi-disabled","multi-blocked","unknown"];
  DIAG_ENUMS.reason.push("model-not-found","summary-too-short","backup-missing","initial-build-active","no-source-turns","script-range-error");
  DIAG_EVENTS.add("carrier-shape");DIAG_EVENTS.add("summary-quality");
  DIAG_EVENTS.add("summary-merged");DIAG_EVENTS.add("gm-slow");
  DIAG_ENUMS.reason.push("request-aborted","cloud-format","cloud-decrypt","storage-conflict","storage-unverified","collection-busy");
  DIAG_ENUMS.probe=["state","settings","journal","room-log","injection","storage","keys","cloud","cloud-status","frames"];
  DIAG_EVENTS.add("summary-validation-error");
  DIAG_EVENTS.add("summary-validation-end");
  DIAG_EVENTS.add("carrier-report-error");
  DIAG_ENUMS.reportStage=["snapshot","latest-write","history-write","widget-view","history-view"];
  DIAG_EVENTS.add("status-output");
  for(const e of ["api-response-meta","api-retry","initial-response-cache","initial-split","hook-recovery"])DIAG_EVENTS.add(e);
  for(const k of ["inputTokens","outputTokens","totalTokens","thinkingTokens","transportAttempt","qualityAttempt","retryDelayMs","prepareMs","stagedChars","stagedTurns"])DIAG_NUMERIC.add(k);
  for(const key of ["stagedResponse","studioLoader","studioTheme","studioDock","studioRoomsReady","studioRoomsFailed","studioRoomStyle"])DIAG_BOOLEAN.add(key);
  const siblingMarks={
    studioLoader:"통합판",studioTheme:"테마",studioDock:"테마 버튼",studioRoomStyle:"룸매니저 스타일",
    siblingKakao:"카톡 테마",siblingSearch:"검색",siblingExport:"내보내기",siblingFullscreen:"전체 화면 버튼",
    siblingMask:"이름 가리기",siblingOoc:"OOC 가리기",siblingMenu:"통합 메뉴",siblingLauncher:"제로북 버튼"
  };
  for(const k of [...Object.keys(siblingMarks),"siblingLoaderError"])DIAG_BOOLEAN.add(k);
  function siblingDigest(data){
    return [data.environment,...(data.frames||[]).map(f=>f.environment)].map((e,i)=>{
      const name=i?"채팅 프레임 "+i:"메인 화면";
      if(typeof e?.studioLoader!=="boolean")return name+" · 확인 불가";
      const fields=Object.keys(siblingMarks).filter(k=>e[k]).map(k=>siblingMarks[k]);
      if(e.studioRoomsFailed)fields.push("룸매니저 초기화 오류 또는 중복");
      if(e.studioRoomsReady)fields.push("룸매니저 준비 완료");
      if(e.siblingLoaderError)fields.push("로더 오류 표시");
      return name+" · "+(fields.join(", ")||"표시 감지 안 됨");
    }).join("\n");
  }
  function studioPresence(){
    const root=document.documentElement,rooms=root?.getAttribute("data-zeta-studio-rooms-state");
    const has=selector=>!!document.querySelector(selector);
    return {siblingKakao:!!root?.hasAttribute("data-kt-theme-runtime"),siblingSearch:has("#zeta-chat-search-style,#zeta-chat-search-menu,html[data-zcs-ios-active]"),siblingExport:has("#zeta-full-chat-export-style,#zeta-full-chat-export-button"),siblingFullscreen:has("#zeta-fullscreen-native-button,html[data-zeta-fullscreen-ios-loader=ready]"),siblingMask:has("#zeta-capture-user-mask-style,#zeta-capture-user-mask-name-button,html[data-zeta-capture-user-mask-ios-loader=ready]"),siblingOoc:has("#zeta-capture-ooc-hide-style,#zeta-capture-ooc-hide-control"),siblingMenu:has("#zeta-studio-menu"),siblingLauncher:has("#zlm-button[data-placement=header]"),siblingLoaderError:has("#zts-ios-loader-error,html[data-zeta-fullscreen-ios-loader=error],html[data-zeta-capture-user-mask-ios-loader=error],html[data-zeta-capture-ooc-hide-ios-loader=error]"),studioLoader:!!root?.hasAttribute("data-zeta-studio-beta"),studioTheme:!!root?.hasAttribute("data-zts-theme-runtime"),
      studioDock:!!document.getElementById("zts-header-control"),studioRoomsReady:rooms==="ready",
      studioRoomsFailed:["error","incomplete","duplicate"].includes(rooms),studioRoomStyle:!!document.getElementById("zeta-room-manager-style")};
  }
  DIAG_ENUMS.finishReason=["STOP","MAX_TOKENS","SAFETY","RECITATION","OTHER","BLOCKLIST","PROHIBITED_CONTENT","SPII","MALFORMED_FUNCTION_CALL","IMAGE_SAFETY","UNEXPECTED_TOOL_CALL","NO_IMAGE","stop","length","content_filter","tool_calls","error","end_turn","stop_sequence","max_tokens","refusal","completed","incomplete","max_output_tokens","unknown"];
  DIAG_ENUMS.blockReason=["SAFETY","OTHER","BLOCKLIST","PROHIBITED_CONTENT","IMAGE_SAFETY","unknown"];
  DIAG_ENUMS.providerStatus=["UNAVAILABLE","RESOURCE_EXHAUSTED","INTERNAL","DEADLINE_EXCEEDED","INVALID_ARGUMENT","PERMISSION_DENIED","UNAUTHENTICATED","NOT_FOUND","FAILED_PRECONDITION","unknown"];
  for(const k of ["cardIndex","sourceIndex"])DIAG_NUMERIC.add(k);
  DIAG_ENUMS.validationScope=["cards","updates","archive","response"];
  DIAG_ENUMS.validationField=["object","type","title","body","source","json","list","fields","id","state","people","life","importance","keywords","summary","segment","date"];
  DIAG_EVENTS.add("carrier-step");DIAG_EVENTS.add("carrier-exposed");DIAG_EVENTS.add("web-structure");
  for(const key of ["webRows","webUserRows","webAiRows","webUnknownRows","webPluginRows","webTextNodes","webActiveSlides","webFrameVersion","webInputLimit","webEditLimit"])DIAG_NUMERIC.add(key);
  for(const key of ["webLog","webCapture","webModel","webEditing","webFallback","webUnavailable"])DIAG_BOOLEAN.add(key);
  for(const key of ["attemptNo","wireBytes","wireChars","expectedRows","actualRows","firstDiff","diffPart","expectedLen","actualLen"])DIAG_NUMERIC.add(key);
  DIAG_ENUMS.diffKind=["trailing-space","leading-space","newline","line-ending","truncated","extended","other"];
  DIAG_ENUMS.checkPoint=["history","write","verify-response","verify-read","restore","original-check","retry","retry-stop","verified","archive-check"];
  DIAG_ENUMS.detailCode=["missing","parts","speaker","position","text","metadata","type","order","count","content","unchanged","unsafe","no-space","retry-exhausted","room-switch","request","invalid-response","unknown","inject-original-mismatch","save-response-mismatch","readback-mismatch","rejected-then-changed","room-mismatch","target-mismatch","err-type","err-reference","err-range","err-syntax","err-dom","err-abort","err-fetch"];
  function diagnosticRecord(input){
    const out={};if(!input||typeof input!=="object"||Array.isArray(input))return out;
    for(const [k,v] of Object.entries(input)){
      if((k==="at"||k==="exportedAt")&&typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v))out[k]=v;
      else if(k==="event"&&DIAG_EVENTS.has(v))out[k]=v;
      else if(DIAG_NUMERIC.has(k)&&typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=1e12)out[k]=Math.round(v);
      else if(DIAG_BOOLEAN.has(k)&&typeof v==="boolean")out[k]=v;
      else if(Object.prototype.hasOwnProperty.call(DIAG_ENUMS,k)&&typeof v==="string"&&(DIAG_ENUMS[k].includes(v)||k==="reason"&&/^http-[1-5]\d\d$/.test(v)))out[k]=v;
      else if(k==="model"&&typeof v==="string"&&!/[A-Za-z0-9]{28,}/.test(v)&&!/(?:sk-|AIza|bearer|gh[pousr]_|github_pat_|eyJ[A-Za-z0-9_-]{10}|[a-f0-9]{32}|secret|password|api[_-]?key|access[_-]?token)/i.test(v)&&/^(?:gemini|vertex)\/gemini-[a-zA-Z0-9._-]{1,100}$|^gemini\/gemma-[a-zA-Z0-9._-]{1,100}$|^openrouter\/[a-zA-Z0-9._-]{1,40}\/[a-zA-Z0-9._:-]{1,100}$|^anthropic\/claude-[a-z0-9.-]{1,60}$|^(?:openai|chatgpt)\/[a-zA-Z0-9._:-]{1,80}$/.test(v))out[k]=v;
      // Structure only: an uppercase content type token and sorted key names, never values.
      // A short random token that ties one request's start, retries and result together; never derived from a room, user or text.
      else if(k==="requestId"&&typeof v==="string"&&/^q[0-9a-z]{4,12}$/.test(v))out[k]=v;
      else if(k==="nonTextType"&&typeof v==="string"&&/^[A-Z][A-Z0-9_]{0,31}$/.test(v))out[k]=v;
      else if((k==="nonTextKeys"||k==="nonTextDataKeys")&&typeof v==="string"&&/^[A-Za-z_][A-Za-z0-9_]{0,31}(?:,[A-Za-z_][A-Za-z0-9_]{0,31}){0,15}$/.test(v))out[k]=v;
      else if(["browserVersion","osVersion"].includes(k)&&typeof v==="string"&&/^(?:\d{1,4}(?:\.\d{1,6}){0,4}|unknown)$/.test(v))out[k]=v;
      else if(k==="scriptVersion"&&typeof v==="string"&&/^(?:\d{1,4}(?:\.\d{1,6}){0,4}(?:-beta(?:\.\d{1,4})?)?|unknown)$/.test(v))out[k]=v;
    }
    return out;
  }
  function diagnosticEntries(values,limit){
    return (Array.isArray(values)?values:[]).slice(-limit).map(diagnosticRecord).filter(x=>x.event&&x.at);
  }
  function sanitizeDetailedReport(input){
    const data=input&&typeof input==="object"?input:{};
    const stamp=diagnosticRecord({exportedAt:data.exportedAt}).exportedAt||new Date().toISOString();
    return {format:"zerobook-diagnostic-v2",version:ZEROBOOK_VERSION,exportedAt:stamp,environment:diagnosticRecord(data.environment),snapshot:diagnosticRecord(data.snapshot),metrics:diagnosticRecord(data.metrics),entries:diagnosticEntries(data.entries,600),runtime:diagnosticEntries(data.runtime,240),frames:(Array.isArray(data.frames)?data.frames:[]).slice(0,3).map(f=>({environment:diagnosticRecord(f?.environment),metrics:diagnosticRecord(f?.metrics),runtime:diagnosticEntries(f?.runtime,80)}))};
  }
  // ZEROBOOK_REPORT_SCHEMA_END

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Vary': 'Origin' };
    if (origins.has(origin)) {
      headers['Access-Control-Allow-Origin'] = origin;
      headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
      headers['Access-Control-Allow-Headers'] = 'Content-Type';
    }
    const reply = (status, data) => new Response(JSON.stringify(data), {status, headers});
    if (request.method === 'GET' && url.pathname === '/') {
      return reply(200, {service:'zeta-reports', diagnosticVersion:'2', zerobookReports:true, zerobookTraceVersion:1, ready: Boolean(env.RESEND_API_KEY && env.REPORT_TO && env.REPORT_FROM && env.REPORT_LIMITER)});
    }
    if (url.pathname !== '/report') return reply(404, {error:'not_found'});
    if (!origins.has(origin)) return reply(403, {error:'origin_not_allowed'});
    if (request.method === 'OPTIONS') return new Response(null, {status:204, headers});
    if (request.method !== 'POST') return reply(405, {error:'method_not_allowed'});
    if (!env.RESEND_API_KEY || !env.REPORT_TO || !env.REPORT_FROM || !env.REPORT_LIMITER) {
      return reply(503, {error:'mail_not_configured'});
    }
    if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) return reply(415, {error:'json_required'});
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const rate = await env.REPORT_LIMITER.limit({key:ip});
    if (!rate.success) return reply(429, {error:'try_later'});
    let data, length = 0;
    try {
      const reader = request.body?.getReader();
      if (!reader) return reply(400, {error:'invalid_report'});
      const chunks = [];
      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        length += value.length;
        if (length > 393216) { await reader.cancel(); return reply(413, {error:'report_too_large'}); }
        chunks.push(value);
      }
      const bytes = new Uint8Array(length); let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
      data = JSON.parse(new TextDecoder().decode(bytes));
    } catch { return reply(400, {error:'invalid_report'}); }
    if(data?.reportType==='zerobook'){
      if(!data||Array.isArray(data)||Object.keys(data).some(k=>!['reportType','diagnosticVersion','description','diagnostic'].includes(k))||
        data.diagnosticVersion!==2||typeof data.description!=='string'||data.description.length>1000||
        /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(data.description)||
        data.diagnostic?.format!=='zerobook-diagnostic-v2'||
        typeof data.diagnostic.version!=='string'||!/^\d{1,4}(?:\.\d{1,6}){2}$/.test(data.diagnostic.version)||
        !data.diagnostic.environment||!['parent','iframe'].includes(data.diagnostic.environment.frame))return reply(400,{error:'invalid_report'});
      // Apply the same strict field allowlist on the server. Do not retain arbitrary client data.
      const diagnostic=sanitizeDetailedReport(data.diagnostic);
      diagnostic.version=data.diagnostic.version;
      const json=JSON.stringify(diagnostic);
      if(new TextEncoder().encode(json).byteLength>380000)return reply(413,{error:'report_too_large'});
      const display=Object.entries(diagnostic).filter(([k])=>!['entries','runtime','frames'].includes(k)).map(([k,v])=>k+': '+(typeof v==='string'?v:JSON.stringify(v)));
      const renderEvents=(title,entries)=>title+' ('+entries.length+'):\n'+entries.map(e=>JSON.stringify(e)).join('\n');
      const text='Received: '+new Date().toISOString()+'\n\n'+display.join('\n')+'\n\n'+renderEvents('Room log',diagnostic.entries)+'\n\n'+renderEvents('Runtime log',diagnostic.runtime)+'\n\n'+diagnostic.frames.map((f,i)=>'Frame '+(i+1)+': '+JSON.stringify(f.environment)+'\nMetrics: '+JSON.stringify(f.metrics)+'\n'+renderEvents('Frame runtime',f.runtime)).join('\n\n')+'\n\n오류 설명:\n'+(data.description.trim()||'(작성하지 않음)');
      try{
        const result=await fetch('https://api.resend.com/emails',{
          method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
          body:JSON.stringify({from:env.REPORT_FROM,to:[env.REPORT_TO],subject:'[ZETA] Zerobook diagnostic report',text}),
          signal:AbortSignal.timeout(15000)
        });
        if(!result.ok)return reply(502,{error:'mail_send_failed'});
        return reply(200,{ok:true,status:'accepted',reportType:'zerobook'});
      }catch{return reply(502,{error:'mail_send_failed'});}
    }
    if(length>12288)return reply(413,{error:'report_too_large'});
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        Object.keys(data).some(key => !Object.hasOwn(fields, key)) ||
        !data.themeVersion || !data.frameStatus) return reply(400, {error:'invalid_report'});
    const lines = [];
    let description = '';
    for (const [key, max] of Object.entries(fields)) {
      if (data[key] === undefined) continue;
      if (key === 'description') {
        if (typeof data[key] !== 'string' || data[key].length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(data[key])) return reply(400, {error:'invalid_report'});
        description = data[key].trim();
        continue;
      }
      if (typeof data[key] !== 'string' || data[key].length > max ||
          !/^[a-zA-Z0-9 ._:+()/-]+$/.test(data[key])) return reply(400, {error:'invalid_report'});
      lines.push(key + ': ' + data[key]);
    }
    try {
      const result = await fetch('https://api.resend.com/emails', {
        method:'POST',
        headers:{Authorization:'Bearer ' + env.RESEND_API_KEY, 'Content-Type':'application/json'},
        body:JSON.stringify({
          from:env.REPORT_FROM, to:[env.REPORT_TO], subject:'[ZETA] Theme diagnostic report',
          text:'Received: ' + new Date().toISOString() + '\n\n' + lines.join('\n') + '\n\n오류 설명:\n' + (description || '(작성하지 않음)')
        }),
        signal:AbortSignal.timeout(15000)
      });
      if (!result.ok) return reply(502, {error:'mail_send_failed'});
      return reply(200, {ok:true, status:'accepted'});
    } catch { return reply(502, {error:'mail_send_failed'}); }
  }
};
