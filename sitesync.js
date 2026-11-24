// ربط موقع العملاء بالنظام: يسحب الطلبات الجديدة من جدول customer_requests في Supabase الخاص بالموقع
// (اتجاه واحد فقط: من الموقع إلى النظام. لا يكتب أي شيء في الموقع.) ويحولها لعميل (بانتظار المراجعة) + طلب استقدام (مرحلة "جديد") داخل النظام. يعمل كل دقيقة.
// الإعداد في .env:  SITE_SUPABASE_URL=...   SITE_SUPABASE_SERVICE_KEY=...   (المفتاح السري لمشروع الموقع)
module.exports=function(store,list,today){
 const U=(process.env.SITE_SUPABASE_URL||'').trim().replace(/\/+$/,''),K=(process.env.SITE_SUPABASE_SERVICE_KEY||'').trim();
 if(!U||!K){return}
 const H={apikey:K};if(K.startsWith('eyJ'))H.authorization='Bearer '+K;
 let last='';const say=m=>{if(m!==last){console.log(m);last=m}};
 async function once(){
  const r=await fetch(U+'/rest/v1/customer_requests?select=*&limit=500',{headers:H});const t=await r.text();
  if(!r.ok){let m=t;try{m=JSON.parse(t).message||t}catch(e){}throw new Error('ربط الموقع: '+r.status+' '+m)}
  const rows=JSON.parse(t);
  const seen=new Set();for(const e of ['orders','clients'])for(const x of await list(e,0))if(x.site_id)seen.add(x.site_id);
  for(const e of ['orders','clients'])for(const x of await list(e,1))if(x.site_id)seen.add(x.site_id);
  const clients=await list('clients',0);let n=0;
  for(const q of rows){
   const sid=String(q.id);if(seen.has(sid))continue;
   const name=String(q.customer_name||'').trim(),phone=String(q.mobile||'').trim(),rent=/تأجير/.test(q.service||'');
   const note=(rent?'طلب تأجير من الموقع. ':'')+(q.notes||'');
   let c=clients.find(x=>x.phone&&x.phone===phone);
   if(!c){const d={name,type:'فرد',idno:'',phone,city:'',assignee:'',status:'pending',dues:0,complaints:0,source:'الموقع',site_id:sid,site_note:note,created:today()};const id=await store.insert('clients',d,d.created);clients.push({id,...d});c=d}
   if(!rent){const d={no:sid,client:name,job:q.profession||'',nationality:q.nationality||'',stage:'new',visa:'',price:0,cost:0,msnd:'',eta:'',assignee:'',source:'الموقع',site_id:sid,worker_ref:q.worker_ref||'',notes:note,phone,created:today()};await store.insert('orders',d,d.created)}
   else await store.insert('movements',{text:'طلب تأجير جديد من الموقع: '+name+' '+phone+(q.profession?' ('+q.profession+')':'')+' '+(q.notes||''),who:'الموقع',source:'من الموقع',site_id:sid,created:today()},today());
   n++}
  if(n)console.log('ربط الموقع: تم استيراد '+n+' طلب جديد');
  const cr=await fetch(U+'/rest/v1/customer_complaints?select=*&limit=500',{headers:H});const ct=await cr.text();
  if(!cr.ok)throw new Error('ربط الموقع (الشكاوى): '+cr.status+' '+ct.slice(0,140)+' . نفّذي supabase/site-setup.sql');
  const seenC=new Set();for(const a of [0,1])for(const x of await list('complaints',a))if(x.site_id)seenC.add(x.site_id);let m=0;
  for(const q of JSON.parse(ct)){const sid=String(q.id);if(seenC.has(sid))continue;
   const cl=clients.find(x=>x.phone&&x.phone===String(q.phone||'').trim());
   await store.insert('complaints',{no:sid,client:cl?cl.name:String(q.phone||''),phone:String(q.phone||''),subject:String(q.complaint_text||''),status:'new',assignee:'',source:'الموقع',site_id:sid,created:today()},today());m++}
  if(m)console.log('ربط الموقع: تم استيراد '+m+' شكوى جديدة');
 }
 const loop=async()=>{try{await once();say('ربط الموقع يعمل (آخر فحص '+new Date().toLocaleTimeString()+')')}catch(e){say(e.message)}};
 console.log('ربط الموقع: مفعّل');loop();setInterval(loop,60000);
};
