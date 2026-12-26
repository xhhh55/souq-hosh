// واجهة الحوش: صورة وحدة، والمواد طبقات تنلبس عليها. نهار وليل بنفس الكاميرا
import {$,$$,ic,fmt,esc,reduce,boot,acct,store,badge,shops,cards,trueScale,add,fav,toast} from './core.js';
import {SPACES} from './data.js';import {fileOf} from './route.js';
import {lights,walk,drag,before,afterBefore,low} from './room.js';import {street,headFind} from './pages.js';import './glass.js';import './move.js';
/* الروابط القديمة (#item-… على الجذر) تروح لصفحتها */
const jump=()=>{const f=fileOf(location.hash.slice(1));if(f)location.replace(f)};jump();addEventListener('hashchange',jump);
const root=document.documentElement,night=()=>root.hasAttribute('data-nite');
/* [مادة، القطعة بالسوق]. أول وحدة بكل مجموعة هي الموجودة بالصورة الأصلية */
const M={W:['الحايط',[['brick','brick'],['stone','stone']],'50% 34%'],F:['الأرضية',[['beige','marble_beige'],['mosul','marble_mosul'],['terrazzo','terrazzo']],'50% 100%'],T:['القاشاني',[['glaze','glaze'],['zellige','zellige']],'50% 62%']};
const saved=store.get('hsh_court',{})||{},ON=Object.fromEntries(Object.entries(M).map(([k,[,l]])=>[k,l.some(r=>r[0]===saved[k])?saved[k]:l[0][0]]));
const st=$('#cts'),tall=matchMedia('(max-aspect-ratio:1/1)');
const src=(k,n)=>`img/h/c_${k}_${tall.matches?'t':'w'}${n?'_n':''}.webp`;
const lay=(g,k,n)=>{const i=new Image;i.alt='';i.dataset.k=k;i.decoding='async';i.src=src(k,n);g.append(i);return i.decode().catch(()=>{}).then(()=>i)};
const ex=r=>ON[r]!==M[r][1][0][0],out=e=>e&&e.replaceWith();
/* مجموعة الليل تنبني أول مرة ينطلب الليل */
const group=n=>$(`[data-g=${n?'n':'d'}]`,st);
async function build(n){let g=group(n);if(!g){g=document.createElement('div');g.className='hcg';g.dataset.g=n?'n':'d';g.style.opacity=0;g.innerHTML=$('picture',st).outerHTML.replace(/(c_[wt]\d?)(_n)?\.webp/g,`$1${n?'_n':''}.webp`);st.append(g);await $('img',g).decode().catch(()=>{})}
 $$(':scope>img',g).forEach(out);await Promise.all(Object.keys(M).filter(ex).map(r=>lay(g,ON[r],n)));return g}
let my=0;
async function show(){const t=++my,n=night(),g=await build(n);if(t!==my)return;const o=group(!n);st.append(g);const a=g.animate({opacity:[+getComputedStyle(g).opacity,1]},{duration:reduce?0:1100,easing:'cubic-bezier(.4,0,.3,1)'});g.style.opacity=1;a.onfinish=()=>{if(o&&t===my)o.style.opacity=0}}
/* المادة الجديدة تنفرش من نص مكانها */
async function dress(r,k){const old=ON[r];if(old===k)return;ON[r]=k;store.set('hsh_court',ON);const n=night(),g=group(n),o=group(!n),was=$$(`:scope>img[data-k=${old}]`,g),at=M[r][2],f=c=>`circle(${c}% at ${at})`,end=()=>was.forEach(out);
 if(o){$$(`:scope>img[data-k=${old}]`,o).forEach(out);if(ex(r))lay(o,k,!n)}
 if(ex(r)){const i=await lay(g,k,n);if(ON[r]!==k){out(i);return}if(reduce)end();else i.animate({clipPath:[f(0),f(130)]},{duration:1000,easing:'cubic-bezier(.4,.1,.3,1)'}).onfinish=end}
 else was.forEach(w=>{if(reduce)out(w);else w.animate({clipPath:[f(130),f(0)]},{duration:800,easing:'cubic-bezier(.5,.1,.4,1)',fill:'forwards'}).onfinish=()=>out(w)})}
let last='W';
const info=()=>{const it=low(M[last][1].find(r=>r[0]===ON[last])[1]);return it?`<a class="cmi" href="product.html#item-${esc(it.id)}"><span>${esc(it.n)}</span><b>${fmt(it.p)} د.ع</b><small>${esc(it.u)}</small></a>`:''};
const picks=()=>{$('#cm').innerHTML=`<output>${info()}</output><div class="cmg">${Object.entries(M).map(([r,[n,l]])=>`<div role="radiogroup" aria-label="${n}"><b aria-hidden="true">${n}</b>${l.map(([k,im])=>`<button type="button" role="radio" data-r="${r}" data-k="${k}" aria-checked="${ON[r]===k}" tabindex="${ON[r]===k?0:-1}" aria-label="${esc(low(im)?.n||n)}"><img src="img/h/m_${im}.webp" alt="" width="64" height="76"></button>`).join('')}</div>`).join('')}</div>`};
picks();
const choose=(b,f)=>{last=b.dataset.r;dress(last,b.dataset.k);$$(`[data-r=${last}]`).forEach(x=>{const o=x===b;x.setAttribute('aria-checked',o);x.tabIndex=o?0:-1});$('#cm output').innerHTML=info();if(f)b.focus()};
$('#cm').onclick=e=>{const b=e.target.closest('[data-k]');if(b)choose(b)};
$('#cm').onkeydown=e=>{const b=e.target.closest('[data-k]'),d={ArrowLeft:1,ArrowDown:1,ArrowRight:-1,ArrowUp:-1}[e.key];if(!b||!d)return;e.preventDefault();const l=$$(`[data-r=${b.dataset.r}]`);choose(l[(l.indexOf(b)+d+l.length)%l.length],1)};
if(night()||Object.keys(M).some(ex))show();addEventListener('nite',show);tall.addEventListener('change',show);
/* البحث: نفس بحث الشريط، بنص الحوش */
$('#ctf').innerHTML=`<form class="hsf" role="search"><span data-ic="find"></span><input type="search" name="q" placeholder="مثلاً ضوه هادي لكافيه" aria-label="شتحتاج؟" aria-controls="ctr" aria-expanded="false" autocomplete="off" enterkeyhint="search" maxlength="120"><button class="btn">دوّر</button><div class="res" id="ctr" hidden></div></form>`;
$$('.hsf').forEach(headFind);$$('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',ic(e.dataset.ic)));
/* قائمة الأقسام */
const mb=$('.mgb'),mg=$('#mega'),mega=on=>{mg.hidden=!on;mb.setAttribute('aria-expanded',on)};mb.onclick=()=>mega(mg.hidden);
for(const ev of['pointerdown','focusin'])document.addEventListener(ev,e=>{if(!e.target.closest('#mega,.mgb'))mega(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mg.hidden){mega(false);mb.focus()}});
/* بضاعة وأماكن ومحلات */
const PICK=['sofa2','lounge','lamp2','commode','barber2','cafeset','vanity','chand','arm3','gclock','plant2','bust'];
const goods=()=>{const g=$('#pk');g.innerHTML=cards(PICK.map(low).filter(Boolean));trueScale(g,true);$('#hsp').innerHTML=street(shops().slice(0,6))};goods();addEventListener('resize',()=>trueScale($('#pk'),true));
$('#wk').innerHTML=walk(['living','cafe','roof','bath','salon','kitchen','store','bed','rest','garden','office','hall','kids','gym','facade','structure'].map(k=>[k,SPACES[k].n]),'departments.html');drag($('.walk'));
$('#stu').outerHTML=before('studio.html');afterBefore();lights();
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a){e.preventDefault();add(a.dataset.add,1,a.dataset.k,null,a);return}const v=e.target.closest('[data-fav]');if(v){e.preventDefault();if(fav(v.dataset.fav))toast('صارت بمحفوظاتك','شوفها',()=>location.href='login.html#saved');return}
 /* روابط الصفحات المشتركة مكتوبة #…، فتروح لملفها */
 const h=e.target.closest('a[href^="#"]');if(!h||e.ctrlKey||e.metaKey||e.shiftKey)return;const f=fileOf(h.getAttribute('href').slice(1));if(f){e.preventDefault();location.href=f}});
const known=()=>{const n=acct()?.name;$$('[data-me] span').forEach(e=>e.textContent=n?n.split(' ')[0]:'دخول')};known();badge();
boot(w=>{if(w==='acct')known();badge();if(w==='shops'||w==='hide'){goods();picks()}}).catch(e=>console.warn(e));
/* بعد ما تهدأ الصفحة: ملفات المتجر تنزل، حتى أول ضغطة تفتح فوراً */
if(!navigator.connection?.saveData)addEventListener('load',()=>setTimeout(()=>Promise.all(['main','home','house','order','account','list','find','looks','sets','size','live'].map(f=>new Promise((r,x)=>{const l=document.createElement('link');l.rel='modulepreload';l.href=`js/${f}.js`;l.onload=r;l.onerror=x;document.head.append(l)}))).then(()=>sessionStorage.setItem('tsh_hot',1)).catch(()=>{}),1800));
