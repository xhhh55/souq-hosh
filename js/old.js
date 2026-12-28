// رابط قديم: نفس المنتج أو القسم بمكانه الجديد. القوائم المرسلة بواتساب تنفتح بالموقع الأول لأنها مكتوبة بالرابط نفسه
import {pageOf} from './route.js';
const h=location.hash.slice(1),a=document.querySelector('body a').getAttribute('href');
location.replace(h.startsWith('list-')?'https://xhhh55.github.io/souq-tashteeb/cart.html#'+h:h.startsWith('studio')?'studio.html#'+h:h&&pageOf(h)||a);
