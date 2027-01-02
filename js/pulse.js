// صفحة الاستوديو برا Next: نفس عدّاد الزيارات ونفس بلاغ الأعطال (web/src/lib/visit.ts وoops.ts)، بلا أي شي عن الزائر
const API='https://svjczslsjgokhawqkjhj.supabase.co/rest/v1/rpc/',KEY='sb_publishable_Boc0Ed-9W26ZbnDQuU8PRg_UoNfZjV_';
const send=(f,b)=>void fetch(API+f,{method:'POST',keepalive:true,headers:{apikey:KEY,'content-type':'application/json'},body:JSON.stringify(b)}).catch(()=>0);
const robot=navigator.webdriver||/bot|crawl|spider|headless|lighthouse|preview|facebookexternalhit/i.test(navigator.userAgent);
let team=false;try{team=!!localStorage.getItem('ziru-panel')}catch{}
if(!robot&&!team)setTimeout(()=>{let first=false;try{const t=Number(sessionStorage.getItem('zm_v')??0);first=Date.now()-t>18e5&&!document.referrer.startsWith(location.origin);sessionStorage.setItem('zm_v',String(Date.now()))}catch{}
 send('visit',{p:'studio',r:'',first,src:first?(document.referrer?'link':'direct'):'',phone:navigator.userAgentData?.mobile??/Mobi|Android|iPhone/.test(navigator.userAgent)})},1000);
const NOISE=/ResizeObserver|fetch|network|load failed|abort|extension:|script error|NotAllowedError|timed? ?out|QuotaExceeded/i,seen=new Set;
const report=e=>{const m=e instanceof Error?`${e.name}: ${e.message}`:String(e?.message??e);if(robot||!m||NOISE.test(m)||seen.has(m)||seen.size>4)return;seen.add(m);send('oops',{e:{src:'site',msg:m.slice(0,400),page:location.pathname,stack:String(e?.stack??'').slice(0,2000),ver:'studio'}})};
addEventListener('error',e=>{if(e.error)report(e.error)});addEventListener('unhandledrejection',e=>report(e.reason));
