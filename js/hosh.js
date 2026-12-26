// قبل ما تنرسم الصفحة: إذا الزبون مخلّي الموقع ليل، الحوش يفتح ليل. نفس الكبسة تمشي على كل الموقع
(()=>{const d=document.documentElement;let n=false;try{n=JSON.parse(localStorage.getItem('tsh_night'))===1}catch{/* الخزن مقفول: يفتح نهار */}
const set=v=>{d.toggleAttribute('data-nite',v)};set(n);
document.addEventListener('click',e=>{if(!e.target.closest?.('.ntb'))return;set(!d.hasAttribute('data-nite'));dispatchEvent(new Event('nite'))});
const top=()=>d.toggleAttribute('data-sc',scrollY>24);addEventListener('scroll',top,{passive:true});addEventListener('DOMContentLoaded',top)})();
