// صفحة الاستوديو: تفتح المحرّك، والباقي كله روابط لصفحات المول
import {$,$$,boot,badge,add,toast,acct,fresh,SL} from './core.js';
import {theme} from './paint.js';import {P3} from './data.js';import {pageOf} from './route.js';import {tone,closeCustom} from './pages.js';import './glass.js';
globalThis.__pieces=Object.fromEntries([...P3].map(k=>[k,k]));
const app=$('#app');let ST=null,cur=null;
const parse=()=>{const h=location.hash.slice(1);return h.startsWith('studio-')?h.slice(7):''};
const own=()=>{const n=acct()?.name;$$('[data-me] span').forEach(e=>{e.textContent=n?n.split(' ')[0]:'دخول'})};
function paint(){const k=parse();app.onclick=app.oninput=app.onchange=app.onpointerdown=null;theme(tone('studio',k));app.innerHTML=ST.vStudio(k);ST.afterStudio(paint,k);own();badge()}
async function go(){
 const h=location.hash.slice(1),to=h&&!h.startsWith('studio')&&pageOf(h);if(to){location.replace(to);return}
 const k=parse();closeCustom();$$('dialog[open]').forEach(d=>d.close());
 if(!ST)try{ST=await import('./studio.js')}catch(e){console.warn(e);app.innerHTML='<section class="wrap empty"><h1>ما انفتح الاستوديو</h1><p>تأكد من الاتصال وجرّب مرة ثانية.</p><a class="btn" href="home/">ارجع للمول</a></section>';return}
 if(cur&&!k)ST.leave();const same=cur===k;cur=k;paint();if(!same)scrollTo(0,0);
}
addEventListener('hashchange',go);
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-add]');if(a){e.preventDefault();add(a.dataset.add,1,a.dataset.k,null,a);return}
 const d=e.target.closest('[data-dress]');if(d)sessionStorage.setItem('tsh_dress',d.dataset.dress);
 const l=e.target.closest('a[href^="#"]');if(!l||e.defaultPrevented)return;
 const to=pageOf(l.getAttribute('href').slice(1));if(to){e.preventDefault();location.assign(to)}
});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'&&!e.target.dataset.f){e.target.dataset.f=1;e.target.style.visibility='hidden'}},true);
addEventListener('acct',own);
go();
const told=new Map;
boot(w=>{own();if(w!=='orders')return;badge();const o=fresh().find(o=>told.get(o.id)!==o.status);if(o){told.set(o.id,o.status);toast(`${o.shopName}: ${SL[o.status]}`,'شوفه',()=>location.assign('orders/'))}}).catch(e=>console.warn(e));
