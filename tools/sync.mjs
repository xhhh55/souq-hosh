// ياخذ محرّك السوق وبضاعته وصوره من الموقع الرئيسي مثل ما هي:  node tools/sync.mjs ../souq-tashteeb  وبعدها  node tools/pages.mjs
// ملفات الحوش الخاصة ما تنلمس: index.html، js/hosh.js، css/hosh.css، img/h، font/kufi-*
import fs from 'node:fs';import path from 'node:path';
const from=process.argv[2]||'../souq-tashteeb',OWN=/^(js\/(hosh|court)\.js|css\/hosh\.css|img\/h(\/|$)|font\/kufi-)/,SKIP=/^(js\/(landing|panel|admin)\.js|css\/(landing|panel)\.css)$/;
if(!fs.existsSync(path.join(from,'js/core.js')))throw Error('ما لكيت الموقع الرئيسي: '+from);
const list=(d,r='')=>fs.readdirSync(path.join(d,r),{withFileTypes:true}).flatMap(e=>{const p=r?r+'/'+e.name:e.name;return e.isDirectory()?list(d,p):[p]});
/* الموقع الرئيسي أبيض دايماً، والحوش يظلم بالليل: الأبيض والأسود المكتوبين باليد يصيرون متغيّرات. بالنهار النتيجة نفسها */
const night=c=>c.replace(/\{[^{}]*\}/g,b=>/background:var\(--ink\)/.test(b)?b.replace(/(^|[;{])color:#fff(?=[;}!])/g,'$1color:var(--wall)'):b).replace(/background:#fff(?=[;}!])/g,'background:var(--wall)');
const read=f=>{const a=fs.readFileSync(path.join(from,f));return f.endsWith('.css')?Buffer.from(night(a.toString())):a};
let add=0,del=0;
for(const dir of['js','css','img','lib','font','ai']){
 const src=new Set(list(path.join(from,dir)).map(f=>dir+'/'+f).filter(f=>!SKIP.test(f)));
 for(const f of src){const a=read(f);if(fs.existsSync(f)&&a.equals(fs.readFileSync(f)))continue;fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,a);add++}
 if(fs.existsSync(dir))for(const f of list(dir).map(f=>dir+'/'+f))if(!src.has(f)&&!OWN.test(f)){fs.unlinkSync(f);del++}
}
console.log(`انتقل ${add} ملف، وانشال ${del}`);
