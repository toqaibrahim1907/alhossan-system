
// ---- رسائل النظام: نافذة في منتصف الشاشة بتصميم النظام
(function(){
 if(window.__dlgReady)return;window.__dlgReady=true;
 const ES=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function show(o){return new Promise(res=>{
  const w=document.createElement('div');w.dir='rtl';w.className='fixed inset-0 flex items-center justify-center p-4';w.style.cssText='z-index:99999;background:rgba(15,39,68,.45);backdrop-filter:blur(3px)';
  const tone=o.tone||'info';const ic={info:'info',warn:'help',ok:'check_circle',err:'error'}[tone];const col={info:'#0f2744',warn:'#b45309',ok:'#047857',err:'#b91c1c'}[tone];
  w.innerHTML='<div class="bg-surface-container-lowest rounded-2xl shadow-2xl w-full text-center" style="max-width:380px;padding:28px 24px;font-family:inherit"><div style="width:52px;height:52px;border-radius:9999px;margin:0 auto 14px;display:flex;align-items:center;justify-content:center;background:'+col+'18;color:'+col+'"><span class="material-symbols-outlined" style="font-size:30px">'+ic+'</span></div>'+(o.title?'<div class="font-headline-sm text-headline-sm text-primary mb-2">'+ES(o.title)+'</div>':'')+'<div class="font-body-md text-on-surface" style="line-height:1.8;white-space:pre-line">'+ES(o.msg)+'</div>'+(o.input?'<input id="__dlgIn" class="w-full mt-4 px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" value="'+ES(o.def||'')+'">':'')+'<div class="flex gap-2 justify-center" style="margin-top:20px"><button id="__dlgOk" class="px-6 py-2 rounded-lg bg-primary-container text-on-primary font-label-lg">'+(o.ok||'حسناً')+'</button>'+(o.cancel?'<button id="__dlgNo" class="px-6 py-2 rounded-lg bg-surface-container text-on-surface font-label-lg">'+o.cancel+'</button>':'')+'</div></div>';
  document.body.appendChild(w);const inp=w.querySelector('#__dlgIn');
  const done=v=>{w.remove();document.removeEventListener('keydown',kd,true);res(v)};
  const kd=e=>{if(e.key==='Escape'){e.stopPropagation();done(o.input?null:false)}else if(e.key==='Enter'){e.stopPropagation();e.preventDefault();done(o.input?inp.value:true)}};
  document.addEventListener('keydown',kd,true);
  w.querySelector('#__dlgOk').onclick=()=>done(o.input?inp.value:true);
  const no=w.querySelector('#__dlgNo');if(no)no.onclick=()=>done(o.input?null:false);
  (inp||w.querySelector('#__dlgOk')).focus()})}
 const tn=m=>/^(تم|حُفظ|أُنشئ)/.test(m)?'ok':/(تعذر|خطأ|غير |لا يمكن|الحد الأقصى|أكبر|ممتلئة|فشل)/.test(m)?'err':'warn';
 window.alert=m=>{m=String(m==null?'':m);show({msg:m,tone:tn(m)});};
 window.__toast=(t,m)=>show({title:t,msg:m,tone:'ok'});
 window.__cf=m=>show({msg:m,tone:'warn',title:'تأكيد',ok:'تأكيد',cancel:'إلغاء'});
 window.__pr=(m,d)=>show({msg:m,tone:'info',input:1,def:d||'',ok:'موافق',cancel:'إلغاء'});
})();
(function(){
const $=(s,r=document)=>r.querySelector(s);
// ---- shell: mobile sidebar
const sb=$('#sidebar'),bd=$('#sidebarBackdrop');
function openSb(o){sb&&sb.classList.toggle('open',o);bd&&bd.classList.toggle('hidden',!o)}
$('#menuBtn')&&$('#menuBtn').addEventListener('click',()=>openSb(true));
$('#sidebarClose')&&$('#sidebarClose').addEventListener('click',()=>openSb(false));
bd&&bd.addEventListener('click',()=>openSb(false));
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();const i=$('#topbar input');i&&i.focus()}});
// ---- live Hijri + Gregorian date in topbar (all pages)
{const tb=$('#topbar');if(tb){const sps=[...tb.querySelectorAll('span')].filter(e=>!e.children.length);const hi=sps.find(e=>/هـ\s*$/.test(e.textContent.trim())),gr=sps.find(e=>/م\s*$/.test(e.textContent.trim()));
 try{const now=new Date();if(hi)hi.textContent=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(now);if(gr)gr.textContent=new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'long',year:'numeric'}).format(now)+' م'}catch(e){}}}
// ---- global topbar search: live dropdown across clients/workers/orders/rentals
const gs=$('#topbar input');
if(gs){let dd=null,tm=null;
 const close=()=>{if(dd){dd.remove();dd=null}};
 const show=L=>{close();if(!L.length)return;dd=document.createElement('div');dd.className='absolute top-full mt-1 right-0 left-0 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/30 overflow-hidden z-50';
  dd.innerHTML=L.map(x=>`<a href="${x.href}" class="flex items-center justify-between px-space-md py-2 hover:bg-surface-container-low transition-colors border-b border-surface-container-high/40 last:border-0"><span class="font-label-md text-label-md text-on-surface">${x.t}</span><span class="px-2 py-0.5 rounded-full bg-surface-container-high/60 font-label-sm text-label-sm text-outline">${x.tag}</span></a>`).join('');
  (gs.closest('.relative')||gs.parentElement).appendChild(dd)};
 gs.addEventListener('input',()=>{clearTimeout(tm);const q=gs.value.trim();if(q.length<2)return close();tm=setTimeout(async()=>{try{
  const escH=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const[w,c,o,r]=await Promise.all([G('workers'),G('clients'),G('orders'),G('rentals')]);const Q=q.toLowerCase();const m=(...vs)=>vs.some(v=>String(v||'').toLowerCase().includes(Q));const L=[];
  c.filter(x=>m(x.name,x.phone,x.city,x.idno)).slice(0,4).forEach(x=>L.push({t:escH(x.name||'')+(x.phone?' • '+escH(x.phone):''),tag:'عميل',href:'/client-file?id='+x.id}));
  w.filter(x=>m(x.name,x.nationality,x.passport,x.iqama,x.ref)).slice(0,4).forEach(x=>L.push({t:escH(x.name||'')+(x.nationality?' • '+escH(x.nationality):''),tag:'عاملة',href:'/rental-workers?q='+encodeURIComponent(x.name||'')}));
  o.filter(x=>m(x.no,x.client,x.phone,x.worker)).slice(0,3).forEach(x=>L.push({t:escH((x.no||'')+' '+(x.client||'')),tag:'طلب استقدام',href:'/recruitment-workflow?q='+encodeURIComponent(x.no||x.client||'')}));
  r.filter(x=>m(x.no,x.client,x.phone,x.worker)).slice(0,3).forEach(x=>L.push({t:escH((x.no||'')+' '+(x.client||'')),tag:'عقد تأجير',href:'/rental-contracts?q='+encodeURIComponent(x.no||x.client||'')}));
  show(L)}catch(e){}},250)});
 gs.addEventListener('keydown',e=>{if(e.key==='Enter'&&gs.value.trim()){location.href='/clients?q='+encodeURIComponent(gs.value.trim())}});
 document.addEventListener('click',e=>{if(dd&&!dd.contains(e.target)&&e.target!==gs)close()});}
// ---- منع وميض بيانات العرض التجريبية: الصفحات التي تحتوي نماذج ثابتة تُخفى حتى ينتهي تحميل بياناتها الحقيقية
(function(){const PGS=['/payroll-management','/rental-contracts','/worker-lifecycle'];
 if(PGS.indexOf(location.pathname)<0)return;
 const st=document.createElement('style');st.textContent='main.sbooting{visibility:hidden}';document.head.appendChild(st);
 const m=document.querySelector('main');if(!m)return;m.classList.add('sbooting');
 let done=false;window.__bootReady=function(){if(done)return;done=true;m.classList.remove('sbooting')};
 setTimeout(window.__bootReady,3000);
})();
// ---- live sidebar badges (تُخفى أرقام النموذج الثابتة فوراً حتى تصل الأرقام الحقيقية)
document.querySelectorAll('#sidebar a span.rounded-full').forEach(s=>{s.style.display='none'});
const summaryBadges=()=>window.__sumP||(window.__badgeP||(window.__badgeP=fetch('/api/summary?scope=badges',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)));
setTimeout(async()=>{try{const s=await summaryBadges();if(!s)return;
 const b=(p,t)=>{const a=document.querySelector('a[data-path="'+p+'"] span.rounded-full');if(a){a.textContent=t;a.style.display=''}};
 b('rental-workers',s.workers);b('recruitment-workflow',s.ordersOpen);
 b('complaints-disputes',s.complaintsOpen+' جديدة')}catch(e){}},800);


const currentAccount=(window.__meP||(window.__meP=fetch('/api/me',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)));
window.__summaryData=window.__summaryData||(()=>(window.__sumP||(window.__sumP=fetch('/api/summary',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null))));
async function dashboardList(entity){
 const response=await fetch('/api/'+entity,{cache:'no-store'});
 if(!response.ok)throw new Error(entity+': '+response.status);
 const rows=await response.json();
 if(!Array.isArray(rows))throw new Error(entity+': invalid response');
 return rows;
}
async function readSiteCount(){
 try{
  const response=await fetch('/api/dashboard-site-count',{cache:'no-store'});
  if(response.ok)return (await response.json()).count;
 }catch{}
 return null;
}
if(location.pathname==='/dashboard'||location.pathname==='/'){
 (async()=>{const g=dashboardList;
  const status=$('[data-dashboard-status]');
  try {
  const S=await window.__summaryData();if(!S)throw new Error('summary');
  const w=S.workers||[],o=S.orders||[],h=S.housing||[],c=S.complaints||[],rnts=S.rentals||[],mv=S.movements||[],site=(S.site===undefined?null:S.site);
  const map={'إجمالي القوى العاملة':w.length,'جاهزة للتأجير الفوري':w.filter(x=>(x.status==='available'&&x.avail!=='recruit')||x.status==='متاحة فوري').length,'عاملات مؤجرات حالياً':w.filter(x=>x.status==='rented').length,'النزيلات بالسكن الداخلي':h.length,'عقود استقدام نشطة':o.filter(x=>!['delivery','warranty','done'].includes(x.stage)).length,'تأشيرات تحتاج متابعة':o.filter(x=>x.stage==='visa').length,'الشكاوى والملاحظات':c.filter(x=>!['closed','مغلقة'].includes(x.status)).length};
  map['طلبات الموقع الجديدة']=site ?? '—';
  $('[data-dashboard-site-summary]').textContent=site==null?'عدد الطلبات غير متاح.':site?site+' طلب بانتظار التواصل':'لا توجد طلبات جديدة.';
  $('[data-dashboard-site-badge]').textContent=site==null?'—':site+' جديدة';
  const rates=[w.length?100:0,w.length?map['جاهزة للتأجير الفوري']/w.length*100:0,w.length?map['عاملات مؤجرات حالياً']/w.length*100:0];
  document.querySelectorAll('[data-dashboard-rate]').forEach((node,index)=>node.style.width=rates[index]+'%');
  $('[data-dashboard-ready]').textContent='الجاهزية: '+rates[1].toFixed(1)+'%';
  $('[data-dashboard-occupancy]').textContent='نسبة الإشغال: '+rates[2].toFixed(1)+'%';
  document.querySelectorAll('span.font-label-sm').forEach(sp=>{const t=sp.textContent.trim();if(t in map){const n=sp.closest('div.rounded-xl')&&sp.closest('div.rounded-xl').querySelector('.font-headline-xl');if(n)n.textContent=map[t]}});
   const p0=$('[data-dashboard-summary]');
   if(p0){const d7=new Date(Date.now()+7*864e5).toISOString().slice(0,10);const exp=rnts.filter(x=>x.end&&x.end<=d7&&x.status!=='ended').length;const opc=map['الشكاوى والملاحظات']||0;
    p0.innerHTML='لديك <strong class="text-secondary-fixed font-semibold">'+(exp+map['عقود استقدام نشطة']+opc)+' إجراءً متابعاً</strong>: '+map['عقود استقدام نشطة']+' طلب استقدام نشط، '+exp+' عقد تأجير ينتهي خلال 7 أيام، '+opc+' شكوى مفتوحة.'}
  // live expiring-contracts table
  try{const cap=$('[data-dashboard-contracts]');const tb2=cap&&cap.closest('div.rounded-xl').querySelector('tbody');
   if(tb2){const escH=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const d7=new Date(Date.now()+7*864e5).toISOString().slice(0,10);const exp=rnts.filter(x=>x.end&&x.status!=='ended'&&x.end<=d7).sort((a,b)=>String(a.end).localeCompare(String(b.end)));
    tb2.innerHTML=exp.slice(0,5).map(x=>{const dl=Math.ceil((new Date(x.end)-Date.now())/864e5);const pill=dl<=3?'bg-error-container text-error':dl<=7?'bg-tertiary-fixed text-on-tertiary-fixed-variant':'bg-surface-container-high text-on-surface-variant';
     return `<tr class="hover:bg-surface-container-low/50 transition-colors h-16"><td class="px-space-md"><div class="font-label-lg text-label-lg text-primary">${escH(x.worker||'—')}</div><div class="font-label-sm text-label-sm text-outline font-mono">${escH(x.no||'')}</div></td><td class="px-space-md"><div class="font-label-lg text-label-lg text-on-surface">${escH(x.client||'')}</div><div class="font-label-sm text-label-sm text-outline">${escH(x.city||'')}</div></td><td class="px-space-md"><div class="font-label-lg text-label-lg ${dl<=3?'text-error font-semibold':'text-on-surface'}">${escH(x.end)}</div><span class="font-label-sm text-label-sm text-outline">${dl>0?'متبقي '+dl+' يوم':'منتهٍ'}</span></td><td class="px-space-md"><span class="font-label-lg text-label-lg text-primary font-mono font-semibold">${x.price?Number(x.price).toLocaleString('en-US')+' ر.س':'—'}</span></td><td class="px-space-md"><span class="px-2.5 py-1 rounded-full ${pill} font-label-sm text-label-sm">${dl<=0?'منتهٍ':'بانتظار التجديد'}</span></td><td class="px-space-md text-center"><a href="/rental-contracts?q=${encodeURIComponent(x.no||'')}" class="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary font-label-sm text-label-sm hover:bg-primary transition-colors inline-block">إدارة العقد</a></td></tr>`}).join('')||'<tr><td colspan="6" class="px-space-md py-6 text-center text-outline font-label-md">لا توجد عقود تنتهي خلال 7 أيام</td></tr>';
    cap.textContent='عرض '+Math.min(5,exp.length)+' عقود من إجمالي '+exp.length+' عقداً تنتهي خلال 7 أيام'}}catch(e){}
  // live operations feed
  try{const fh3=[...document.querySelectorAll('h3')].find(e=>e.textContent.includes('سجل العمليات'));const card=fh3&&fh3.closest('div.rounded-xl');const list=card&&[...card.querySelectorAll('div')].find(d=>d.className.includes('before:absolute'));
   if(list){const escH=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    list.innerHTML=mv.slice(0,6).map(m=>`<div class="relative flex flex-col gap-0.5 pr-4"><div class="absolute right-[-17px] top-1 w-2.5 h-2.5 rounded-full bg-secondary ring-4 ring-surface-container-lowest"></div><div class="flex items-center justify-between"><span class="font-label-md text-label-md text-primary font-semibold">${escH(m.text||'')}</span><span class="font-label-sm text-label-sm text-outline">${escH(m.created||'')}</span></div><p class="font-label-sm text-label-sm text-on-surface-variant">${escH((m.who?m.who+' • ':'')+(m.worker||''))}</p></div>`).join('')||'<div class="text-outline font-label-md text-center py-4">لا توجد حركات مسجلة بعد</div>'}}catch(e){}
 {const sec=[...document.querySelectorAll('h2')].find(e=>e.textContent.includes('توزيع الطاقة'));
  if(sec){const card=sec.closest('div.rounded-xl')||sec.parentElement;
   const rented=w.filter(x=>x.status==='rented').length,avail=map['جاهزة للتأجير الفوري'],housed=h.length,tot=rented+avail+housed,C=2*Math.PI*38;
   const svg=[...card.querySelectorAll('svg')].find(s=>s.querySelectorAll('circle').length===4),cir=svg?svg.querySelectorAll('circle'):[];let off=0;
   [rented,avail,housed].forEach((v,i)=>{const len=tot?+(v/tot*C).toFixed(1):0;const c=cir[i+1];if(c){c.setAttribute('stroke-dasharray',len+' '+C.toFixed(1));c.setAttribute('stroke-dashoffset',String(-off))}off+=len});
   const big=card.querySelector('.absolute.inset-0 .font-headline-xl');if(big)big.textContent=tot;
   const sub=[...card.querySelectorAll('span')].find(e=>e.textContent.includes('معدلات التشغيل'));if(sub)sub.textContent=tot?'معدلات تشغيل '+tot+' عاملة في الفروع والسكن':'لا توجد بيانات تشغيل مسجلة.';
   card.querySelectorAll('.grid.grid-cols-3>div').forEach((d,i)=>{const v=[rented,avail,housed][i];const num=d.querySelector('.font-headline-sm');if(num)num.textContent=v;const pct=d.querySelector('.text-outline');if(pct)pct.textContent=(tot?Math.round(v/tot*1000)/10:0)+'%'})
  }}

  const hasData=[w,o,h,c,rnts,mv].some(rows=>rows.length>0)||site>0;
  status.textContent=(hasData?'':'لا توجد سجلات تشغيلية لعرضها. ')+'آخر تحديث: '+new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'});
  } catch(error) {
    console.error('Dashboard data',error);
    status.textContent='تعذر تحميل بيانات لوحة التحكم. حاول تحديث الصفحة.';
    $('[data-dashboard-summary]').textContent='ملخص العمليات غير متاح حاليًا.';
    $('[data-dashboard-contracts]').textContent='تعذر تحميل العقود.';
    const row=$('main tbody td');
    if(row) row.textContent='تعذر تحميل العقود.';
    $('[data-dashboard-feed]').textContent='تعذر تحميل سجل العمليات.';
    $('[data-dashboard-site-summary]').textContent='تعذر تحميل الطلبات.';
  }
 })();
 (async()=>{
   const g=dashboardList;
  // Account greeting and role-based quick actions
  try{const me=await currentAccount;const h1=document.querySelector('main h1');
   if(h1&&me&&me.name){const hr=new Date().getHours();h1.textContent=(hr<12?'صباح الخير':'مساء الخير')+'، '+me.name}
   {const strip=document.querySelector('main .relative.z-10.flex.flex-wrap.items-center.gap-space-sm');
    if(strip&&me){const P2=me.perm||[];const MGR=me.role==='المدير';const escH=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
     const BTN=[[2,'عقد استقدام جديد','flight_land','order'],[3,'عقد إيجار جديد','history_edu','rental'],[1,'إضافة عميل','person_add','/clients?add=1'],[4,'إضافة عاملة','badge','/rental-workers?add=1']];
     strip.innerHTML=BTN.filter(([m])=>MGR||P2[m]).map(([m,l,i,k])=>k[0]==='/'?`<a href="${k}" class="flex items-center gap-space-xs px-space-md py-2.5 rounded-lg bg-surface-container-lowest text-primary font-label-lg text-label-lg shadow-md hover:bg-surface-container-low transition-all"><span class="material-symbols-outlined text-headline-sm text-secondary">${i}</span><span>${l}</span></a>`:`<button type="button" data-kind="${k}" class="qaPick flex items-center gap-space-xs px-space-md py-2.5 rounded-lg bg-surface-container-lowest text-primary font-label-lg text-label-lg shadow-md hover:bg-surface-container-low transition-all"><span class="material-symbols-outlined text-headline-sm text-secondary">${i}</span><span>${l}</span></button>`).join('');
     strip.querySelectorAll('.qaPick').forEach(a=>a.onclick=async()=>{
      let panel=document.querySelector('#qaPickPanel');if(panel){panel.remove();if(panel.dataset.kind===a.dataset.kind)return}
      panel=document.createElement('div');panel.id='qaPickPanel';panel.dataset.kind=a.dataset.kind;panel.className='absolute top-full mt-2 left-0 lg:left-auto lg:right-0 lg:w-96 bg-surface-container-lowest text-on-surface rounded-xl shadow-xl border border-outline-variant/30 p-2 z-50 max-h-72 overflow-y-auto';
      const cls=await g('clients').catch(()=>[]);
      panel.innerHTML='<div class="px-2 py-1 font-label-md text-outline">اختر العميل:</div>'+(cls.map(c=>`<button data-id="${c.id}" class="w-full text-right px-3 py-2 rounded-lg hover:bg-surface-container-low font-label-md text-on-surface">${escH(c.name)} <span class="text-outline font-label-sm">${escH(c.phone||'')}</span></button>`).join('')||'<div class="px-3 py-2 text-outline font-label-md">لا يوجد عملاء بعد — أضيفي عميلًا أولًا</div>');
      strip.parentElement.style.position='relative';strip.parentElement.appendChild(panel);
      panel.querySelectorAll('button[data-id]').forEach(b=>b.onclick=async()=>{const c=cls.find(x=>String(x.id)===String(b.dataset.id));const TD2=new Date().toISOString().slice(0,10);const post=(u,d)=>fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}).then(r=>r.json());
       if(a.dataset.kind==='order'){await post('/api/orders',{no:'REC-'+Date.now().toString().slice(-6),client:c.name,phone:c.phone||'',job:'',nationality:'',stage:'new',visa:'',price:0,cost:0,msnd:'',eta:'',source:'لوحة التحكم',created:TD2});location.href='/recruitment-workflow'}
       else{await post('/api/rentals',{no:'RNT-'+Date.now().toString().slice(-6),client:c.name,phone:c.phone||'',worker:'',status:'active',start:TD2,end:'',price:0,paid:false,source:'لوحة التحكم',created:TD2});location.href='/rental-contracts'}});});}}
   }catch(error){console.error('Dashboard account',error)}
 })();
}

// hide website (portal) bits everywhere: out of scope
document.querySelectorAll('a[data-path="portal-orders"]').forEach(a=>a.style.display='none');
(function buildSiteNav(){const sb=document.querySelector('#sidebar');if(!sb)return;const cap=[...sb.querySelectorAll('span')].find(x=>x.textContent.trim()==='إدارة السكن والنقل');if(!cap||document.querySelector('#sidebar a[data-path="site-admin"]'))return;
 const grp=cap.parentElement,tpl=[...sb.querySelectorAll('a[data-path]')].find(a=>a.dataset.path==='users-permissions')||sb.querySelector('a[data-path="hr-management"]');if(!tpl)return;
 const cur=sb.querySelector('a[aria-current="page"]'),ACT=cur?cur.className:tpl.className,INA=tpl.className,here=location.pathname.slice(1);
 const items=[['/site-admin/index.html','نظرة عامة','dashboard'],['/site-admin/requests.html','طلبات العملاء','inbox'],['/site-admin/complaints.html','شكاوى العملاء','report'],['/site-admin/workers.html','العاملات والسير الذاتية','badge'],['/site-admin/cms.html','محتوى الموقع','edit_note'],['/site-admin/employees.html','موظفو الموقع','admin_panel_settings'],['/website-hub','ملخص بيانات الموقع','sync_alt']];
 const d=document.createElement('div');d.className='flex flex-col gap-space-xs';
 d.innerHTML='<span class="px-space-sm font-label-sm text-label-sm text-outline uppercase tracking-wider">إدارة الموقع</span>'+items.map(([p,l,i])=>`<a class="${INA}" data-path="${p.replace(/\W+/g,'-')}" href="${p}"><div class="flex items-center gap-space-sm"><span class="material-symbols-outlined text-body-lg">${i}</span><span>${l}</span></div></a>`).join('');
 grp.before(d);
 if(here==='website-hub'||here.indexOf('site-admin/')===0){if(cur&&cur.dataset.path!=='website-hub'){cur.className=INA;cur.removeAttribute('aria-current')}const me=d.querySelector('a[data-path="-'+here.replace(/\W+/g,'-')+'"]');if(me){me.className=ACT;me.setAttribute('aria-current','page')}}})();
document.querySelectorAll('#topbar a[href="#"][target="_blank"]').forEach(a=>a.style.display='none');
if(location.pathname==='/rental-contracts'){(async()=>{
 const g=async e=>(await (await fetch('/api/'+e)).json());const E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const [rs,ws,cl,ps,hs,pk]=await Promise.all([g('rentals'),g('workers'),g('clients'),g('payments'),g('housing').catch(()=>[]),g('packages').catch(()=>[])]);const today=new Date().toISOString().slice(0,10);
 const stat=r=>r.status==='ended'?'completed':r.status==='late'?'overdue':(r.status==='ending'||(r.end&&r.end>=today&&r.end<new Date(Date.now()+7*864e5).toISOString().slice(0,10)))?'expiring':(r.end&&r.end<today?'overdue':'active');
 const lbl={completed:['منتهي','bg-surface-container text-on-surface-variant'],overdue:['متأخر الإرجاع','bg-error-container text-on-error-container'],expiring:['ينتهي قريباً','bg-tertiary-fixed text-on-tertiary-fixed-variant'],active:['نشط','bg-secondary-container text-on-secondary-container']};
 const month=today.slice(0,7);
 const payCell=r=>{const p=+r.paid_amount||0,pr=+r.price||0;if(r.paid||(pr>0&&p>=pr))return '<span class="text-secondary font-label-sm font-bold">مسدد كامل ✓</span>';if(p>0)return `<div class="text-secondary font-label-sm">دُفع ${p.toLocaleString('en-US')} ر.س</div><div class="text-error text-label-sm font-bold">متبقي ${(pr-p).toLocaleString('en-US')} ر.س</div>`;return '<span class="text-error font-label-sm">غير مسدد</span>'};
 const salCell=r=>{if(!r.worker)return '';if(ps.some(p=>p.worker===r.worker&&p.month===month))return '<div class="text-label-sm font-label-sm text-secondary">✓ تم تحويل الراتب</div>';const d=+((r.start||'').slice(8,10)||1);return `<div class="text-label-sm font-label-sm text-tertiary">موعد تحويل الراتب يوم ${d} من الشهر</div>`};
 const tb=document.getElementById('tableBody');
 const days=r=>Math.max(0,Math.round((new Date(r.end)-new Date(r.start))/864e5))||'';
 tb.innerHTML=rs.map(r=>{const st=stat(r),l=lbl[st];return `<tr class="${st==='overdue'?'bg-error-container/20 hover:bg-error-container/30':'bg-surface-container-lowest hover:bg-surface-container-low/60'} transition-colors h-16 group" data-status="${st}" data-rid="${r.id}" style="cursor:pointer"><td class="px-space-md"><div class="font-label-lg text-label-lg ${st==='overdue'?'text-error':'text-primary'} font-bold">${E(r.no)}</div><div class="text-label-sm font-label-sm text-outline">${E(r.source||'')}</div></td><td class="px-space-md"><div class="font-label-lg text-label-lg text-primary font-semibold">${E(r.client)}</div><div class="text-label-sm font-label-sm text-outline" dir="ltr">${E(r.phone||'')}</div></td><td class="px-space-md"><div class="font-label-lg text-label-lg text-primary">${E(r.worker)}</div>${salCell(r)}</td><td class="px-space-md"><span class="px-2 py-0.5 rounded bg-surface-container font-label-sm text-label-sm text-on-surface">${E(r.city||r.assignee||'')}</span></td><td class="px-space-md text-on-surface">${E(r.start)}</td><td class="px-space-md font-semibold ${st==='overdue'?'text-error':''}">${E(r.end)}</td><td class="px-space-md text-center text-outline">${days(r)} يوم</td><td class="px-space-md text-center">${payCell(r)}</td><td class="px-space-md font-semibold text-primary">${Number(r.price||0).toLocaleString('en-US')} ر.س</td><td class="px-space-md text-center"><span class="px-2.5 py-1 rounded-full ${l[1]} font-label-sm text-label-sm font-bold">${l[0]}</span></td><td class="px-space-md text-center"><div class="relative inline-block text-left"><button class="p-1 rounded-lg hover:bg-surface-container text-on-surface-variant" onclick="toggleDropdown(this)" type="button"><span class="material-symbols-outlined text-body-lg">more_vert</span></button><div class="dropdown-menu hidden absolute left-0 mt-1 w-48 rounded-xl bg-surface-container-lowest shadow-xl z-30 p-1 flex flex-col text-right font-label-sm text-label-sm"><button data-a="view" data-id="${r.id}" class="flex items-center gap-2 px-3 py-2 rounded-lg text-on-surface hover:bg-surface-container-low"><span class="material-symbols-outlined text-body-sm">visibility</span>عرض العقد</button><button data-a="pay" data-id="${r.id}" class="flex items-center gap-2 px-3 py-2 rounded-lg text-on-surface hover:bg-surface-container-low"><span class="material-symbols-outlined text-body-sm">payments</span>تسجيل دفعة العميل</button><button data-a="print" data-id="${r.id}" class="flex items-center gap-2 px-3 py-2 rounded-lg text-on-surface hover:bg-surface-container-low"><span class="material-symbols-outlined text-body-sm">print</span>طباعة العقد</button><button data-a="ext" data-id="${r.id}" data-end="${E(r.end)}" class="flex items-center gap-2 px-3 py-2 rounded-lg text-on-tertiary-container hover:bg-tertiary-fixed/30"><span class="material-symbols-outlined text-body-sm">update</span>تمديد العقد</button><button data-a="rep" data-id="${r.id}" class="flex items-center gap-2 px-3 py-2 rounded-lg text-on-surface hover:bg-surface-container-low"><span class="material-symbols-outlined text-body-sm">swap_horiz</span>استبدال العاملة</button>${r.status!=='ended'?`<button data-a="end" data-id="${r.id}" class="flex items-center gap-2 px-3 py-2 rounded-lg text-error hover:bg-error-container/40"><span class="material-symbols-outlined text-body-sm">hotel</span>إنهاء وإرجاع للسكن</button>`:''}</div></div></td></tr>`}).join('');
 if(!rs.length)tb.innerHTML='<tr><td colspan="12" class="px-space-md py-10 text-center text-outline font-body-md">لا توجد عقود تأجير بعد — اضغط «عقد تأجير جديد» لتسجيل أول عقد من عاملة في السكن.</td></tr>';
 const cnt=k=>k==='all'?rs.length:rs.filter(r=>stat(r)===k).length;
 {const rc=document.getElementById('rcCount');if(rc)rc.textContent=rs.length?('عدد العقود: '+rs.length):''}
 const nums=[...document.querySelectorAll('main span.font-headline-xl')];['all','active','expiring','overdue','completed'].forEach((k,i)=>{if(nums[i])nums[i].textContent=cnt(k)});
 const pj=(id,b)=>fetch('/api/rentals/'+id,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(b)}).then(async r=>{if(!r.ok)alert((await r.json()).error);else location.reload()});
 tb.onclick=async e=>{const b=e.target.closest('button[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
  if(a==='print')window.open('/contract/rental/'+id,'_blank');
  if(a==='view'){const r1=rs.find(x=>String(x.id)===String(id));if(r1&&window.__openRec)window.__openRec('rentals',r1)}
  if(a==='end'&&await __cf('إنهاء العقد وإرجاع العاملة للسكن؟'))pj(id,{status:'ended'});
  if(a==='ext'){const d=new Date((b.dataset.end||today)+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+30);pj(id,{end:d.toISOString().slice(0,10),status:'active'})}
  if(a==='pay'){const r0=rs.find(x=>String(x.id)===String(id))||{};const v=await __pr('المبلغ المحصل (ر.س)؟ المتبقي حالياً: '+Math.max(0,(+r0.price||0)-(+r0.paid_amount||0)).toLocaleString('en-US')+' ر.س');if(v){const na=(+r0.paid_amount||0)+(+v);pj(id,{paid:na>=(+r0.price||0)&&+r0.price>0?1:0,paid_amount:na,paid_date:today})}}
  if(a==='rep'){const n=await __pr('اسم العاملة البديلة (من المتاحات)؟');if(n)pj(id,{replace_worker:n})}};
 document.querySelectorAll('.filter-tab').forEach(btn=>btn.addEventListener('click',()=>{tb.querySelectorAll('tr').forEach(r=>r.style.display=(btn.dataset.filter==='all'||r.dataset.status===btn.dataset.filter)?'':'none')}));
 const si=document.getElementById('contractSearchInput');si&&si.addEventListener('input',()=>{const q=si.value.toLowerCase().trim();tb.querySelectorAll('tr').forEach(r=>r.style.display=r.innerText.toLowerCase().includes(q)?'':'none')});
 const sel=document.getElementById('workerSelect');
 const rentNames=new Set(hs.filter(h=>/تأجير|إيجار/.test(h.purpose||'')).map(h=>h.name));
 const poolRent=ws.filter(w=>w.status==='housed'&&rentNames.has(w.name));
 const pool=poolRent.length?poolRent:ws.filter(w=>w.status==='housed'||w.status==='available');
 sel.innerHTML='<option disabled selected value="">-- اختر العاملة من السكن المركزي --</option>'+pool.map(w=>`<option value="${E(w.name)}" data-name="${E(w.name)}" data-nat="${E(w.nationality)}" data-iqama="${E(w.ref)}" data-role="${E(w.job)}" data-loc="${w.status==='housed'?'بالسكن':'متاحة'}">${E(w.name)} - ${E(w.nationality)}</option>`).join('');
 const amtEl=document.getElementById('contractAmount'),durEl=document.getElementById('contractDuration'),stEl=document.getElementById('contractStartDate');
 if(stEl&&(!stEl.value||stEl.value<today)){stEl.value=today;stEl.dispatchEvent(new Event('change'))}
 const pkSel=document.getElementById('contractPackage');
 const pkKey=x=>String(x.id!=null?x.id:x.name);
 const natNow=()=>{const o=sel.options[sel.selectedIndex];return String((o&&o.dataset.nat)||'').trim()};
 const priceFor=()=>{const nat=natNow();const days=+(durEl&&durEl.value)||0;if(!days)return 0;
  const cand=pk.filter(x=>+x.days===days);const hit=cand.find(x=>String(x.nationality||'').trim()===nat)||cand.find(x=>!String(x.nationality||'').trim());return hit?(+hit.price||0):0};
 const syncPkg=()=>{if(!pkSel)return;const nat=natNow();const days=+(durEl&&durEl.value)||0;
  const cand=pk.filter(x=>!days||+x.days===days);
  const hit=cand.find(x=>String(x.nationality||'').trim()===nat)||cand.find(x=>!String(x.nationality||'').trim());
  pkSel.value=hit?pkKey(hit):''};
 const syncAmt=()=>{const v=priceFor();if(v&&amtEl)amtEl.value=v;syncPkg()};
 if(pkSel){pkSel.innerHTML='<option value="">— اختر الباقة يدوياً —</option>'+pk.map(x=>`<option value="${E(pkKey(x))}" data-days="${E(x.days)}" data-price="${E(x.price)}">${E(x.name||'باقة')} — ${E(x.days)} يوم — ${Number(x.price||0).toLocaleString('en-US')} ر.س${x.nationality?' ('+E(x.nationality)+')':''}</option>`).join('');
  pkSel.onchange=()=>{const hit=pk.find(x=>pkKey(x)===pkSel.value);if(!hit)return;if(durEl&&hit.days)durEl.value=String(hit.days);if(amtEl)amtEl.value=+hit.price||0;const ed=document.getElementById('contractEndDate');if(ed&&stEl&&durEl){const d2=new Date((stEl.value||today)+'T00:00:00Z');d2.setUTCDate(d2.getUTCDate()+(+durEl.value||0));ed.value=d2.toISOString().slice(0,10)}}}
 sel.addEventListener('change',syncAmt);if(durEl)durEl.addEventListener('change',()=>setTimeout(syncAmt,0));if(stEl)stEl.addEventListener('change',()=>setTimeout(syncAmt,0));
 if(amtEl&&!sel.value)amtEl.value='';
 if(!document.getElementById('clientsDL')){const dl=document.createElement('datalist');dl.id='clientsDL';dl.innerHTML=cl.map(c=>`<option value="${E(c.name)}">${E(c.phone||'')}</option>`).join('');document.body.appendChild(dl)}
 const nameIn=document.querySelector('#newContractForm input[type=text]');if(nameIn)nameIn.setAttribute('list','clientsDL');
 const csel=document.getElementById('contractClientSelect');
 if(csel){csel.innerHTML='<option value="">＋ عميل جديد (أدخل بياناته يدوياً)</option>'+cl.map(c=>`<option value="${E(c.name)}">${E(c.name)}${c.phone?' — '+E(c.phone):''}</option>`).join('');
  csel.onchange=()=>{const c=cl.find(x=>String(x.name||'').trim()===csel.value);const f={contractClientName:c?c.name:'',contractClientId:c?(c.idno||''):'',contractClientPhone:c?(c.phone||''):'',contractClientCity:c?(c.city||''):''};Object.entries(f).forEach(([k,v])=>{const el=document.getElementById(k);if(el)el.value=v});};}
 document.addEventListener('submit',async e=>{if(e.target.id!=='newContractForm')return;e.preventDefault();e.stopPropagation();
  const f=e.target,ins=f.querySelectorAll('input[type=text],input[type=tel]');
  const known=cl.find(c=>String(c.name||'').trim()===String(ins[0].value||'').trim());
  if(known){if(!ins[1].value)ins[1].value=known.idno||'';if(!ins[2].value)ins[2].value=known.phone||'';if(ins[3]&&!ins[3].value)ins[3].value=known.city||''}
  const gv=id=>{const el=document.getElementById(id);return el?el.value:(ins[['contractClientName','contractClientId','contractClientPhone','contractClientCity'].indexOf(id)]||{}).value||''};
  const body={no:'RC-'+today.slice(0,4)+'-'+String(100+rs.length+1),client:gv('contractClientName'),idno:gv('contractClientId'),phone:gv('contractClientPhone'),city:gv('contractClientCity'),worker:sel.value,start:document.getElementById('contractStartDate').value,end:document.getElementById('contractEndDate').value,price:+document.getElementById('contractAmount').value||0,paid:0,status:'active',source:'من عقد الإيجار',created:today};
  if(!body.worker){alert('يرجى اختيار العاملة');return}
  const r=await fetch('/api/rentals',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok){alert((await r.json()).error);return}
  location.reload()},true);
})()}

// ===== الموارد البشرية: سياسات الإجازات + الإجازات =====
const HR_E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HR_API=async(u,m,b)=>{const r=await fetch(u,{method:m||'GET',headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined});
 let j={};try{j=await r.json()}catch(_){}
 if(!r.ok)throw new Error(j.error||('خطأ '+r.status));return j};
const HR_DAYS=(from,to,weekend)=>{const a=new Date(String(from||'')+'T00:00:00Z'),z=new Date(String(to||'')+'T00:00:00Z');
 if(isNaN(a.getTime())||isNaN(z.getTime())||z<a)return 0;let n=0;const d=new Date(a);
 while(d<=z){const wd=d.getUTCDay();if(+weekend?true:(wd!==5&&wd!==6))n++;d.setUTCDate(d.getUTCDate()+1)}return n};
const HR_ST={pending:['جاري الحصول على موافقة','bg-tertiary-fixed text-on-tertiary-fixed-variant'],
 approved:['مقبول','bg-secondary-container text-on-secondary-container'],
 rejected:['مرفوض','bg-error-container text-on-error-container'],
 cancelled:['ملغي','bg-surface-container text-on-surface-variant']};
const HR_PILL=s=>{const v=HR_ST[s]||HR_ST.pending;return '<span class="px-2.5 py-1 rounded-full '+v[1]+' font-label-sm text-label-sm font-bold whitespace-nowrap">'+v[0]+'</span>'};
const HR_MONTH=()=>new Date().toISOString().slice(0,7);
// ---- شريط جانبي مضغوط: عنوان كل مجموعة ظاهر، والضغط عليه يفتحها (عدا أول مجموعتين)
(function(){const st=document.createElement('style');st.id='sbx';
 st.textContent='#sidebar nav>div>a{display:flex}'+
  '#sidebar nav>div:not(.sb-open):not(.sb-keep)>a:not([aria-current="page"]){display:none!important}'+
  '#sidebar nav .sb-head{background:none;border:0;cursor:pointer;font:inherit}'+
  '#sidebar nav .sb-chev{transition:transform .15s}'+
  '#sidebar nav>div:not(.sb-open):not(.sb-keep) .sb-chev{transform:rotate(90deg)}';
 document.head.appendChild(st)})();
function sbState(){try{return JSON.parse(localStorage.getItem('sb_open')||'{}')}catch(_){return {}}}
function sbApply(){
 const NAV=document.querySelector('#sidebar nav');if(!NAV)return;
 const KEEP=['نظرة عامة','الموارد البشرية'],st=sbState();
 [...NAV.children].filter(g=>g.tagName==='DIV').forEach(g=>{
  const capEl=[...g.children].find(c=>c.tagName==='SPAN');if(!capEl)return;
  const cap=capEl.textContent.trim();if(!cap)return;
  const hasActive=[...g.children].some(a=>a.tagName==='A'&&a.getAttribute('aria-current')==='page');
  if(KEEP.includes(cap)){g.classList.add('sb-keep');return}
  if(![...g.children].some(a=>a.tagName==='A'))return;
  if(!g.querySelector('.sb-head')){
   const head=document.createElement('button');head.type='button';
   head.className='sb-head flex items-center justify-between w-full rounded-lg px-space-sm py-1 hover:bg-surface-container-low transition-colors';
   const chev=document.createElement('span');chev.className='material-symbols-outlined sb-chev text-outline';chev.style.fontSize='16px';chev.textContent='expand_more';
   g.insertBefore(head,capEl);head.appendChild(capEl);head.appendChild(chev);
   capEl.classList.remove('px-space-sm');
   head.onclick=()=>{const open=!g.classList.contains('sb-open');g.classList.toggle('sb-open',open);const o=sbState();o[cap]=open;try{localStorage.setItem('sb_open',JSON.stringify(o))}catch(_){}};
  }
  if(hasActive||st[cap]===true)g.classList.add('sb-open');else if(st[cap]===false)g.classList.remove('sb-open');
 });
}
try{sbApply()}catch(_){}

const AR_Q=n=>{n=+n||0;if(!n)return 'لا طلبات';if(n===1)return 'طلب واحد';if(n===2)return 'طلبان';if(n<=10)return n+' طلبات';return n+' طلباً'};
const AR_D=n=>{n=+n||0;if(n===1)return 'يوم واحد';if(n===2)return 'يومان';if(n<=10)return n+' أيام';return n+' يوماً'};
function setBadge(path,txt){const a=document.querySelector('#sidebar a[data-path="'+path+'"]');if(!a)return;
 let b=a.querySelector('span.rounded-full');
 if(!txt){if(b)b.style.display='none';return}
 if(!b){b=document.createElement('span');b.className='px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm';a.appendChild(b)}
 b.textContent=txt;b.style.display=''}
function hrReadFile(input,cb){const f=input.files&&input.files[0];if(!f){cb(null);return}
 if(f.size>3*1024*1024){alert('المرفق أكبر من 3 ميجابايت');input.value='';cb(null);return}
 const fr=new FileReader();fr.onload=()=>cb({name:f.name,type:f.type,data:String(fr.result).split(',')[1]});fr.readAsDataURL(f)}

if(location.pathname==='/hr-policies'){(async()=>{
 const body=document.getElementById('polBody');let pols=[];
 const modal=document.getElementById('policyModal'),form=document.getElementById('policyForm');
 const val=id=>document.getElementById(id).value.trim();
 const setv=(id,v)=>{document.getElementById(id).value=v==null?'':v};
 const close=()=>{modal.classList.add('hidden');document.getElementById('polErr').textContent=''};
 const open=id=>{const p=id?pols.find(x=>String(x.id)===String(id)):null;
  document.getElementById('polModalTitle').textContent=p?'تعديل سياسة إجازة':'إضافة سياسة إجازة جديدة';
  setv('polId',p?p.id:'');setv('polName',p?p.name:'');setv('polCode',p?p.code:'');setv('polDays',p?(p.days==null?'':p.days):'21');
  setv('polPct',p?(p.pay_pct||''):'100%');setv('polDesc',p?p.desc:'');
  document.getElementById('polActive').checked=p?+p.active!==0:true;
  document.getElementById('polDoc').checked=p?!!+p.doc_required:false;
  document.getElementById('polWeekend').checked=p?!!+p.weekend:true;
  modal.classList.remove('hidden')};
 const draw=()=>{document.getElementById('polCount').textContent=pols.length+' سياسة';setBadge('hr-policies',String(pols.length));
  body.innerHTML=pols.length?pols.map((p,i)=>`<tr class="border-t border-surface-container-high/40 hover:bg-surface-container-low/40 align-top">
<td class="px-space-md py-3"><div class="flex items-center gap-2"><span class="w-6 h-6 rounded-md bg-surface-container text-on-surface-variant flex items-center justify-center font-label-sm text-label-sm">${i+1}</span>
<div class="flex flex-col"><span class="font-label-lg text-label-lg text-primary font-semibold">${HR_E(p.name)}</span><span class="font-label-sm text-label-sm text-outline" dir="ltr">${HR_E(p.code)}</span></div></div></td>
<td class="px-space-md py-3"><span class="font-label-lg text-label-lg text-primary font-bold">${+p.days||0}</span><span class="font-label-sm text-label-sm text-outline"> يوم</span></td>
<td class="px-space-md py-3"><span class="px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm">${HR_E(p.pay_pct||'')}</span></td>
<td class="px-space-md py-3 max-w-xl"><p class="font-body-sm text-body-sm text-on-surface-variant leading-snug">${HR_E(p.desc||'')}</p></td>
<td class="px-space-md py-3"><span class="font-label-sm text-label-sm text-outline whitespace-nowrap">${HR_E(p.ref||'')}</span></td>
<td class="px-space-md py-3">${+p.active!==0?'<span class="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold">مفعلة</span>':'<span class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-bold">موقوفة</span>'}</td>
<td class="px-space-md py-3"><div class="flex items-center gap-1">
<button class="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant" data-edit="${p.id}" title="تعديل"><span class="material-symbols-outlined text-body-lg">edit</span></button>
<button class="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant" data-tog="${p.id}" data-on="${+p.active!==0?1:0}" title="إيقاف/تفعيل"><span class="material-symbols-outlined text-body-lg">${+p.active!==0?'pause_circle':'play_circle'}</span></button>
</div></td></tr>`).join(''):'<tr><td colspan="7" class="px-space-md py-10 text-center text-outline font-body-md">لا توجد سياسات بعد — اضغط «إضافة سياسة».</td></tr>';
  body.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>open(b.dataset.edit));
  body.querySelectorAll('[data-tog]').forEach(b=>b.onclick=async()=>{try{await HR_API('/api/policies/'+b.dataset.tog,'PATCH',{active:b.dataset.on==='1'?0:1});pols=await HR_API('/api/policies');draw()}catch(e){alert(e.message)}})};
 document.getElementById('addPolicy').onclick=()=>open(null);
 document.getElementById('polClose').onclick=close;document.getElementById('polCancel').onclick=close;
 form.onsubmit=async e=>{e.preventDefault();const id=val('polId');
  const b={name:val('polName'),code:val('polCode'),days:+val('polDays')||0,pay_pct:val('polPct')||'100%',desc:val('polDesc'),ref:((pols.find(x=>String(x.id)===String(val('polId')))||{}).ref||''),
   active:document.getElementById('polActive').checked?1:0,doc_required:document.getElementById('polDoc').checked?1:0,weekend:document.getElementById('polWeekend').checked?1:0};
  try{if(id)await HR_API('/api/policies/'+id,'PATCH',b);else await HR_API('/api/policies','POST',b);pols=await HR_API('/api/policies');draw();close()}
  catch(err){document.getElementById('polErr').textContent=err.message}};
 pols=await HR_API('/api/policies');draw();
})()}

function hrLeaveForm(mode,ctx){
 const q=id=>document.getElementById(id);
 let files=null,policies=ctx.policies,employees=ctx.employees||[];
 const typeSel=q('lvType'),empSel=q('lvEmployee');
 const fillTypes=()=>{typeSel.innerHTML=policies.filter(p=>+p.active!==0).map(p=>`<option value="${HR_E(p.code)}">${HR_E(p.name)}${+p.days?(' — '+p.days+' يوم'):''}</option>`).join('')};
 if(mode==='manager'&&empSel){empSel.innerHTML=employees.map(e=>`<option value="${HR_E(e.name)}">${HR_E(e.name)}${e.job?' — '+HR_E(e.job):''}</option>`).join('')}
 const curPol=()=>policies.find(p=>p.code===typeSel.value)||{};
 const refresh=async()=>{const p=curPol();q('lvDays').textContent=AR_D(HR_DAYS(q('lvFrom').value,q('lvTo').value,+p.weekend));
  const fn=q('lvFileName');if(fn&&!files)fn.textContent=+p.doc_required===1?'المستند إلزامي لهذه السياسة':'ارفع المستند (اختياري)';
  const emp=mode==='manager'?(empSel?empSel.value:''):ctx.me;
  try{const b=await HR_API('/api/leave-balance?employee='+encodeURIComponent(emp));const it=(b.items||[]).find(x=>x.code===p.code);
   q('lvBalance').textContent=it?(+p.days>0?('المتبقي من '+p.name+': '+AR_D(it.remaining)):('بدون رصيد — نسبة الأجر '+(p.pay_pct||''))):''}catch(_){q('lvBalance').textContent=''}};
 fillTypes();
 ['lvFrom','lvTo','lvType'].forEach(id=>{const el=q(id);if(el)el.onchange=refresh});
 if(empSel)empSel.onchange=refresh;
 q('lvFile').onchange=()=>{hrReadFile(q('lvFile'),f=>{files=f;q('lvFileName').textContent=f?f.name:'ارفع المستند (اختياري)'})};
 q('lvClose').onclick=()=>q('leaveModal').classList.add('hidden');
 q('lvCancel').onclick=()=>q('leaveModal').classList.add('hidden');
 q('leaveForm').onsubmit=async e=>{e.preventDefault();const errEl=q('lvErr');errEl.textContent='';
  const b={employee:mode==='manager'?(empSel?empSel.value:''):ctx.me,type:typeSel.value,from:q('lvFrom').value,to:q('lvTo').value,note:q('lvNote').value};
  if(+curPol().doc_required===1&&!files){errEl.textContent='«'+(curPol().name||'هذه السياسة')+'» تتطلب رفع مستند قبل إرسال الطلب';return}
  if(files){b.attachment=files.name;b.attachment_type=files.type;b.attachment_data=files.data}
  try{await HR_API('/api/leaves','POST',b);q('leaveModal').classList.add('hidden');ctx.reload()}
  catch(err){errEl.textContent=err.message}};
 return {open:()=>{q('leaveForm').reset();files=null;q('lvFileName').textContent='ارفع المستند (اختياري)';q('lvErr').textContent='';
  const t=new Date().toISOString().slice(0,10);q('lvFrom').value=t;q('lvTo').value=t;fillTypes();if([...typeSel.options].some(o=>o.value==='annual'))typeSel.value='annual';refresh();q('leaveModal').classList.remove('hidden')}};
}

if(location.pathname==='/leaves'){(async()=>{
 let [leaves,policies,employees,me]=await Promise.all([HR_API('/api/leaves'),HR_API('/api/policies'),HR_API('/api/employees').catch(()=>[]),HR_API('/api/me')]);
 let filter='all';
 const body=document.getElementById('leaveBody');
 const reload=async()=>{leaves=await HR_API('/api/leaves');draw()};
 const draw=()=>{
  const pend=leaves.filter(l=>l.status==='pending'),ap=leaves.filter(l=>l.status==='approved'),rj=leaves.filter(l=>l.status==='rejected');
  document.getElementById('kPending').textContent=AR_Q(pend.length);
  document.getElementById('kApproved').textContent=AR_Q(ap.filter(l=>String(l.decided_at||l.created||'').slice(0,7)===HR_MONTH()).length);
  document.getElementById('kRejected').textContent=AR_Q(rj.length);
  document.getElementById('lvPendingBadge').textContent=AR_Q(pend.length)+' بانتظار القرار';
  setBadge('leaves',pend.length?String(pend.length):'');
  const rows=leaves.filter(l=>filter==='all'||l.status===filter).sort((a,b)=>String(b.created||'').localeCompare(String(a.created||'')));
  body.innerHTML=rows.length?rows.map(l=>`<tr class="border-t border-surface-container-high/40 hover:bg-surface-container-low/40">
<td class="px-space-md py-3"><div class="flex items-center gap-2"><div class="w-9 h-9 rounded-full bg-surface-container text-primary flex items-center justify-center font-label-md">${HR_E(String(l.employee||'؟').charAt(0))}</div>
<div class="flex flex-col"><span class="font-label-lg text-label-lg text-primary font-semibold">${HR_E(l.employee)}</span><span class="font-label-sm text-label-sm text-outline">${HR_E((employees.find(e=>e.name===l.employee)||{}).job||'')}</span></div></div></td>
<td class="px-space-md py-3"><span class="font-label-md text-label-md text-on-surface">${HR_E(l.type_name||l.type)}</span></td>
<td class="px-space-md py-3"><span class="font-label-sm text-label-sm text-on-surface-variant" dir="ltr">${HR_E(l.from)} ← ${HR_E(l.to)}</span></td>
<td class="px-space-md py-3 text-center font-label-md text-label-md text-primary">${+l.days||0}</td>
<td class="px-space-md py-3">${l.attachment?`<a class="px-2 py-0.5 rounded bg-surface-container text-on-surface font-label-sm text-label-sm flex items-center gap-1 w-fit" href="/api/leaves/${l.id}/attachment" target="_blank"><span class="material-symbols-outlined text-body-sm">attach_file</span>${HR_E(l.attachment)}</a>`:'<span class="text-outline font-label-sm">—</span>'}</td>
<td class="px-space-md py-3">${HR_PILL(l.status)}</td>
<td class="px-space-md py-3">${l.status==='pending'?`<div class="flex items-center gap-1">
<button class="px-2.5 py-1.5 rounded-lg bg-secondary text-on-secondary font-label-sm text-label-sm flex items-center gap-1" data-ok="${l.id}"><span class="material-symbols-outlined text-body-sm">check</span>قبول</button>
<button class="px-2.5 py-1.5 rounded-lg bg-error-container text-on-error-container font-label-sm text-label-sm flex items-center gap-1" data-no="${l.id}"><span class="material-symbols-outlined text-body-sm">close</span>رفض</button>
<button class="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant" data-view="${l.id}" title="تفاصيل"><span class="material-symbols-outlined text-body-lg">visibility</span></button></div>`:`<button class="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant" data-view="${l.id}" title="تفاصيل"><span class="material-symbols-outlined text-body-lg">visibility</span></button>`}</td></tr>`).join(''):'<tr><td colspan="7" class="px-space-md py-10 text-center text-outline font-body-md">لا توجد طلبات إجازة.</td></tr>';
  body.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.view));
  body.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>decide(+b.dataset.ok,'approved'));
  body.querySelectorAll('[data-no]').forEach(b=>b.onclick=()=>decide(+b.dataset.no,'rejected'));
 };
 const decide=async(id,status,note)=>{try{await HR_API('/api/leaves/'+id,'PATCH',{status,decision_note:note||''});document.getElementById('leaveDetailModal').classList.add('hidden');reload()}catch(e){document.getElementById('dtErr').textContent=e.message;alert(e.message)}};
 const openDetail=id=>{const l=leaves.find(x=>String(x.id)===String(id));if(!l)return;
  document.getElementById('dtTitle').textContent='طلب إجازة — '+l.employee;
  document.getElementById('dtSub').textContent=(l.type_name||l.type)+' • '+(+l.days||0)+' أيام • قُدّم '+(l.created||'');
  document.getElementById('dtFrom').textContent=l.from||'—';document.getElementById('dtTo').textContent=l.to||'—';
  document.getElementById('dtDays').textContent=(+l.days||0)+' أيام';document.getElementById('dtPct').textContent=l.pay_pct||'—';
  document.getElementById('dtNote').textContent=l.note||'—';
  document.getElementById('dtEmployee').textContent=l.employee||'—';
  document.getElementById('dtJob').textContent=(employees.find(e=>e.name===l.employee)||{}).job||'';
  document.getElementById('dtStatus').innerHTML=HR_PILL(l.status);
  document.getElementById('dtDecisionNote').value=l.decision_note||'';
  const ab=document.getElementById('dtAttBox');ab.style.display=l.attachment?'':'none';
  if(l.attachment){document.getElementById('dtAttName').textContent=l.attachment;document.getElementById('dtAttLink').href='/api/leaves/'+l.id+'/attachment'}
  document.getElementById('dtBalance').textContent='—';document.getElementById('dtBalanceNote').textContent='';
  HR_API('/api/leave-balance?employee='+encodeURIComponent(l.employee)).then(b=>{const it=(b.items||[]).find(x=>x.code===l.type);
   if(it){document.getElementById('dtBalance').textContent=it.remaining+' يوم';document.getElementById('dtBalanceNote').textContent=it.days>0?('من أصل '+it.days+' لهذا العام'):'إجازة بدون رصيد'}}).catch(()=>{});
  const canDecide=l.status==='pending';
  document.getElementById('dtActions').style.display=canDecide?'':'none';
  document.getElementById('dtApprove').onclick=()=>decide(+l.id,'approved',document.getElementById('dtDecisionNote').value);
  document.getElementById('dtReject').onclick=()=>decide(+l.id,'rejected',document.getElementById('dtDecisionNote').value);
  document.getElementById('dtErr').textContent='';
  document.getElementById('leaveDetailModal').classList.remove('hidden')};
 document.getElementById('dtClose').onclick=()=>document.getElementById('leaveDetailModal').classList.add('hidden');
 document.querySelectorAll('[data-lfilter]').forEach(b=>b.onclick=()=>{filter=b.dataset.lfilter;
  document.querySelectorAll('[data-lfilter]').forEach(x=>{x.className='px-space-sm py-1.5 rounded-lg font-label-sm text-label-sm '+(x.dataset.lfilter===filter?'bg-surface-container text-on-surface':'text-on-surface-variant')});draw()});
 const lf=hrLeaveForm('manager',{policies,employees,me:me.name,reload});
 document.getElementById('addLeave').onclick=lf.open;
 draw();
})()}

if(location.pathname==='/my-leaves'){(async()=>{
 let [leaves,policies,bal,me]=await Promise.all([HR_API('/api/leaves'),HR_API('/api/policies'),HR_API('/api/leave-balance'),HR_API('/api/me')]);
 const body=document.getElementById('myBody');
 const reload=async()=>{leaves=await HR_API('/api/leaves');bal=await HR_API('/api/leave-balance');draw()};
 const draw=()=>{
  const yr=new Date().getUTCFullYear();
  const annual=(bal.items||[]).find(x=>x.code==='annual')||{remaining:0,days:0};
  const taken=leaves.filter(l=>l.status==='approved'&&String(l.from||'').slice(0,4)===String(yr)).reduce((s,l)=>s+(+l.days||0),0);
  document.getElementById('bAnnual').textContent=AR_D(annual.remaining);
  document.getElementById('bTaken').textContent=AR_D(taken);
  document.getElementById('bPending').textContent=AR_Q(leaves.filter(l=>l.status==='pending').length);
  document.getElementById('myCount').textContent=AR_Q(leaves.length);
  setBadge('my-leaves',leaves.filter(l=>l.status==='pending').length?String(leaves.filter(l=>l.status==='pending').length):'');
  const rows=[...leaves].sort((a,b)=>String(b.created||'').localeCompare(String(a.created||'')));
  body.innerHTML=rows.length?rows.map(l=>`<tr class="border-t border-surface-container-high/40 hover:bg-surface-container-low/40">
<td class="px-space-md py-3 font-label-lg text-label-lg text-primary font-semibold">${HR_E(l.type_name||l.type)}</td>
<td class="px-space-md py-3 font-label-sm text-label-sm text-on-surface-variant" dir="ltr">${HR_E(l.from)} ← ${HR_E(l.to)}</td>
<td class="px-space-md py-3 text-center font-label-md text-label-md text-primary">${+l.days||0}</td>
<td class="px-space-md py-3">${HR_PILL(l.status)}</td>
<td class="px-space-md py-3 font-label-sm text-label-sm text-on-surface-variant">${HR_E(l.decision_note||'—')}</td>
<td class="px-space-md py-3">${l.status==='pending'?`<button class="px-2.5 py-1.5 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm" data-cancel="${l.id}">إلغاء الطلب</button>`:(l.attachment?`<a class="font-label-sm text-secondary" href="/api/leaves/${l.id}/attachment" target="_blank">المرفق</a>`:'')}</td></tr>`).join(''):'<tr><td colspan="6" class="px-space-md py-10 text-center text-outline font-body-md">لا توجد طلبات بعد — اضغط «طلب إجازة».</td></tr>';
  body.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=async()=>{if(!await __cf('إلغاء الطلب؟'))return;try{await HR_API('/api/leaves/'+b.dataset.cancel,'PATCH',{status:'cancelled'});reload()}catch(e){alert(e.message)}});
 };
 const fixed=document.getElementById('lvEmployeeFixed');
 if(fixed)fixed.innerHTML='<span class="w-6 h-6 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-[11px]">'+HR_E(String(me.name||'؟').charAt(0))+'</span>'+HR_E(me.name);
 const lf=hrLeaveForm('employee',{policies,employees:[],me:me.name,reload});
 document.getElementById('newLeave').onclick=lf.open;
 draw();
})()}

// ---- shared helpers for designed pages
const G=async e=>(await (await fetch('/api/'+e)).json());
const EE=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TD=new Date().toISOString().slice(0,10);
const sendJ=(u,m,b)=>fetch(u,{method:m,headers:{'content-type':'application/json'},body:JSON.stringify(b||{})}).then(async r=>{if(!r.ok){alert((await r.json()).error||'خطأ');return false}return true});
function fillRow(tpl,vals){const tr=tpl.cloneNode(true);const w=document.createTreeWalker(tr,NodeFilter.SHOW_TEXT);const ns=[];let n;while(n=w.nextNode()){if(!n.nodeValue.trim())continue;if(n.parentElement.classList.contains('material-symbols-outlined'))continue;ns.push(n)}
 Object.entries(vals).forEach(([i,v])=>{if(ns[i])ns[i].nodeValue=v});return tr}
const SN=['جديد','اختيار عاملة','التعاقد','التأشيرة','السفر','الوصول','التسليم','فترة الضمان','مكتمل'],SK=['new','select','contract','visa','travel','arrival','delivery','warranty','done'];
if(location.pathname==='/rental-contracts'){setTimeout(async()=>{const [rs,ws0]=await Promise.all([G('rentals'),G('workers').catch(()=>[])]);const td=TD,st=r=>r.status==='ended'?'completed':r.status==='late'?'overdue':(r.end&&r.end<td)?'overdue':(r.status==='ending'||(r.end&&r.end<new Date(Date.now()+7*864e5).toISOString().slice(0,10)))?'expiring':'active';
 const c={all:rs.length};rs.forEach(r=>c[st(r)]=(c[st(r)]||0)+1);document.querySelectorAll('.filter-tab').forEach(b=>{b.innerHTML=b.innerHTML.replace(/\(\d+\)/,'('+(c[b.dataset.filter]||0)+')')});const actW=ws0.filter(w=>['rented','housed','available'].includes(w.status));const rentW=ws0.filter(w=>w.status==='rented').length;const occ=actW.length?Math.round(rentW/actW.length*100):0;{const el=document.getElementById('occPct');if(el)el.textContent=occ+'%'}if(window.__bootReady)window.__bootReady()},400)}

if(location.pathname==='/worker-lifecycle'){(async()=>{
 const [hs,ws]=await Promise.all([G('housing'),G('workers')]);const tb=document.querySelector('tbody');const tplT=document.getElementById('lifeRowTpl');if(!tb||!tplT)return;const tpl=tplT.content.firstElementChild.cloneNode(true);tb.innerHTML='';
 hs.forEach(h=>{const w=ws.find(x=>x.name===h.name)||{};
  const tr=fillRow(tpl,{0:h.name,1:'#'+(w.ref||'')+' • '+(h.building||'')+' '+(h.room||''),2:w.nationality||'',3:w.job||'',4:h.entry||'',5:'',6:h.purpose||'',7:String(h.days||0),8:'أيام',9:h.purpose||'',10:(h.name||'؟').charAt(0),11:h.assignee||'مشرف السكن',12:'تسجيل مغادرة'});
  tr.setAttribute('onclick',"");{const av=tr.querySelector('[data-avatar]');if(av)av.textContent=String(h.name||'؟').trim().charAt(0)}tr.dataset.hid=h.id;tr.dataset.wid=w.id||'';tr.querySelectorAll('button').forEach(b=>b.removeAttribute('onclick'));tb.appendChild(tr)});
 tb.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!b.textContent.includes('تسجيل مغادرة'))return;const tr=b.closest('tr');
  if(!await __cf('تأكيد مغادرة العاملة من السكن؟'))return;
  const st=await __pr('الحالة بعد المغادرة (available / rented / transit)؟','available')||'available';
  const w=ws.find(x=>String(x.id)===tr.dataset.wid);await fetch('/api/housing/'+tr.dataset.hid+'/archive',{method:'POST'});if(w)await sendJ('/api/workers/'+w.id,'PATCH',{status:st});await sendJ('/api/movements','POST',{text:'مغادرة '+(w?w.name:'')+' من السكن',source:'سجل الحركات',created:TD});location.reload()},true);
 const sel=document.querySelector('#checkInForm select');if(sel)sel.innerHTML='<option value="">-- حدد العاملة --</option>'+ws.filter(w=>w.status!=='housed'&&w.status!=='rented').map(w=>`<option value="${EE(w.name)}">#${EE(w.ref)} - ${EE(w.name)}</option>`).join('');
 document.addEventListener('submit',async e=>{if(e.target.id!=='checkInForm')return;e.preventDefault();e.stopPropagation();const f=e.target,rs=f.querySelectorAll('select')[1],rm=f.querySelector('input[type=text]');const w=ws.find(x=>x.name===sel.value);if(!w)return alert('يرجى اختيار العاملة');
  const cap=hs.filter(h=>h.room===rm.value).length;if(cap>=4)return alert('الغرفة ممتلئة (السعة 4)');
  await sendJ('/api/housing','POST',{name:w.name,building:'سكن النرجس',room:rm.value,capacity:4,purpose:rs.options[rs.selectedIndex].text,entry:TD,days:0,cost:350,status:'in',source:'سجل الحركات',created:TD});await sendJ('/api/workers/'+w.id,'PATCH',{status:'housed'});await sendJ('/api/movements','POST',{text:'دخول '+w.name+' إلى السكن',source:'سجل الحركات',created:TD});location.reload()},true)})()}
if(location.pathname==='/payroll-management'){(async()=>{
 const [ws,ps,hs]=await Promise.all([G('workers'),G('payments'),G('housing').catch(()=>[])]);const month=TD.slice(0,7);
 const rentName=new Set(hs.filter(h=>/تأجير|إيجار/.test(h.purpose||'')).map(h=>h.name));
 const list=document.getElementById('payList');const tplEl=document.getElementById('payCardTpl');const tplHtml=tplEl?tplEl.innerHTML:'';if(!list||!tplHtml)return;list.innerHTML='';
 const fmtD=v=>String(v||'').slice(0,10);
 const fixCard=(c,w)=>{
  const arr=fmtD(w.arrival||w.contract_start||w.created);
  const months=arr?Math.max(0,Math.floor((Date.now()-new Date(arr+'T00:00:00Z').getTime())/2629800000)):0;
  const dueRaw=+String(w.salary_start||w.contract_start||w.arrival||w.created||'').slice(8,10);
  const dueDay=(dueRaw>=1&&dueRaw<=28)?dueRaw:1;
  const iban=String(w.iban||'').replace(/\s+/g,'');
  const ibanShow=iban?iban.replace(/(.{4})/g,'$1 ').trim():'غير مسجل';
  const todayDay=new Date().getDate();
  const dueBlock=[...c.querySelectorAll('div')].find(el=>/استحقاق الراتب الشهري/.test(el.textContent)&&el.children.length<=3);
  if(dueBlock&&todayDay<=dueDay){dueBlock.querySelectorAll('.text-error').forEach(e=>{e.classList.remove('text-error');e.classList.add('text-tertiary')})}
  const nmq=String(w.name||'').replace(/'/g,'');
  c.querySelectorAll('button[onclick^="openPaymentModal"]').forEach(b=>b.setAttribute('onclick',"openPaymentModal('"+nmq+"','"+String(w.ref||'')+"','"+Number(w.salary||0).toLocaleString('en-US')+"','"+ibanShow+"','"+String(w.bank||'').replace(/'/g,'')+"')"));
  return c};
 const act=ws.filter(w=>w.salary_start||w.status==='rented'||(w.status==='housed'&&rentName.has(w.name)));
 act.sort((a,b)=>(ps.some(p=>p.worker===a.name&&p.month===month)?1:0)-(ps.some(p=>p.worker===b.name&&p.month===month)?1:0));
 act.forEach((w,i)=>{const mine=ps.filter(p=>p.worker===w.name).sort((a,b)=>a.created<b.created?1:-1);const paid=mine.some(p=>p.month===month);const sal=Number(w.salary||0).toLocaleString('en-US');
  const arr=String(w.arrival||w.contract_start||w.created||'').slice(0,10);const months=arr?Math.max(0,Math.floor((Date.now()-new Date(arr+'T00:00:00Z').getTime())/2629800000)):0;const dueRaw=+String(w.salary_start||w.contract_start||w.arrival||w.created||'').slice(8,10);const dueDay=(dueRaw>=1&&dueRaw<=28)?dueRaw:1;const ibanP=String(w.iban||'').replace(/\s+/g,'');const ibanShow=ibanP?ibanP.replace(/(.{4})/g,'$1 ').trim():'غير مسجل';let h=tplHtml.split('{{name}}').join(EE(w.name)).split('{{ref}}').join(EE(w.ref||'—')).split('{{nat}}').join(EE(w.nationality||'—')).split('{{status}}').join(w.status==='rented'?'مؤجرة لعميل':w.status==='housed'?'في السكن الداخلي':'متاحة').split('{{iqama}}').join(EE(w.ref||'—')).split('{{passport}}').join(EE(w.passport_no||'—')).split('{{branch}}').join(EE(w.branch||w.city||'—')).split('{{arrival}}').join(EE(arr||'—')).split('{{months}}').join(months?('مستمر من '+months+' شهراً'):'—').split('{{due}}').join(String(dueDay).padStart(2,'0')).split('{{lateNote}}').join(paid?'تم صرف راتب هذا الشهر':'لم يُصرف راتب هذا الشهر').split('{{iban}}').join(EE(ibanShow)).split('{{ibanRaw}}').join(EE(ibanP)).split('{{bank}}').join(EE(w.bank||'—')).split('{{bankShort}}').join(EE(w.bank||'—')).split('{{net}}').join(sal).split('{{netRaw}}').join(sal).split('{{initial}}').join(EE(String(w.name||'؟').charAt(0))).split('{{uid}}').join(String(i+1));
  const d=document.createElement('div');d.innerHTML=h;const c=d.firstElementChild;fixCard(c,w);c.dataset.wcard='1';c.dataset.wname=String(w.name||'');
  const hist=c.querySelector('[id^=hist-]');const box=hist&&hist.querySelector('[data-slot=hist]');
  if(box){box.innerHTML=mine.length?mine.slice(0,6).map(p=>`<div class="flex items-center justify-between p-space-sm rounded-lg bg-surface-container-low"><div><div class="font-label-md text-label-md text-primary">${EE(p.month)}</div><div class="font-label-sm text-label-sm text-outline">حُوّل بتاريخ: ${EE(p.created)}</div></div><div class="text-left"><span class="font-label-md text-secondary font-bold">${Number(p.amount).toLocaleString('en-US')} ر.س ✓</span></div></div>`).join(''):'<div class="font-label-sm text-outline p-space-sm">لا توجد دفعات مسجلة</div>'}
  list.appendChild(c);if(paid){const bt=c.querySelector('button[onclick^="openPaymentModal"]');if(bt){bt.disabled=true;bt.style.opacity='.5'}}});
 {const pg=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};pg('pgFrom',act.length?1:0);pg('pgTo',act.length);pg('pgTotal',act.length)}
 const psi=document.getElementById('payrollSearch');
 if(psi){psi.oninput=()=>{const qq=psi.value.trim().toLowerCase();list.querySelectorAll('[data-wcard]').forEach(c2=>{c2.style.display=(!qq||c2.innerText.toLowerCase().includes(qq))?'':'none'})}}
 document.addEventListener('submit',async e=>{if(e.target.id!=='transferForm')return;e.preventDefault();e.stopPropagation();
  const nm=document.getElementById('modalWorkerName').innerText,amt=+document.getElementById('transferInputAmount').value;
  if(await sendJ('/api/payments','POST',{worker:nm,ref:document.getElementById('modalWorkerCode').innerText,amount:amt,month,kind:'salary',source:'مسيرات الرواتب',created:TD})){await sendJ('/api/movements','POST',{text:'صرف راتب '+nm+' بمبلغ '+amt+' ر.س',source:'مسيرات الرواتب',created:TD});location.reload()}},true)})()}

(async()=>{try{const me=await currentAccount;if(!me)return;
 const PM={'website-hub':1,'performance':7,'hr-policies':6,'leaves':6,'my-leaves':6,'dashboard':0,'clients':1,'complaints-disputes':1,'recruitment-dashboard':2,'recruitment-workflow':2,'recruitment-import-export':2,'recruitment-reports':7,'rental-dashboard':3,'rental-contracts':3,'payroll-management':3,'payroll-packages':3,'rental-reports':7,'rental-workers':4,'accommodation-dashboard':5,'housing-workers':5,'worker-lifecycle':5,'hr-management':6,'users-permissions':8};
 {const hr=document.querySelector('#sidebar a[data-path="hr-management"]');const ACT=(document.querySelector('#sidebar a[aria-current="page"]')||{}).className;if(hr&&!document.querySelector('#sidebar a[data-path="performance"]')){const c=hr.cloneNode(true);if(location.pathname!=='/performance'){const ot0=document.querySelector('#sidebar a[data-path="users-permissions"]');if(ot0)c.className=ot0.className}c.dataset.path='performance';c.href='/performance';c.querySelector('span:not(.material-symbols-outlined)').textContent='أداء الموظفين';const ic=c.querySelector('.material-symbols-outlined');if(ic)ic.textContent='leaderboard';hr.after(c);if(location.pathname==='/performance'||location.pathname==='/client-file'){const ot=document.querySelector('#sidebar a[data-path="users-permissions"]');if(ot)hr.className=ot.className;if(location.pathname==='/performance'){c.className=ACT;c.setAttribute('aria-current','page')}else{const cl=document.querySelector('#sidebar a[data-path="clients"]');if(cl)cl.className=ACT}}}}
 {const sb=document.querySelector('#sidebar nav'),tpl=sb&&sb.querySelector('a[data-path]');
  if(sb&&tpl&&!sb.querySelector('a[data-path="leaves"],a[data-path="my-leaves"],a[data-path="hr-policies"]')){
   const mk=(path,icon,label)=>{const a=tpl.cloneNode(true);a.dataset.path=path;a.href='/'+path;a.removeAttribute('aria-current');a.className=tpl.className;
    const lb=a.querySelector('span:not(.material-symbols-outlined)');if(lb)lb.textContent=label;const ic=a.querySelector('.material-symbols-outlined');if(ic)ic.textContent=icon;
    a.querySelectorAll('span.rounded-full').forEach(x=>x.remove());return a};
   const grp=document.createElement('div');grp.className='flex flex-col gap-space-xs';
   const cap=document.createElement('span');cap.className='px-space-sm font-label-sm text-label-sm text-outline uppercase tracking-wider';cap.textContent='الموارد البشرية';
   grp.appendChild(cap);grp.appendChild(mk('hr-policies','policy','سياسات الإجازات'));grp.appendChild(mk('leaves','event_available','الإجازات'));grp.appendChild(mk('my-leaves','event_available','إجازاتي'));
   sb.appendChild(grp);
  }}
 document.querySelectorAll('#sidebar a[data-path]').forEach(a=>{if(!a.getAttribute('href')||a.getAttribute('href')==='#')a.href='/'+a.dataset.path});
 try{sbApply()}catch(_){}
 {const STAFF=me.role!=='المدير',hrSide=['المدير','موارد بشرية'].includes(me.role),empSide=STAFF;
  if(hrSide){fetch('/api/policies').then(r=>r.json()).then(a=>setBadge('hr-policies',String(a.length))).catch(()=>{});
   fetch('/api/leaves').then(r=>r.json()).then(a=>{const p=a.filter(l=>l.status==='pending').length;setBadge('leaves',p?String(p):'')}).catch(()=>{})}
  else if(empSide){fetch('/api/leaves').then(r=>r.json()).then(a=>{const p=a.filter(l=>l.status==='pending').length;setBadge('my-leaves',p?String(p):'')}).catch(()=>{})}}
 document.querySelectorAll('#sidebar a[data-path="cv-database"]').forEach(a=>a.style.display='none');
 document.querySelectorAll('#sidebar a[data-path]').forEach(a=>{const m=PM[a.dataset.path];
  if(me.pages){if(a.dataset.path&&a.dataset.path!=='dashboard'&&a.dataset.path!=='my-file'&&a.dataset.path!=='my-leaves'&&!me.pages.includes(a.dataset.path))a.style.display='none'}
  else if(m!==undefined&&!me.perm[m])a.style.display='none'});
 if(me.role==='موظف'&&!me.pages){document.querySelectorAll('#sidebar a[data-path]').forEach(a=>{if(a.dataset.path!=='my-leaves'&&a.dataset.path!=='my-file')a.style.display='none'})}
 if(!me.pages){document.querySelectorAll('#sidebar a[data-path="hr-policies"],#sidebar a[data-path="leaves"]').forEach(a=>{a.style.display=(me.role==='المدير'||me.role==='موارد بشرية')?'':'none'});
 if(me.role==='المدير')document.querySelectorAll('#sidebar a[data-path="my-file"],#sidebar a[data-path="my-leaves"]').forEach(a=>a.style.display='none');
 document.querySelectorAll('#sidebar a[data-path="my-leaves"]').forEach(a=>{a.style.display=(me.role!=='المدير')?'':'none'})}
 document.querySelectorAll('#sidebar nav > div').forEach(g=>{const links=[...g.querySelectorAll('a')].filter(a=>a.style.display!=='none');if(!links.length)g.style.display='none'});
 const esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const jx=(u,m='GET',b)=>fetch(u,{method:m,headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());
 // ===== شريط علوي حي: بيانات المستخدم + الجرس =====
 {let chip=document.querySelector('#topbar .cursor-pointer');
  if(!chip){const av0=document.querySelector('#topbar .w-8.h-8');if(av0)chip=av0.parentElement}
  if(!chip){const kids=[...document.querySelectorAll('#topbar > div')];chip=kids.length?kids[kids.length-1]:null}
  if(chip){let nm=chip.querySelector('.font-label-lg'),rl=chip.querySelector('.font-label-sm');
   if(!nm||!rl){const lv=[...chip.querySelectorAll('div')].filter(d=>!d.children.length&&!/w-8|rounded-full/.test(d.className));if(!nm&&lv[0])nm=lv[0];if(!rl&&lv[1])rl=lv[1]}
   if(nm)nm.textContent=me.name||'';if(rl)rl.textContent=me.role||'';
   const av=chip.querySelector('.w-8.h-8');if(av){if(me.photo){av.outerHTML=`<img src="${me.photo}" class="w-8 h-8 rounded-full object-cover" alt="">`}else av.textContent=(me.name||'؟').trim().charAt(0)}
   chip.onclick=()=>location.href=(me.role==='المدير'?'/profile':'/my-file');chip.title=(me.role==='المدير'?'بروفايلي':'ملفي');chip.style.cursor='pointer'}
  {const bar=document.querySelector('#topbar');
   if(bar&&!document.getElementById('tbLogout')){const lo=document.createElement('button');lo.id='tbLogout';lo.type='button';lo.className='flex items-center gap-1 px-space-sm py-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-error transition-colors font-label-sm text-label-sm';lo.innerHTML='<span class="material-symbols-outlined text-label-lg">logout</span><span>تسجيل الخروج</span>';lo.onclick=async()=>{try{await fetch('/api/logout',{method:'POST'})}catch(_){}location.href='/login'};(bar.lastElementChild||bar).appendChild(lo)}}
  const bell=[...document.querySelectorAll('#topbar button')].find(b=>b.textContent.includes('notifications'));
  if(bell){const dot=bell.querySelector('.bg-error');
   const render=async()=>{try{const n=await jx('/api/notifications');
    if(dot){if(n.unread>0){dot.textContent=n.unread>9?'9+':String(n.unread);dot.className='absolute top-1 right-1.5 min-w-4 h-4 px-0.5 bg-error rounded-full ring-2 ring-surface-container-lowest text-on-error text-[10px] flex items-center justify-center'}else dot.style.display='none'}
    return n}catch(e){return {unread:0,items:[]}}};
   render();setInterval(render,30000);
   bell.onclick=async e=>{e.stopPropagation();
    let p=$('#notifPanel');if(p){p.remove();return}
    const n=await render();
    p=document.createElement('div');p.id='notifPanel';
    p.className='absolute left-0 top-12 w-80 max-h-96 overflow-y-auto bg-surface-container-lowest rounded-xl shadow-xl z-[90] flex flex-col';
    p.innerHTML=`<div class="flex items-center justify-between px-3 py-2 border-b border-surface-container-high/40"><span class="font-label-lg text-label-lg text-primary font-bold">التنبيهات</span><button id="ntAll" class="text-label-sm text-secondary">تحديد الكل كمقروء</button></div>${n.items.length?n.items.map(it=>`<button data-nid="${it.id}" data-nl="${esc(it.link)}" class="ntItem text-right px-3 py-2.5 border-b border-surface-container-high/30 hover:bg-surface-container-low flex gap-2 items-start">${it.read?'':'<span class="w-2 h-2 rounded-full bg-error mt-1.5 shrink-0"></span>'}<span class="${it.read?'text-on-surface-variant':'text-on-surface font-semibold'} text-label-md leading-snug">${esc(it.text.replace(/\s*\[[a-z]+[0-9a-z-]*\]$/i,''))}<span class="block text-label-sm text-outline mt-0.5">${esc(it.created)}</span></span></button>`).join(''):'<p class="p-4 text-center text-outline text-label-md">لا توجد تنبيهات</p>'}`;
    bell.parentElement.appendChild(p);
    p.querySelectorAll('.ntItem').forEach(b2=>b2.onclick=async()=>{await jx('/api/notifications','POST',{ids:[+b2.dataset.nid]});if(b2.dataset.nl)location.href=b2.dataset.nl;else{p.remove();render()}});
    const all=p.querySelector('#ntAll');if(all)all.onclick=async()=>{await jx('/api/notifications','POST',{all:1});p.remove();render()};
    setTimeout(()=>document.addEventListener('click',function h(ev){if(!p.contains(ev.target)&&ev.target!==bell){p.remove();document.removeEventListener('click',h)}}),50)}}
 }
 // ===== الشاشة الرئيسية الشخصية: مهامي وإنجازاتي =====
 if(location.pathname==='/dashboard'||location.pathname==='/'){
  try{const ms=await jx('/api/my-summary');
   const inner=document.querySelector('#shell main > div');
   if(inner&&inner.children[0]){
    const t=ms.tasks,a=ms.ach;
    const html=`<div class="px-margin pt-space-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter">
     <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md"><div class="flex items-center gap-2 mb-3"><span class="material-symbols-outlined text-secondary">task_alt</span><span class="font-headline-sm text-headline-sm text-primary font-bold">مهامي</span></div>
      ${t.length?t.map(x=>`<a href="${x.link}" class="flex items-center gap-2 py-2 border-b border-surface-container-high/30 hover:bg-surface-container-low/50 rounded-lg px-1"><span class="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-label-sm shrink-0">${esc(x.kind)}</span><span class="flex-1 text-label-md text-on-surface">${esc(x.label)}</span><span class="text-label-sm text-outline">${esc(x.sub)}</span></a>`).join(''):'<p class="text-outline text-label-md py-3 text-center">لا توجد مهام حالياً — الطلبات اللي تتسند لك هتظهر هنا فوراً</p>'}</div>
     <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md"><div class="flex items-center gap-2 mb-3"><span class="material-symbols-outlined text-secondary">emoji_events</span><span class="font-headline-sm text-headline-sm text-primary font-bold">إنجازاتي هذا الشهر</span></div>
      <div class="grid grid-cols-2 md:grid-cols-5 gap-2">${[['طلبات',a.orders],['عقود إيجار',a.rentals],['عملاء',a.clients],['شكاوى حُلّت',a.complaints],['نقاط',a.points]].map(([l,v])=>`<div class="flex flex-col items-center p-3 rounded-lg bg-surface-container-low"><span class="font-headline-lg text-headline-lg text-primary font-bold">${v}</span><span class="text-label-sm text-outline">${l}</span></div>`).join('')}</div>
      <p class="text-label-sm text-outline mt-2">النقاط = طلب/عقد ×٣ + عميل ×١ + شكوى محلولة ×٢ — وتدخل في تقييم البونص الشهري.</p></div></div>`;
    {const h=[...document.querySelectorAll('main h1')].find(x=>/صباح|مساء/.test(x.textContent));let c=h;while(c&&c.parentElement&&c.offsetHeight<150)c=c.parentElement;(c||inner.children[0]).insertAdjacentHTML('afterend',html)}}}catch(e){}}
 const nm=document.querySelector('#topbar .text-left');if(nm){nm.children[0].textContent=me.name;nm.children[1].textContent=me.role;const av=nm.nextElementSibling;if(av&&!me.photo)av.textContent=me.name.charAt(0);
  nm.querySelectorAll('button').forEach(b=>{if(b.textContent.trim()==='خروج')b.remove()})}
}catch(e){window.__appErr=(e&&e.message)||String(e)}})();

// ---- final cleanup pass
function setT(oldv,newv,root=document){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const hits=[];while(n=w.nextNode())if(n.nodeValue.trim()===oldv)hits.push(n);hits.forEach(x=>x.nodeValue=x.nodeValue.replace(oldv,newv));return hits.length}
document.querySelectorAll('#sidebar a[data-path="system-settings"]').forEach(x=>x.style.display='none');
if(location.pathname==='/payroll-management'){setTimeout(async()=>{
 const [ws,ps]=await Promise.all([G('workers'),G('payments')]);const month=TD.slice(0,7),day=+TD.slice(8);
 const act=ws.filter(w=>['rented','housed','available'].includes(w.status));const paidSet=new Set(ps.filter(p=>p.month===month).map(p=>p.worker));
 const sum=a=>a.reduce((x,w)=>x+(+w.salary||0),0);const paidW=act.filter(w=>paidSet.has(w.name)),unp=act.filter(w=>!paidSet.has(w.name));
 const f=n=>Number(n).toLocaleString('en-US');
 const setI=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};setI('kpiTotal',f(sum(act)));setI('kpiTotalCount',act.length);setI('kpiPaid',f(sum(paidW)));const pctPaid=act.length?Math.round(paidW.length/act.length*100):0;setI('kpiPaidPct',pctPaid+'%');{const bb=document.getElementById('kpiPaidBar');if(bb)bb.style.width=pctPaid+'%'}
 const dueOf=w=>{const d=+String(w.salary_start||w.contract_start||w.arrival||w.created||'').slice(8,10);return (d>=1&&d<=28)?d:1};
 const late=unp.filter(w=>day>dueOf(w));setI('kpiLate',f(sum(late)));setI('kpiLateCount',late.length);setI('kpiDue',f(0));setI('kpiDueCount','0');
 const dueToday=unp.filter(w=>day===dueOf(w));
 const cnt={'الكل':act.length,'غير محولة':unp.length,'مستحقة اليوم':dueToday.length,'متأخرة':late.length,'تم التحويل':paidW.length,'موقوفة / نزاع':ws.filter(w=>w.status==='transit').length};
 document.querySelectorAll('#filterTabs .tab-btn').forEach(b=>{const k=b.firstChild&&b.childNodes[0].textContent.trim()||'';const key=Object.keys(cnt).find(x=>b.textContent.includes(x));const sp=b.querySelector('span:last-child');if(sp&&key)sp.textContent=cnt[key];
  b.addEventListener('click',()=>{const cards=[...document.querySelectorAll('[id^=hist-]')].map(h=>{let c=h;while(c.parentElement&&c.parentElement.querySelectorAll('[id^=hist-]').length<2)c=c.parentElement;return c});
   cards.forEach(c=>{const nm=c.querySelector('button[onclick^="openPaymentModal"]');const name=nm?nm.getAttribute('onclick').split("'")[1]:'';const paid=paidSet.has(name);let show=true;const wobj=ws.find(x=>x.name===name)||{};if(key==='غير محولة')show=!paid;if(key==='متأخرة')show=!paid&&day>dueOf(wobj);if(key==='تم التحويل')show=paid;if(key==='مستحقة اليوم')show=!paid;if(key==='موقوفة / نزاع')show=false;c.style.display=show?'':'none'})})});if(window.__bootReady)window.__bootReady()},600)}





if(location.pathname==='/worker-lifecycle'){setTimeout(async()=>{const h=await G('housing');const av=h.filter(x=>(x.purpose||'').includes('متاحة')).length;
 {const S=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};S('kpiRes',h.length);S('kpiAvail',av);S('kpiTransit','0');S('kpiTransfer','0');const rooms=new Set(h.map(x=>x.room).filter(Boolean)).size;const cap2=rooms?rooms*4:0;const capPct=cap2?Math.round(h.length/cap2*100):0;S('capPct',capPct+'%');{const cb=document.getElementById('capBar');if(cb)cb.style.width=capPct+'%'}const dd=h.map(x=>+x.days||0);S('avgDays',dd.length?(dd.reduce((a2,b2)=>a2+b2,0)/dd.length).toFixed(1):'0')}
 document.querySelectorAll('button').forEach(b=>{if(/\(\d+\)/.test(b.textContent)){const t=b.textContent;const n=t.includes('الكل')?h.length:t.includes('متاح')?av:0;b.textContent=t.replace(/\(\d+\)/,'('+n+')')}});
 const tb=document.querySelector('tbody');document.querySelectorAll('button').forEach(b=>{const t=b.textContent;if(!/\(\d+\)/.test(t))return;b.addEventListener('click',()=>{tb.querySelectorAll('tr').forEach(r=>{r.style.display=t.includes('الكل')||(t.includes('متاح')&&r.textContent.includes('متاحة'))?'':'none'})})});if(window.__bootReady)window.__bootReady()},700)}
if(!window.PAGE)return;
const P=window.PAGE,root=$('#app-root');if(P.special==='site'){siteView();return}
const tone={secondary:['bg-secondary-container/40','text-secondary'],primary:['bg-surface-container','text-primary'],tertiary:['bg-tertiary-fixed','text-on-tertiary-container'],error:['bg-error-container','text-error'],neutral:['bg-surface-container','text-on-surface']};
const bdot={secondary:'bg-secondary',primary:'bg-surface-tint',tertiary:'bg-on-tertiary-container',error:'bg-error',neutral:'bg-outline'};
const bdg=t=>`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high/60 text-on-surface font-label-sm text-label-sm`;
const dot=t=>`<span class="w-1.5 h-1.5 rounded-full ${bdot[t]||bdot.neutral}"></span>`;
const esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ava=(name,photo,sz=7)=>photo?`<img src="${photo}" class="w-${sz} h-${sz} rounded-full object-cover inline-block align-middle" alt="">`:`<span class="w-${sz} h-${sz} rounded-full bg-primary-container text-on-primary inline-flex items-center justify-center font-label-sm align-middle">${esc(String(name||'؟').charAt(0))}</span>`;
const fmt=n=>Number(n).toLocaleString('en-US');const TODAY=new Date().toISOString().slice(0,10);
let rows=[],status='all',q=new URLSearchParams(location.search).get('q')||'',from='',to='',ctag='all',cmaps=null,kfilter=null,svcflt='';
const daysTo=d=>{if(!d)return null;const t=new Date(String(d).slice(0,10)+'T00:00:00Z');if(isNaN(t.getTime()))return null;return Math.round((t.getTime()-Date.now())/864e5)};
const api=(u,m='GET',b)=>fetch(u,{method:m,headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());
async function load(){if(!window.__staff){try{const st=await api('/api/staff');window.__staff=Object.fromEntries(st.map(x=>[x.name,x.photo]))}catch(e){window.__staff={}}}rows=await api('/api/'+P.entity);if(!Array.isArray(rows))rows=[];rows.forEach(r=>{if(r.price!=null&&r.cost!=null)r.profit=r.price-r.cost});
 if(P.slug==='clients'){try{const[o,rr,cc]=await Promise.all([api('/api/orders'),api('/api/rentals'),api('/api/complaints')]);cmaps={rec:new Set(o.map(x=>x.client)),rent:new Set(rr.map(x=>x.client)),cmp:new Set(cc.filter(x=>x.status!=='closed').map(x=>x.client))}}catch(e){}}
 draw()}
function match(r,f){for(const k in f){const v=f[k];
 if(k==='expiring'){if(!(r.passport_exp&&r.passport_exp<new Date(Date.now()+182*864e5).toISOString().slice(0,10)))return false}
 else if(k==='nopdf'){if(r.has_pdf)return false}else if(k==='haspdf'){if(!r.has_pdf)return false}
 else if(k==='contract90'){const d=daysTo(r.contract_end);if(d==null||d>90)return false}
 else if(k==='contract14'){const d=daysTo(r.contract_end);if(d==null||d>14)return false}
 else if(k==='warranty'){const d=daysTo(r.warranty_end);if(d==null||d<0||d>30)return false}
 else if(k==='stages'){if(!v.split(',').includes(r.stage))return false}
 else if(r[k]!=v)return false}return true}
function kpi(k,i){const l=rows.filter(r=>match(r,k.f||{}));const v=k.sumKey?l.reduce((a,r)=>a+(+r[k.sumKey]||0),0):k.profit?l.reduce((a,r)=>a+((+r.price||0)-(+r.cost||0)),0):l.length;const t=tone[k.t]||tone.primary;const on=!!kfilter&&JSON.stringify(kfilter)===JSON.stringify(k.f||{});
 return `<button type="button" data-kf="${i}" title="اضغط للتصفية" class="text-right w-full flex flex-col p-space-md rounded-xl ${k.t==='error'?'bg-error-container/30':'bg-surface-container-lowest'} shadow-sm ${on?'ring-2 ring-primary':''} hover:shadow-md transition-shadow cursor-pointer"><div class="flex items-center justify-between mb-2"><span class="font-label-md text-label-md ${k.t==='error'?'text-error':k.t==='secondary'?'text-secondary':k.t==='tertiary'?'text-on-tertiary-container':'text-outline'} font-semibold">${esc(k.l)}</span><div class="w-8 h-8 rounded-lg ${t[0]} flex items-center justify-center ${t[1]}"><span class="material-symbols-outlined text-body-md">${k.i}</span></div></div><span class="font-headline-xl text-headline-xl ${t[1]} font-bold">${fmt(v)}</span></button>`}
function cell(r,c){const v=r[c.key];
 if(c.type==='badge'){const m=c.map[v]||[v,'neutral'];return `<span class="${bdg(m[1])}">${dot(m[1])}${esc(m[0])}</span>`}
 if(c.type==='stage')return `<select data-stage="${r.id}" data-k="${c.key}" class="px-2 py-1 rounded-lg bg-surface-container-low text-label-md">${Object.entries(c.map).map(([k,m])=>`<option value="${k}" ${k===v?'selected':''}>${m[0]}</option>`).join('')}</select>`;
 if(c.type==='contract'){const d=daysTo(v);if(!v)return '<span class="text-outline">—</span>';const cl=d==null?'':d<0?'text-error':d<=14?'text-error font-bold':d<=90?'text-on-tertiary-container font-semibold':'text-on-surface';const tag=d==null?'':d<0?'منتهي':d<=14?'باقي '+d+' يوم ⚠':d<=90?'باقي '+d+' يوم':'';return `<div class="${cl}">${esc(v)}</div>${tag?`<div class="text-label-sm ${cl}">${tag}</div>`:''}`}
 if(c.type==='money')return `<span class="font-semibold text-primary">${fmt(v||0)} ر.س</span>`;
 if(c.type==='bool')return v?'<span class="material-symbols-outlined text-secondary text-body-lg">check_circle</span>':'<span class="material-symbols-outlined text-error text-body-lg">cancel</span>';
 if(c.type==='progress')return `<div class="flex items-center gap-2"><div class="h-1.5 w-20 rounded-full bg-surface-container"><div class="h-1.5 rounded-full bg-secondary" style="width:${v}%"></div></div><span class="text-label-sm">${v}%</span></div>`;
 if(c.key==='passport_exp'&&v<new Date(Date.now()+182*864e5).toISOString().slice(0,10))return `<span class="text-error font-semibold">⚠ ${esc(v)}</span>`;
 if(c.key==='assignee'&&v)return `<span class="inline-flex items-center gap-1">${ava(v,(window.__staff||{})[v]||'')}${esc(v)}</span>`;
 if(P.entity==='users'&&c.key==='name')return `<span class="inline-flex items-center gap-1">${ava(v,r.photo||'')}${esc(v)}</span>`;
 return (P.slug==='clients'&&c.key==='name')?`<a class="text-secondary font-semibold underline" href="/client-file?id=${r.id}">${esc(v)}</a>`:esc(v)}
const filtered=()=>rows.filter(r=>{if(kfilter&&!match(r,kfilter))return false;if(svcflt&&String(r.service||'').trim()!==svcflt)return false;if(status!=='all'&&r[P.statusKey]!=status)return false;if(q&&!JSON.stringify(Object.values(r)).includes(q))return false;if(P.period){const d=r.created||'';if(from&&d<from)return false;if(to&&d>to)return false}
 if(P.slug==='clients'&&cmaps&&ctag!=='all'){const n=r.name;if(ctag==='rec'&&!cmaps.rec.has(n))return false;if(ctag==='rent'&&!cmaps.rent.has(n))return false;if(ctag==='cmp'&&!cmaps.cmp.has(n))return false;if(ctag==='none'&&(cmaps.rec.has(n)||cmaps.rent.has(n)||r.status==='subscriber'))return false}return true});
function fld([k,l,t]){if(P.slug==='complaints-disputes'&&k==='client')return `<label class="flex flex-col gap-1 text-label-md text-on-surface-variant">العميل (إلزامي — من العملاء المسجلين)<select name="client" id="cmpClientSel" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"><option value="">— اختاري العميل —</option><option value="__new__">+ عميل جديد</option></select></label><div id="cmpNewBox" class="hidden flex flex-col gap-space-sm rounded-lg border border-outline-variant/40 p-space-sm"><label class="flex flex-col gap-1 text-label-md text-on-surface-variant">اسم العميل الجديد<input name="new_client_name" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label><label class="flex flex-col gap-1 text-label-md text-on-surface-variant">جوال العميل الجديد<input name="new_client_phone" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label></div>`;
const opt=t.endsWith('?');if(opt)t=t.slice(0,-1);if(t.startsWith('select:')){const o=t.slice(7).split(',');const mp=(P.maps&&P.maps[k])||{};return `<label class="flex flex-col gap-1 text-label-md text-on-surface-variant">${l}<select name="${k}" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface">${o.map(x=>`<option value="${x}">${mp[x]?mp[x][0]:x}</option>`).join('')}</select></label>`}
 return `<label class="flex flex-col gap-1 text-label-md text-on-surface-variant">${l}<input name="${k}" type="${t}" ${opt?'':'required'} class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>`}
function workerForm(){
 const B='px-space-md py-3 rounded-xl font-label-lg text-label-lg flex items-center justify-center gap-2 transition-all shadow-sm';
 const F=(l,n,t,extra)=>`<label class="flex flex-col gap-1 text-label-md text-on-surface-variant">${l}<input name="${n}" type="${t||'text'}" ${extra||''} class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary/30"></label>`;
 return `<div class="grid grid-cols-2 gap-space-sm">
  <button type="button" data-wsvc="تأجير" class="wsvc ${B} bg-primary-container text-on-primary"><span class="material-symbols-outlined text-body-lg">key</span>تأجير</button>
  <button type="button" data-wsvc="استقدام" class="wsvc ${B} bg-surface-container text-on-surface"><span class="material-symbols-outlined text-body-lg">flight_land</span>استقدام</button>
 </div>
 <input type="hidden" name="service" id="wsvc" value="تأجير">
 <p id="wsvcHint" class="text-label-sm text-label-sm text-outline leading-snug">تأجير: كفالة الشركة، تُسكن تلقائياً وتظهر في عقود التأجير ومسيرات الرواتب.</p>
 <div class="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
  ${F('الاسم الكامل','name','text','required')}
  ${F('الجنسية','nationality','text','required')}
  ${F('المهنة','job','text','required')}
  ${F('العمر','age','number','required')}
  ${F('رقم الجواز','passport_no')}
  ${F('انتهاء الجواز','passport_exp','date')}
  ${F('تاريخ إصدار الجواز','passport_issue','date')}
  ${F('مكان إصدار الجواز','passport_place')}
  ${F('رقم العقد','contract_no')}
  ${F('بداية العقد','contract_start','date')}
  ${F('انتهاء العقد (يُحسب سنتين تلقائياً لو فاضي)','contract_end','date')}
  <label data-svc="تأجير" class="flex flex-col gap-1 text-label-md text-on-surface-variant">الراتب الشهري (ر.س)<input name="salary" type="number" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
  <label data-svc="تأجير" class="flex flex-col gap-1 text-label-md text-on-surface-variant">رقم الآيبان (IBAN)<input name="iban" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface text-right"></label>
  <label data-svc="استقدام" class="flex flex-col gap-1 text-label-md text-on-surface-variant">سعر الاستقدام (ر.س)<input name="price" type="number" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
  <label data-svc="استقدام" class="flex flex-col gap-1 text-label-md text-on-surface-variant">نهاية الضمان<input name="warranty_end" type="date" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
  <label data-svc="استقدام" class="flex flex-col gap-1 text-label-md text-on-surface-variant">المكتب الخارجي<input name="office" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
 </div>`;
}
function draw(){const list=filtered(),sts=Object.entries(P.statuses||{}),act=P.actions||[];
 root.innerHTML=`<div class="relative px-margin py-space-lg flex flex-col gap-space-lg bg-surface-container-low overflow-hidden"><div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-space-md"><div class="flex flex-col gap-1"><div class="flex items-center gap-space-xs text-secondary font-label-md text-label-md"><span class="material-symbols-outlined text-body-md" style="font-variation-settings:'FILL' 1;">${P.icon}</span><span>${esc(P.kicker)}</span></div><h1 class="font-headline-xl text-headline-xl text-primary font-bold tracking-tight">${esc(P.title)}</h1><p class="font-body-md text-body-md text-on-surface-variant max-w-2xl">${esc(P.sub)}</p></div><div class="flex items-center gap-space-sm">${act.includes('export')?`<button id="btnExport" class="flex items-center gap-space-xs px-space-md py-2.5 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container-high shadow-sm font-label-lg text-label-lg"><span class="material-symbols-outlined text-body-lg">download</span><span>تصدير إكسل</span></button>`:''}${act.includes('add')?`<button id="btnAdd" class="flex items-center gap-space-xs px-space-lg py-2.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary shadow-md font-label-lg text-label-lg"><span class="material-symbols-outlined text-body-lg text-secondary-container">add_circle</span><span>+ إضافة جديد</span></button>`:''}</div></div>${P.kpis.length?`<div class="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-gutter">${P.kpis.map((k,i)=>kpi(k,i)).join('')}</div>`:''}</div>
 ${P.special==='cfile'?'<div id="cfBox" class="px-margin py-space-lg"></div>':P.special==='perf'?'<div id="perfBox" class="px-margin py-space-lg"></div>':P.special==='wf'?'<div id="wfBox" class="px-margin py-space-lg"></div>':P.special==='io'?ioView():`<div class="px-margin py-space-lg flex flex-col lg:flex-row lg:items-center justify-between gap-space-md"><div class="flex flex-wrap items-center gap-space-xs">${sts.length?`<button data-st="all" class="stbtn px-space-md py-1.5 rounded-lg text-label-md font-label-md ${status==='all'?'bg-primary-container text-on-primary':'bg-surface-container-low text-on-surface'}">الكل (${rows.length})</button>`+sts.map(([k,v])=>`<button data-st="${k}" class="stbtn px-space-md py-1.5 rounded-lg text-label-md font-label-md ${status===k?'bg-primary-container text-on-primary':'bg-surface-container-low text-on-surface'}">${v[0]} (${rows.filter(r=>r[P.statusKey]==k).length})</button>`).join(''):''}${P.slug==='rental-workers'?'<span class="w-px h-6 bg-surface-container-high mx-1"></span>'+['','تأجير','استقدام'].map(v=>`<button data-svcflt="${v}" class="svcbtn px-space-md py-1.5 rounded-lg text-label-md font-label-md ${svcflt===v?'bg-primary-container text-on-primary':'bg-surface-container-low text-on-surface'}">${v||'كل الأنواع'}</button>`).join(''):''}${P.slug==='clients'&&cmaps?[['rec','عملاء استقدام'],['rent','عملاء تأجير'],['cmp','عندهم شكاوى'],['none','استفسار فقط']].map(([k,l])=>{const n=k==='none'?rows.filter(r=>!cmaps.rec.has(r.name)&&!cmaps.rent.has(r.name)&&r.status!=='subscriber').length:rows.filter(r=>cmaps[k].has(r.name)).length;return `<button data-ct="${k}" class="px-space-md py-1.5 rounded-lg text-label-md font-label-md ${ctag===k?'bg-secondary-container text-on-secondary-container':'bg-surface-container-low text-on-surface'}">${l} (${n})</button>`}).join(''):''}</div><div class="flex flex-wrap items-center gap-space-sm flex-1 lg:max-w-2xl"><div class="relative flex-1 min-w-[200px]"><span class="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline text-body-lg pointer-events-none">search</span><input id="q" value="${esc(q)}" class="w-full pr-10 pl-3 py-2 bg-surface-container-low rounded-lg text-body-sm font-body-sm focus:outline-none shadow-inner" placeholder="${esc(P.search)}"></div>${P.period?`<input id="from" type="date" value="${from}" class="px-3 py-2 bg-surface-container-low rounded-lg text-body-sm"><input id="to" type="date" value="${to}" class="px-3 py-2 bg-surface-container-low rounded-lg text-body-sm">`:''}</div></div>
 ${kfilter?'<div class="px-margin pt-space-md"><button id="kfClear" type="button" class="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-label-md">تصفية مفعّلة — عرض كل السجلات ✕</button></div>':''}<div class="px-margin pb-space-2xl"><div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-right border-collapse min-w-[900px]"><thead><tr class="bg-surface-container-low text-outline font-label-md text-label-md h-12">${P.columns.map(c=>`<th class="px-space-md">${c.label}</th>`).join('')}${act.includes('archive')?'<th class="px-space-md text-center">الإجراءات</th>':''}</tr></thead><tbody class="font-body-md text-body-md">${list.length?list.map(r=>`<tr class="hover:bg-surface-container-low/60 h-14 border-b border-surface-container-high/40">${P.columns.map(c=>`<td class="px-space-md">${cell(r,c)}</td>`).join('')}${act.includes('archive')?`<td class="px-space-md text-center"><button data-arch="${r.id}" class="px-2 py-1 rounded-lg text-label-sm hover:bg-surface-container text-on-surface-variant flex items-center gap-1 mx-auto"><span class="material-symbols-outlined text-body-md">archive</span>أرشفة</button></td>`:''}</tr>`).join(''):'<tr><td colspan="20" class="p-8 text-center text-outline">لا توجد سجلات مطابقة</td></tr>'}</tbody></table></div><div class="px-space-md py-3 border-t border-surface-container-high/40 text-label-sm text-outline">إظهار ${list.length} من ${rows.length} سجل · الأحدث أولاً</div></div></div>${P.roles?'<div id="rolesBox" class="px-margin pb-space-2xl"></div>':''}`}
 <div id="modal" class="hidden fixed inset-0 bg-black/40 z-[70] flex items-center justify-center p-4"><form id="form" class="bg-surface-container-lowest rounded-xl shadow-xl w-full ${P.slug==='rental-workers'?'max-w-4xl':'max-w-lg'} p-space-lg flex flex-col gap-space-md max-h-[92vh] overflow-y-auto"><h2 class="font-headline-sm text-headline-sm text-primary">${P.slug==='rental-workers'?'إضافة عاملة جديدة':'إضافة سجل جديد'}</h2>${P.slug==='rental-workers'?workerForm():(P.form||[]).filter(f=>!(P.slug==='clients'&&f[0]==='assignee')).map(fld).join('')}<div id="err" class="text-error text-label-md"></div><div class="flex gap-space-sm justify-end"><button type="button" id="cancel" class="px-space-md py-2 rounded-lg bg-surface-container">إلغاء</button><button class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary">حفظ</button></div></form></div>`;
 bind(list);if(P.roles)rolesView();if(P.special==='perf')perfView();if(P.special==='cfile')cfileView();if(P.special==='wf')wfView();if(P.slug==='users-permissions')usersExtra(list);if(P.slug==='rental-workers')workersExtra(list)}

async function perfView(){const box=$('#perfBox');const h0=root.firstElementChild;const sp0=h0.querySelector('p');if(sp0)sp0.textContent='الإنتاجية اليومية الآلية والتقييم الشهري وتقرير أداء الموظفين.';h0.querySelectorAll('#btnAdd').forEach(x=>x.style.display='none');h0.querySelectorAll('.grid').forEach(x=>x.style.display='none');const month=window.__pm||TODAY.slice(0,7);const rows=await api('/api/performance?month='+month);
 box.innerHTML=`<div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden"><div class="flex flex-wrap items-center justify-between gap-2 px-space-md py-3"><div class="font-headline-sm text-headline-sm text-primary">تقييم الأداء الشهري = الإنتاجية الآلية (60%) + تقييم المدير (40%)</div><div class="flex gap-2 items-center"><input id="pm" type="month" value="${month}" class="px-3 py-1.5 bg-surface-container-low rounded-lg"><button id="pmx" class="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary">تصدير Excel</button></div></div><div class="overflow-x-auto"><table class="w-full text-right min-w-[800px]"><thead><tr class="bg-surface-container-low text-outline font-label-md h-12"><th class="px-space-md">الموظف</th><th>طلبات</th><th>عقود إيجار</th><th>عملاء</th><th>شكاوى حُلّت</th><th>نقاط اليوم (آلي)</th><th>نقاط الشهر</th><th>الإنتاجية %</th><th>تقييم المدير (1-5)</th><th>التقييم النهائي</th></tr></thead><tbody>${rows.map((r,i)=>`<tr class="border-b border-surface-container-high/40 h-12"><td class="px-space-md font-semibold">${esc(r.employee)}<div class="text-outline font-label-sm">${esc(r.job)}</div></td><td>${r.orders}</td><td>${r.rentals}</td><td>${r.clients}</td><td>${r.complaints}</td><td>${r.today_points}</td><td>${r.month_points}</td><td>${r.productivity}%</td><td><select data-emp="${esc(r.employee)}" data-ev="${r.eval_id||''}" class="px-2 py-1 bg-surface-container-low rounded"><option value="">-</option>${[1,2,3,4,5].map(n=>`<option ${r.rating===n?'selected':''}>${n}</option>`).join('')}</select></td><td class="font-bold text-primary">${r.final==null?'بانتظار التقييم':r.final+'%'}</td></tr>`).join('')}</tbody></table></div></div>`;
 $('#pm').onchange=e=>{window.__pm=e.target.value;perfView()};
 $('#pmx').onclick=()=>{const csv='\ufeff'+['الموظف,طلبات,عقود,عملاء,نقاط اليوم,نقاط الشهر,الإنتاجية,التقييم,النهائي',...rows.map(r=>[r.employee,r.orders,r.rentals,r.clients,r.today_points,r.month_points,r.productivity,r.rating??'',r.final??''].join(','))].join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='performance-'+month+'.csv';a.click()};
 box.querySelectorAll('select[data-emp]').forEach(sel=>sel.onchange=async()=>{const b={employee:sel.dataset.emp,month,rating:+sel.value,by:'المدير',created:TODAY};if(sel.dataset.ev)await api('/api/evaluations/'+sel.dataset.ev,'PATCH',b);else await api('/api/evaluations','POST',b);perfView()})}

async function cfileView(){const id=+new URLSearchParams(location.search).get('id');const h0=root.firstElementChild;const sp=h0.querySelector('p');if(sp)sp.textContent='بيانات العميل وطلباته وعقوده ومدفوعاته وشكاواه وملاحظاته ومرفقاته.';h0.querySelectorAll('#btnAdd,#btnExport').forEach(x=>x.style.display='none');h0.querySelectorAll('.grid').forEach(x=>x.style.display='none');
 const [cl,os,rs,cs,ns,ats,ps]=await Promise.all(['clients','orders','rentals','complaints','notes','attachments','payments'].map(e=>api('/api/'+e).then(x=>Array.isArray(x)?x:[]).catch(()=>[])));
 const me=await api('/api/me').catch(()=>({}));
 const c=cl.find(x=>x.id===id);const box=$('#cfBox');if(!c){box.textContent='العميل غير موجود';return}
 const mo=os.filter(x=>x.client===c.name),mr=rs.filter(x=>x.client===c.name),mc=cs.filter(x=>x.client===c.name),mn=ns.filter(x=>x.client_id===id),ma=ats.filter(x=>x.client_id===id);
 const paid=mr.filter(x=>x.paid).reduce((a,x)=>a+(+x.price||0),0),due=mr.filter(x=>!x.paid).reduce((a,x)=>a+(+x.price||0),0);
 const sec=(t,b)=>`<div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-2"><h3 class="font-headline-sm text-headline-sm text-primary">${t}</h3>${b||'<span class="text-outline">لا يوجد</span>'}</div>`;
 const li=a=>a.map(x=>`<div class="flex justify-between bg-surface-container-low rounded-lg px-3 py-2 font-label-md">${x}</div>`).join('');
 const TPLS=[['تأكيد استلام الطلب','هلا وغلا {n} 🌹 استلمنا طلبك رقم {no} في الحصان، وبنطمنك أول بأول بكل جديد.'],['تحديث مرحلة الطلب','هلا {n}، نحب نطمنك على طلبك رقم {no}: الحين وصل مرحلة «{st}». وأي سؤال تبينه أنا حاضرة.'],['تذكير بسداد دفعة','هلا وغلا {n} 🌹 نذكّرك بلطف بالدفعة المستحقة على العقد رقم {no}. وإذا سبق وسددتيها تجاهلي الرسالة، وتسلمين.'],['وصول العاملة','مبروك {n} 🎉 العاملة {w} وصلت! قولي لنا وش الوقت اللي يناسبك للاستلام ونرتبه لك على طول.']];
 const r0=mr[0]||{};
 const d30c=new Date(Date.now()+30*864e5).toISOString().slice(0,10);
 if(mr.length&&(r0.status==='ended'||(r0.end&&r0.end<=d30c)))TPLS.push(
  ['اقتراح تجديد أو تأجير تاني','هلا {n} 🌹 عقد التأجير رقم {rno} '+(r0.status==='ended'?'انتهى':'بينتهي في {rend}')+'. تبين نجدد لك العقد ولا نرشح لك عاملة ثانية؟ عندنا عاملات جاهزات يوصلن لك على طول بدون انتظار.'],
  ['عاملة بديلة متاحة فوري','هلا وغلا {n}، متوفر عندنا الحين عاملات جاهزات للتسليم الفوري من سكن المكتب، ما تحتاجين تستنين استقدام. إذا يهمك الأمر أرسل لك تفاصيلهن؟']);
 if(!mo.length&&!mr.length)TPLS.push(
  ['متابعة استفسار','هلا وغلا {n} 🌹 شكراً لتواصلك مع الحصان. إذا لسه تدورين على عاملة، عندنا خيارات جاهزة توصل لك على طول وبنخدمك بكل سرور. ردي علينا ونرتب لك اللي يناسبك.']);
 const waSec=`<div class="flex flex-wrap items-center gap-2"><select id="waT" class="px-3 py-2 bg-surface-container-low rounded-lg text-label-md">${TPLS.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join('')}</select><button id="waGo" type="button" class="px-3 py-2 rounded-lg bg-secondary-container text-on-secondary-container text-label-md flex items-center gap-1"><span class="material-symbols-outlined text-body-md">chat</span>فتح واتساب برسالة جاهزة</button><span class="text-outline text-label-sm">${esc(c.phone||'لا يوجد جوال مسجل')}</span></div>`;
 box.innerHTML=`<div class="grid lg:grid-cols-3 gap-gutter"><div class="lg:col-span-3 bg-surface-container-lowest rounded-xl shadow-sm p-space-md"><div class="font-headline-md text-primary">${esc(c.name)}</div><div class="text-outline">${esc(c.type)} • هوية ${esc(c.idno)} • ${esc(c.phone)} • ${esc(c.city)} • المصدر: ${esc(c.source)}</div><div class="mt-2 flex gap-6"><span>المسدد: <b class="text-secondary">${fmt(paid)} ر.س</b></span><span>المستحق: <b class="text-error">${fmt(due)} ر.س</b></span></div><div class="mt-3 flex flex-wrap gap-2"><button id="cfNewOrder" type="button" class="px-3 py-2 rounded-lg bg-primary-container text-on-primary text-label-md flex items-center gap-1"><span class="material-symbols-outlined text-body-md">flight_land</span>طلب استقدام جديد</button><button id="cfNewRent" type="button" class="px-3 py-2 rounded-lg bg-secondary-container text-on-secondary-container text-label-md flex items-center gap-1"><span class="material-symbols-outlined text-body-md">history_edu</span>عقد إيجار جديد</button></div></div>
 ${sec('طلبات الاستقدام ('+mo.length+')',li(mo.map(o=>`<span>${esc(o.no)} • ${esc(o.job)}</span><span>${SN[SK.indexOf(o.stage)]||esc(o.stage)}</span>`)))}
 ${sec('عقود الإيجار ('+mr.length+')',li(mr.map(r=>`<span>${esc(r.no)} • ${esc(r.worker)}</span><span>${r.paid?'مسدد':'غير مسدد'} • ${fmt(r.price)}</span>`)))}
 ${sec('الشكاوى ('+mc.length+')',li(mc.map(x=>`<span>${esc(x.no)} • ${esc(x.subject)}</span><span>${({new:'جديدة',review:'قيد المراجعة',closed:'مغلقة'})[x.status]||esc(x.status)}</span>`)))}
 ${sec('الملاحظات',li(mn.map(n=>`<span>${esc(n.text)}</span><span class="text-outline">${esc(n.created)} • ${esc(n.by||'')}</span>`))+'<div class="flex gap-2 mt-2"><input id="nt" class="flex-1 min-w-0 px-3 py-2 bg-surface-container-low rounded-lg" placeholder="أضف ملاحظة"><button id="na" class="px-4 py-2 shrink-0 rounded-lg bg-primary-container text-on-primary">إضافة</button></div>')}
 ${sec('تحديثات التواصل من الموظفين',li(mn.filter(n=>n.source==='متابعة عميل').map(n=>`<span><span class="${bdg(n.kind==='تم التواصل'?'secondary':n.kind==='لم يتم الرد'?'error':'neutral')}">${dot(n.kind==='تم التواصل'?'secondary':n.kind==='لم يتم الرد'?'error':'neutral')}${esc(n.kind||'تحديث')}</span> ${esc(n.text||'')}</span><span class="text-outline">${esc(n.created)} • ${esc(n.by||'')}</span>`))+'<div class="flex flex-wrap gap-2 mt-2"><select id="fuKind" class="px-3 py-2 bg-surface-container-low rounded-lg"><option>تم التواصل</option><option>لم يتم الرد</option><option>متابعة لاحقة</option><option>ملاحظة</option></select><input id="fuText" class="flex-1 min-w-0 px-3 py-2 bg-surface-container-low rounded-lg" placeholder="تفاصيل التحديث (اختياري)"><button id="fuAdd" class="px-4 py-2 shrink-0 rounded-lg bg-primary-container text-on-primary">إضافة</button></div>')}
 ${sec('رسائل واتساب جاهزة',waSec)}
 ${sec('المرفقات والعقود الموقعة',li(ma.map(f=>`<a class="text-secondary" href="/api/attachments/${f.id}/file">${esc(f.filename)}</a><span class="text-outline">${esc(f.created)}</span>`))+'<input id="fu" type="file" class="mt-2">')}</div>`;
 $('#na').onclick=async()=>{const t=$('#nt').value.trim();if(!t)return;await api('/api/notes','POST',{client_id:id,text:t,by:me.name||'المستخدم الحالي',created:TODAY,source:'ملف العميل'});cfileView()};
 $('#cfNewOrder').onclick=async()=>{const r=await api('/api/orders','POST',{no:'REC-'+Date.now().toString().slice(-6),client:c.name,phone:c.phone||'',job:'',nationality:'',stage:'new',visa:'',price:0,cost:0,msnd:'',eta:'',source:'ملف العميل',created:TODAY});if(r&&r.id)location.href='/recruitment-workflow?q='+encodeURIComponent(c.name);else alert('تعذر إنشاء الطلب')};
 $('#cfNewRent').onclick=async()=>{const r=await api('/api/rentals','POST',{no:'RNT-'+Date.now().toString().slice(-6),client:c.name,phone:c.phone||'',worker:'',status:'active',start:TODAY,end:'',price:0,paid:false,source:'ملف العميل',created:TODAY});if(r&&r.id)location.href='/rental-contracts?q='+encodeURIComponent(c.name);else alert('تعذر إنشاء العقد')};
 $('#fuAdd').onclick=async()=>{await api('/api/notes','POST',{client_id:id,kind:$('#fuKind').value,text:$('#fuText').value.trim(),by:me.name||'موظف',created:TODAY,source:'متابعة عميل'});cfileView()};
 $('#waGo').onclick=()=>{const t=TPLS[+($('#waT').value||0)][1];const o0=mo[0]||{};const msg=t.split('{n}').join(c.name).split('{no}').join(o0.no||'').split('{st}').join(SN[SK.indexOf(o0.stage)]||o0.stage||'').split('{w}').join(o0.worker||'').split('{rno}').join(r0.no||'').split('{rend}').join(r0.end||'');let d=String(c.phone||'').replace(/\D/g,'');if(d.startsWith('0'))d='966'+d.slice(1);if(!d)return alert('لا يوجد رقم جوال للعميل');window.open('https://wa.me/'+d+'?text='+encodeURIComponent(msg),'_blank')};
 $('#fu').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>5e6)return alert('الحد الأقصى 5MB');const d=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result.split(',')[1]);fr.readAsDataURL(f)});await api('/api/attachments','POST',{client_id:id,filename:f.name,type:f.type,data:d,created:TODAY,source:'ملف العميل'});cfileView()}}
function bind(list){
 document.querySelectorAll('[data-kf]').forEach(b=>b.onclick=()=>{const k=(P.kpis||[])[+b.dataset.kf];if(!k)return;kfilter={...(k.f||{})};status='all';draw()});
 const kfc=$('#kfClear');if(kfc)kfc.onclick=()=>{kfilter=null;draw()};
 document.querySelectorAll('.stbtn').forEach(b=>b.onclick=()=>{status=b.dataset.st;draw()});
 document.querySelectorAll('.svcbtn').forEach(b=>b.onclick=()=>{svcflt=b.dataset.svcflt;draw()});
 const svcSet=v=>{const hid=$('#wsvc');if(hid)hid.value=v;
  document.querySelectorAll('[data-wsvc]').forEach(x=>{const on=x.dataset.wsvc===v;x.className='wsvc px-space-md py-3 rounded-xl font-label-lg text-label-lg flex items-center justify-center gap-2 transition-all shadow-sm '+(on?'bg-primary-container text-on-primary':'bg-surface-container text-on-surface')});
  document.querySelectorAll('[data-svc]').forEach(el=>{el.style.display=el.dataset.svc===v?'':'none';if(el.dataset.svc!==v)el.querySelectorAll('input').forEach(i=>{i.value=''})});
  const hint=$('#wsvcHint');if(hint)hint.textContent=v==='تأجير'?'تأجير: كفالة الشركة، تُسكن تلقائياً وتظهر في عقود التأجير ومسيرات الرواتب.':'استقدام: كفالة العميل، عقد سنتين + ضمان ٣ أشهر، بدون سكن أو راتب شهري.'};
 document.querySelectorAll('[data-wsvc]').forEach(b=>b.onclick=()=>svcSet(b.dataset.wsvc));
 if(document.querySelector('[data-wsvc]'))svcSet(($('#wsvc')||{}).value||'تأجير');
 document.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{ctag=b.dataset.ct;draw()});
 const qi=$('#q');if(qi)qi.oninput=()=>{q=qi.value;const p=qi.selectionStart;draw();const n=$('#q');n.focus();n.setSelectionRange(p,p)};
 ['from','to'].forEach(id=>{const e=$('#'+id);if(e)e.onchange=()=>{id==='from'?from=e.value:to=e.value;draw()}});
 const ex=$('#btnExport');if(ex)ex.onclick=()=>{location.href='/api/'+P.entity+'/export.csv?cols='+encodeURIComponent(P.columns.map(c=>c.key+':'+c.label).join(','))+'&ids='+list.map(r=>r.id).join(',')};
 const ad=$('#btnAdd');if(ad){ad.onclick=()=>$('#modal').classList.remove('hidden');if(new URLSearchParams(location.search).get('add')==='1')ad.click()}
 const cn=$('#cancel');if(cn)cn.onclick=()=>$('#modal').classList.add('hidden');
 if(P.slug==='complaints-disputes'){const sel=$('#cmpClientSel');if(sel){api('/api/clients').then(cs=>{cs.forEach(c=>{const o=document.createElement('option');o.value=c.name;o.textContent=c.name+(c.phone?(' — '+c.phone):'');sel.appendChild(o)})}).catch(()=>{});sel.onchange=()=>{const nb=$('#cmpNewBox');if(nb)nb.classList.toggle('hidden',sel.value!=='__new__')}}}
 const fm=$('#form');if(fm)fm.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(fm));
  if(P.slug==='complaints-disputes'){if(d.client==='__new__')d.client='';if(!String(d.client||'').trim()&&!String(d.new_client_name||'').trim()){$('#err').textContent='اختاري عميلاً مسجلاً أو اكتبي اسم عميل جديد';return}}
  if(P.entity==='clients'){try{const me0=await api('/api/me');if(me0&&me0.name){d.assignee=me0.name;if(!d.source)d.source='موظف'}}catch(_){}}
  if(P.slug==='users-permissions')d.pages=[...fm.querySelectorAll('[name=pg]:checked')].map(x=>x.value);
  const staffAcc=(P.slug==='hr-management'&&d.login)?{login:String(d.login).trim(),password:String(d.password||'').trim()}:null;
  if(staffAcc){delete d.login;delete d.password}
  for(const k in P.defaults){let v=P.defaults[k];if(v==='AUTO:today')v=TODAY;else if(typeof v==='string'&&v.startsWith('AUTO:'))v=v.slice(5)+(Date.now()%100000);if(d[k]==null)d[k]=v}
  ['age','salary','price','cost','days'].forEach(k=>{if(d[k]!=null&&d[k]!=='')d[k]=+d[k]});d.created=TODAY;
  for(const k of (P.dupe||[])){if(rows.some(r=>r[k]&&r[k]===d[k])){$('#err').textContent='سجل مكرر: '+k+' موجود مسبقاً';return}}
  if(P.slug==='rental-workers'){
   const svc=(d.service||'تأجير').trim()==='استقدام'?'استقدام':'تأجير';
   d.service=svc;d.sponsor=svc==='استقدام'?'كفالة العميل':'كفالة الشركة';
   const st=(d.contract_start||d.created||TODAY).slice(0,10);d.contract_start=st;
   if(!d.contract_end){const e2=new Date(st+'T00:00:00Z');e2.setUTCFullYear(e2.getUTCFullYear()+2);e2.setUTCDate(e2.getUTCDate()-1);d.contract_end=e2.toISOString().slice(0,10)}
   if(svc==='استقدام'){if(!d.warranty_end){const w=new Date(st+'T00:00:00Z');w.setUTCMonth(w.getUTCMonth()+3);d.warranty_end=w.toISOString().slice(0,10)}d.avail='recruit'}
   else{d.avail='rent'}
  }
  const createdRec=await api('/api/'+P.entity,'POST',d);
  if(createdRec&&createdRec.error){const er=$('#err');if(er)er.textContent=createdRec.error;return}
  if(staffAcc&&staffAcc.login){const sa=await api('/api/staff-account','POST',{name:d.name,login:staffAcc.login,password:staffAcc.password});if(sa&&sa.error)alert('أُنشئ الموظف، لكن حساب الدخول لم يُنشأ: '+sa.error)}
  if(P.slug==='rental-workers'&&d.service!=='استقدام'){
   try{
    if(createdRec&&createdRec.id)await api('/api/workers/'+createdRec.id,'PATCH',{status:'housed'});
    await api('/api/housing','POST',{name:d.name,building:'سكن الشركة',room:'',capacity:1,purpose:'متاحة للتأجير',entry:d.created,contract_start:d.contract_start,contract_end:d.contract_end,days:0,cost:0,status:'in',source:'تسجيل عاملة إيجار',created:d.created});
   }catch(_){}
  }
  load()};
 document.querySelectorAll('[data-arch]').forEach(b=>b.onclick=async()=>{if(await __cf('سيتم أرشفة السجل بدل حذفه. متابعة؟')){await api('/api/'+P.entity+'/'+b.dataset.arch+'/archive','POST');load()}});
 document.querySelectorAll('[data-stage]').forEach(s=>s.onchange=async()=>{await api('/api/'+P.entity+'/'+s.dataset.stage,'PATCH',{[s.dataset.k]:s.value});load()});
 if(!P.special&&P.slug!=='housing-workers'){document.querySelectorAll('#app-root tbody tr').forEach(tr=>{tr.style.cursor='pointer';tr.onclick=e=>{if(e.target.closest('button,a,select,input'))return;const i=[...tr.parentElement.children].indexOf(tr);const r=list[i];if(r&&window.__openRec)window.__openRec(P.entity,r,()=>load())}})}}
const ENT=[['clients','العملاء'],['workers','العاملات'],['orders','طلبات الاستقدام'],['rentals','عقود الإيجار'],['housing','السكن'],['complaints','الشكاوى'],['employees','الموظفون'],['users','المستخدمون']];
function ioView(){return `<div class="px-margin py-space-lg grid md:grid-cols-2 gap-gutter"><div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-sm"><h3 class="font-headline-sm text-headline-sm text-primary">تصدير إلى Excel</h3>${ENT.map(([k,l])=>`<a href="/api/${k}/export.csv" class="flex items-center justify-between px-space-md py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container"><span>${l}</span><span class="material-symbols-outlined text-body-lg">download</span></a>`).join('')}</div><div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-sm"><h3 class="font-headline-sm text-headline-sm text-primary">استيراد طلبات استقدام (CSV)</h3><p class="text-body-sm text-on-surface-variant">الأعمدة: no,client,job,nationality,stage,price,cost</p><input id="csv" type="file" accept=".csv"><button id="doImport" class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary self-start">استيراد</button><div id="impMsg" class="text-body-sm"></div></div></div>`}
const MENUS=['القائمة الرئيسية','العملاء','طلبات الاستقدام','الإيجار','العاملات','السكن','الموارد البشرية','التقارير','المستخدمون'];
const ROLES=['المدير','موظف استقدام','موظف إيجار','موارد بشرية','مبيعات','خدمة عملاء'];
const DEF=[[1,1,1,1,1,1],[1,1,1,0,1,1],[1,1,0,0,1,1],[1,0,1,0,1,1],[1,1,1,0,1,1],[1,1,1,0,0,0],[1,0,0,1,0,0],[1,0,0,0,0,0],[1,0,0,0,0,0]];
async function rolesView(){const s=await api('/api/settings');let m=s.roles?JSON.parse(s.roles):DEF.map(r=>r.map(Boolean));
 $('#rolesBox').innerHTML=`<div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden"><div class="px-space-md py-3 font-headline-sm text-headline-sm text-primary">مصفوفة الأدوار والصلاحيات (يعدّلها المدير)</div><div class="overflow-x-auto"><table class="w-full text-right min-w-[700px]"><thead><tr class="bg-surface-container-low text-outline font-label-md h-12"><th class="px-space-md">القائمة</th>${ROLES.map(r=>`<th class="px-space-md text-center">${r}</th>`).join('')}</tr></thead><tbody>${MENUS.map((n,i)=>`<tr class="border-b border-surface-container-high/40 h-12"><td class="px-space-md">${n}</td>${ROLES.map((_,j)=>`<td class="text-center"><input type="checkbox" data-i="${i}" data-j="${j}" ${m[i][j]?'checked':''} ${j===0?'disabled':''}></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
 $('#rolesBox').querySelectorAll('input').forEach(c=>c.onchange=async()=>{m[c.dataset.i][c.dataset.j]=c.checked;await api('/api/settings','PUT',{roles:JSON.stringify(m)})})}
document.addEventListener('click',async e=>{if(e.target.id==='doImport'){const f=$('#csv').files[0];if(!f)return;const t=await f.text();const [h,...ls]=t.trim().split(/\r?\n/);const ks=h.split(',');let n=0;for(const l of ls){const v=l.split(',');const o={};ks.forEach((k,i)=>o[k.trim()]=isNaN(v[i])||v[i]===''?v[i]:+v[i]);o.source='استيراد';o.created=TODAY;await api('/api/orders','POST',o);n++}$('#impMsg').textContent='تم استيراد '+n+' سجل'}});
if(P.special==='profile')profileView();else load();
// ===== صفحة مراحل عقود الاستقدام (live) =====
async function wfView(){
 const box=$('#wfBox'),h0=root.firstElementChild;
 h0.querySelectorAll('#btnAdd').forEach(x=>x.style.display='none');
 const WST=[['new','طلب جديد'],['select','اختيار العاملة'],['contract','تسجيل العقد'],['visa','الفحص الطبي والتفييز'],['travel','حجز التذكرة'],['arrival','الوصول'],['delivery','التسليم'],['warranty','الضمان'],['done','مكتمل']];
 const WMAP={new:['طلب جديد','neutral'],select:['اختيار عاملة','neutral'],contract:['تسجيل العقد','tertiary'],visa:['فحص وتفييز','tertiary'],travel:['حجز التذكرة','primary'],arrival:['الوصول','primary'],delivery:['التسليم','secondary'],warranty:['الضمان','secondary'],done:['مكتمل','neutral']};
 const cur=window.__wst||'all';
 const ords=await api('/api/orders'),wks=await api('/api/workers'),cls=await api('/api/clients');
 const warr=r=>{if(r.stage==='done')return `<span class="${bdg('secondary')}">${dot('secondary')}انتهت الضمان</span>`;const base=r.delivered_at||r.arrived_at;if(!base)return '—';const l=90-Math.floor((Date.now()-new Date(base))/864e5);return l>0?`<span class="${bdg('secondary')}">${dot('secondary')}باقي ${l} يوم</span>`:`<span class="${bdg('error')}">${dot('error')}انتهت</span>`};
 const chk=(r,k)=>r[k]?`<span class="inline-block px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-label-sm font-bold">✓</span>`:`<span class="inline-block px-2 py-0.5 rounded-full bg-surface-container text-outline text-label-sm">—</span>`;
 const list=cur==='all'?ords:ords.filter(r=>r.stage===cur);
 const nextOf=st=>{const i=WST.findIndex(x=>x[0]===st);return i>=0&&i<WST.length-1?WST[i+1][0]:null};
 box.innerHTML=`<div class="flex flex-wrap gap-2 mb-4">${[['all','الكل'],...WST].map(([k,l])=>{const n=k==='all'?ords.length:ords.filter(r=>r.stage===k).length;return `<button data-wst="${k}" class="px-3 py-1.5 rounded-lg text-label-md font-label-md ${cur===k?'bg-primary-container text-on-primary':'bg-surface-container-low text-on-surface'}">${l} (${n})</button>`}).join('')}</div>
 <div class="mb-4"><button id="wfAdd" class="px-4 py-2 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg">+ إضافة طلب استقدام</button></div>
 <div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-right min-w-[1050px]"><thead><tr class="bg-surface-container-low text-outline font-label-md h-12"><th class="px-space-md">رقم الطلب</th><th>العميل</th><th>المهنة</th><th>العاملة المختارة</th><th>المرحلة</th><th class="text-center">متابعة: فحص / تفييز / تذكرة</th><th>المسؤول</th><th class="text-center">الضمان</th><th>إجراءات</th></tr></thead><tbody>${list.length?list.map(r=>{
  const w=wks.find(x=>x.name===r.worker);
  const nx=nextOf(r.stage);
  return `<tr data-oid="${r.id}" class="border-b border-surface-container-high/40 h-14 hover:bg-surface-container-low/60 cursor-pointer"><td class="px-space-md font-semibold">${esc(r.no)}</td><td>${esc(r.client)}</td><td>${esc(r.job)}${r.nationality?' · '+esc(r.nationality):''}</td><td>${r.worker?`<div class="font-semibold text-secondary">${esc(r.worker)}</div><div class="text-label-sm text-outline">${w?esc([w.nationality,w.job,w.age?w.age+' سنة':''].filter(Boolean).join(' · ')):''}</div>`:'<span class="text-outline text-label-sm">لم تُختر بعد</span>'}</td><td><span class="${bdg(WMAP[r.stage]?WMAP[r.stage][1]:'neutral')}">${dot(WMAP[r.stage]?WMAP[r.stage][1]:'neutral')}${WMAP[r.stage]?WMAP[r.stage][0]:esc(r.stage)}</span></td><td class="text-center whitespace-nowrap">${chk(r,'medical')} ${chk(r,'visa_ok')} ${chk(r,'ticket')}</td><td>${esc(r.assignee||'—')}</td><td class="text-center whitespace-nowrap">${warr(r)}</td><td><div class="flex flex-wrap gap-1">${!r.worker?`<button data-pick="${r.id}" class="px-2 py-1 rounded-lg bg-secondary-container text-on-secondary-container text-label-sm font-bold">اختيار عاملة</button>`:''}${nx?`<button data-adv="${r.id}" data-next="${nx}" class="px-2 py-1 rounded-lg bg-primary-container text-on-primary text-label-sm font-bold">تقدّم: ${WMAP[nx][0]}</button>`:''}<button data-follow="${r.id}" class="px-2 py-1 rounded-lg bg-surface-container text-on-surface text-label-sm">المتابعة</button></div></td></tr>`}).join(''):'<tr><td colspan="9" class="p-8 text-center text-outline">لا توجد عقود في هذه المرحلة</td></tr>'}</tbody></table></div></div>
 <div id="wfModal" class="hidden fixed inset-0 bg-black/40 z-[70] flex items-center justify-center p-4"><div id="wfModalBody" class="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg max-h-[85vh] overflow-y-auto"></div></div>`;
 box.querySelectorAll('[data-wst]').forEach(b=>b.onclick=()=>{window.__wst=b.dataset.wst;wfView()});
 box.querySelectorAll('[data-adv]').forEach(b=>b.onclick=async()=>{
  const nx=b.dataset.next,oid=b.dataset.adv,r0=ords.find(x=>String(x.id)===String(oid));
  if(!r0.worker){alert('يرجى اختيار العاملة أولاً قبل نقل الطلب للمرحلة التالية');openPick(oid);return}
  if(nx==='delivery'){const nowL=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);
   $('#wfModalBody').innerHTML=`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">تسجيل التسليم — ${esc(r0.no)} · ${esc(r0.client)}</h2><label class="block text-label-md mb-1">وقت التسليم</label><input id="dlvAt" type="datetime-local" value="${nowL}" class="w-full px-3 py-2 mb-2 bg-surface-container-low rounded-lg"><label class="block text-label-md mb-1">مكان التسليم</label><input id="dlvPl" type="text" placeholder="مثال: مقر الشركة / منزل العميل" class="w-full px-3 py-2 mb-3 bg-surface-container-low rounded-lg"><button id="dlvOk" class="px-4 py-2 rounded-lg bg-primary-container text-on-primary font-bold">تأكيد التسليم</button> <button id="wfClose" class="px-4 py-2 rounded-lg bg-surface-container">إلغاء</button>`;
   $('#wfModal').classList.remove('hidden');$('#wfClose').onclick=()=>$('#wfModal').classList.add('hidden');
   $('#dlvOk').onclick=async()=>{const r=await api('/api/orders/'+oid,'PATCH',{stage:'delivery',delivered_at:$('#dlvAt').value,delivered_place:$('#dlvPl').value.trim()});if(r&&r.error){alert(r.error);return}$('#wfModal').classList.add('hidden');wfView()};return}
  if(nx==='done'){
   $('#wfModalBody').innerHTML=`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">إنهاء العقد — ${esc(r0.no)} · ${esc(r0.client)}</h2><label class="block text-label-md mb-1">قيمة العقد الكلية (ر.س)</label><input id="dnT" type="number" value="${r0.price||''}" class="w-full px-3 py-2 mb-2 bg-surface-container-low rounded-lg"><label class="block text-label-md mb-1">التكلفة (ر.س)</label><input id="dnC" type="number" value="${r0.cost||''}" class="w-full px-3 py-2 mb-2 bg-surface-container-low rounded-lg"><div id="dnP" class="text-label-md text-secondary font-bold mb-3"></div><button id="dnOk" class="px-4 py-2 rounded-lg bg-primary-container text-on-primary font-bold">تأكيد إنهاء العقد</button> <button id="wfClose" class="px-4 py-2 rounded-lg bg-surface-container">إلغاء</button>`;
   $('#wfModal').classList.remove('hidden');$('#wfClose').onclick=()=>$('#wfModal').classList.add('hidden');
   const updP=()=>{const t=+($('#dnT').value||0),c=+($('#dnC').value||0);$('#dnP').textContent='الربح: '+fmt(t-c)+' ر.س'};$('#dnT').oninput=updP;$('#dnC').oninput=updP;updP();
   $('#dnOk').onclick=async()=>{const t=+($('#dnT').value||0),c=+($('#dnC').value||0);const r=await api('/api/orders/'+oid,'PATCH',{stage:'done',price:t,cost:c,total:t,profit:t-c});if(r&&r.error){alert(r.error);return}$('#wfModal').classList.add('hidden');wfView()};return}
  const r=await api('/api/orders/'+oid,'PATCH',{stage:nx});if(r&&r.error){alert(r.error);return}wfView()});
 const openPick=(orderId)=>{
  const inH=wks.filter(w=>w.status==='housed'||w.status==='متاحة فوري'),oth=wks.filter(w=>w.status==='available');
  const wl=w=>`<button data-wsel="${esc(w.name)}" class="w-full text-right p-3 mb-2 rounded-lg bg-surface-container-low hover:bg-surface-container"><div class="font-semibold">${esc(w.name)} <span class="text-label-sm text-outline">${esc(w.ref||'')}</span> ${w.status==='housed'?`<span class="${bdg('neutral')}">${dot('neutral')}في السكن</span>`:w.status==='متاحة فوري'?`<span class="${bdg('error')}">${dot('error')}متاحة فوري</span>`:''}</div><div class="text-label-sm text-outline">${esc([w.nationality,w.job,w.age?w.age+' سنة':'',w.salary?w.salary+' ر.س':''].filter(Boolean).join(' · '))}</div></button>`;
  $('#wfModalBody').innerHTML=`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">اختيار العاملة للطلب</h2>
  ${inH.length?`<div class="text-label-md text-outline mb-1">المتاحات في السكن / نقل كفالة:</div>`+inH.map(wl).join(''):''}
  ${oth.length?`<div class="text-label-md text-outline mb-1 mt-2">متاحات أخريات:</div>`+oth.map(wl).join(''):''}
  ${!inH.length&&!oth.length?'<p class="text-outline">لا توجد عاملات متاحات حالياً في النظام</p>':''}
  <div class="mt-3 p-3 rounded-xl bg-surface-container-low"><div class="font-label-md font-semibold mb-2">عاملة غير مسجلة بالنظام؟ يمكن تسجيل بياناتها (وسيرتها إن وجدت):</div><div class="grid grid-cols-2 gap-2"><input id="nwName" placeholder="الاسم *" class="px-3 py-2 bg-surface-container-lowest rounded-lg"><input id="nwNat" placeholder="الجنسية" class="px-3 py-2 bg-surface-container-lowest rounded-lg"><input id="nwJob" placeholder="المهنة" class="px-3 py-2 bg-surface-container-lowest rounded-lg"><input id="nwAge" type="number" placeholder="العمر" class="px-3 py-2 bg-surface-container-lowest rounded-lg"><input id="nwSal" type="number" placeholder="الراتب" class="px-3 py-2 bg-surface-container-lowest rounded-lg"><input id="nwOff" placeholder="المكتب الخارجي" class="px-3 py-2 bg-surface-container-lowest rounded-lg"></div><label class="block text-label-sm mt-2">سيرة ذاتية (اختياري): <input id="nwCv" type="file" accept=".pdf,image/*"></label><button id="nwGo" class="mt-2 px-4 py-2 rounded-lg bg-secondary-container text-on-secondary-container font-bold">تسجيلها واختيارها للطلب</button></div>
  <button id="wfClose" class="mt-2 px-4 py-2 rounded-lg bg-surface-container">إلغاء</button>`;
  $('#wfModal').classList.remove('hidden');$('#wfClose').onclick=()=>$('#wfModal').classList.add('hidden');
  $('#wfModalBody').querySelectorAll('[data-wsel]').forEach(x=>x.onclick=async()=>{const r=await api('/api/orders/'+orderId,'PATCH',{worker:x.dataset.wsel,stage:'select'});if(r&&r.error){alert(r.error);return}$('#wfModal').classList.add('hidden');wfView()});
  $('#nwGo').onclick=async()=>{const nm=$('#nwName').value.trim();if(!nm)return alert('يرجى كتابة اسم العاملة');
   const d={name:nm,nationality:$('#nwNat').value.trim(),job:$('#nwJob').value.trim(),age:+($('#nwAge').value||0)||'',salary:+($('#nwSal').value||0)||'',office:$('#nwOff').value.trim(),ref:'W-'+(Date.now()%100000),status:'reserved',avail:'recruit',source:'اختيار من طلب استقدام',created:TODAY,has_pdf:false};
   const f=$('#nwCv').files[0];let cvData=null;
   if(f){if(f.size>5e6)return alert('الحد الأقصى 5MB');const dd=await new Promise(rs=>{const fr=new FileReader();fr.onload=()=>rs(fr.result.split(',')[1]);fr.readAsDataURL(f)});cvData={filename:f.name,type:f.type,data:dd,created:TODAY,source:'سيرة ذاتية — '+nm,worker:nm};d.has_pdf=true;d.cv_name=f.name}
   const wr=await api('/api/workers','POST',d);if(wr&&wr.error){alert(wr.error);return}
   if(cvData&&wr&&wr.id)await api('/api/attachments','POST',{...cvData,worker_id:wr.id});
   const r=await api('/api/orders/'+orderId,'PATCH',{worker:nm,stage:'select'});if(r&&r.error){alert(r.error);return}
   $('#wfModal').classList.add('hidden');wfView()}};
 box.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>openPick(b.dataset.pick));
 box.querySelectorAll('[data-follow]').forEach(b=>{const r0=ords.find(x=>String(x.id)===String(b.dataset.follow));b.onclick=()=>{
  $('#wfModalBody').innerHTML=`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">متابعة الطلب ${esc(r0.no)} — ${esc(r0.client)}</h2><p class="text-label-md text-outline mb-3">خطوات ما قبل الوصول تُحفظ فوراً وتظهر في الجدول.</p>${[['medical','الفحص الطبي في بلد العاملة'],['visa_ok','التفييز'],['ticket','حجز التذكرة']].map(([k,l])=>`<label class="flex items-center gap-2 p-3 mb-2 rounded-lg bg-surface-container-low cursor-pointer"><input type="checkbox" data-fk="${k}" ${r0[k]?'checked':''} class="w-4 h-4"> <span>${l}</span></label>`).join('')}
  <div id="tkBox" class="${r0.ticket?'':'hidden'} p-3 mb-2 rounded-lg bg-surface-container-low flex flex-col gap-2"><div class="font-label-md font-semibold">تفاصيل التذكرة</div><label class="text-label-sm">تاريخ ووقت الرحلة<input id="tkDate" type="datetime-local" value="${esc(r0.ticket_date||'')}" class="w-full px-3 py-2 mt-1 bg-surface-container-lowest rounded-lg"></label><div class="flex gap-2"><input id="tkFrom" placeholder="مطار المغادرة" value="${esc(r0.ticket_from||'')}" class="flex-1 px-3 py-2 bg-surface-container-lowest rounded-lg"><input id="tkTo" placeholder="مطار الوصول" value="${esc(r0.ticket_to||'')}" class="flex-1 px-3 py-2 bg-surface-container-lowest rounded-lg"></div><div id="tkSaved" class="text-label-sm text-secondary"></div></div>
  ${r0.delivered_at?`<div class="p-3 mb-2 rounded-lg bg-secondary-container/40 text-label-md">تم التسليم: ${esc(r0.delivered_at)}${r0.delivered_place?' — '+esc(r0.delivered_place):''}</div>`:''}
  <button id="wfClose" class="mt-2 px-4 py-2 rounded-lg bg-surface-container">إغلاق</button>`;
  $('#wfModal').classList.remove('hidden');$('#wfClose').onclick=()=>{$('#wfModal').classList.add('hidden');wfView()};
  $('#wfModalBody').querySelectorAll('[data-fk]').forEach(c=>c.onchange=async()=>{await api('/api/orders/'+b.dataset.follow,'PATCH',{[c.dataset.fk]:c.checked?1:0});r0[c.dataset.fk]=c.checked?1:0;if(c.dataset.fk==='ticket')$('#tkBox').classList.toggle('hidden',!c.checked)});
  const saveTk=async()=>{await api('/api/orders/'+b.dataset.follow,'PATCH',{ticket_date:$('#tkDate').value,ticket_from:$('#tkFrom').value.trim(),ticket_to:$('#tkTo').value.trim()});$('#tkSaved').textContent='حُفظت تفاصيل التذكرة ✓'};
  ['tkDate','tkFrom','tkTo'].forEach(i=>{const e=$('#'+i);if(e)e.onchange=saveTk})}});
 const openOrderDetails=oid=>{
  const r0=ords.find(x=>String(x.id)===String(oid));if(!r0)return;
  const FL=[['no','رقم الطلب'],['client','العميل'],['job','المهنة'],['nationality','الجنسية'],['worker','العاملة'],['price','سعر العقد (ر.س)'],['cost','التكلفة (ر.س)'],['eta','الوصول المتوقع'],['ticket_date','تاريخ الرحلة'],['ticket_from','مطار المغادرة'],['ticket_to','مطار الوصول'],['arrived_at','تاريخ الوصول الفعلي'],['delivered_at','وقت التسليم'],['delivered_place','مكان التسليم'],['total','قيمة العقد الكلية (ر.س)'],['profit','الربح (ر.س)'],['assignee','الموظف المسؤول']];
  $('#wfModalBody').innerHTML=`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">بيانات الطلب ${esc(r0.no)} — ${esc(r0.client)}</h2><p class="text-label-md text-outline mb-3">كل المسجل حالياً في الطلب — يمكن تعديل أي حقل ثم الحفظ.</p><div class="grid grid-cols-2 gap-2">${FL.map(([k,l])=>`<label class="flex flex-col gap-1 text-label-sm text-on-surface-variant">${l}<input data-odk="${k}" value="${esc(r0[k]==null?'':r0[k])}" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>`).join('')}</div><div id="odMsg" class="text-label-sm text-secondary mt-2"></div><div class="flex gap-2 mt-3"><button id="odSave" class="px-4 py-2 rounded-lg bg-primary-container text-on-primary font-bold">حفظ التعديلات</button><button id="wfClose" class="px-4 py-2 rounded-lg bg-surface-container">إغلاق</button></div>`;
  $('#wfModal').classList.remove('hidden');$('#wfClose').onclick=()=>{$('#wfModal').classList.add('hidden');wfView()};
  $('#odSave').onclick=async()=>{const d={};$('#wfModalBody').querySelectorAll('[data-odk]').forEach(e=>{let v=e.value.trim();if(['price','cost','total','profit'].includes(e.dataset.odk))v=v===''?'':+v;d[e.dataset.odk]=v});
   const r=await api('/api/orders/'+oid,'PATCH',d);if(r&&r.error){alert(r.error);return}$('#odMsg').textContent='حُفظت التعديلات ✓';setTimeout(()=>{$('#wfModal').classList.add('hidden');wfView()},600)}};
 box.querySelectorAll('tr[data-oid]').forEach(tr=>tr.onclick=e=>{if(e.target.closest('button'))return;openOrderDetails(tr.dataset.oid)});
 const wfAdd=$('#wfAdd');if(wfAdd)wfAdd.onclick=()=>{
  $('#wfModalBody').innerHTML=`<h2 class="font-headline-sm text-headline-sm text-primary mb-3">إضافة طلب استقدام جديد</h2><label class="block text-label-md mb-1">العميل</label><select id="aoClient" class="w-full px-3 py-2 mb-1 bg-surface-container-low rounded-lg"><option value="">— اختيار عميل موجود —</option>${cls.map(c=>`<option value="${esc(c.name)}">${esc(c.name)}${c.phone?' · '+esc(c.phone):''}</option>`).join('')}<option value="__new">+ عميل جديد</option></select>
  <div id="aoNew" class="hidden grid grid-cols-2 gap-2 p-3 mb-1 rounded-lg bg-surface-container-low"><input id="aoName" placeholder="اسم العميل *" class="px-3 py-2 bg-surface-container-lowest rounded-lg"><input id="aoPhone" placeholder="الجوال" class="px-3 py-2 bg-surface-container-lowest rounded-lg"><input id="aoCity" placeholder="المدينة" class="px-3 py-2 bg-surface-container-lowest rounded-lg"><input id="aoIdno" placeholder="رقم الهوية / السجل" class="px-3 py-2 bg-surface-container-lowest rounded-lg"></div>
  <div class="grid grid-cols-2 gap-2 mt-2"><input id="aoJob" placeholder="المهنة المطلوبة *" class="px-3 py-2 bg-surface-container-low rounded-lg"><input id="aoNat" placeholder="الجنسية" class="px-3 py-2 bg-surface-container-low rounded-lg"><input id="aoPrice" type="number" placeholder="سعر العقد (ر.س)" class="px-3 py-2 bg-surface-container-low rounded-lg"><input id="aoCost" type="number" placeholder="التكلفة (ر.س)" class="px-3 py-2 bg-surface-container-low rounded-lg"></div>
  <p class="text-label-sm text-outline mt-2">بعد الحفظ يتم اختيار العاملة من المتاحات أو تسجيل عاملة جديدة بسيرتها.</p>
  <div class="flex gap-2 mt-3"><button id="aoGo" class="px-4 py-2 rounded-lg bg-primary-container text-on-primary font-bold">حفظ واختيار العاملة</button><button id="wfClose" class="px-4 py-2 rounded-lg bg-surface-container">إلغاء</button></div>`;
  $('#wfModal').classList.remove('hidden');$('#wfClose').onclick=()=>$('#wfModal').classList.add('hidden');
  $('#aoClient').onchange=e=>$('#aoNew').classList.toggle('hidden',e.target.value!=='__new');
  $('#aoGo').onclick=async()=>{
   if($('#aoGo').disabled)return;$('#aoGo').disabled=true;setTimeout(()=>{const g=$('#aoGo');if(g)g.disabled=false},4000);
   let cn=$('#aoClient').value;
   if(cn==='__new'){cn=$('#aoName').value.trim();if(!cn)return alert('يرجى كتابة اسم العميل');
    await api('/api/clients','POST',{name:cn,type:'فرد',idno:$('#aoIdno').value.trim(),phone:$('#aoPhone').value.trim(),city:$('#aoCity').value.trim(),status:'active',source:'موظف',dues:0,complaints:0,created:TODAY})}
   if(!cn)return alert('يرجى اختيار عميل أو تسجيل عميل جديد');
   const jb=$('#aoJob').value.trim();if(!jb)return alert('يرجى كتابة المهنة المطلوبة');
   const mx=ords.reduce((a,o)=>{const m=/R-(\d+)/.exec(o.no||'');return m?Math.max(a,+m[1]):a},5000);
   const r=await api('/api/orders','POST',{no:'R-'+(mx+1),client:cn,job:jb,nationality:$('#aoNat').value.trim(),price:+($('#aoPrice').value||0)||'',cost:+($('#aoCost').value||0)||'',stage:'new',source:'موظف',created:TODAY});
   if(r&&r.error){alert(r.error);return}
   await wfView();openPick(r.id)}};
}

// ===== صلاحيات الموظفين (صفحات) =====
const PAGES_LIST=[['my-file','ملفي'],['employees','الموارد البشرية'],['audit-log','سجل نشاط الفريق'],['my-leaves','إجازاتي'],['leaves','الإجازات'],['hr-policies','سياسات الإجازات'],['dashboard','لوحة التحكم الرئيسية'],['clients','العملاء'],['website-hub','نظرة عامة الموقع'],['complaints-disputes','الشكاوى والبلاغات'],['recruitment-dashboard','متابعة الاستقدام'],['recruitment-workflow','عقود ومراحل الطلب'],['recruitment-import-export','الاستيراد والتصدير'],['recruitment-reports','تقارير الاستقدام'],['rental-dashboard','مؤشرات التأجير'],['rental-contracts','عقود التأجير'],['payroll-management','مسيرات الرواتب'],['payroll-packages','باقات التأجير'],['rental-reports','تقارير التأجير'],['rental-workers','إدارة العاملات'],['accommodation-dashboard','لوحة تحكم السكن'],['housing-workers','النزيلات في السكن'],['worker-lifecycle','سجل الحركات والدورة'],['hr-management','الموظفون والصلاحيات'],['performance','أداء الموظفين']];
const pgChecks=(sel=[])=>`<div class="flex flex-col gap-1"><div class="text-label-md text-on-surface-variant mb-1">الصفحات التي تظهر له (لوحة التحكم تظهر دائماً):</div><div class="grid grid-cols-2 gap-1 max-h-52 overflow-y-auto p-2 rounded-lg bg-surface-container-low">${PAGES_LIST.filter(([k])=>k!=='dashboard').map(([k,l])=>`<label class="flex items-center gap-1.5 text-label-md cursor-pointer"><input type="checkbox" name="pg" value="${k}" ${sel.includes(k)?'checked':''} class="w-3.5 h-3.5"> ${l}</label>`).join('')}</div></div>`;
function usersExtra(list){
 const fm=$('#form');
 if(fm&&!fm.querySelector('[name=pg]'))fm.insertAdjacentHTML('beforebegin','');
 if(fm&&!fm.dataset.pg){fm.dataset.pg='1';const sb=fm.querySelector('#err');if(sb)sb.insertAdjacentHTML('beforebegin',pgChecks([]))}
 document.querySelectorAll('[data-arch]').forEach(b=>{
  const r=list.find(x=>String(x.id)===b.dataset.arch);if(!r)return;
  const td=b.parentElement;
  if(td.querySelector('[data-pgx]'))return;
  const btn=document.createElement('button');
  btn.className='px-2 py-1 rounded-lg text-label-sm hover:bg-surface-container text-secondary flex items-center gap-1 mx-auto mt-1';
  btn.innerHTML='<span class="material-symbols-outlined text-body-md">tune</span>الصلاحيات';
  btn.setAttribute('data-pgx',r.id);
  btn.onclick=()=>pgModal(r);
  td.appendChild(btn)});
}
function pgModal(r){
 let m=$('#pgm');if(m)m.remove();
 const cur=Array.isArray(r.pages)?r.pages:null;
 m=document.createElement('div');m.id='pgm';m.className='fixed inset-0 bg-black/40 z-[80] flex items-center justify-center p-4';
 m.innerHTML=`<div class="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md max-h-[90vh] overflow-y-auto"><h2 class="font-headline-sm text-headline-sm text-primary">صلاحيات ${esc(r.name)}</h2>${cur===null?'<p class="text-label-md text-tertiary">هذا الحساب يعمل بالصلاحيات القديمة حسب الدور. أول حفظ هنا يحوّله لنظام الصفحات.</p>':''}${pgChecks(cur||[])}<label class="flex flex-col gap-1 text-label-md text-on-surface-variant">إعادة تعيين الباسورد (اتركيه فارغاً بدون تغيير)<input id="pgpw" type="text" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" placeholder="باسورد مؤقت جديد"></label><label class="flex items-center gap-2 text-label-md"><input type="checkbox" id="pgdis" ${r.status==='disabled'?'checked':''} class="w-4 h-4"> تعطيل الحساب</label><div id="pgerr" class="text-error text-label-md"></div><div class="flex gap-space-sm justify-end"><button id="pgc" class="px-space-md py-2 rounded-lg bg-surface-container">إلغاء</button><button id="pgs" class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary">حفظ</button></div></div>`;
 document.body.appendChild(m);
 $('#pgc').onclick=()=>m.remove();
 $('#pgs').onclick=async()=>{
  const pages=[...m.querySelectorAll('[name=pg]:checked')].map(x=>x.value);
  const pw=$('#pgpw').value.trim();
  const body={pages,status:$('#pgdis').checked?'disabled':'active'};
  if(pw){if(pw.length<4){$('#pgerr').textContent='الباسورد قصير (٤ أحرف على الأقل)';return}body.password=pw}
  const res=await api('/api/users/'+r.id,'PATCH',body);
  if(res&&res.error){$('#pgerr').textContent=res.error;return}
  m.remove();load()};
}

function workersExtra(list){
 const oldB=document.querySelector('#wkBanner');if(oldB)oldB.remove();
 const tblBox=document.querySelector('#app-root .px-margin.pb-space-2xl');
 if(tblBox){
  const d14=list.filter(r=>{const d=daysTo(r.contract_end);return d!=null&&d<=14});
  const d90=list.filter(r=>{const d=daysTo(r.contract_end);return d!=null&&d>14&&d<=90});
  const war=list.filter(r=>{const d=daysTo(r.warranty_end);return d!=null&&d>=0&&d<=30});
  if(d14.length||d90.length||war.length){
   const el=document.createElement('div');el.id='wkBanner';el.className='px-margin flex flex-col gap-2';
   el.innerHTML=(d14.length?`<div class="rounded-xl bg-error-container text-on-error-container px-space-md py-3 text-label-md font-semibold">⚠ تنبيه عقد: ${d14.length} عاملة ينتهي عقدها خلال أسبوعين — ${d14.map(w=>esc(w.name)+' ('+esc(w.contract_end)+')').join(' • ')}</div>`:'')+(d90.length?`<div class="rounded-xl bg-tertiary-fixed text-on-tertiary-fixed-variant px-space-md py-3 text-label-md">تنبيه مبكر: ${d90.length} عقد ينتهي خلال ٩٠ يوم — ${d90.map(w=>esc(w.name)+' ('+esc(w.contract_end)+')').join(' • ')}</div>`:'')+(war.length?`<div class="rounded-xl bg-secondary-container text-on-secondary-container px-space-md py-3 text-label-md">ضمان استقدام ينتهي خلال شهر: ${war.map(w=>esc(w.name)+' ('+esc(w.warranty_end)+')').join(' • ')}</div>`:'');
   tblBox.parentElement.insertBefore(el,tblBox);
  }
 }
 document.querySelectorAll('[data-arch]').forEach(b=>{
  const r=list.find(x=>String(x.id)===b.dataset.arch);if(!r)return;const td=b.parentElement;if(td.querySelector('[data-wkx]'))return;
  const mk=(t,ic,fn)=>{const btn=document.createElement('button');btn.className='px-2 py-1 rounded-lg text-label-sm hover:bg-surface-container text-secondary flex items-center gap-1 mx-auto mt-1';btn.innerHTML='<span class="material-symbols-outlined text-body-md">'+ic+'</span>'+t;btn.setAttribute('data-wkx','1');btn.onclick=fn;td.appendChild(btn)};
  if(!r.has_pdf)mk('رفع السيرة','upload_file',()=>{const inp=document.createElement('input');inp.type='file';inp.accept='application/pdf';inp.onchange=async()=>{const f=inp.files[0];if(!f)return;if(f.size>15*1024*1024)return alert('الحد الأقصى 15 ميجابايت');if(!/\.pdf$/i.test(f.name))return alert('الملف يجب أن يكون PDF');const b64=await new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(String(fr.result).split(',')[1]);fr.readAsDataURL(f)});const up=await api('/api/attachments','POST',{worker_id:r.id,filename:f.name,type:'application/pdf',data:b64,source:'ملف العاملة',created:TODAY});if(!up||up.error)return alert('تعذر حفظ السيرة: '+((up&&up.error)||''));const out=await api('/api/workers/'+r.id,'PATCH',{cv_name:f.name,has_pdf:true});if(out&&out.ok)load();else alert('تعذر تحديث ملف العاملة')};inp.click()});
  else mk('عرض السيرة','description',()=>window.open('/api/workers/'+r.id+'/cv','_blank'));
  mk('سجل الحركات','history',async()=>{const ms=(await api('/api/movements')).filter(m=>m.worker===r.name||(m.text||'').includes(r.name));
   const el=document.createElement('div');el.className='fixed inset-0 bg-black/40 z-[80] flex items-center justify-center p-4';
   el.innerHTML=`<div class="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-2 max-h-[80vh]"><div class="font-headline-sm text-headline-sm text-primary">سجل حركات ${esc(r.name)}</div><div class="overflow-y-auto flex flex-col gap-1">${ms.length?ms.map(m=>`<div class="bg-surface-container-low rounded-lg px-3 py-2 text-label-md">${esc(m.text)}<span class="block text-label-sm text-outline mt-1">${esc(m.created||'')} • ${esc(m.who||'')} • ${esc(m.source||'')}</span></div>`).join(''):'<p class="text-outline text-label-md py-2">لا توجد حركات مسجلة بعد</p>'}</div><button id="wkClose" class="px-4 py-2 rounded-lg bg-surface-container text-on-surface self-end">إغلاق</button></div>`;
   el.querySelector('#wkClose').onclick=()=>el.remove();el.onclick=e=>{if(e.target===el)el.remove()};document.body.appendChild(el)});
  if(r.status!=='متاحة فوري')mk('رجوع من كفيل','keyboard_return',async()=>{const reason=await __pr('سبب الرجوع من الكفيل (اختياري):','');if(reason===null)return;const res=await api('/api/workers/'+r.id+'/return','POST',{reason});if(res&&res.error)return alert(res.error);load()});
  else mk('إنهاء متاحة فوري','undo',async()=>{await api('/api/workers/'+r.id,'PATCH',{status:'available'});load()});
 })}

// ===== بروفايل المستخدم =====
async function profileView(){
 const me=await api('/api/profile');
 const joined=String(me.created||'').slice(0,10);
 const last=me.last_login?String(me.last_login).replace('T',' ').slice(0,16):'—';
 root.innerHTML=`<div class="px-margin py-space-lg flex flex-col gap-space-lg max-w-5xl">
 <div class="flex flex-col gap-1"><div class="flex items-center gap-space-xs text-secondary font-label-md text-label-md"><span class="material-symbols-outlined text-body-md" style="font-variation-settings:'FILL' 1;">account_circle</span><span>حسابي</span></div><h1 class="font-headline-xl text-headline-xl text-primary font-bold">بروفايلي</h1><p class="font-body-md text-body-md text-on-surface-variant">بياناتك الشخصية وصورة حسابك. الاسم والجوال والبريد يظهرون لفريق العمل، وتقدر تغيّر كلمة المرور من هنا.</p></div>
 <div class="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-start">
  <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col items-center gap-space-sm text-center">
   <div id="pfAv">${ava(me.name,me.photo||'',20)}</div>
   <label class="px-space-md py-2 rounded-lg bg-surface-container hover:bg-surface-container-high cursor-pointer text-label-md">تغيير الصورة<input id="pfFile" type="file" accept="image/*" class="hidden"></label>
   <div class="flex flex-col gap-0.5 mt-1"><span class="font-headline-sm text-headline-sm text-primary font-bold">${esc(me.name||'')}</span><span class="font-label-sm text-label-sm text-outline">${esc(me.job||me.role||'')}</span></div>
   <span class="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold">${esc(me.role||'موظف')}</span>
   <div class="w-full flex flex-col gap-2 mt-space-sm pt-space-sm border-t border-surface-container-high/50 text-right">
    <div class="flex items-center justify-between font-label-sm text-label-sm"><span class="text-outline">البريد / الدخول</span><span class="text-on-surface" dir="ltr">${esc(me.login||'—')}</span></div>
    <div class="flex items-center justify-between font-label-sm text-label-sm"><span class="text-outline">آخر دخول</span><span class="text-on-surface" dir="ltr">${esc(last)}</span></div>
    <div class="flex items-center justify-between font-label-sm text-label-sm"><span class="text-outline">الحساب منذ</span><span class="text-on-surface" dir="ltr">${esc(joined||'—')}</span></div>
   </div>
  </div>
  <div class="lg:col-span-2 flex flex-col gap-gutter">
   <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
    <h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-1"><span class="material-symbols-outlined text-body-lg text-secondary">badge</span>البيانات الشخصية</h2>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-space-md">
     <label class="flex flex-col gap-1 text-label-md text-on-surface-variant">الاسم<input id="pfName" value="${esc(me.name||'')}" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
     <label class="flex flex-col gap-1 text-label-md text-on-surface-variant">المسمى الوظيفي<input id="pfJob" value="${esc(me.job||'')}" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" placeholder="مثال: مدير الموارد البشرية"></label>
     <label class="flex flex-col gap-1 text-label-md text-on-surface-variant">رقم الجوال<input id="pfPhone" value="${esc(me.phone||'')}" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
     <label class="flex flex-col gap-1 text-label-md text-on-surface-variant">البريد الإلكتروني (يُستخدم للدخول)<input id="pfLogin" value="${esc(me.login||'')}" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
     <label class="flex flex-col gap-1 text-label-md text-on-surface-variant md:col-span-2">الفرع / القسم<input id="pfBranch" value="${esc(me.branch||'')}" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" placeholder="مثال: الإدارة العامة (الرياض)"></label>
    </div>
    <div id="pfMsg" class="text-label-md"></div>
    <div class="flex justify-end"><button id="pfSave" class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary flex items-center gap-1"><span class="material-symbols-outlined text-body-md">save</span>حفظ البيانات</button></div>
   </div>
   <div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
    <h2 class="font-headline-sm text-headline-sm text-primary flex items-center gap-1"><span class="material-symbols-outlined text-body-lg text-secondary">lock</span>تغيير كلمة المرور</h2>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-space-md">
     <label class="flex flex-col gap-1 text-label-md text-on-surface-variant">كلمة المرور الجديدة<input id="pfPw1" type="password" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
     <label class="flex flex-col gap-1 text-label-md text-on-surface-variant">تأكيد كلمة المرور<input id="pfPw2" type="password" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
    </div>
    <div id="pfMsg2" class="text-label-md"></div>
    <div class="flex justify-end"><button id="pfPwSave" class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary">تغيير كلمة المرور</button></div>
   </div>
  </div>
 </div></div>`;
 let photo=me.photo||'';
 $('#pfFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image();
  img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');const mn=Math.min(img.width,img.height);x.drawImage(img,(img.width-mn)/2,(img.height-mn)/2,mn,mn,0,0,96,96);photo=c.toDataURL('image/jpeg',0.8);$('#pfAv').innerHTML=ava(me.name,photo,20)};
  img.src=URL.createObjectURL(f)};
 $('#pfSave').onclick=async()=>{const m=$('#pfMsg');
  const lg=$('#pfLogin').value.trim();
  if(lg&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lg)&&!/^[0-9+\-\s]{8,20}$/.test(lg)){m.className='text-label-md text-error';m.textContent='اكتب بريداً صحيحاً أو رقم جوال';return}
  const r=await api('/api/profile','PATCH',{name:$('#pfName').value,phone:$('#pfPhone').value,login:lg,job:$('#pfJob').value,branch:$('#pfBranch').value,photo});
  if(r&&r.error){m.className='text-label-md text-error';m.textContent=r.error}else{m.className='text-label-md text-secondary';m.textContent='اتحفظت البيانات ✓';window.__staff=null;setTimeout(()=>location.reload(),700)}};
 $('#pfPwSave').onclick=async()=>{const a=$('#pfPw1').value,b=$('#pfPw2').value,m=$('#pfMsg2');
  if(a!==b){m.className='text-label-md text-error';m.textContent='كلمتا المرور غير متطابقتين';return}
  const r=await api('/api/profile','PATCH',{password:a});
  if(r&&r.error){m.className='text-label-md text-error';m.textContent=r.error}else{m.className='text-label-md text-secondary';m.textContent='اتغيرت كلمة المرور ✓';$('#pfPw1').value='';$('#pfPw2').value=''}};
}

})();


// لوحة الموقع: بديل لوحة الأدمن في موقع العملاء (بيانات مستوردة من الموقع، قراءة فقط من ناحية الموقع)
async function siteView(){
 const root=document.querySelector('#app-root'),P=window.PAGE;
 const esc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const G=u=>fetch(u).then(r=>r.json()).then(r=>Array.isArray(r)?r:[]).catch(()=>[]);
 const [o,k,c,m]=await Promise.all([G('/api/orders'),G('/api/clients'),G('/api/complaints'),G('/api/movements')]);
 const so=o.filter(x=>x.source==='الموقع'),sk=k.filter(x=>x.source==='الموقع'),sc=c.filter(x=>x.source==='الموقع'),sm=m.filter(x=>x.source==='من الموقع');
 const ST={new:'جديد',select:'اختيار عاملة',contract:'التعاقد',visa:'التأشيرة',travel:'السفر',arrival:'الوصول',delivery:'التسليم',warranty:'الضمان'};
 const CS={new:'جديدة',review:'قيد المراجعة',closed:'مغلقة'};
 const CB={new:'bg-error-container text-on-error-container',review:'bg-tertiary-fixed text-on-tertiary-fixed-variant',closed:'bg-secondary-container text-on-secondary-container'};
 const newReq=so.filter(x=>x.stage==='new'),newC=sc.filter(x=>x.status==='new'),unassigned=[...so.filter(x=>!x.assignee&&x.stage==='new'),...sc.filter(x=>!x.assignee&&x.status!=='closed')].length,pend=sk.filter(x=>x.status==='pending');
 const card=(l,n,ic,t,foot,href)=>`<a href="${href}" class="rounded-xl bg-surface-container-lowest p-space-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"><div class="flex items-center justify-between"><span class="font-label-sm text-label-sm text-outline tracking-wider">${l}</span><div class="w-9 h-9 rounded-lg bg-surface-container-highest flex items-center justify-center ${t}"><span class="material-symbols-outlined text-headline-sm">${ic}</span></div></div><div class="my-space-sm font-headline-xl text-headline-xl ${t} font-bold">${n}</div><p class="font-label-sm text-label-sm text-on-surface-variant truncate">${foot}</p></a>`;
 const th=h=>`<th class="px-space-md text-right">${h}</th>`;
 const empty=cols=>`<tr><td colspan="${cols}" class="px-space-md py-6 text-center text-outline">لا توجد بيانات بعد. تأكدي من تفعيل ربط الموقع (SITE_SUPABASE_URL في ملف .env).</td></tr>`;
 const reqRows=so.slice(0,8).map(r=>`<tr class="border-b border-surface-container-high/40 h-12"><td class="px-space-md font-semibold">${esc(r.client)}<div class="text-outline font-label-sm">${esc(r.phone||'')}</div></td><td>${esc(r.job||'-')}</td><td>${esc(r.nationality||'-')}</td><td>${esc(r.worker_ref||'-')}</td><td><span class="px-2 py-0.5 rounded-full font-label-sm ${r.stage==='new'?'bg-tertiary-fixed text-on-tertiary-fixed-variant':'bg-surface-container text-on-surface'}">${ST[r.stage]||esc(r.stage)}</span></td><td>${esc(r.created||'')}</td></tr>`).join('');
 const cRows=sc.slice(0,8).map(r=>`<tr class="border-b border-surface-container-high/40 h-12"><td class="px-space-md font-semibold">${esc(r.client||'')}</td><td class="max-w-md truncate">${esc(r.subject||'')}</td><td><span class="px-2 py-0.5 rounded-full font-label-sm ${CB[r.status]||CB.new}">${CS[r.status]||esc(r.status)}</span></td><td>${esc(r.created||'')}</td></tr>`).join('');
 const kRows=sk.slice(0,8).map(r=>`<tr class="border-b border-surface-container-high/40 h-12"><td class="px-space-md font-semibold">${esc(r.name)}</td><td>${esc(r.phone||'')}</td><td><span class="px-2 py-0.5 rounded-full font-label-sm ${r.status==='pending'?'bg-tertiary-fixed text-on-tertiary-fixed-variant':r.status==='subscriber'?'bg-surface-container text-on-surface':'bg-secondary-container text-on-secondary-container'}">${r.status==='pending'?'بانتظار المراجعة':r.status==='subscriber'?'مشترك موقع':'نشط'}</span></td><td>الموقع</td><td>${esc(r.created||'')}</td></tr>`).join('');
 const panel=(t,sub,link,href,head,body,cols)=>`<section class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden"><div class="flex flex-wrap items-center justify-between gap-2 px-space-md py-3"><div><div class="font-headline-sm text-headline-sm text-primary">${t}</div><div class="text-outline font-label-sm">${sub}</div></div><a href="${href}" class="text-secondary font-label-md hover:underline">${link} ←</a></div><div class="overflow-x-auto"><table class="w-full text-right min-w-[640px]"><thead><tr class="bg-surface-container-low text-outline font-label-md h-12">${head.map(th).join('')}</tr></thead><tbody>${body||empty(cols)}</tbody></table></div></section>`;
 root.innerHTML=`<div class="relative px-margin py-space-lg flex flex-col gap-space-lg bg-surface-container-low"><div class="flex flex-col gap-1"><div class="flex items-center gap-space-xs text-secondary font-label-md text-label-md"><span class="material-symbols-outlined text-body-md" style="font-variation-settings:'FILL' 1;">web</span><span>${esc(P.kicker)}</span></div><h1 class="font-headline-xl text-headline-xl text-primary font-bold tracking-tight">${esc(P.title)}</h1><p class="font-body-md text-body-md text-on-surface-variant max-w-2xl">${esc(P.sub)}</p></div>
 <div class="grid grid-cols-2 lg:grid-cols-5 gap-space-md">${card('طلبات جديدة من الموقع',newReq.length+sm.length,'inbox','text-primary','لم يتم التواصل معها بعد','/recruitment-workflow')}${card('إجمالي طلبات الموقع',so.length+sm.length,'web','text-primary','استقدام '+so.length+' · تأجير '+sm.length,'/recruitment-workflow')}${card('شكاوى جديدة',newC.length,'fmd_bad','text-error','تحتاج إلى تواصل الإدارة','/complaints-disputes')}${card('عملاء من الموقع',sk.length,'person_add','text-primary',pend.length+' بانتظار المراجعة','/clients')}${card('بلا موظف مسؤول',unassigned,'assignment_ind','text-error','طلبات وشكاوى لم يستلمها أحد','/recruitment-workflow')}</div>
 ${panel('طلبات الموقع (استقدام)','آخر 8 طلبات جاءت من الموقع','عرض كل الطلبات','/recruitment-workflow',['العميل','المهنة','الجنسية','رقم العاملة','المرحلة','التاريخ'],reqRows,6)}
 ${panel('شكاوى الموقع','تشمل ما كتبه العملاء في مساعد الموقع','فتح سجل الشكاوى','/complaints-disputes',['الجوال / العميل','الشكوى','الحالة','التاريخ'],cRows,4)}
 ${panel('عملاء جاءوا من الموقع','مسجلون في قاعدة العملاء ومصدرهم: الموقع','فتح قاعدة العملاء','/clients',['الاسم','الجوال','الحالة','المصدر','التاريخ'],kRows,5)}
 <p class="text-outline font-label-sm">يتم سحب الطلبات والشكاوى من الموقع تلقائياً كل دقيقة (اتجاه واحد: من الموقع إلى النظام). المحتوى وحسابات موظفي الموقع تبقى في لوحة admin الخاصة بالموقع.</p></div>`;
}


// تضمين لوحة الأدمن الأصلية لموقع العملاء كما هي (من مجلد site/) داخل النظام، مع إخفاء قائمتها الجانبية فقط لأن قائمة النظام تحل محلها.
function siteFrame(){
 const root=document.querySelector('#app-root'),P=window.PAGE;
 root.innerHTML='<div id="siteMsg"></div><iframe id="siteFrame" style="width:100%;border:0;display:block;height:calc(100vh - 64px);background:#fff"></iframe>';
 const f=document.querySelector('#siteFrame');
 f.addEventListener('load',()=>{try{const d=f.contentDocument;if(!d.head)return;const st=d.createElement('style');st.textContent='.admin-sidebar,.sidebar-scrim,.mobile-menu-button{display:none!important}.admin-layout{display:block!important}.workspace{grid-column:1!important;margin:0!important}[data-signout],[data-logout]{display:none!important}';d.head.appendChild(st);const hide=()=>d.querySelectorAll('button').forEach(b=>{if(b.textContent.trim()==='تسجيل الخروج')b.style.display='none'});hide();new MutationObserver(hide).observe(d.body,{childList:true,subtree:true})}catch(e){}});
 (async()=>{try{const r=await fetch('/api/site-session').then(x=>x.json());if(r.session&&r.key){localStorage.setItem(r.key,JSON.stringify(r.session))}else if(r.error){document.querySelector('#siteMsg').innerHTML='<div class="m-4 px-4 py-3 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-lg">'+r.error+'. تقدري تسجلي دخول يدوي في الشاشة اللي تحت.</div>'}}catch(e){}
  f.src='/site/admin/'+P.frame
})();
}

// ===== سجل العاملة من صفحة السكن =====
if(location.pathname==='/housing-workers'){(function(){
 const $q=(x,r=document)=>r.querySelector(x);
 const escH=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const apiH=(u,m='GET',b)=>fetch(u,{method:m,headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());
 document.addEventListener('click',async e=>{
 const tr=e.target.closest('#app-root tbody tr');if(!tr||e.target.closest('button,input,select,a'))return;
 const td=tr.querySelector('td');const nm=td?td.textContent.trim():'';if(!nm||nm.includes('لا يوجد'))return;
 let md=document.getElementById('wRecModal');
 if(!md){md=document.createElement('div');md.id='wRecModal';md.className='fixed inset-0 bg-black/40 z-[70] flex items-center justify-center p-4 hidden';md.innerHTML='<div id="wRecBody" class="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-xl p-space-lg max-h-[85vh] overflow-y-auto"></div>';document.body.appendChild(md);md.onclick=ev=>{if(ev.target===md)md.classList.add('hidden')}}
 $q('#wRecBody').innerHTML='<div class="text-outline p-4 text-center">جار تحميل سجل العاملة...</div>';md.classList.remove('hidden');
 const [mv,os,rs,cs,ws,hs]=await Promise.all(['movements','orders','rentals','complaints','workers','housing'].map(x=>apiH('/api/'+x).catch(()=>[])));
 const w=ws.find(x=>x.name===nm)||{};
 const mm=mv.filter(x=>x.worker===nm),mo=os.filter(x=>x.worker===nm),mr=rs.filter(x=>x.worker===nm),mc=cs.filter(x=>(x.subject||'').includes(nm)||(x.text||'').includes(nm));
 const hh=hs.filter(x=>x.name===nm);const h0=hh[0];
 const cnt=(t,n)=>`<div class="p-3 rounded-lg bg-surface-container-low text-center"><div class="font-headline-md text-primary font-bold">${n}</div><div class="text-label-sm text-outline">${t}</div></div>`;
 $q('#wRecBody').innerHTML=`<h2 class="font-headline-sm text-headline-sm text-primary mb-1">${escH(nm)}</h2><div class="text-label-md text-outline mb-3">${escH([w.ref,w.nationality,w.job].filter(Boolean).join(' · '))}${w.status?' — الحالة: '+escH(w.status):''}</div>
 ${h0?`<div class="p-2 mb-3 rounded-lg bg-surface-container-low text-label-md">السكن: ${escH(h0.building||'')}${h0.purpose?' · '+escH(h0.purpose):''}${h0.contract_start?` · عقد السكن: ${escH(h0.contract_start)} إلى ${escH(h0.contract_end||'')}`:''}</div>`:''}
 <div class="grid grid-cols-3 gap-2 mb-3">${cnt('مرات استقدام',mo.length)}${cnt('مرات إيجار',mr.length)}${cnt('مشاكل/شكاوى',mc.length)}</div>
 <div class="font-label-md font-semibold mb-2">سجلها منذ وصولها للشركة:</div>
 ${mm.length?mm.map(m=>`<div class="p-2 mb-1 rounded-lg bg-surface-container-low text-label-md flex justify-between gap-2"><span>${escH(m.text)}</span><span class="text-outline whitespace-nowrap">${escH(m.created||'')}</span></div>`).join(''):'<div class="text-outline text-label-md mb-2">لا توجد حركات مسجلة</div>'}
 ${mc.length?`<div class="font-label-md font-semibold mt-3 mb-2">المشاكل المرتبطة بها:</div>`+mc.map(x=>`<div class="p-2 mb-1 rounded-lg bg-error-container/30 text-label-md flex justify-between gap-2"><span>${escH(x.subject||x.text||'')}</span><span class="text-outline whitespace-nowrap">${escH(x.created||'')}</span></div>`).join(''):''}
 <button id="wRecClose" class="mt-3 px-4 py-2 rounded-lg bg-surface-container">إغلاق</button>`;
 $q('#wRecClose').onclick=()=>md.classList.add('hidden')},true)})()}

// ===== هوية الشركة (السايد بار -> اسم + لوجو + 3 تدرجات جاهزة) =====
(function(){
 const $q=(x,r=document)=>r.querySelector(x);
 const apiB=(u,m='GET',b)=>fetch(u,{method:m,headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined}).then(async r=>{if(!r.ok)throw new Error('http_'+r.status);return r.json()});
 const THEMES=[['navy','كحلي الحصان','#0f2744','#1a4f9c'],['green','أخضر هادئ','#0d6e5f','#14a37f'],['violet','بنفسجي دافئ','#4a3a8c','#8a5fc0']];
 let BR={};
 function applyBrand(){
  const nm=BR.brand_name||'';
  if(nm){const s=$q('#sidebar span.font-headline-sm');if(s)s.textContent=nm;const t=document.title.split('|');document.title=(t.length>1?nm+' |'+t.slice(1).join('|'):nm)}
  if(BR.brand_logo){const ic=$q('#sidebar .w-10.h-10');if(ic)ic.innerHTML='<img src="'+BR.brand_logo+'" class="w-10 h-10 rounded-xl object-cover" alt="">'}
  let st=document.getElementById('brandCss');if(!st){st=document.createElement('style');st.id='brandCss';document.head.appendChild(st)}
  let css='';
  if(BR.brand_primary){const bg=BR.brand_primary2?('linear-gradient(135deg,'+BR.brand_primary+','+BR.brand_primary2+')'):BR.brand_primary;
   css+='.bg-primary-container{background:'+bg+'!important}.hover\\:bg-primary:hover{background:'+bg+'!important}.text-primary{color:'+BR.brand_primary+'!important}'}
  st.textContent=css
 }
 async function boot(){
  try{BR=await apiB('/api/settings')}catch(_){BR={}}
  applyBrand();
  const logo=$q('#sidebar .w-10.h-10');if(!logo)return;
  const box=logo.parentElement;box.style.cursor='pointer';box.title='هوية الشركة — اضغط للتخصيص';
  box.addEventListener('click',()=>{
   let md=document.getElementById('brandModal');
   if(!md){md=document.createElement('div');md.id='brandModal';md.className='fixed inset-0 bg-black/40 z-[80] flex items-center justify-center p-4';
    md.innerHTML='<div class="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-md p-space-lg flex flex-col gap-space-md"><h2 class="font-headline-sm text-headline-sm text-primary">هوية الشركة</h2><label class="flex flex-col gap-1 text-label-md text-on-surface-variant">اسم الشركة<input id="brName" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" placeholder="الحصان"></label><label class="flex flex-col gap-1 text-label-md text-on-surface-variant">البريد الرسمي (يظهر في الموقع)<input id="brEmail" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" placeholder="info@example.com"></label><label class="flex flex-col gap-1 text-label-md text-on-surface-variant">رقم الهاتف كما يظهر للعملاء<input id="brPhone" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" placeholder="+966 ..."></label><label class="flex flex-col gap-1 text-label-md text-on-surface-variant">واتساب خدمة العملاء (أرقام فقط بالمفتاح الدولي)<input id="brWhatsapp" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" placeholder="9665xxxxxxxx"></label><label class="flex flex-col gap-1 text-label-md text-on-surface-variant">العنوان (يظهر في الموقع)<input id="brAddr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" placeholder="المدينة، المملكة العربية السعودية"></label><div class="text-label-md text-on-surface-variant">ألوان الهوية (٣ اختيارات جاهزة — اللوجو لا يتأثر):</div><div id="brThemes" class="grid grid-cols-3 gap-2"></div><label class="flex flex-col gap-1 text-label-md text-on-surface-variant">اللوجو (يظهر في النظام والموقع)<input id="brLogo" type="file" accept="image/*" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label><div id="brMsg" class="text-label-md text-error"></div><div class="flex gap-space-sm justify-end"><button type="button" id="brCancel" class="px-space-md py-2 rounded-lg bg-surface-container">إلغاء</button><button id="brSave" class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary">حفظ وتحديث فوري</button></div></div>';
    document.body.appendChild(md);
    const tw=$q('#brThemes',md);
    tw.innerHTML=THEMES.map(([k,l,c1,c2])=>`<button type="button" data-th="${k}" class="brTh h-14 rounded-lg border-2 border-transparent flex items-end p-2" style="background:linear-gradient(135deg,${c1},${c2})"><span class="text-white text-label-sm font-bold" style="text-shadow:0 1px 2px rgba(0,0,0,.4)">${l}</span></button>`).join('');
    let sel=BR.brand_theme||'navy';
    const mark=()=>tw.querySelectorAll('.brTh').forEach(b=>b.style.borderColor=b.dataset.th===sel?'#0b1c30':'transparent');
    tw.querySelectorAll('.brTh').forEach(b=>b.onclick=()=>{sel=b.dataset.th;mark()});mark();
    md.onclick=ev=>{if(ev.target===md)md.classList.add('hidden')};
    $q('#brCancel',md).onclick=()=>md.classList.add('hidden');
    $q('#brLogo',md).onchange=e=>{const f=e.target.files[0];if(f&&f.size>500000){$q('#brMsg').textContent='حجم الصورة كبير — الحد 500KB';e.target.value=''}};
    $q('#brSave',md).onclick=async()=>{
     const th=THEMES.find(x=>x[0]===sel)||THEMES[0];
     const out={brand_name:$q('#brName',md).value.trim(),brand_theme:th[0],brand_primary:th[2],brand_primary2:th[3],brand_accent:'',brand_email:$q('#brEmail',md).value.trim(),brand_phone:$q('#brPhone',md).value.trim(),brand_whatsapp:$q('#brWhatsapp',md).value.replace(/\D/g,''),brand_address:$q('#brAddr',md).value.trim()};
     const f=$q('#brLogo',md).files[0];
     if(f)out.brand_logo=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)});
     try{BR=await apiB('/api/settings','PUT',out);applyBrand();md.classList.add('hidden')}catch(e2){$q('#brMsg').textContent='التعديل متاح للمدير فقط'}
    }}
   $q('#brName',md).value=BR.brand_name||'';
   $q('#brEmail',md).value=BR.brand_email||'';$q('#brPhone',md).value=BR.brand_phone||'';$q('#brWhatsapp',md).value=BR.brand_whatsapp||'';$q('#brAddr',md).value=BR.brand_address||'';
   md.classList.remove('hidden')});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

// ===== تنبيه كلمة المرور المؤقتة: يظهر لأي حساب عليه must_change حتى يغيّرها =====
(function(){
 const show=me=>{if(!me||!me.must_change||document.getElementById('pwMustChange'))return;const b=document.createElement('div');b.id='pwMustChange';b.style.cssText='position:fixed;bottom:16px;inset-inline:16px;z-index:90;display:flex;align-items:center;justify-content:center;gap:12px;padding:12px 16px;border-radius:12px;background:#7a2e2e;color:#fff;font-weight:600;box-shadow:0 4px 16px rgba(0,0,0,.25)';const s=document.createElement('span');s.textContent='كلمة المرور الحالية مؤقتة — غيّريها الآن من صفحة بروفايلي.';const a=document.createElement('a');a.href='/profile';a.textContent='تغيير كلمة المرور';a.style.cssText='background:#fff;color:#7a2e2e;padding:6px 14px;border-radius:8px;text-decoration:none;font-weight:700';b.append(s,a);document.body.appendChild(b)};
 (window.__meP||Promise.resolve(null)).then(show).catch(()=>{});
})();

// ===== لوحة التحكم: وصول العاملات خلال يومين + تذكير واتساب =====
if(location.pathname==='/dashboard'||location.pathname==='/'){setTimeout(async()=>{
 try{
 const esc2=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const S2=await window.__summaryData();if(!S2)return;const ords=S2.orders||[],cls=ords.map(o=>({name:o.client,phone:o.phone||''}));
 const t0=new Date();t0.setHours(0,0,0,0);const t2=t0.getTime()+3*864e5;
 const arr=ords.filter(o=>o.ticket&&o.ticket_date&&o.stage!=='done'&&(()=>{const t=new Date(o.ticket_date).getTime();return t>=t0.getTime()&&t<t2})());
 const mn=document.querySelector('main');if(!mn)return;
 let card=document.getElementById('arrCard');
 if(!card){card=document.createElement('div');card.id='arrCard';card.className='px-margin pt-space-lg';mn.insertBefore(card,mn.firstChild)}
 if(!arr.length){card.innerHTML='';return}
 card.innerHTML=`<button id="arrBtn" class="w-full flex items-center justify-between p-4 rounded-xl bg-secondary-container text-on-secondary-container shadow-sm"><span class="font-headline-sm font-bold">✈️ وصول عاملات خلال يومين: ${arr.length}</span><span class="text-label-md">اضغطي لإرسال تذكير واتساب للعملاء</span></button><div id="arrList" class="hidden mt-2 p-4 rounded-xl bg-surface-container-lowest shadow-sm"></div>`;
 card.querySelector('#arrBtn').onclick=()=>{const l=card.querySelector('#arrList');l.classList.toggle('hidden');if(l.classList.contains('hidden'))return;
  l.innerHTML=arr.map(o=>`<div class="flex flex-wrap items-center justify-between gap-2 p-2 border-b border-surface-container-high/40"><span class="text-body-md"><b>${esc2(o.client)}</b> — العاملة ${esc2(o.worker||'—')} · ${esc2(o.ticket_date).replace('T',' ')}${o.ticket_from||o.ticket_to?` (${esc2(o.ticket_from||'')} ← ${esc2(o.ticket_to||'')})`:''}</span><button data-wa="${o.id}" class="px-3 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container text-label-sm font-bold">إرسال تذكير واتساب</button></div>`).join('');
  l.querySelectorAll('[data-wa]').forEach(b=>b.onclick=()=>{const o=ords.find(x=>String(x.id)===String(b.dataset.wa));const c=cls.find(x=>x.name===o.client)||{};let d=String(c.phone||'').replace(/\D/g,'');if(d.startsWith('0'))d='966'+d.slice(1);if(!d)return alert('لا يوجد رقم جوال للعميل '+o.client);const msg='هلا وغلا '+o.client+' ✨\nنحب نطمنكم إن العاملة '+(o.worker||'')+' بتوصل بإذن الله خلال يومين ('+o.ticket_date.replace('T',' ')+(o.ticket_to?' — مطار '+o.ticket_to:'')+') ✈️🤍';window.open('https://wa.me/'+d+'?text='+encodeURIComponent(msg),'_blank')})};
 }catch(e){}},900)}

// ===== إعادة تعيين النظام (للمدير فقط — صفحة المستخدمون والصلاحيات) =====
if(location.pathname==='/users-permissions'||location.pathname==='/employees'){setTimeout(async()=>{
 const r0=document.getElementById('app-root');if(!r0)return;
 let meR={};try{meR=await fetch('/api/me').then(x=>x.json())}catch(_){}
 if(meR.role!=='المدير')return;
 const card=document.createElement('div');card.className='px-margin pb-space-2xl';
 card.innerHTML=`<details class="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg"><summary class="cursor-pointer font-label-md text-label-md text-outline">منطقة الخطر — إعادة تعيين النظام</summary><div class="mt-space-md bg-error-container/20 border border-error/30 rounded-xl p-space-lg"><div class="font-headline-sm text-headline-sm text-error mb-1">منطقة الخطر — إعادة تعيين النظام</div><p class="text-body-sm text-on-surface-variant mb-3">يمسح كل بيانات الشغل نهائياً: العملاء، العاملات، الطلبات، العقود، السكن، الحركات، الشكاوى، الرواتب، المرفقات، الباقات، الموظفون، وطلبات الموقع. يحتفظ فقط بحسابات الدخول وإعدادات الهوية والصلاحيات ومحتوى الموقع. لا يمكن التراجع.</p><button id="sysReset" class="px-4 py-2 rounded-lg bg-error text-on-error font-bold">مسح كل البيانات والبدء من جديد</button></div></details>`;
 r0.appendChild(card);
 card.querySelector('#sysReset').onclick=async()=>{
  if(!await __cf('سيتم مسح كل بيانات النظام نهائياً. متابعة؟'))return;
  if(!await __cf('تأكيد أخير: كل العملاء والعاملات والطلبات والعقود ستحذف بلا رجعة. هل أنت متأكد؟'))return;
  const r=await fetch('/api/admin/reset',{method:'POST',headers:{'content-type':'application/json'}}).then(x=>x.json()).catch(()=>({}));
  if(r&&r.ok){alert('تم مسح كل البيانات. النظام الآن جديد.');location.href='/dashboard'}else alert(r&&r.error?r.error:'حدث خطأ')}} ,800)}

// ===== بوب اب تفاصيل موحد لكل الجداول + مزامنة تلقائية عند الرجوع للصفحة =====
(function(){const $q=s=>document.querySelector(s);
const escH=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const apiH=async(u,m,b)=>{const r=await fetch(u,{method:m||'GET',headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined});if(!r.ok){let e={};try{e=await r.json()}catch(_){}throw new Error(e.error||'خطأ')}return r.json().catch(()=>({}))};
const LBL={name:'الاسم',phone:'الجوال',mobile:'الجوال',nationality:'الجنسية',status:'الحالة',stage:'المرحلة',price:'المبلغ / السعر',cost:'التكلفة',client:'العميل',worker:'العاملة',job:'المهنة',start:'تاريخ البداية',end:'تاريخ النهاية',entry:'تاريخ الدخول',exit:'تاريخ الخروج',days:'عدد الأيام',building:'المبنى',room:'الغرفة',purpose:'الغرض',no:'الرقم / رقم العقد',city:'المدينة',source:'المصدر',created:'تاريخ الإنشاء',ref:'الرقم المرجعي',salary:'الراتب',idno:'رقم الهوية',email:'البريد الإلكتروني',notes:'ملاحظات',assignee:'الموظف المسؤول',paid:'السداد (1=مسدد)',paid_amount:'المبلغ المحصل',paid_date:'تاريخ السداد',contract_start:'بداية العقد',contract_end:'نهاية العقد',avail:'متاحة لـ',age:'العمر',role:'الدور',username:'اسم المستخدم',month:'الشهر',amount:'المبلغ',kind:'النوع',eta:'الوصول المتوقع',arrived_at:'تاريخ الوصول الفعلي',delivered_at:'تاريخ التسليم',capacity:'السعة',floor:'الدور',rating:'التقييم',commission:'العمولة',address:'العنوان',login:'اسم الدخول',text:'النص',who:'بواسطة',title:'العنوان',type:'النوع',category:'التصنيف',country:'الدولة',ticket:'تذكرة محجوزة (1=نعم)',ticket_date:'تاريخ الرحلة',ticket_from:'مطار المغادرة',ticket_to:'مطار الوصول',dues:'مستحقات',complaints:'شكاوى'};
const NUMK=['age','salary','price','cost','days','paid_amount','capacity','floor','rating','commission','amount','deposit','total','weight','height','paid'];
const SKIP=['id','_rid','data','hash','pages','password','attachments'];
window.__openRec=function(entity,r,onSave){
 let md=$q('#recModal');
 if(!md){md=document.createElement('div');md.id='recModal';md.className='fixed inset-0 bg-black/40 z-[80] hidden flex items-center justify-center p-4';md.innerHTML='<div class="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-2xl p-space-lg max-h-[85vh] overflow-y-auto" id="recModalBody"></div>';document.body.appendChild(md);md.onclick=ev=>{if(ev.target===md)md.classList.add('hidden')}}
 const P=window.PAGE||{};const lab={};(P.columns||[]).forEach(c=>lab[c.key]=c.label);
 const keys=Object.keys(r).filter(k=>!SKIP.includes(k));
 const fld=k=>{const v=r[k]==null?'':r[k];const t=NUMK.includes(k)?'number':(/date|_at$|^start$|^end$|^entry$|^exit$|^created$|^eta$/.test(k)&&/^\d{4}-\d{2}-\d{2}$/.test(String(v)))?'date':'text';
  return `<div class="flex flex-col gap-1"><label class="text-label-sm text-on-surface-variant">${escH(lab[k]||LBL[k]||k)}</label><input name="${escH(k)}" ${t==='number'?'type="number" step="any"':t==='date'?'type="date"':'type="text"'} value="${escH(v)}" class="w-full px-space-sm py-1.5 rounded-lg bg-surface-container-low text-body-sm outline-none focus:ring-1 focus:ring-primary"></div>`};
 $q('#recModalBody').innerHTML=`<div class="flex items-center justify-between mb-space-md"><h2 class="font-headline-sm text-headline-sm text-primary">تفاصيل السجل</h2><button id="recModalX" class="material-symbols-outlined text-on-surface-variant hover:text-on-surface" type="button">close</button></div>
 <form id="recForm" class="grid grid-cols-1 sm:grid-cols-2 gap-space-sm">${keys.map(fld).join('')}</form>
 <div id="recErr" class="text-error text-body-sm mt-space-sm"></div>
 <div class="flex gap-space-sm mt-space-md"><button id="recSave" type="button" class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary font-label-md">حفظ التعديلات</button><button id="recClose" type="button" class="px-space-lg py-2 rounded-lg bg-surface-container text-on-surface font-label-md">إغلاق</button>${(entity==='rentals'||entity==='orders')?'<button id="recPrint" type="button" class="px-space-lg py-2 rounded-lg bg-surface-container text-on-surface font-label-md">طباعة العقد</button>':''}</div>`;
 {const pb=$q('#recPrint');if(pb)pb.onclick=()=>window.open('/contract/'+(entity==='rentals'?'rental':'order')+'/'+r.id,'_blank')}
 md.classList.remove('hidden');
 $q('#recModalX').onclick=$q('#recClose').onclick=()=>md.classList.add('hidden');
 $q('#recSave').onclick=async()=>{const d=Object.fromEntries(new FormData($q('#recForm')));NUMK.forEach(k=>{if(d[k]!=null&&d[k]!=='')d[k]=+d[k];else if(d[k]==='')delete d[k]});
  try{await apiH('/api/'+entity+'/'+r.id,'PATCH',d);md.classList.add('hidden');(onSave||function(){location.reload()})()}catch(er){$q('#recErr').textContent=er.message||'تعذر الحفظ'}}};
// الصفحات الثابتة: ضغطة على أي صف تفتح بوب اب التفاصيل
if(location.pathname==='/rental-contracts'){document.addEventListener('click',e=>{const b=e.target.closest('#exportContractsBtn');if(!b)return;const cols=[['no','رقم العقد'],['client','العميل'],['phone','جوال العميل'],['worker','العاملة'],['city','المدينة'],['start','تاريخ البداية'],['end','تاريخ النهاية'],['price','المبلغ الإجمالي'],['paid_amount','المبلغ المحصل'],['paid_date','تاريخ السداد'],['status','حالة العقد'],['assignee','الموظف المسؤول'],['created','تاريخ التسجيل']];location.href='/api/rentals/export.csv?cols='+encodeURIComponent(cols.map(c=>c.join(':')).join(','))})}
if(location.pathname==='/rental-contracts'){setTimeout(()=>{const tb=document.getElementById('tableBody');if(!tb)return;tb.addEventListener('click',async e=>{if(e.target.closest('button,a,select,input,.dropdown-menu'))return;const tr=e.target.closest('tr');if(!tr||!tr.dataset.rid)return;const rs=await apiH('/api/rentals');const r=rs.find(x=>String(x.id)===tr.dataset.rid);if(r)window.__openRec('rentals',r)})},700)}
if(location.pathname==='/worker-lifecycle'){setTimeout(()=>{const tb=document.querySelector('tbody');if(!tb)return;tb.addEventListener('click',async e=>{if(e.target.closest('button,a,select,input'))return;const tr=e.target.closest('tr');if(!tr||!tr.dataset.hid)return;const hs=await apiH('/api/housing');const h=hs.find(x=>String(x.id)===tr.dataset.hid);if(h)window.__openRec('housing',h)})},700)}
// مزامنة تلقائية: عند الرجوع للصفحة تُعاد القراءة من الخادم (إلا لو فيه نافذة مفتوحة أو كتابة جارية)
let _hid=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){_hid=Date.now();return}
 if(!_hid||Date.now()-_hid<2000)return;
 if(document.querySelector('.fixed.inset-0:not(.hidden)')||document.querySelector('#modal:not(.hidden)'))return;
 const q=document.getElementById('q');if(q&&q.value)return;
 if(document.activeElement&&['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))return;
 location.reload()});
(function(){
const HR_E=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HR_API=async(u,m,b)=>{const r=await fetch(u,{method:m||'GET',headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined});
 let j={};try{j=await r.json()}catch(_){}
 if(!r.ok)throw new Error(j.error||('خطأ '+r.status));return j};
/* ===== سجل نشاط الفريق ===== */
const AL_META={login:['تسجيل دخول','login','bg-surface-container text-on-surface'],open:['فتح قسم','folder_open','bg-surface-container text-on-surface'],create:['إضافة','add_circle','bg-secondary-container text-on-secondary-container'],edit:['تعديل','edit','bg-tertiary-fixed text-on-tertiary-fixed-variant'],approve:['قبول طلب','task_alt','bg-secondary-container text-on-secondary-container'],reject:['رفض طلب','block','bg-error-container text-on-error-container'],upload:['رفع مستند','upload_file','bg-tertiary-fixed text-on-tertiary-fixed-variant'],archive:['أرشفة','archive','bg-error-container text-on-error-container']};
if(location.pathname==='/audit-log'){(async()=>{
 const g=id=>document.getElementById(id);
 const st={page:1,per:50,employee:'',action:'',from:'',to:'',q:''};
 const qs=()=>{const p=new URLSearchParams();p.set('page',st.page);p.set('per',st.per);['employee','action','from','to','q'].forEach(k=>{if(st[k])p.set(k,st[k])});return p.toString()};
 const draw=async()=>{
  let d;try{d=await HR_API('/api/activity?'+qs())}catch(e){g('actBody').innerHTML='<tr><td colspan="6" class="px-space-md py-10 text-center text-error font-body-md">'+HR_E(e.message)+'</td></tr>';return}
  g('kToday').textContent=(d.stats.today||0).toLocaleString('en-US');
  g('kUsers').textContent=d.stats.users||0;
  g('kLast').textContent=d.stats.lastLogin?String(d.stats.lastLogin.ts).slice(11,16):'—';
  g('kLastSub').textContent=d.stats.lastLogin?(d.stats.lastLogin.employee+' • '+String(d.stats.lastLogin.ts).slice(0,10)):'لا يوجد دخول';
  g('actMeta').textContent='('+(d.total||0).toLocaleString('en-US')+' عملية — صفحة '+d.page+' من '+d.pages+')';
  if(g('fEmp').options.length<=1&&(d.employees||[]).length){g('fEmp').innerHTML='<option value="">كل الموظفين</option>'+d.employees.map(n=>'<option value="'+HR_E(n)+'">'+HR_E(n)+'</option>').join('');g('fEmp').value=st.employee}
  g('actBody').innerHTML=(d.rows||[]).length?d.rows.map(r=>{const m=AL_META[r.action]||[r.action||'—','bolt','bg-surface-container text-on-surface'];const ts=String(r.ts||'');
   return `<tr class="border-t border-surface-container-high/40 hover:bg-surface-container-low/40">
<td class="px-space-md py-3 font-label-sm text-label-sm text-on-surface-variant whitespace-nowrap" dir="ltr">${HR_E(ts.slice(0,10))} ${HR_E(ts.slice(11,16))}</td>
<td class="px-space-md py-3"><div class="flex items-center gap-2"><span class="w-7 h-7 rounded-full bg-surface-container text-primary flex items-center justify-center font-label-sm">${HR_E(String(r.employee||'؟').charAt(0))}</span><span class="font-label-md text-label-md text-primary">${HR_E(r.employee||'—')}</span></div></td>
<td class="px-space-md py-3"><span class="px-2.5 py-1 rounded-full ${m[2]} font-label-sm text-label-sm font-bold flex items-center gap-1 w-fit"><span class="material-symbols-outlined text-body-sm">${m[1]}</span>${m[0]}</span></td>
<td class="px-space-md py-3 font-label-md text-label-md text-on-surface">${HR_E(r.record||'—')}</td>
<td class="px-space-md py-3 font-label-sm text-label-sm text-on-surface-variant whitespace-nowrap">${HR_E(r.device||'—')}</td>
<td class="px-space-md py-3 font-body-sm text-body-sm text-on-surface-variant max-w-md">${HR_E(r.details||'—')}</td></tr>`}).join(''):'<tr><td colspan="6" class="px-space-md py-10 text-center text-outline font-body-md">لا توجد حركات مطابقة لهذا الفلتر.</td></tr>';
  const pb=(lbl,pg,dis)=>`<button type="button" ${dis?'disabled':''} data-pg="${pg}" class="px-3 py-1.5 rounded-lg ${dis?'text-outline/50':'bg-surface-container text-on-surface'}">${lbl}</button>`;
  g('actPager').innerHTML=`<span>عرض ${(d.rows||[]).length} من ${(d.total||0).toLocaleString('en-US')}</span><div class="flex items-center gap-1">${pb('السابق',d.page-1,d.page<=1)}<span class="px-2 text-on-surface">${d.page} / ${d.pages}</span>${pb('التالي',d.page+1,d.page>=d.pages)}</div>`;
  g('actPager').querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{st.page=+b.dataset.pg;draw()});
 };
 const apply=()=>{st.employee=g('fEmp').value;st.action=g('fAct').value;st.from=g('fFrom').value;st.to=g('fTo').value;st.q=g('fQ').value.trim();st.page=1;draw()};
 g('actApply').onclick=apply;
 g('fQ').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();apply()}});
 g('actReset').onclick=()=>{['fEmp','fAct','fFrom','fTo','fQ'].forEach(i=>g(i).value='');apply()};
 g('actExport').onclick=()=>{const p=new URLSearchParams();['employee','action','from','to','q'].forEach(k=>{if(st[k])p.set(k,st[k])});location.href='/api/activity/export.csv?'+p.toString()};
 draw();
})()}

/* ===== ملفات الموظفين (بطاقات + ملف الموظف) ===== */
const EF_FIELDS=[['name','الاسم','text',1],['idno','رقم الهوية / الإقامة','text',0],['phone','الجوال','text',0],['email','البريد الإلكتروني','text',0],['birth','تاريخ الميلاد','date',0],['hire','تاريخ بدء العمل','date',1],['insurance_exp','انتهاء التأمين الطبي','date',1],['address','العنوان','text',0],['emergency','جهة اتصال للطوارئ','text',0],['job','المسمى الوظيفي','text',1],['dept','القسم','text',1],['empno','الرقم الوظيفي','text',1],['delegate','المفوض باستكمال الملف','text',1]];
const EF_DOCS=[['iqama','الهوية / الإقامة'],['passport','الجواز'],['insurance','التأمين الطبي'],['contract','العقد']];
const EF_CORE=['name','phone','email','idno','birth','address','emergency','job','dept','hire','insurance_exp','photo'];
const efPct=(e,docs)=>{let d=0;EF_CORE.forEach(k=>{if(e&&e[k])d++});EF_DOCS.forEach(x=>{if((docs||[]).some(y=>y.kind===x[0]))d++});return Math.round(d/(EF_CORE.length+EF_DOCS.length)*100)};
const efSize=b=>{b=+b||0;return b>=1048576?(b/1048576).toFixed(1)+' ميجا':Math.max(1,Math.round(b/1024))+' ك.ب'};

if(location.pathname==='/employees'){(async()=>{
 const g=id=>document.getElementById(id);
 const NM=s=>String(s||'').trim();
 let emps=[],docs=[],people=[],pcounts={},tab='all',view='table',cur=null,curDocs=[],pending={photo:null,kind:null},me={};
 const byEmp=n=>docs.filter(d=>String(d.employee||'')===String(n||''));
 const LOCAL_PG=[['my-file','ملفي'],['employees','الموارد البشرية'],['audit-log','سجل نشاط الفريق'],['my-leaves','إجازاتي'],['leaves','الإجازات'],['hr-policies','سياسات الإجازات'],['dashboard','لوحة التحكم الرئيسية'],['clients','العملاء'],['website-hub','نظرة عامة الموقع'],['complaints-disputes','الشكاوى والبلاغات'],['recruitment-dashboard','متابعة الاستقدام'],['recruitment-workflow','عقود ومراحل الطلب'],['recruitment-import-export','الاستيراد والتصدير'],['recruitment-reports','تقارير الاستقدام'],['rental-dashboard','مؤشرات التأجير'],['rental-contracts','عقود التأجير'],['payroll-management','مسيرات الرواتب'],['payroll-packages','باقات التأجير'],['rental-reports','تقارير التأجير'],['rental-workers','إدارة العاملات'],['accommodation-dashboard','لوحة تحكم السكن'],['housing-workers','النزيلات في السكن'],['worker-lifecycle','سجل الحركات والدورة'],['performance','أداء الموظفين']];
 const PGL=(typeof PAGES_LIST!=='undefined'?PAGES_LIST.filter(x=>x[0]!=='users-permissions'):LOCAL_PG);
 const loadPeople=async()=>{try{const d=await HR_API('/api/hr-people');people=d.people||[];pcounts=d.counts||{}}catch(e){people=[];pcounts={}}};
 const personOf=id=>people.find(p=>String(p.empId)===String(id))||null;
 const STAT=(l,v,ic,tone)=>`<div class="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex items-center justify-between gap-2"><div class="flex flex-col gap-0.5"><span class="font-label-sm text-label-sm text-outline">${l}</span><span class="font-headline-sm text-headline-sm font-bold text-primary">${v}</span></div><span class="w-10 h-10 rounded-xl ${tone} flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-body-lg">${ic}</span></span></div>`;
 const drawStats=()=>{g('hrStats').innerHTML=STAT('إجمالي الأشخاص',people.length,'groups','bg-surface-container-high text-on-surface-variant')+STAT('لهم حساب دخول',pcounts.withLogin||0,'key','bg-secondary-container text-on-secondary-container')+STAT('بلا حساب',pcounts.noLogin||0,'person_add','bg-tertiary-fixed text-on-tertiary-fixed-variant')+STAT('حسابات معطّلة',pcounts.disabled||0,'block','bg-error-container text-on-error-container')};
 const isDis=p=>p.accStatus==='disabled'||p.empStatus==='disabled';
 const pgLbl=p=>p.pages==null?'حسب الدور':(p.pages.length?p.pages.length+' صفحة':'لوحة التحكم فقط');
 const matchTab=p=>{if(tab==='with')return !!p.userId;if(tab==='without')return !p.userId;if(tab==='disabled')return isDis(p);if(tab==='incomplete')return !!(p.empId&&p.pct<100);return true};
 const drawTable=()=>{
  const q=(g('empQ').value||'').trim().toLowerCase();
  const list=people.filter(p=>{if(!matchTab(p))return false;
   if(q&&!((p.name||'')+' '+(p.phone||'')+' '+(p.job||'')+' '+(p.dept||'')+' '+(p.login||'')).toLowerCase().includes(q))return false;return true});
  g('cAll').textContent=people.length;g('cWith').textContent=pcounts.withLogin||0;g('cWo').textContent=pcounts.noLogin||0;
  g('cInc').textContent=people.filter(p=>p.empId&&p.pct<100).length;g('cOff').textContent=pcounts.disabled||0;
  g('hrRows').innerHTML=list.map(p=>{
   const dis=isDis(p),av=p.photo?`<img src="${HR_E(p.photo)}" class="w-full h-full object-cover" alt="">`:HR_E(String(p.name||'؟').charAt(0));
   const pct=p.empId?`<div class="flex items-center gap-1.5"><div class="w-14 h-1.5 rounded-full bg-surface-container-high overflow-hidden"><div class="h-full rounded-full ${p.pct>=100?'bg-secondary':'bg-secondary-fixed-dim'}" style="width:${p.pct}%"></div></div><span class="font-label-sm text-label-sm ${p.pct>=100?'text-secondary':'text-tertiary'} font-bold">${p.pct}%</span></div>`:'<span class="font-label-sm text-label-sm text-outline">—</span>';
   const mine=me.login&&p.login&&String(p.login).toLowerCase()===String(me.login).toLowerCase();
   return `<tr class="border-t border-surface-container-high/40 hover:bg-surface-container-low/40">
    <td class="px-space-md py-3"><div class="flex items-center gap-2"><div class="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-label-md overflow-hidden shrink-0">${av}</div><div class="flex flex-col min-w-0"><span class="font-label-md text-label-md text-primary font-bold truncate">${HR_E(p.name||'—')}</span><span class="font-label-sm text-label-sm text-outline" dir="ltr">${HR_E(p.phone||'')}</span></div></div></td>
    <td class="px-3 py-3"><span class="font-label-sm text-label-sm text-on-surface-variant">${HR_E([p.job,p.dept].filter(Boolean).join(' • ')||'—')}</span></td>
    <td class="px-3 py-3"><span class="font-label-sm text-label-sm ${p.login?'text-on-surface':'text-outline'}" dir="ltr">${HR_E(p.login||'بلا حساب')}</span></td>
    <td class="px-3 py-3"><span class="font-label-sm text-label-sm text-on-surface-variant">${HR_E(p.role||'—')}</span></td>
    <td class="px-3 py-3"><span class="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm">${HR_E(pgLbl(p))}</span></td>
    <td class="px-3 py-3"><span class="px-2 py-0.5 rounded-full ${dis?'bg-surface-container text-on-surface-variant':'bg-secondary-container text-on-secondary-container'} font-label-sm text-label-sm font-bold">${dis?'معطّل':'نشط'}</span></td>
    <td class="px-3 py-3">${pct}</td>
    <td class="px-3 py-3"><div class="flex items-center gap-1 justify-end">
     ${p.empId?`<button type="button" data-open="${p.empId}" class="px-2.5 py-1.5 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm flex items-center gap-1 whitespace-nowrap"><span class="material-symbols-outlined text-body-sm">folder_open</span>الملف</button>`:''}
     ${p.userId?`<button type="button" data-perm="${p.userId}" class="px-2.5 py-1.5 rounded-lg bg-surface-container text-secondary font-label-sm text-label-sm flex items-center gap-1 whitespace-nowrap"><span class="material-symbols-outlined text-body-sm">tune</span>الصلاحيات</button>`:`<button type="button" data-newacc="${p.empId||''}" class="px-2.5 py-1.5 rounded-lg bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center gap-1 whitespace-nowrap"><span class="material-symbols-outlined text-body-sm">person_add</span>إنشاء حساب</button>`}
     ${mine?`<a href="/profile" class="px-2.5 py-1.5 rounded-lg bg-secondary-container text-on-secondary-container font-label-sm text-label-sm whitespace-nowrap">بروفايلي</a>`:''}
    </div></td></tr>`}).join('');
  g('hrEmpty').classList.toggle('hidden',!!list.length);
  g('hrRows').querySelectorAll('[data-open]').forEach(b=>b.onclick=e=>{e.stopPropagation();openEmp(+b.dataset.open)});
  g('hrRows').querySelectorAll('[data-perm]').forEach(b=>b.onclick=e=>{e.stopPropagation();const u=people.find(x=>String(x.userId)===String(b.dataset.perm));if(u)permModal(u)});
  g('hrRows').querySelectorAll('[data-newacc]').forEach(b=>b.onclick=e=>{e.stopPropagation();accModal(b.dataset.newacc?+b.dataset.newacc:null)});
 };
 const permModal=u=>{
  let m=g('permModal');if(m)m.remove();
  const cur=Array.isArray(u.pages)?u.pages:null;
  m=document.createElement('div');m.id='permModal';m.className='fixed inset-0 z-[85] bg-primary/40 backdrop-blur-sm flex items-center justify-center p-4';
  m.innerHTML=`<div class="bg-surface-container-lowest rounded-xl shadow-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md max-h-[90vh] overflow-y-auto">
   <div class="flex items-center justify-between"><h2 class="font-headline-sm text-headline-sm text-primary font-bold">صلاحيات ${HR_E(u.name||'')}</h2><button id="pmX" type="button" class="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"><span class="material-symbols-outlined text-body-md">close</span></button></div>
   ${cur===null?'<p class="font-label-sm text-label-sm text-tertiary">هذا الحساب يعمل بالصلاحيات القديمة حسب الدور. أول حفظ هنا يحوّله لنظام الصفحات.</p>':''}
   <div class="flex flex-col gap-1"><span class="font-label-md text-label-md text-on-surface-variant">الصفحات التي تظهر له (لوحة التحكم تظهر دائماً):</span>
    <div class="grid grid-cols-2 gap-1 max-h-56 overflow-y-auto p-2 rounded-lg bg-surface-container-low">${PGL.filter(x=>x[0]!=='dashboard').map(x=>`<label class="flex items-center gap-1.5 font-label-sm text-label-sm cursor-pointer"><input type="checkbox" name="pmg" value="${x[0]}" ${cur&&cur.includes(x[0])?'checked':''} class="w-3.5 h-3.5"> ${x[1]}</label>`).join('')}</div></div>
   <label class="flex flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant">إعادة تعيين كلمة المرور (اتركيه فارغاً بدون تغيير)<input id="pmpw" type="text" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface" placeholder="كلمة مرور مؤقتة"></label>
   <label class="flex items-center gap-2 font-label-sm text-label-sm"><input type="checkbox" id="pmdis" ${u.accStatus==='disabled'?'checked':''} class="w-4 h-4"> تعطيل الحساب</label>
   <div id="pmerr" class="text-error font-label-sm text-label-sm"></div>
   <div class="flex gap-2 justify-end"><button id="pmC" type="button" class="px-space-md py-2 rounded-lg bg-surface-container">إلغاء</button><button id="pmS" type="button" class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary">حفظ</button></div></div>`;
  document.body.appendChild(m);
  const close=()=>m.remove();
  m.querySelector('#pmX').onclick=close;m.querySelector('#pmC').onclick=close;
  m.querySelector('#pmS').onclick=async()=>{
   const pages=[...m.querySelectorAll('[name=pmg]:checked')].map(x=>x.value);
   const pw=m.querySelector('#pmpw').value.trim();
   const body={pages,status:m.querySelector('#pmdis').checked?'disabled':'active'};
   if(pw){if(pw.length<4){m.querySelector('#pmerr').textContent='كلمة المرور قصيرة (٤ أحرف على الأقل)';return}body.password=pw}
   try{await HR_API('/api/users/'+u.userId,'PATCH',body);close();await loadPeople();drawStats();drawTable();drawCards()}catch(e){m.querySelector('#pmerr').textContent=e.message}
  };
 };
 const accModal=empId=>{
  let m=g('accModal');if(m)m.remove();
  const p=empId?personOf(empId):null;
  m=document.createElement('div');m.id='accModal';m.className='fixed inset-0 z-[85] bg-primary/40 backdrop-blur-sm flex items-center justify-center p-4';
  m.innerHTML=`<div class="bg-surface-container-lowest w-full max-w-md rounded-2xl shadow-2xl p-space-lg flex flex-col gap-space-md">
   <div class="flex items-center justify-between"><h2 class="font-headline-sm text-headline-sm text-primary font-bold">إنشاء حساب دخول</h2><button id="acX" type="button" class="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"><span class="material-symbols-outlined text-body-md">close</span></button></div>
   <p class="font-label-sm text-label-sm text-outline">الحساب يفتح للموظف «ملفي» و«إجازاتي». تقدر تضيف له صفحات من زر الصلاحيات بعد الإنشاء.</p>
   <label class="flex flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant">اسم الموظف<input id="acName" value="${HR_E(p?p.name:'')}" ${p?'readonly':''} class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
   <label class="flex flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant">بريد أو جوال الدخول<input id="acLogin" value="${HR_E(p&&p.phone?p.phone:'')}" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
   <label class="flex flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant">كلمة مرور مؤقتة<input id="acPw" value="1234" dir="ltr" class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>
   <div id="acErr" class="text-error font-label-sm text-label-sm"></div>
   <div class="flex justify-end gap-2"><button id="acC" type="button" class="px-space-md py-2 rounded-lg bg-surface-container">إلغاء</button><button id="acS" type="button" class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary">إنشاء الحساب</button></div></div>`;
  document.body.appendChild(m);
  const close=()=>m.remove();
  m.querySelector('#acX').onclick=close;m.querySelector('#acC').onclick=close;
  m.querySelector('#acS').onclick=async()=>{
   const nm=m.querySelector('#acName').value.trim(),lg=m.querySelector('#acLogin').value.trim(),pw=m.querySelector('#acPw').value,er=m.querySelector('#acErr');
   if(!nm)return er.textContent='اسم الموظف مطلوب';
   if(!lg)return er.textContent='أدخل بريد أو جوال الدخول';
   if(String(pw).length<4)return er.textContent='كلمة المرور ٤ أحرف على الأقل';
   try{await HR_API('/api/staff-account','POST',{name:nm,login:lg,password:pw});close();await loadPeople();drawStats();drawTable();drawCards()}catch(e){er.textContent=e.message}
  };
 };
 const addModal=()=>{
  let m=g('addModal');if(m)m.remove();
  m=document.createElement('div');m.id='addModal';m.className='fixed inset-0 z-[85] bg-primary/40 backdrop-blur-sm flex items-center justify-center p-4';
  const F=[['name','الاسم','text'],['job','المسمى الوظيفي','text'],['dept','القسم','text'],['phone','الجوال','text'],['hire','تاريخ المباشرة','date']];
  m.innerHTML=`<div class="bg-surface-container-lowest w-full max-w-lg rounded-2xl shadow-2xl p-space-lg flex flex-col gap-space-md max-h-[90vh] overflow-y-auto">
   <div class="flex items-center justify-between"><h2 class="font-headline-sm text-headline-sm text-primary font-bold">إضافة موظف</h2><button id="adX" type="button" class="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"><span class="material-symbols-outlined text-body-md">close</span></button></div>
   <p class="font-label-sm text-label-sm text-outline">ينشئ ملف الموظف فقط. حساب الدخول ينشأ من زر «إنشاء حساب» بعد الحفظ.</p>
   ${F.map(f=>`<label class="flex flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant">${f[1]}<input id="ad_${f[0]}" type="${f[2]}" ${f[2]==='date'?'dir="ltr"':''} class="px-3 py-2 bg-surface-container-low rounded-lg text-on-surface"></label>`).join('')}
   <div id="adErr" class="text-error font-label-sm text-label-sm"></div>
   <div class="flex justify-end gap-2"><button id="adC" type="button" class="px-space-md py-2 rounded-lg bg-surface-container">إلغاء</button><button id="adS" type="button" class="px-space-lg py-2 rounded-lg bg-primary-container text-on-primary">حفظ الموظف</button></div></div>`;
  document.body.appendChild(m);
  const close=()=>m.remove();
  m.querySelector('#adX').onclick=close;m.querySelector('#adC').onclick=close;
  m.querySelector('#adS').onclick=async()=>{
   const nm=m.querySelector('#ad_name').value.trim(),er=m.querySelector('#adErr');
   if(!nm)return er.textContent='الاسم مطلوب';
   const b={name:nm,job:m.querySelector('#ad_job').value.trim(),dept:m.querySelector('#ad_dept').value.trim(),phone:m.querySelector('#ad_phone').value.trim(),hire:m.querySelector('#ad_hire').value,status:'active',source:'الموظفون'};
   try{await HR_API('/api/employees','POST',b);close();await refreshAll()}catch(e){er.textContent=e.message}
  };
 };
 const drawCards=()=>{
  const q=(g('empQ').value||'').trim().toLowerCase();
  const list=emps.filter(e=>{const p=personOf(e.id);if(!matchTab(p||{empId:e.id,pct:efPct(e,byEmp(e.name)),empStatus:e.status,userId:null}))return false;
   if(q&&!((e.name||'')+' '+(e.phone||'')+' '+(e.job||'')+' '+(e.dept||'')+' '+(e.idno||'')).toLowerCase().includes(q))return false;return true});
  g('cards').innerHTML=list.map(e=>{const p=efPct(e,byEmp(e.name)),miss=EF_DOCS.filter(x=>!byEmp(e.name).some(y=>y.kind===x[0])).length,on=e.status!=='disabled';
   return `<div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer" data-emp="${e.id}">
<div class="h-14 ${on?'bg-primary-container':'bg-surface-container-high'} relative"></div>
<div class="px-space-md pb-space-md flex flex-col gap-space-sm">
<div class="relative z-10 -mt-7 w-14 h-14 rounded-2xl bg-secondary-container text-on-secondary-container border-4 border-surface-container-lowest flex items-center justify-center font-headline-sm text-headline-sm font-bold overflow-hidden">${e.photo?`<img src="${HR_E(e.photo)}" class="w-full h-full object-cover" alt="">`:HR_E(String(e.name||'؟').charAt(0))}</div>
<div class="flex flex-col gap-0.5"><span class="font-label-lg text-label-lg text-primary font-bold truncate">${HR_E(e.name||'—')}</span><span class="font-label-sm text-label-sm text-outline truncate">${HR_E([e.job,e.dept].filter(Boolean).join(' • ')||'—')}</span></div>
<div class="flex flex-col gap-1"><div class="flex items-center justify-between font-label-sm text-label-sm"><span class="text-outline">اكتمال الملف</span><span class="text-primary font-bold">${p}%</span></div>
<div class="h-1.5 rounded-full bg-surface-container-high overflow-hidden"><div class="h-full rounded-full ${p>=100?'bg-secondary':'bg-secondary-fixed-dim'}" style="width:${p}%"></div></div></div>
<div class="flex items-center justify-between pt-1"><span class="font-label-sm text-label-sm ${miss?'text-tertiary':'text-outline'}">${miss?miss+' مستند ناقص':'المستندات مكتملة'}</span>
<button type="button" data-open="${e.id}" class="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary font-label-sm text-label-sm flex items-center gap-1"><span class="material-symbols-outlined text-body-sm">folder_open</span>فتح الملف</button></div></div></div>`}).join('');
  g('empEmpty').classList.toggle('hidden',!!list.length);
  g('cards').querySelectorAll('[data-emp]').forEach(el=>el.onclick=()=>openEmp(+el.dataset.emp));
 };
 const fld=(k,label,type,val)=>`<label class="flex flex-col gap-1"><span class="font-label-sm text-label-sm text-on-surface-variant">${label}</span>
<input data-f="${k}" type="${type}" value="${HR_E(val==null?'':val)}" ${type==='date'?'dir="ltr"':''} class="w-full px-3 py-2 bg-surface-container-low rounded-lg text-body-sm text-on-surface border border-outline-variant/30"></label>`;
 const drawData=e=>{
  g('paneData').innerHTML=EF_FIELDS.map(f=>fld(f[0],f[1],f[2],e[f[0]])).join('')
   +`<div class="md:col-span-2 rounded-xl bg-surface-container-low/60 border border-surface-container-high/40 p-space-md flex flex-col gap-space-sm"><span class="font-label-md text-label-md text-primary font-bold flex items-center gap-1"><span class="material-symbols-outlined text-body-md text-secondary">payments</span>الراتب والبدلات</span>
<div class="grid grid-cols-2 md:grid-cols-4 gap-space-sm">${[['sal_basic','الأساسي'],['sal_house','بدل سكن'],['sal_trans','بدل نقل'],['sal_other','بدلات أخرى']].map(x=>fld(x[0],x[1],'number',e[x[0]])).join('')}</div></div>`;
 };
 const drawDocs=()=>{
  const miss=EF_DOCS.filter(x=>!curDocs.some(y=>y.kind===x[0])).length;
  g('mDocsBadge').textContent=miss?(miss+' ناقصة'):'مكتملة';
  g('mDocsBadge').className='px-2 py-0.5 rounded-full font-label-sm text-label-sm font-bold '+(miss?'bg-tertiary-fixed text-on-tertiary-fixed-variant':'bg-secondary-container text-on-secondary-container');
  g('paneDocs').innerHTML=EF_DOCS.map(x=>{const d=curDocs.find(y=>y.kind===x[0]);
   return `<div class="flex items-center justify-between p-space-md rounded-xl ${d?'bg-surface-container-low/60':'bg-tertiary-fixed/15'} border ${d?'border-surface-container-high/40':'border-dashed border-tertiary-fixed'}">
<div class="flex items-center gap-3"><span class="w-9 h-9 rounded-lg ${d?'bg-surface-container text-on-surface-variant':'bg-tertiary-fixed text-on-tertiary-fixed-variant'} flex items-center justify-center"><span class="material-symbols-outlined text-body-lg">${d?'description':'note_add'}</span></span>
<div class="flex flex-col"><span class="font-label-md text-label-md text-primary font-bold">${x[1]}</span><span class="font-label-sm text-label-sm text-outline">${d?HR_E((d.filename||'')+(d.size?(' • '+efSize(d.size)):'')+(d.at?(' • '+d.at):'')):'لم يُرفع بعد'}</span></div></div>
<div class="flex items-center gap-1">${d?'<span class="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-bold">مرفوع</span>':'<span class="px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant font-label-sm text-label-sm font-bold">ناقص</span>'}
${d?`<a href="/api/emp-doc/${d.id}/file" target="_blank" class="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant" title="عرض"><span class="material-symbols-outlined text-body-lg">visibility</span></a>`:''}
<button type="button" data-up="${x[0]}" class="px-2.5 py-1.5 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm">${d?'استبدال':'رفع'}</button></div></div>`}).join('');
  g('paneDocs').querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{pending.kind=b.dataset.up;g('docFile').value='';g('docFile').click()});
 };
 const setTab=t=>{g('tabData').className='px-space-md py-2 font-label-md text-label-md border-b-2 flex items-center gap-1 '+(t==='data'?'border-primary text-primary':'border-transparent text-on-surface-variant');
  g('tabDocs').className='px-space-md py-2 font-label-md text-label-md border-b-2 flex items-center gap-1 '+(t==='docs'?'border-primary text-primary':'border-transparent text-on-surface-variant');
  g('paneData').classList.toggle('hidden',t!=='data');g('paneData').classList.toggle('grid',t==='data');
  g('paneDocs').classList.toggle('hidden',t!=='docs');g('paneDocs').classList.toggle('flex',t==='docs')};
 const openEmp=async id=>{
  let d;try{d=await HR_API('/api/emp-file?id='+id)}catch(e){alert(e.message);return}
  cur=d.emp;curDocs=d.docs||[];pending={photo:null,kind:null};
  g('mName').textContent=d.emp.name||'—';
  g('mJob').textContent=[d.emp.job,d.emp.dept].filter(Boolean).join(' • ')||'—';
  g('mEmpNo').textContent=d.emp.empno?('الرقم الوظيفي: '+d.emp.empno):'';
  g('mStatus').textContent=d.emp.status==='disabled'?'غير نشط':'نشط';
  g('mStatus').className='px-2 py-0.5 rounded-full font-label-sm text-label-sm font-bold '+(d.emp.status==='disabled'?'bg-surface-container text-on-surface-variant':'bg-secondary-container text-on-secondary-container');
  const p=d.pct||0;g('mPct').textContent=p+'%';g('mRing').setAttribute('stroke-dashoffset',String(97.4*(1-p/100)));
  g('mAvatar').innerHTML=d.emp.photo?`<img src="${HR_E(d.emp.photo)}" class="w-full h-full object-cover" alt="">`:HR_E(String(d.emp.name||'؟').charAt(0));
  g('mAllow').checked=!!d.allow_self;
  g('mErr').textContent='';
  drawData(d.emp);drawDocs();setTab('data');
  g('empModal').classList.remove('hidden');
 };
 const refreshAll=async()=>{emps=await HR_API('/api/employees');docs=await HR_API('/api/emp-docs').catch(()=>[]);await loadPeople();drawStats();drawTable();drawCards()};
 const refreshCur=async()=>{const d=await HR_API('/api/emp-file?id='+cur.id);cur=d.emp;curDocs=d.docs||[];const p=d.pct||0;g('mPct').textContent=p+'%';g('mRing').setAttribute('stroke-dashoffset',String(97.4*(1-p/100)));drawDocs();await refreshAll()};
 g('mPhotoIn').onchange=()=>{const f=g('mPhotoIn').files[0];if(!f)return;if(f.size>900*1024){g('mErr').textContent='الصورة أكبر من 900 ك.ب — اختر صورة أصغر.';return}
  const fr=new FileReader();fr.onload=()=>{pending.photo=String(fr.result);g('mAvatar').innerHTML=`<img src="${pending.photo}" class="w-full h-full object-cover" alt="">`};fr.readAsDataURL(f)};
 g('docFile').onchange=()=>{const f=g('docFile').files[0];if(!f||!cur)return;
  if(f.size>4*1024*1024){g('mErr').textContent='حجم المستند أكبر من 4 ميجابايت.';return}
  const fr=new FileReader();fr.onload=async()=>{try{g('mErr').textContent='جارٍ الرفع...';
   await HR_API('/api/emp-file/doc','POST',{employee:cur.name,kind:pending.kind,filename:f.name,type:f.type,data:String(fr.result).split(',')[1]});
   g('mErr').textContent='';await refreshCur();setTab('docs')}catch(e){g('mErr').textContent=e.message}};fr.readAsDataURL(f)};
 g('mSave').onclick=async()=>{const b={id:cur.id,allow_self:g('mAllow').checked?1:0};if(pending.photo)b.photo=pending.photo;
  g('paneData').querySelectorAll('[data-f]').forEach(i=>{b[i.dataset.f]=i.value});
  try{await HR_API('/api/emp-file','PATCH',b);pending.photo=null;await refreshCur();g('mErr').textContent='';g('empModal').classList.add('hidden')}catch(e){g('mErr').textContent=e.message}};
 g('mArchive').onclick=async()=>{if(!cur)return;if(!await __cf('أرشفة ملف '+cur.name+'؟ الملف يختفي من القوائم ويبقى سجله في النظام.'))return;
  try{await HR_API('/api/employees/'+cur.id+'/archive','POST',{});g('empModal').classList.add('hidden');await refreshAll()}catch(e){g('mErr').textContent=e.message}};
 g('mClose').onclick=()=>g('empModal').classList.add('hidden');
 g('mCancel').onclick=()=>g('empModal').classList.add('hidden');
 g('tabData').onclick=()=>setTab('data');g('tabDocs').onclick=()=>setTab('docs');
 const TABS=[...document.querySelectorAll('[data-tab]')];
 const paintTabs=()=>TABS.forEach(x=>x.className='px-space-md py-2 rounded-lg font-label-md text-label-md '+(x.dataset.tab===tab?'bg-primary-container text-on-primary':'text-on-surface-variant'));
 TABS.forEach(b=>b.onclick=()=>{tab=b.dataset.tab;paintTabs();drawTable();drawCards()});
 const setView=v=>{view=v;g('hrTableWrap').classList.toggle('hidden',v!=='table');g('cards').classList.toggle('hidden',v!=='cards');
  g('vTable').className='px-space-sm py-1.5 rounded-lg font-label-md text-label-md '+(v==='table'?'bg-primary-container text-on-primary':'text-on-surface-variant');
  g('vCards').className='px-space-sm py-1.5 rounded-lg font-label-md text-label-md '+(v==='cards'?'bg-primary-container text-on-primary':'text-on-surface-variant')};
 g('vTable').onclick=()=>setView('table');g('vCards').onclick=()=>setView('cards');
 if(g('hrAddBtn'))g('hrAddBtn').onclick=addModal;
 g('empQ').oninput=()=>{drawTable();drawCards()};
 try{me=await HR_API('/api/me')||{}}catch(e){me={}}
 await refreshAll();
 paintTabs();setView('table');
})()}

/* ===== ملفي (بوابة الموظف) ===== */
if(location.pathname==='/my-file'){(async()=>{
 const g=id=>document.getElementById(id);
 let me=null,docs=[],allow=false,upKind=null;
 const EF_EDIT=['phone','email','birth','address','emergency','idno'];
 const draw=()=>{
  const e=me.emp;const p=me.pct||0;
  g('pName').textContent=e.name||'—';g('pJob').textContent=e.job||'—';g('pDept').textContent=e.dept||'—';
  g('pLogin').textContent=me.user&&me.user.login?('الدخول: '+me.user.login):'';
  g('pPct').textContent=p+'%';g('pRing').setAttribute('stroke-dashoffset',String(97.4*(1-p/100)));
  const ph=e.photo||(me.user&&me.user.photo)||'';
  g('pAvatar').innerHTML=ph?`<img src="${HR_E(ph)}" class="w-full h-full object-cover" alt="">`:HR_E(String(e.name||'؟').charAt(0));
  g('pBannerTx').textContent=allow?'الموارد البشرية سمحت لك باستكمال ملفك: عدّل بياناتك وارفع مستنداتك الناقصة.':'بياناتك تُعدَّل من الموارد البشرية، ويمكنك دائماً رفع مستنداتك وتغيير صورتك وكلمة المرور.';
  g('pFields').innerHTML=EF_FIELDS.map(f=>{const k=f[0],lock=!allow||EF_EDIT.indexOf(k)<0;
   return `<label class="flex flex-col gap-1 ${lock?'opacity-80':''}"><span class="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">${f[1]}${lock?'<span class="material-symbols-outlined text-body-sm text-outline">lock</span>':''}</span>
<input data-f="${k}" type="${f[2]}" value="${HR_E(e[k]==null?'':e[k])}" ${lock?'disabled':''} ${f[2]==='date'?'dir="ltr"':''} class="w-full px-3 py-2 bg-surface-container-low rounded-lg text-body-sm text-on-surface border border-outline-variant/30 disabled:bg-surface-container disabled:text-outline"></label>`}).join('');
  const miss=EF_DOCS.filter(x=>!docs.some(y=>y.kind===x[0])).length;
  g('pDocsCount').textContent=docs.length+' من '+EF_DOCS.length+(miss?' — '+miss+' ناقصة':'');
  g('pDocs').innerHTML=EF_DOCS.map(x=>{const d=docs.find(y=>y.kind===x[0]);
   return `<div class="flex items-center justify-between p-space-sm rounded-lg ${d?'bg-surface-container-low':'bg-tertiary-fixed/15 border border-dashed border-tertiary-fixed'}">
<div class="flex items-center gap-2"><span class="material-symbols-outlined text-body-lg ${d?'text-secondary':'text-on-tertiary-fixed-variant'}">${d?'description':'note_add'}</span>
<div class="flex flex-col"><span class="font-label-md text-label-md text-primary">${x[1]}</span><span class="font-label-sm text-label-sm text-outline">${d?HR_E((d.filename||'')+(d.at?(' • '+d.at):'')):'لم يُرفع بعد'}</span></div></div>
<div class="flex items-center gap-1">${d?`<a href="/api/emp-doc/${d.id}/file" target="_blank" class="p-1 rounded-lg hover:bg-surface-container text-on-surface-variant"><span class="material-symbols-outlined text-body-lg">visibility</span></a>`:''}
${`<button type="button" data-up="${x[0]}" class="px-2 py-1 rounded-lg bg-surface-container text-on-surface font-label-sm text-label-sm">${d?'استبدال':'رفع'}</button>`}</div></div>`}).join('');
  g('pDocs').querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{upKind=b.dataset.up;g('pDocFile').value='';g('pDocFile').click()});
 };
 const reload=async()=>{me=await HR_API('/api/my-file');docs=me.docs||[];allow=!!me.allow_self;draw()};
 g('pPhotoIn').onchange=()=>{const f=g('pPhotoIn').files[0];if(!f)return;if(f.size>900*1024){g('pErr').textContent='الصورة أكبر من 900 ك.ب.';return}
  const fr=new FileReader();fr.onload=async()=>{try{g('pErr').textContent='جارٍ الحفظ...';await HR_API('/api/my-file','PATCH',{photo:String(fr.result)});await reload();g('pErr').textContent=''}catch(e){g('pErr').textContent=e.message}};fr.readAsDataURL(f)};
 g('pDocFile').onchange=()=>{const f=g('pDocFile').files[0];if(!f)return;
  if(f.size>4*1024*1024){g('pErr').textContent='حجم المستند أكبر من 4 ميجابايت.';return}
  const fr=new FileReader();fr.onload=async()=>{try{g('pErr').textContent='جارٍ الرفع...';await HR_API('/api/my-file/doc','POST',{kind:upKind,filename:f.name,type:f.type,data:String(fr.result).split(',')[1]});await reload();g('pErr').textContent=''}catch(e){g('pErr').textContent=e.message}};fr.readAsDataURL(f)};
 g('pSave').onclick=async()=>{const b={};g('pFields').querySelectorAll('[data-f]').forEach(i=>{if(!i.disabled)b[i.dataset.f]=i.value});
  if(!Object.keys(b).length){g('pErr').textContent='لا توجد حقول قابلة للتعديل — الموارد البشرية لم تسمح باستكمال الملف بعد.';return}
  try{await HR_API('/api/my-file','PATCH',b);await reload();g('pErr').textContent='تم الحفظ ✓'}catch(e){g('pErr').textContent=e.message}};
 g('pwSave').onclick=async()=>{const a=g('pw1').value,b2=g('pw2').value,m=g('pwMsg');
  if(a.length<4){m.className='font-label-sm text-label-sm text-error';m.textContent='كلمة المرور 4 أحرف على الأقل';return}
  if(a!==b2){m.className='font-label-sm text-label-sm text-error';m.textContent='الكلمتان غير متطابقتين';return}
  try{await HR_API('/api/my-file','PATCH',{password:a});g('pw1').value='';g('pw2').value='';m.className='font-label-sm text-label-sm text-secondary';m.textContent='تم تغيير كلمة المرور ✓'}catch(e){m.className='font-label-sm text-label-sm text-error';m.textContent=e.message}};
 try{await reload()}catch(e){g('pBannerTx').textContent=e.message}
})()}

/* ===== تنقّل: ملفات الموظفين + ملفي + تسمية سجل النشاط ===== */
const NAVFIX=async()=>{try{const me=await (window.__meP||Promise.resolve(null));if(!me)return;
 const nav=document.querySelector('#sidebar nav');if(!nav)return;
 const INA='flex items-center justify-between px-space-sm py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors font-body-md text-body-md';
 const ACT='flex items-center justify-between px-space-sm py-space-sm rounded-lg transition-colors bg-primary-container text-on-primary font-semibold shadow-[0_1px_3px_0_rgba(15,39,68,0.05)]';
 const mk=(path,icon,label)=>{const a=document.createElement('a');a.className=INA;a.dataset.path=path;a.href='/'+path;a.innerHTML='<div class="flex items-center gap-space-sm"><span class="material-symbols-outlined text-body-lg">'+icon+'</span><span>'+label+'</span></div>';return a};
 const hm=nav.querySelector('a[data-path="hr-management"]');
 if(hm&&!nav.querySelector('a[data-path="employees"]'))hm.after(mk('employees','folder_shared','الموارد البشرية'));
 nav.querySelectorAll('a[data-path="hr-management"],a[data-path="users-permissions"]').forEach(a=>a.style.display='none');
 nav.querySelectorAll('a[data-path="employees"]').forEach(a=>{const lb=a.querySelector('span:not(.material-symbols-outlined)');if(lb)lb.textContent='الموارد البشرية'});
 {const hrG=[...nav.querySelectorAll(':scope > div')].find(g=>{const sp=g.querySelector('span');return sp&&sp.textContent.trim()==='الموارد البشرية'});
  const empA=nav.querySelector('a[data-path="employees"]'),audA=nav.querySelector('a[data-path="audit-log"]');
  if(hrG&&empA&&empA.parentElement!==hrG)hrG.insertBefore(empA,hrG.children[1]||null);
  if(hrG&&empA&&audA&&audA.parentElement!==hrG)empA.after(audA);}
 if(!nav.querySelector('a[data-path="audit-log"]')&&nav.querySelector('a[data-path="employees"]'))nav.querySelector('a[data-path="employees"]').after(mk('audit-log','history','سجل نشاط الفريق'));
 const STAFF=me.role!=='المدير',PORTAL=STAFF,NEEDEMP=STAFF,PG=me.pages||null;
if(NEEDEMP){const anchor=nav.querySelector('a[data-path="my-leaves"]')||nav.querySelector('a[data-path="leaves"]')||nav.lastElementChild;
  if(!nav.querySelector('a[data-path="my-file"]')){const a2=mk('my-file','badge','ملفي');if(anchor&&anchor.dataset&&anchor.dataset.path==='my-leaves')anchor.before(a2);else if(anchor&&anchor.parentElement)anchor.after(a2);else nav.appendChild(a2)}
  if(!nav.querySelector('a[data-path="my-leaves"]')){const a3=mk('my-leaves','event_available','إجازاتي');const mf=nav.querySelector('a[data-path="my-file"]');if(mf)mf.after(a3);else nav.appendChild(a3)}}
 nav.querySelectorAll('a[data-path="audit-log"]').forEach(a=>{const lb=a.querySelector('span:not(.material-symbols-outlined)');if(lb)lb.textContent='سجل نشاط الفريق'});
 const hrSide=['المدير','موارد بشرية'].includes(me.role);
 if(PG){nav.querySelectorAll('a[data-path]').forEach(a=>{const pth=a.dataset.path,portal=(pth==='my-file'||pth==='my-leaves');
   const keep=portal?NEEDEMP:(pth==='dashboard'||pth==='profile'||PG.indexOf(pth)>=0);a.style.display=keep?'':'none'})}
 else if(me.role==='موظف'){nav.querySelectorAll('a[data-path]').forEach(a=>{a.style.display=(a.dataset.path==='my-file'||a.dataset.path==='my-leaves')?'':'none'})}
 else if(!hrSide)nav.querySelectorAll('a[data-path="employees"],a[data-path="audit-log"]').forEach(a=>a.style.display='none');
 if(NEEDEMP)nav.querySelectorAll('a[data-path="my-file"],a[data-path="my-leaves"]').forEach(a=>{a.style.display=''});
 if(!STAFF)nav.querySelectorAll('a[data-path="my-file"],a[data-path="my-leaves"]').forEach(a=>{a.style.display='none'});
 if(!STAFF)nav.querySelectorAll(':scope > div').forEach(g=>{if(g.style.display==='none')g.style.display=''});
 {nav.querySelectorAll('a[data-path="my-tasks"]').forEach(a=>{a.style.display='none'})}
 if(PG){const LBS={clients:'العملاء','website-hub':'نظرة عامة الموقع','complaints-disputes':'الشكاوى والبلاغات','recruitment-dashboard':'متابعة الاستقدام','recruitment-workflow':'عقود ومراحل الطلب','recruitment-import-export':'الاستيراد والتصدير','recruitment-reports':'تقارير الاستقدام','rental-dashboard':'مؤشرات التأجير','rental-contracts':'عقود التأجير','payroll-management':'مسيرات الرواتب','payroll-packages':'باقات التأجير','rental-workers':'إدارة العاملات','rental-reports':'تقارير التأجير','accommodation-dashboard':'لوحة تحكم السكن','housing-workers':'النزيلات في السكن','worker-lifecycle':'سجل الحركات والدورة','hr-management':'الموظفون والصلاحيات','performance':'أداء الموظفين','users-permissions':'المستخدمون والصلاحيات','hr-policies':'سياسات الإجازات','leaves':'الإجازات','employees':'ملفات الموظفين','audit-log':'سجل نشاط الفريق'};
  const miss=[...PG].filter(s=>!nav.querySelector('a[data-path="'+s+'"]')&&['dashboard','profile','my-file','my-leaves'].indexOf(s)<0);
  if(miss.length){const ICON={ 'website-hub':'language','performance':'leaderboard','hr-policies':'policy','leaves':'event_available','employees':'folder_shared','audit-log':'history','cv-database':'description'};
   const ANCHOR={ 'website-hub':'clients','performance':'employees','hr-policies':'leaves','leaves':'my-leaves','employees':'my-file','audit-log':'my-file','cv-database':'rental-workers'};
   miss.forEach(s=>{const a=mk(s,ICON[s]||'apps',LBS[s]||s);const an=nav.querySelector('a[data-path="'+(ANCHOR[s]||'dashboard')+'"]');if(an&&an.parentElement)an.after(a);else{const last=[...nav.querySelectorAll(':scope > div')].filter(g=>g.querySelector('a')).pop();if(last)last.appendChild(a);else nav.appendChild(a)}});
   Object.entries(ANCHOR).forEach(([p,an])=>{const a=nav.querySelector('a[data-path="'+p+'"]'),anc=nav.querySelector('a[data-path="'+an+'"]');if(a&&anc&&a.parentElement!==anc.parentElement)anc.after(a)})}}
 {const hrG=[...nav.querySelectorAll(':scope > div')].find(g=>{const s=g.querySelector('span');return s&&s.textContent.trim()==='الموارد البشرية'});if(hrG&&hrG.nextElementSibling&&hrG.nextElementSibling.id!=='sbLogout')nav.insertBefore(hrG,nav.querySelector('#sbLogout')||null)}
 if(!nav.querySelector('#sbLogout')){const lo=document.createElement('a');lo.id='sbLogout';lo.href='#';lo.className=INA+' mt-1';lo.innerHTML='<div class="flex items-center gap-space-sm"><span class="material-symbols-outlined text-body-lg">logout</span><span>تسجيل الخروج</span></div>';lo.onclick=async e=>{e.preventDefault();try{await fetch('/api/logout',{method:'POST'})}catch(_){}location.href='/login'};nav.appendChild(lo)}
 nav.querySelectorAll('a[data-path="hr-management"],a[data-path="users-permissions"]').forEach(a=>a.style.display='none');
 const here=location.pathname.slice(1);
 nav.querySelectorAll('a[data-path]').forEach(a=>{if(a.dataset.path===here&&a.style.display!=='none'){a.className=ACT;a.setAttribute('aria-current','page')}});
 nav.querySelectorAll(':scope > div').forEach(gr=>{const ls=[...gr.querySelectorAll('a')].filter(a=>a.style.display!=='none');gr.style.display=ls.length?'':'none'});
 const chip=document.querySelector('#topbar .cursor-pointer');
 if(chip){chip.style.cursor='pointer';chip.title=(me.role==='المدير'?'بروفايلي':'ملفي');chip.onclick=()=>location.href=(me.role==='المدير'?'/profile':'/my-file')}
}catch(e){}};
NAVFIX();setTimeout(NAVFIX,900);
})();
})();
