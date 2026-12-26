// يولّد صفحات الموقع من قالب واحد حتى يبقى الشريط والحماية نفسهم بكل صفحة:  node tools/pages.mjs
import fs from 'node:fs';import {createHash} from 'node:crypto';import {GR,DEPTS,DIM_} from '../js/data.js';
const map='{"imports":{"three":"./lib/three.module.min.js","three/addons/":"./lib/jsm/"}}';
const sha=createHash('sha256').update(map).digest('base64'),DB='https://svjczslsjgokhawqkjhj.supabase.co';
/* سياسة المحتوى: سكربتات من الموقع بس، واتصال بالقاعدة بس */
export const csp=`default-src 'none'; script-src 'self' 'wasm-unsafe-eval' 'sha256-${sha}'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: ${DB}; media-src 'self' blob: ${DB}; connect-src 'self' blob: data: ${DB} ${DB.replace('https','wss')}; worker-src 'self' blob:; manifest-src 'self'; base-uri 'none'; form-action 'self'; object-src 'none'`;
/* العلامة: بوابة الحوش */
const gate='<path fill="currentColor" fill-rule="evenodd" d="M4 44V11h7V2h18v9h7v33H27V31c0-5-3-8.500-7-11.500C16 22.500 13 26 13 31v13z"/>';
const logo=`<svg viewBox="0 0 40 46" aria-hidden="true">${gate}</svg><b>سوق التشطيب</b>`;
fs.writeFileSync('icon.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#0e1a26" d="M0 0h64v64H0z"/><g color="#eceeec" transform="translate(12 9)">${gate}</g></svg>\n`);
const U='https://xhhh55.github.io/souq-hosh/';
const head=(f,t,d,css,ex='')=>`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${t}</title>
<meta name="description" content="${d}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="icon" type="image/svg+xml" href="icon.svg">
<link rel="canonical" href="${U}${f==='index'?'':f+'.html'}">
<meta property="og:type" content="website"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:image" content="${U}thumb.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0e1a26">
${['plex-arabic-500','kufi-arabic'].map(f=>`<link rel="preload" href="font/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
${[...css,'hosh'].map(c=>`<link rel="stylesheet" href="css/${c}.css">`).join('')}
<script src="js/hosh.js"></script>
<script type="importmap">${map}</script>
${ex}</head>`;
/* [ملف، المسار اللي يفتح بيه، العنوان، الوصف] */
const P=[['store','home','المتجر','أثاث ومواد تشطيب وتجهيز لأي مكان، بأسعار الدينار ومن محلات متعددة.'],
['departments','depts','الأقسام','كل أقسام السوق: كاشي، مرمر، إنارة، أثاث، صحيات، مطابخ، تجهيز كافيهات ومحلات.'],
['product','item','المنتج','سعر المنتج عند كل محل، مع عرض ثلاثي الأبعاد.'],
['shops','shops','المحلات','محلات بغداد: كل محل ببضاعته وأسعاره.'],
['studio','studio','صوّر غرفتك','صوّر غرفتك أو محلك وجرّب عليه الأرضيات والجدران والأثاث ثلاثي الأبعاد.'],
['cart','cart','السلة','سلتك مرتبة حسب المكان أو المحل.'],
['orders','orders','طلباتي','تابع طلباتك من كل محل.'],
['login','account','الدخول','ادخل برقمك واحفظ عناوينك.']];
const mega=`<div id="mega" hidden>${GR.map(([k,n,l])=>`<section><h2><a href="departments.html#depts-${k}">${n}</a></h2>${l.map(d=>`<a href="departments.html#dept-${d}">${DEPTS[d]}</a>`).join('')}</section>`).join('')}</div>`;
const bar=`<header class="hdr"><div class="bar"><a class="logo" href="store.html" aria-label="سوق التشطيب، المتجر">${logo}</a>
<nav class="mn1" aria-label="السوق"><a href="store.html" data-nav="home">المتجر</a><button class="mgb" aria-expanded="false" aria-controls="mega">الأقسام</button><a href="departments.html#space-living" data-nav="space">جهّز مكانك</a><a href="shops.html" data-nav="shops" class="hx">المحلات</a><a href="studio.html" data-nav="studio" class="hx">صوّر غرفتك</a></nav>
<form class="hsf" id="hsf" role="search"><span data-ic="find"></span><input type="search" name="q" placeholder="شتحتاج؟ مثلاً ضوه هادي لكافيه" aria-label="شتحتاج؟" aria-controls="hsr" aria-expanded="false" autocomplete="off" enterkeyhint="search" maxlength="120"><button class="btn">دوّر</button><div class="res" id="hsr" hidden></div></form>
<nav class="hac" aria-label="حسابك"><a href="login.html" data-nav="account" data-me data-ic="me"><span>دخول</span></a><a class="dsk" href="orders.html" data-nav="orders"><span>طلباتي</span></a><a class="bsk" href="cart.html" data-nav="cart" data-cart data-ic="cart"><span>السلة</span><b data-sum></b></a></nav></div>${mega}</header>`;
const foot=`<footer><div class="fw"><a class="logo" href="./" aria-label="سوق التشطيب">${logo}</a><nav aria-label="روابط السوق"><a href="departments.html">الأقسام</a><a href="shops.html">المحلات</a><a href="departments.html#space-living">جهّز مكانك</a><a href="studio.html">صوّر غرفتك</a><a href="orders.html">طلباتي</a><a href="login.html#saved">محفوظاتي</a><a href="login.html">حسابي</a><a href="https://xhhh55.github.io/souq-tashteeb/">الموقع الرئيسي</a></nav><small>بغداد<span data-smp>. المحلات والأسعار المعروضة نماذج للعرض</span></small></div></footer>`;
const pre='<link rel="modulepreload" href="js/main.js"><link rel="modulepreload" href="js/core.js"><link rel="modulepreload" href="js/data.js"><link rel="modulepreload" href="js/paint.js"><link rel="modulepreload" href="js/room.js"><link rel="modulepreload" href="js/rooms.js"><link rel="modulepreload" href="js/looks.js"><link rel="modulepreload" href="js/sets.js"><link rel="modulepreload" href="js/pages.js"><link rel="modulepreload" href="js/glass.js"><script src="js/pre.js"></script>\n';
for(const[f,r,t,d]of P)fs.writeFileSync(f+'.html',head(f,t+'، سوق التشطيب',d,['ui','room','rooms','shop','flow',...(f==='studio'?['studio']:[])],pre)+`
<body data-file="${f}" data-root="${r}" data-p="${r}">
<a class="skip" href="#app" tabindex="0">روح للمحتوى</a>
${bar}
<main id="app"><p class="load">لحظة…</p></main>
${foot}
<nav class="dock" aria-label="التنقل"><a href="store.html" data-nav="home" data-ic="home">المتجر</a><a href="departments.html" data-nav="depts" data-ic="layers">الأقسام</a><a href="studio.html" data-nav="studio" data-ic="cam">صوّر</a><a href="shops.html" data-nav="shops" data-ic="shop">المحلات</a><a href="orders.html" data-nav="orders" data-ic="truck">طلباتي</a></nav>
<div id="toast" role="status" aria-live="polite"></div>
<noscript><p class="load">الموقع يحتاج جافاسكربت حتى يشتغل.</p></noscript>
<script type="module" src="js/main.js"></script>
</body>
</html>
`);
/* الواجهة: حوش مصوّر بخمس مواد، نهار وليل. js/court.js يلبّسه */
const C=(n='')=>`<picture><source media="(max-aspect-ratio:1/1)" srcset="img/h/c_t6${n}.webp 640w, img/h/c_t${n}.webp 960w" sizes="100vw"><img src="img/h/c_w9${n}.webp" srcset="img/h/c_w9${n}.webp 960w, img/h/c_w${n}.webp 1920w" sizes="100vw" alt="${n?'':'حوش بغدادي: طابوق، شناشيل بزجاج ملوّن، إيوان قاشاني وبركة'}" width="1920" height="1080" ${n?'loading="lazy"':'fetchpriority="high"'}></picture>`;
fs.writeFileSync('index.html',head('index','سوق التشطيب، مكانك يخلص صح','مواد تشطيب وأثاث وإنارة لأي مكان ببغداد، من محلات متعددة وبسلة وحدة.',['ui','room','rooms','shop'],'<link rel="modulepreload" href="js/court.js"><link rel="modulepreload" href="js/core.js"><link rel="modulepreload" href="js/data.js"><link rel="modulepreload" href="js/room.js"><link rel="modulepreload" href="js/pages.js">\n')+`
<body data-p="landing">
<a class="skip" href="#ct" tabindex="0">روح للمحتوى</a>
${bar}
<main>
<section class="hct" id="ct"><div class="cts" id="cts"><div class="hcg" data-g="d">${C()}</div></div>
<div class="ctt"><h1>مكانك يخلص صح</h1><div class="ctf" id="ctf"></div></div>
<div class="ctm"><div id="cm"></div><button type="button" class="btn lt ntb" id="cn"></button></div></section>
<section class="arc"><header class="hd"><h2>بحجمها الحقيقي</h2><a href="store.html">المتجر</a></header><div class="grid" id="pk" data-k="ak"></div></section>
<section class="arc"><header class="hd"><h2>شنو راح تجهّز؟</h2><a href="departments.html">كل الأقسام</a></header><div id="wk"></div></section>
<section class="arc"><header class="hd"><h2>المحلات</h2><a href="shops.html">كل المحلات</a></header><div id="hsp"></div></section>
<section class="ba" id="stu"></section>
</main>
${foot}
<nav class="dock" aria-label="التنقل"><a href="store.html" data-ic="home">المتجر</a><a href="departments.html" data-ic="layers">الأقسام</a><a href="studio.html" data-ic="cam">صوّر</a><a href="shops.html" data-ic="shop">المحلات</a><a href="orders.html" data-nav="orders" data-ic="truck">طلباتي</a></nav>
<div id="toast" role="status" aria-live="polite"></div>
<script type="module" src="js/court.js"></script>
</body>
</html>
`);
fs.writeFileSync('404.html',head('404','ما لكينا الصفحة، سوق التشطيب','الصفحة مو موجودة.',['ui','room']).replace('<meta charset="utf-8">','<meta charset="utf-8">\n<base href="/souq-hosh/">').replace("base-uri 'none'","base-uri 'self'")+`
<body class="nf"><picture><source media="(max-aspect-ratio:1/1)" srcset="img/h/c_t_n.webp"><img src="img/h/c_w_n.webp" alt="" fetchpriority="high"></picture><a class="logo" href="store.html">${logo}</a><main id="app"><h1>ضعت بالحوش</h1><p>الرابط غلط، أو الصفحة انشالت.</p><a class="btn big" href="store.html">روح للمتجر</a></main></body></html>
`);
/* رؤوس الحماية لأي استضافة تدعمها (Vercel، Netlify، Cloudflare). GitHub Pages ما يقبل رؤوس، فالسياسة موجودة بالصفحة نفسها */
const H={'Content-Security-Policy':csp+"; frame-ancestors 'none'",'Strict-Transport-Security':'max-age=63072000; includeSubDomains','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(self), microphone=(), geolocation=(), payment=(), usb=()','Cross-Origin-Opener-Policy':'same-origin'};
fs.writeFileSync('vercel.json',JSON.stringify({headers:[{source:'/(.*)',headers:Object.entries(H).map(([key,value])=>({key,value}))},{source:'/(img|lib|font)/(.*)',headers:[{key:'Cache-Control',value:'public, max-age=604800'}]}]},null,1)+'\n');
fs.writeFileSync('_headers','/*\n'+Object.entries(H).map(([k,v])=>`  ${k}: ${v}\n`).join('')+'/img/*\n  Cache-Control: public, max-age=604800\n');
fs.writeFileSync('robots.txt','User-agent: *\nAllow: /\n');
