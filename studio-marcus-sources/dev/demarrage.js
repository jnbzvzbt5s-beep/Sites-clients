/* node dev/demarrage.js [fichier…] : ce qui occupe le processeur pendant les 4 premières secondes, ralenti 4 fois (Chromium) */
const {chromium}=require('playwright');(async()=>{for(const f of process.argv.slice(2).length?process.argv.slice(2):['out.html']){
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}),p=await (await b.newContext({viewport:{width:1180,height:820},hasTouch:true})).newPage(),c=await p.context().newCDPSession(p);
await c.send('Emulation.setCPUThrottlingRate',{rate:4});const T=[];c.on('Tracing.dataCollected',e=>T.push(...e.value));
await c.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline,v8.execute',transferMode:'ReportEvents'});
const t0=Date.now();await p.goto('file:///home/user/sm/'+f);const tl=Date.now()-t0;await p.waitForTimeout(4000);
const fin=new Promise(r=>c.once('Tracing.tracingComplete',r));await c.send('Tracing.end');await fin;
const M=T.filter(e=>e.ph==='X'&&e.name==='ThreadControllerImpl::RunTask'||e.ph==='X'&&e.name==='RunTask'),main=(T.find(e=>e.name==='ParseHTML')||{}).tid,S={};
for(const n of ['ParseHTML','EvaluateScript','UpdateLayoutTree','Layout','PrePaint','Paint','Layerize','Commit','FunctionCall','RasterTask','TimerFire','FireAnimationFrame'])S[n]=Math.round(T.filter(e=>e.name===n&&e.ph==='X').reduce((s,e)=>s+e.dur,0)/1000);
const L=M.filter(e=>e.tid===main&&e.dur>5e4).map(e=>Math.round(e.dur/1000));
console.log(f,'load',tl,'ms | tâches longues',L.join(' '),'| total bloquant',L.reduce((s,x)=>s+x-50,0),'|',JSON.stringify(S));await b.close()}})()
