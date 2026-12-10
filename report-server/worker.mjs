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
  const ZEROBOOK_VERSION="1.7.42";
  const DIAG_EVENTS=new Set(["api-request","boot","bridge-installed","bridge-room","bridge-timeout","carrier-context","carrier-error","carrier-parked","carrier-reused","carrier-skipped","carrier-verified","classified-updated","cloud-backup-error","completion-error","diag-clear","diagnosis-readback","dom-start","fetch-error","fetch-hook","fetch-observed","frame-collect-error","frame-collect-ok","frame-collect-start","frame-completion-error","frame-completion-ok","frame-report-error","generation-response","generation-start","gm-error","import-analysis-error","import-analysis-start","import-complete","import-error","ledger-or-summary-error","ledger-verified","lifecycle-resume","memory-selection","menu-ready","migration-error","migration-ok","migration-start","multi-carrier-target","multi-verification-failed","multi-write-error","mutation-response","ooc","ooc-mask-start","own-script-error","own-script-rejection","prepare-error","reply-without-new-user","report-probe-error","reroll-stream","reroll-stream-error","room-api","room-api-error","room-entered","room-load-error","semantic-fallback","semantic-recall","snapshot-write-error","state-read","state-write","stream-complete","stream-incomplete","style-ready","summary-api-error","summary-api-start","summary-api-success","summary-draft-start","summary-draft-validated","turn-number-error","turn-number-verified","ui-error","ui-ready"]);
  const DIAG_NUMERIC=new Set(["elapsedMs","status","limit","originalChars","memoryChars","narrativeChars","loreChars","fixedChars","stateChars","classifiedChars","picked","skipped","wireChars","wireBytes","queryChars","count","chars","promptChars","parts","rows","turns","changed","added","number","bytes","events","errors","part","baseChars","maxChars","attempts","requestChars","responseChars","rooms","revision","cachedTurns","pendingBatches","pendingTurns","coverageCount","segmentCount","revisionCount","classifiedCount","loreCount","staleClassified","staleLore","manualCount","lockedCount","oocCount","fixedCount","stateCount","summaryRefs","summaryChars","completedRpTurns","completedTurns","ledgerRows","summaryInterval","configuredOocChars","statusChars","importedArchives","lastInjectionChars","verifiedLedgerAgeSec","carrierAgeSec","cloudAgeSec","summaryMax","summaryTarget","initialPart","initialParts","importPart","importParts","frameCount","visibleFrameCount","readyFrameCount","domRows","viewportWidth","viewportHeight","gmReadCount","gmReadErrors","gmReadMaxMs","gmWriteCount","gmWriteErrors","gmWriteMaxMs","observedFetches","generationFetches","mutationFetches","stateReadCount","stateReadErrors","stateReadMaxMs","stateWriteCount","stateWriteErrors","stateWriteMaxMs","apiCount","apiErrors","apiMaxMs","lastAckAgeSec","runtimeCount","roomLogCount","sourceRefCount","activeThreadCount"]);
  const DIAG_BOOLEAN=new Set(["ok","jsonMode","pending","found","readOnly","experimental","reused","modelRecallVerified","userPresent","replyPresent","closed","truncated","enabled","oocAdded","statusAdded","statusSkipped","turnAdded","turnSkipped","added","skipped","full","summaryStale","carrierSupported","multiExperimental","carrierVerified","multiCarrier","statusEnabled","turnEnabled","autoSummary","verifiedLedger","draftPresent","draftStale","initialBuild","importBuild","carrierPresent","carrierPending","roomPresent","settingsReadable","stateReadable","keyConfigured","semanticKeyConfigured","semanticEnabled","reviewCards","cloudAuto","cloudLastOk","frameReady","roomKnown","inRoom","parentApi","hookMarker","hookPresent","unsafeWindowAvailable","sameWindow","gmGet","gmSet","gmDelete","gmRequest","gmStyle","gmMenu","gmModernGet","gmModernSet","gmModernRequest","gmModernStyle","gmModernMenu","idbAvailable","cryptoAvailable","gzipAvailable","messageChannelAvailable","online","documentHidden","hasLog","hasDock","hasInput","hasButton","hasOverlay","hasStyle","managerKnown","hasHostParam","frameHostMatch","storagePersisted","fetchAvailable","sourceRequestFound","stateMissing"]);
  const DIAG_ENUMS={"frame":["parent","iframe"],"kind":["send","reroll","regenerate","post-reply","post-select","select-or-edit","edit","delete","full","recent","visible","send-empty","manual","api","post-delete","restore","unknown","other"],"reason":["timeout","source-changed-or-mismatch","size-limit","response-format","lock-unavailable","api-auth-or-key","network","room-changed","readback-unverified","incomplete","other","target-not-latest","no-context-carrier","disabled","unsupported-or-unverified-multi-content","multi-disabled-or-blocked","no-room-memory","readback-match","older-context-not-editable","stale-summary","no-memory-or-budget","response-mismatch","readback-mismatch","body-unavailable","iframe-transport","chat-complete-not-observed","cloud-backup-failed","gm-unavailable","storage-quota","storage-security","storage-unavailable","scene-request-unavailable","script-type-error","script-reference-error","script-syntax-error","script-abort-error","script-error","frame-unreachable","storage-conflict","not-observed","http-error","probe-failed","missing-fetch"],"stage":["startup","style","bridge","hook","menu","mask","migration","dom","room","report","runtime"],"provider":["none","openrouter","gemini","vertex","drive","r2","other"],"cloudProvider":["none","drive","r2","other"],"api":["openrouter","gemini","vertex","cloud","other"],"resource":["messages","bookmarks"],"storage":["gm","idb","unknown"],"displayMode":["none","turn","status"],"turnPosition":["top","bottom","none"],"summaryState":["idle","pending","running","success","error","paused","unknown"],"phase":["verified","pending","prepared","parked","restore-pending","unknown"],"browserFamily":["Safari","Chrome","Edge","Firefox","Samsung","Other"],"osFamily":["iOS","iPadOS","Android","Windows","macOS","Linux","Other"],"manager":["Tampermonkey","Userscripts","Stay","Violentmonkey","Greasemonkey","unknown","other"],"documentState":["loading","interactive","complete","unknown"],"key":["state","settings","secrets","snapshot","journal","diagnostic","storage","other"],"operation":["read","write","delete","network","other"]};
  function diagnosticRecord(input){
    const out={};if(!input||typeof input!=="object"||Array.isArray(input))return out;
    for(const [k,v] of Object.entries(input)){
      if((k==="at"||k==="exportedAt")&&typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v))out[k]=v;
      else if(k==="event"&&DIAG_EVENTS.has(v))out[k]=v;
      else if(DIAG_NUMERIC.has(k)&&typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=1e12)out[k]=Math.round(v);
      else if(DIAG_BOOLEAN.has(k)&&typeof v==="boolean")out[k]=v;
      else if(Object.prototype.hasOwnProperty.call(DIAG_ENUMS,k)&&typeof v==="string"&&(DIAG_ENUMS[k].includes(v)||k==="reason"&&/^http-[1-5]\d\d$/.test(v)))out[k]=v;
      else if(["browserVersion","osVersion","scriptVersion"].includes(k)&&typeof v==="string"&&/^(?:\d{1,4}(?:\.\d{1,6}){0,4}|unknown)$/.test(v))out[k]=v;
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
      return reply(200, {service:'zeta-reports', diagnosticVersion:'2', zerobookReports:true, ready: Boolean(env.RESEND_API_KEY && env.REPORT_TO && env.REPORT_FROM && env.REPORT_LIMITER)});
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
