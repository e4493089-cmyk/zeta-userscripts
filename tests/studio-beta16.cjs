async function audit(read){
 const assert=(b,k)=>{if(!b)throw Error(k)};
 const part=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j)};
 const o=read('zeta-capture-ooc-hide.user.js'),studio=read('zeta-studio.user.js');
 const key=new Function(part(o,'function normalizeText','function getPreview')+part(o,'function selectionText','function findOocRanges')+'return (r,n)=>candidateKey(r,selectionText(n))')();
 const plain=textContent=>({textContent,closest:()=>null});
 const mask={classList:{contains:()=>true},dataset:{zetaCaptureOriginal:'은정'},textContent:'■■'};
 const row=(...childNodes)=>({...plain(childNodes.map(n=>n.textContent).join('')),childNodes,querySelector:()=>mask});
 const ref=key(plain('은정 OOC 은정'),plain('OOC 은정'));
 for(const a of [mask,plain('은정')])for(const b of [mask,plain('은정')]){
   assert(key(row(a,plain(' OOC '),b),row(plain('OOC '),b))===ref,'mask key');
 }
 const maskSource=read('zeta-capture-user-mask.user.js');
 const listener=part(maskSource,"document.addEventListener('zeta-ooc-restored'",'function restoreMasks()');
 for(const enabled of [true,false]){
   const result=new Function("enabled",`let handler,restored=false,wrapped=false;
   const document={addEventListener:(k,f)=>handler=f,createTextNode:s=>s},life={},stopped=false,applying=false,MASK_CLASS='mask';
   class Element{querySelectorAll(){return [{dataset:{zetaCaptureOriginal:'은정'},replaceWith:v=>restored=v==='은정'}]}}
   const root=new Element(),getCaptureRoots=()=>[root],maskPattern=()=>enabled?/은정/g:null,wrapMatchesInRoot=(r,p)=>wrapped=!!p;
   ${listener}
   handler({target:root});return restored===!enabled&&wrapped===enabled;`)(enabled);
   assert(result,'mask restore');
 }
 const safe=part(studio,'async function loadSafely','async function load(entry)');
 for(let fail=0;fail<7;fail++){
   let errors={},seen=[];
   const loop=part(studio,'for(const m of manifest.modules)if(cfg.enabled[m.id])','// GM storage');
   const run=new Function('errors','load','manifest','cfg',safe+'return (async()=>{'+loop+'})()');
   await run(errors,async e=>{if(e.id===fail)throw Error('fault');seen.push(e.id)},{modules:Array.from({length:7},(_,id)=>({id}))},{enabled:Array(7).fill(true)});
   assert(seen.length===6&&errors[fail],'module '+fail);
 }
 for(const name of ['capture-ooc-hide','capture-user-mask','fullscreen','kakaotalk-theme','theme-studio']){
   const s=read('zeta-'+name+'-ios-loader.user.js');
   const api=opts=>{Promise.resolve().then(()=>Promise.resolve().then(()=>opts.onload({status:200,responseText:'ok'})));return Promise.resolve()};
   const block=s.includes('const request=()=>')?part(s,'const request=()=>','\ntry{'):part(s,'function request(api)',name==='theme-studio'?'const CACHE_KEY':'\n  try {');
   const response=await new Function('GM_xmlhttpRequest','const details={},url="";'+block+';return request(GM_xmlhttpRequest)')(api);
   assert((response.responseText||response)==='ok',name);
 }
 return 'ok';
}
audit(p=>require('node:fs').readFileSync(p,'utf8')).then(console.log,e=>{console.error(e);process.exitCode=1});
