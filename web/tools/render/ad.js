// فيديو الإعلان من محرّك المشي نفسه، إطار إطار بوقت ثابت: ad.js OUTDIR
const {chromium}=require('playwright'),fs=require('fs');const O=process.argv[2];fs.mkdirSync(O,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:1280,height:796}});await c.route(/supabase\.co/,r=>r.abort());
await c.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window),now=performance.now.bind(performance);let man=false,t=0,q=[];window.requestAnimationFrame=f=>man?q.push(f):raf(f);performance.now=()=>man?t:now();
window.__man=()=>{t=now();man=true};window.__step=ms=>{t+=ms;const l=q;q=[];l.forEach(f=>f(t))};window.__cv=()=>document.querySelector('.walk canvas');sessionStorage.setItem('zm_walk',JSON.stringify({node:0,face:null}))});
const g=await c.newPage();g.on('pageerror',e=>console.log('ERR',e.message));await g.goto('http://127.0.0.1:8123/souq-hosh/walk/');await g.addStyleTag({content:'.hud,.plan,.guide,.walk .busy{display:none!important}'});await g.waitForSelector('.walk[data-st=in]');
const click=s=>g.evaluate(s=>document.querySelector(s)?.click(),s);
await g.waitForTimeout(2500);for(let i=0;i<4;i++){await click('.fwd');await g.waitForTimeout(3500)}for(let i=0;i<4;i++){await click('.bwd');await g.waitForTimeout(2600)}await g.waitForTimeout(2500);
await g.evaluate(()=>window.__man());const T0=Date.now();const plan={6:'.fwd',7:'.fwd',8:'.fwd',9:'.fwd',104:'.to'};
for(let f=0;f<200;f++){if(plan[f])await click(plan[f]);const d=await g.evaluate(()=>{window.__step(1000/30);return window.__cv().toDataURL('image/jpeg',.96)});fs.writeFileSync(`${O}/${String(f).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
console.log('إطارات',Date.now()-T0,'ms');await b.close()})()
