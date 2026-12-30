// تحويل طلبات وشكاوى الموقع إلى سجلات النظام (عميل + طلب استقدام أو حركة تأجير + شكوى) بمصدر «الموقع».
// تستخدمها نقاط الاستقبال العامة في siteapi.js وسكربت الاستيراد لمرة واحدة import-site.js
// التوزيع على الموظفين: بالتناوب العادل (round-robin) مع تفضيل موظفي القسم المختص، وتحديث أي طلبات قديمة بلا مسؤول.
module.exports=function(store,list,today){
 const normPhone=p=>String(p||'').replace(/\D/g,'').slice(-9);
 const strip=o=>{const{id:_i,_rid:_r,...x}=o;return x};
 async function pickAssignee(kind){
  try{
   const all=(await list('users',0)).filter(u=>u.status!=='disabled');
   const us=all.filter(u=>u.role!=='المدير');
   const pref=us.filter(u=>kind==='rent'?/إيجار/.test(u.role||''):kind==='cmp'?/خدمة عملاء/.test(u.role||''):/استقدام|مبيعات/.test(u.role||''));
   const pool=pref.length?pref:all.filter(u=>u.role==='المدير');
   if(!pool.length)return null;
   const s=await store.settings();const key='assign_rr_'+kind;
   const i=(parseInt(s[key]||'0',10)||0)%pool.length;
   await store.setSetting(key,String(i+1));
   const u=pool[i];
   return {name:u.name,uid:u.id,uname:u.name};
  }catch(e){return null}
 }
 async function notify(p,text,link){try{await store.insert('notifications',{user:p.uname,text,link,read:0,created:today()},today())}catch(e){}}
 async function ingestRequest(q){
  const sid=String(q.id);
  const name=String(q.customer_name||'').trim(),phone=String(q.mobile||'').trim(),rent=/تأجير|rental/i.test(q.service||'');
  const note=(rent?'طلب تأجير من الموقع. ':'')+(q.notes||'');
  const picked=await pickAssignee(rent?'rent':'rec');const asg=picked?picked.name:'';
  const clients=await list('clients',0);
  const nq=normPhone(phone);
  let c=clients.find(x=>normPhone(x.phone)&&normPhone(x.phone)===nq);
  if(!c){const d={name,type:'فرد',idno:'',phone,city:'',assignee:asg,status:'pending',dues:0,complaints:0,source:'الموقع',site_id:sid,site_note:note,created:today()};await store.insert('clients',d,d.created)}
  else{const patch={};if(!c.assignee&&asg)patch.assignee=asg;if(c.status==='subscriber'){patch.status='pending';patch.subscriber=1;patch.site_note=[c.site_note,note].filter(Boolean).join(' — ').slice(0,600)}if(Object.keys(patch).length)await store.update(c._rid||c.id,{...strip(c),...patch})}
  const sreqs=await list('site_requests',0);const srow=sreqs.find(r=>String(r.id)===sid);if(srow&&picked)await store.update(srow._rid||srow.id,{...strip(srow),assignee:String(picked.uid)});
  if(picked)await notify(picked,'طلب جديد من الموقع اتسند لك: '+name+' ('+(rent?'تأجير':'استقدام')+')','/site-admin/requests.html');
  if(!rent){const d={no:sid,client:name,job:q.profession||'',nationality:q.nationality||'',stage:'new',visa:'',price:0,cost:0,msnd:'',eta:'',assignee:asg,source:'الموقع',site_id:sid,worker_ref:q.worker_ref||'',notes:note,phone,created:today()};await store.insert('orders',d,d.created)}
  else await store.insert('movements',{text:'طلب تأجير جديد من الموقع: '+name+' '+phone+(q.profession?' ('+q.profession+')':'')+' '+(q.notes||''),who:'الموقع',source:'من الموقع',site_id:sid,assignee:asg,created:today()},today());
 }
 async function ingestComplaint(q){
  const sid=String(q.id);
  const clients=await list('clients',0);
  const nq=normPhone(q.phone);
  const p=await pickAssignee('cmp');const asg=p?p.name:'';
  let cl=clients.find(x=>normPhone(x.phone)&&normPhone(x.phone)===nq);
  if(!cl){
   const nm='عميل الموقع '+String(q.phone||'').trim();
   const d={name:nm,type:'فرد',idno:'',phone:String(q.phone||'').trim(),city:'',assignee:asg,status:'pending',dues:0,complaints:0,source:'الموقع',site_id:'cmp-'+sid,created:today()};
   const cid=await store.insert('clients',d,d.created);cl={id:cid,...d};
  }
  else if(cl.status==='subscriber')await store.update(cl._rid||cl.id,{...strip(cl),status:'pending',subscriber:1});
  await store.insert('complaints',{no:sid,client:cl.name,phone:String(q.phone||''),subject:String(q.complaint_text||''),status:'new',assignee:asg,source:'الموقع',site_id:sid,created:today()},today());
  const scs=await list('site_complaints',0);const srow=scs.find(r=>String(r.id)===sid);if(srow&&p)await store.update(srow._rid||srow.id,{...strip(srow),assignee:String(p.uid)});
  if(p)await notify(p,'شكوى جديدة من الموقع اتسندت لك: '+cl.name,'/site-admin/complaints.html');
 }
 // مشترك استمارة الموقع: يُسجَّل في قاعدة العملاء بعلامة «مشترك موقع» لا كعميل طالب خدمة، ولا يُسند لموظف.
 async function ingestSubscriber(q){
  const sid=String(q.id||'');
  const name=String(q.name||'').trim(),phone=String(q.mobile||'').trim(),email=String(q.email||'').trim();
  const nq=normPhone(phone);
  const subs=await list('site_subscribers',0);
  const ex=subs.find(x=>normPhone(x.mobile)===nq);
  if(ex)await store.update(ex._rid||ex.id,{...strip(ex),id:String(ex.id||sid),name:name||ex.name||'',email:email||ex.email||'',count:(+ex.count||1)+1,updated:today()});
  else await store.insert('site_subscribers',{id:sid,name,mobile:phone,email,source:'الموقع',form:'استمارة الاشتراك',created:today()},today());
  const clients=await list('clients',0);
  const c=clients.find(x=>normPhone(x.phone)&&normPhone(x.phone)===nq);
  if(!c){
   const d={name,type:'فرد',idno:'',phone,city:'',assignee:'',status:'subscriber',dues:0,complaints:0,source:'الموقع',site_id:sid,subscriber:1,email,site_note:'اشتراك في نشرة الموقع — لم يطلب خدمة',created:today()};
   const cid=await store.insert('clients',d,d.created);
   return {client_id:cid,created:true};
  }
  if(c.status==='subscriber'){
   await store.update(c._rid||c.id,{...strip(c),name:name||c.name,email:email||c.email||'',site_id:sid||c.site_id||''});
   return {client_id:c._rid||c.id,created:false};
  }
  return {client_id:c._rid||c.id,created:false,existing:true};
 }
 // معالجة الطلبات القديمة التي وصلت قبل تفعيل التوزيع وبقيت بلا مسؤول
 async function backfill(){
  try{
   for(const r of (await list('site_requests',0)).filter(x=>!x.assignee)){
    const rent=/تأجير|rental/i.test(r.service||'');const p=await pickAssignee(rent?'rent':'rec');if(!p)break;
    await store.update(r._rid||r.id,{...strip(r),assignee:String(p.uid)});
    await notify(p,'طلب من الموقع اتسند لك: '+(r.customer_name||'')+' ('+(rent?'تأجير':'استقدام')+')','/site-admin/requests.html');
   }
   for(const r of (await list('site_complaints',0)).filter(x=>!x.assignee)){
    const p=await pickAssignee('cmp');if(!p)break;
    await store.update(r._rid||r.id,{...strip(r),assignee:String(p.uid)});
   }
   for(const o of (await list('orders',0)).filter(x=>x.source==='الموقع'&&!x.assignee)){
    const p=await pickAssignee('rec');if(!p)break;await store.update(o.id,{...strip(o),assignee:p.name});
   }
   for(const c of (await list('clients',0)).filter(x=>x.source==='الموقع'&&!x.assignee)){
    const p=await pickAssignee('rec');if(!p)break;await store.update(c.id,{...strip(c),assignee:p.name});
   }
   for(const c of (await list('complaints',0)).filter(x=>x.source==='الموقع'&&!x.assignee)){
    const p=await pickAssignee('cmp');if(!p)break;await store.update(c.id,{...strip(c),assignee:p.name});
   }
  }catch(e){console.log('backfill:',e.message)}
 }
 return {ingestRequest,ingestComplaint,ingestSubscriber,backfill};
};
