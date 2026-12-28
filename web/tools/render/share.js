// صورة الرابط لصفحة المشي: لقطة من المحرّك وفوقها لافتة بنفس نظام الموقع
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:1200,height:630+74},deviceScaleFactor:2});await c.route(/supabase\.co/,r=>r.abort());
await c.addInitScript(()=>sessionStorage.setItem('zm_walk',JSON.stringify({node:1,face:null})));
const g=await c.newPage();g.on('pageerror',e=>console.log('ERR',e.message));await g.goto('http://127.0.0.1:8123/souq-hosh/walk/');await g.waitForSelector('.walk[data-st=in]',{timeout:40000});await g.waitForTimeout(5000);
await g.addStyleTag({content:'.hud,.plan,.guide,.walk .busy{display:none!important}header{visibility:hidden!important}'});
await g.evaluate(()=>{const cv=document.querySelector('.walk canvas');const f=getComputedStyle(document.querySelector('h1,h2,body')).fontFamily;const mk=document.querySelector('header svg,.top svg,a svg');
const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:flex-end;pointer-events:none;direction:rtl;font-family:'+f;
d.innerHTML='<div style="background:#fff;color:#151515;padding:26px 54px 34px;width:100%;display:flex;align-items:center;justify-content:space-between"><div><b style="font-size:74px;line-height:1.15;font-weight:600;display:block">امشي بالمول</b><span style="font-size:30px;line-height:1.3;display:block;margin-top:6px">شوف واجهات المحلات وادخل من بابها</span></div><i id="mk" style="display:block"></i></div>';
document.body.append(d);const s=mk&&mk.cloneNode(true);if(s){s.removeAttribute('class');s.style.cssText='visibility:visible;height:120px;width:auto;box-sizing:border-box;padding:18px 22px;background:#fff000;fill:#151515';d.querySelector('#mk').append(s)}});
await g.waitForTimeout(500);await g.screenshot({path:'v1/walk-share.png',clip:{x:0,y:74,width:1200,height:630}});await b.close()})()
