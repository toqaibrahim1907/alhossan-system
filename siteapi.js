// موقع العملاء داخل نظام الحصان: الصفحات العامة + لوحة الإدارة تعملان على قاعدة بيانات النظام نفسها
// وبتسجيل دخول النظام. لا اتصال بـ Supabase القديم ولا بمفاتيح خارجية من المتصفح.
const crypto=require('node:crypto');
const SITEROLE={'المدير':'super_admin','موارد بشرية':'workers_manager','موظف استقدام':'admin','موظف إيجار':'requests_manager','مبيعات':'requests_manager','خدمة عملاء':'requests_manager'};
module.exports=function(ctx0){
 const {store,list,today,send,can}=ctx0;
 let SIGN_SECRET=null; // يُحفظ في إعدادات النظام حتى لا تبطل الروابط الموقّعة مع إعادة التشغيل
 async function signSecret(){if(SIGN_SECRET)return SIGN_SECRET;const s=await store.settings();if(s.sign_secret){SIGN_SECRET=s.sign_secret}else{SIGN_SECRET=crypto.randomBytes(24).toString('hex');try{await store.setSetting('sign_secret',SIGN_SECRET)}catch(e){}}return SIGN_SECRET}
 async function buildChatPrompt(){
  const s=await store.settings();const brand='اتكاء البشرية';
  const contact=[];if((s.brand_phone||'').trim())contact.push('هاتف خدمة العملاء: '+s.brand_phone.trim());if((s.brand_whatsapp||'').trim())contact.push('واتساب خدمة العملاء: +'+String(s.brand_whatsapp).replace(/\D/g,''));if((s.brand_email||'').trim())contact.push('البريد: '+s.brand_email.trim());
  let pkgLine='';try{const pk=await list('packages',0);if(pk.length)pkgLine='باقات التأجير الحالية: '+pk.map(p=>p.name+' — '+p.days+' يوم بسعر '+p.price+' ريال').join('، ')+'.'}catch(e){}
  return `أنت مساعد خدمة العملاء الرسمي لـ${brand} لخدمات الاستقدام وتأجير العمالة المنزلية في السعودية. أجب بالعربية الواضحة والمختصرة، وبلهجة ودودة. استخدم الحقائق التالية فقط ولا تخترع معلومة أو سعرًا:
${contact.length?contact.join('\n'):'لا توجد بيانات تواصل مسجّلة بعد — وجّه العميل إلى صفحة «تواصل معنا» في الموقع.'}
${pkgLine||'لا توجد أسعار مسجّلة حاليًا — وجّه العميل لخدمة العملاء للسؤال عن الأسعار.'}
عند عرض عدة أسعار، اجعل كل باقة وسعرها في سطر مستقل. إذا سأل العميل عن شكوى، وجّهه إلى زر «تقديم شكوى» في واجهة الموقع، حيث يجمع النظام وصف الشكوى ورقم الهاتف ويحفظها للإدارة. لا تدّع تسجيل شكوى بنفسك. إذا لم تعرف الإجابة، قل ذلك ووجّه العميل لخدمة العملاء.`}
 const ingest=require('./siteingest')(store,list,today);
 const ENT={workers:'site_workers',customer_requests:'site_requests',customer_complaints:'site_complaints',site_content:'site_content'};
 const WORKER_PUBLIC_COLS=['ref','name','photo_path','nationality','profession','service','availability','age','experience','total_recruitment_cost','languages','skills'];
 const rawBody=(req,limit)=>new Promise((res,rej)=>{const ch=[];let n=0;req.on('data',c=>{n+=c.length;if(n>limit){rej(new Error('file_too_large'));req.destroy();return}ch.push(c)});req.on('end',()=>res(Buffer.concat(ch)));req.on('error',rej)});
 const jsonBody=req=>new Promise(r=>{let b='';req.on('data',c=>b+=c);req.on('end',()=>{try{r(b?JSON.parse(b):{})}catch(e){r({})}})});
 const siteRole=sess=>sess&&(SITEROLE[sess.role]||null);
 const keyOf=(t,r)=>t==='workers'?String(r.ref):String(r.id);
 async function findRow(t,key){const all=await list(ENT[t],0);return all.find(r=>keyOf(t,r)===String(key))||null}
 async function contentRow(){const all=await list('site_content',0);return all.find(r=>String(r.content_id||r.cid||r.key)==='1'||r.single==='1')||(all.find(r=>r.row_id===1))||null}
 async function getContent(){const all=await list('site_content',0);return all.find(r=>r.slot===1)||null}
 async function putContent(body){const ex=await getContent();const row={...body,slot:1};if(ex)await store.update(ex.id,{...(()=>{const{id:i,...x}=ex;return x})(),...row});else await store.insert('site_content',{...row,created:today()},today())}
 async function fileRec(bucket,p){const all=await list('site_files',0);return all.find(f=>f.bucket===bucket&&f.path===p)||null}
 function signUrl(bucket,p,secs,req){return signSecret().then(secret=>{const e=Date.now()+Math.min(Math.max(+secs||60,10),3600)*1000;const payload=Buffer.from(JSON.stringify({b:bucket,p,e})).toString('base64url');const sig=crypto.createHmac('sha256',secret).update(payload).digest('base64url');const proto=req.headers['x-forwarded-proto']||'http';const base=(process.env.PUBLIC_BASE_URL||'').replace(/\/+$/,'')||(proto+'://'+req.headers.host);return base+'/api/site-signed/'+payload+'.'+sig})}
 function checkSign(token){return signSecret().then(secret=>{const m=/^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(token||'');if(!m)return null;const sig=crypto.createHmac('sha256',secret).update(m[1]).digest('base64url');if(sig!==m[2])return null;try{const j=JSON.parse(Buffer.from(m[1],'base64url').toString());if(!j.e||j.e<Date.now())return null;return j}catch(e){return null}})}
 function project(row,cols){if(!cols||cols==='*')return row;const o={};for(const c of String(cols).split(',').map(x=>x.trim()).filter(Boolean))o[c]=row[c];return o}
 function applyOps(rows,{filters,order}){let out=rows;for(const f of filters||[])out=out.filter(r=>String(r[f.col])===String(f.val));if(order&&order.col)out=out.slice().sort((a,b)=>String(a[order.col]??'')<String(b[order.col]??'')?(order.ascending?-1:1):(order.ascending?1:-1));return out}
 async function usersAsStaff(){const us=await list('users',0);return us.map(u=>({user_id:String(u.id),full_name:u.name,role:SITEROLE[u.role]||'admin',sys_role:u.role,active:u.status!=='disabled',created_at:u.created||''}))}

 // ===== الجسر العام /api/site-db =====
 async function handleDb(req,res,send,sess){
  const st=await jsonBody(req);const t=st.table,sr=siteRole(sess);
  const staff=!!sr,manager=sr==='super_admin';
  // قراءات عامة بلا دخول: بطاقات العاملات المنشورة + محتوى الموقع المنشور
  if(t==='published_workers'&&st.op==='select'){
   const rows=(await list('site_workers',0)).filter(w=>w.publication==='منشورة'&&w.availability==='متاحة');
   return send(res,200,{data:rows.map(r=>project(r,st.cols))});
  }
  if(t==='site_content'&&st.op==='select'&&!staff){
   const c=await getContent();
   return send(res,200,{data:st.want?((c&&c.published)?c:null):(c&&c.published?[c]:[])});
  }
  if(!sess)return send(res,401,{error:'يجب تسجيل الدخول'});
  if(t==='__sign'&&st.op==='sign'){
   const {bucket,path,secs}=st.body||{};
   if(!canReadFile(sr,bucket,path))return send(res,403,{error:'غير مصرح'});
   if(!await fileRec(bucket,path))return send(res,404,{error:'الملف غير موجود'});
   return send(res,200,{data:{signedUrl:await signUrl(bucket,path,secs,req)}});
  }
  if(t==='__file'&&st.op==='delete'){
   const {bucket,paths}=st.body||{};
   const ok=bucket==='site-media'?manager:['super_admin','workers_manager'].includes(sr);
   if(!ok)return send(res,403,{error:'غير مصرح'});
   for(const p of paths||[]){const f=await fileRec(bucket,p);if(f)await store.archive(f._rid||f.id,'site_files')}
   return send(res,200,{data:null});
  }
  if(t==='staff_directory'){if(!staff)return send(res,403,{error:'غير مصرح'});return send(res,200,{data:applyOps(await usersAsStaff(),st).map(r=>project(r,st.cols))})}
  if(t==='employee_profiles'){
   if(!manager)return send(res,403,{error:'هذه الصفحة لمدير النظام فقط'});
   if(st.op==='select')return send(res,200,{data:applyOps(await usersAsStaff(),st).map(r=>project(r,st.cols))});
   if(st.op==='update'){
    const uid=st.filters.find(f=>f.col==='user_id');if(!uid)return send(res,400,{error:'missing_user_id'});
    const target=await store.get(+uid.val);if(!target)return send(res,404,{error:'الحساب غير موجود'});
    if(target.role==='المدير')return send(res,403,{error:'لا يمكن تعطيل حساب المدير من هنا'});
    if('active' in (st.body||{}))await store.update(+uid.val,{...(()=>{const{id:i,...x}=target;return x})(),status:st.body.active?'active':'disabled'});
    return send(res,200,{data:null});
   }
   return send(res,400,{error:'not_supported'});
  }
  if(t==='request_worker_details'){
   if(!['super_admin','requests_manager','admin'].includes(sr))return send(res,403,{error:'غير مصرح'});
   const refs=new Set((await list('site_requests',0)).map(r=>r.worker_ref).filter(Boolean));
   const rows=(await list('site_workers',0)).filter(w=>refs.has(w.ref)).map(w=>({ref:w.ref,name:w.name,photo_path:w.photo_path||'',cv_path:w.cv_path||'',cv_file_name:w.cv_file_name||''}));
   return send(res,200,{data:rows.map(r=>project(r,st.cols))});
  }
  if(t==='workers'){
   if(st.op==='select'){
    if(!['super_admin','workers_manager','admin'].includes(sr))return send(res,403,{error:'غير مصرح'});
    let rows=await list('site_workers',0);if(sr==='admin')rows=rows.filter(r=>String(r.created_by)===String(sess.id));
    return send(res,200,{data:applyOps(rows,st).map(r=>project(r,st.cols))});
   }
   if(st.op==='insert'||st.op==='upsert'){
    if(!['super_admin','workers_manager','admin'].includes(sr))return send(res,403,{error:'غير مصرح'});
    const rows=Array.isArray(st.body)?st.body:[st.body];const out=[];
    for(const b of rows){
     const row={...b};if(sr==='admin'){row.created_by=String(sess.id);row.publication='مسودة'}else row.created_by=row.created_by||String(sess.id);
     const ex=await findRow('workers',row.ref);
     if(st.op==='insert'&&ex)return send(res,409,{error:'الرقم المرجعي '+row.ref+' مستخدم من قبل',code:'23505'});
     if(ex){if(sr==='admin'&&(String(ex.created_by)!==String(sess.id)||ex.publication!=='مسودة'))return send(res,403,{error:'لا يمكن تعديل ملفات الآخرين'});const{_rid:_r,...rest}=ex;await store.update(ex._rid||ex.id,{...rest,...row});out.push({...rest,...row})}
     else{row.created=row.created||today();row.created_at=row.created_at||new Date().toISOString();const nid=await store.insert('site_workers',row,row.created_at);out.push({id:nid,...row})}
    }
    return send(res,200,{data:st.want?(out[0]||null):out});
   }
   if(st.op==='update'){
    if(!['super_admin','workers_manager','admin'].includes(sr))return send(res,403,{error:'غير مصرح'});
    let rows=await list('site_workers',0);for(const f of st.filters)rows=rows.filter(r=>String(r[f.col])===String(f.val));const out=[];
    for(const r of rows){if(sr==='admin'&&(String(r.created_by)!==String(sess.id)||r.publication!=='مسودة'||((st.body||{}).publication&&(st.body.publication!=='مسودة'))))return send(res,403,{error:'لا يمكن تعديل إلا مسوداتك'});const{_rid:_r,...rest}=r;await store.update(r._rid||r.id,{...rest,...st.body});out.push({...rest,...st.body})}
    return send(res,200,{data:st.want==='single'?(out[0]||null):st.want==='maybeSingle'?(out[0]||null):out});
   }
   if(st.op==='delete'){
    if(!['super_admin','workers_manager'].includes(sr))return send(res,403,{error:'غير مصرح'});
    let rows=await list('site_workers',0);for(const f of st.filters)rows=rows.filter(r=>String(r[f.col])===String(f.val));
    for(const r of rows)await store.archive(r._rid||r.id,'site_workers');
    return send(res,200,{data:null});
   }
  }
  if(t==='customer_requests'||t==='customer_complaints'){
   if(!['super_admin','requests_manager','admin'].includes(sr))return send(res,403,{error:'غير مصرح'});
   if(st.op==='select'){const rows=await list(ENT[t],0);let out=applyOps(rows,st).map(r=>project(r,st.cols));if(sr!=='super_admin')out=out.map(r=>r.assignee!=null&&String(r.assignee)!==String(sess.id)?{...r,assignee:null}:r);return send(res,200,{data:out})}
   if(st.op==='update'){
    let rows=await list(ENT[t],0);for(const f of st.filters)rows=rows.filter(r=>String(r[f.col])===String(f.val));const out=[];
    for(const r of rows){const{_rid:_r,...rest}=r;await store.update(r._rid||r.id,{...rest,...st.body});out.push({...rest,...st.body})}
    return send(res,200,{data:st.want?(out[0]||null):out});
   }
   return send(res,400,{error:'not_supported'});
  }
  if(t==='site_content'){
   if(!staff)return send(res,403,{error:'غير مصرح'});
   if(st.op==='select'){const c=await getContent();return send(res,200,{data:st.want?(c||null):(c?[c]:[])})}
   if(!manager)return send(res,403,{error:'تعديل المحتوى لمدير النظام فقط'});
   if(st.op==='upsert'||st.op==='update'){await putContent(st.body||{});return send(res,200,{data:st.want?(await getContent()):null})}
  }
  return send(res,404,{error:'not_found'});
 }
 function canReadFile(sr,bucket,p){
  if(bucket==='site-media')return true;
  if(!sr)return false;
  if(bucket==='worker-cvs'||bucket==='worker-photos')return ['super_admin','workers_manager','requests_manager','admin'].includes(sr);
  return false;
 }
 async function handleFileGet(req,res,send,u,sess){
  const m=/^\/w-file\/([a-z-]+)\/(.+)$/.exec(u);if(!m)return send(res,404,{error:'x'});
  const bucket=m[1],p=decodeURIComponent(m[2]);const sr=siteRole(sess);
  let ok=bucket==='site-media';
  if(!ok&&bucket==='worker-photos'){
   ok=(await list('site_workers',0)).some(w=>w.photo_path===p&&w.publication==='منشورة'&&w.availability==='متاحة')||canReadFile(sr,bucket,p);
  }
  if(!ok&&bucket==='worker-cvs')ok=canReadFile(sr,bucket,p);
  if(!ok)return send(res,403,{error:'غير مصرح'});
  const f=await fileRec(bucket,p);if(!f)return send(res,404,{error:'الملف غير موجود'});
  res.writeHead(200,{'content-type':f.type||'application/octet-stream','cache-control':bucket==='site-media'?'public, max-age=86400':'private, no-store'});
  res.end(Buffer.from(f.data,'base64'));
 }
 async function handleFilePut(req,res,send,u,sess){
  const m=/^\/api\/site-file\/([a-z-]+)\/(.+)$/.exec(u);if(!m)return send(res,404,{error:'x'});
  const bucket=m[1],p=decodeURIComponent(m[2]);const sr=siteRole(sess);
  const limits={'worker-cvs':15*1024*1024,'worker-photos':5*1024*1024,'site-media':50*1024*1024};
  if(!limits[bucket])return send(res,404,{error:'x'});
  let ok=bucket==='site-media'?sr==='super_admin':['super_admin','workers_manager','admin'].includes(sr);
  if(ok&&sr==='admin'&&!p.startsWith(String(sess.id)+'/'))ok=false;
  if(!ok)return send(res,403,{error:'غير مصرح'});
  const buf=await rawBody(req,limits[bucket]);
  const ex=await fileRec(bucket,p);
  if(ex&&!new URL(req.url,'http://x').searchParams.get('upsert'))return send(res,409,{error:'الملف موجود مسبقًا'});
  const rec={bucket,path:p,type:req.headers['content-type']||'application/octet-stream',size:buf.length,data:buf.toString('base64'),by:String(sess.id),created:today()};
  if(ex)await store.update(ex.id,rec);else await store.insert('site_files',rec,today());
  send(res,200,{data:{path:p}});
 }
 // ===== استقبال طلبات وشكاوى الزوار ومشتركي الموقع =====
 const subHits=new Map(); // حد بسيط لاستمارة الاشتراك العامة (20 إرسالًا لكل IP في 10 دقائق)
 const ipOf=req=>String(((req.headers&&req.headers['x-forwarded-for'])||'').split(',')[0]||(req.socket&&req.socket.remoteAddress)||'').replace(/^::ffff:/,'').trim();
 function subBlocked(req){const k=ipOf(req)||'?',now=Date.now();let r=subHits.get(k);if(!r||r.until<=now){r={n:0,until:now+600000};subHits.set(k,r)}r.n++;return r.n>20}
 async function handlePublicPost(req,res,send,kind){
  const b=await jsonBody(req);
  if(kind==='subscribers'){
   // استمارة الاشتراك في الموقع: الاسم والجوال (والبريد اختياري) → سجل عميل بعلامة «مشترك موقع» + سجل اشتراك.
   const name=String(b.name||'').trim().replace(/\s+/g,' ').slice(0,100);
   const mobile=String(b.mobile||'').trim().slice(0,20);
   const digits=mobile.replace(/\D/g,'');
   const email=String(b.email||'').trim().slice(0,120);
   if(name.length<2||digits.length<8||digits.length>15)return send(res,400,{error:'invalid_subscriber'});
   if(subBlocked(req))return send(res,429,{error:'too_many_requests'});
   const id='SUB-'+Date.now().toString().slice(-6)+crypto.randomBytes(2).toString('hex');
   try{
    const out=await ingest.ingestSubscriber({id,name,mobile,email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?email:''});
    return send(res,200,{ok:1,data:{id,client:String(out&&out.client_id||''),repeat:!(out&&out.created)}});
   }catch(e){console.error('Subscribe failed:',e&&e.message||e);return send(res,500,{error:'subscriber_failed'})}
  }
  if(kind==='requests'){
   const name=String(b.customer_name||'').trim(),mobile=String(b.mobile||'').trim(),service=String(b.service||'').trim();
   if(name.length<2||name.length>100||mobile.length<8||mobile.length>20||!['التأجير','الاستقدام'].includes(service))return send(res,400,{error:'invalid_request'});
   const notes=String(b.notes||'').slice(0,1000);
   let worker_ref=String(b.worker_ref||'').trim()||undefined;
   if(worker_ref){const ok=(await list('site_workers',0)).some(w=>w.ref===worker_ref&&w.publication==='منشورة'&&w.availability==='متاحة');if(!ok)return send(res,400,{error:'invalid_request'})}
   const id='RQ-'+Date.now().toString().slice(-6);
   const row={id,customer_name:name,mobile,service,nationality:String(b.nationality||''),profession:String(b.profession||''),notes,status:'لم يتم التواصل',assignee:null,internal_notes:'',created_at:new Date().toISOString()};
   if(worker_ref)row.worker_ref=worker_ref;
   await store.insert('site_requests',row,row.created_at);
   await ingest.ingestRequest(row);
   return send(res,200,{data:{id}});
  }
  const phone=String(b.phone||'').trim(),text=String(b.complaint_text||'').trim();
  const digits=phone.replace(/\D/g,'').length;
  if(digits<8||digits>15||text.length<8||text.length>3000)return send(res,400,{error:'invalid_complaint'});
  const id='CMP-'+Date.now().toString().slice(-8);
  const row={id,phone,complaint_text:text,status:'جديدة',source:String(b.source||'chatbot'),assignee:null,internal_notes:'',created_at:new Date().toISOString()};
  await store.insert('site_complaints',row,row.created_at);
  await ingest.ingestComplaint(row);
  send(res,200,{data:{id}});
 }
 // ===== الشات بوت (Groq) =====
 async function handleChat(req,res,send){
  if(req.method!=='POST')return send(res,405,{error:'method_not_allowed'});
  const apiKey=process.env.GROQ_API_KEY;
  if(!apiKey)return send(res,503,{error:'assistant_not_configured'});
  const b=await jsonBody(req);const messages=b.messages;
  if(!Array.isArray(messages)||messages.length<1||messages.length>12)return send(res,400,{error:'invalid_messages'});
  const clean=messages.map(m=>({role:m&&m.role,content:String(m&&m.content||'').trim()}));
  if(clean.some(m=>!['user','assistant'].includes(m.role)||!m.content||m.content.length>1200)||!clean.some(m=>m.role==='user'))return send(res,400,{error:'invalid_messages'});
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),25000);
  try{
   const sysPrompt=await buildChatPrompt();
   const response=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json','User-Agent':'alhassan-support-chat/1.0'},body:JSON.stringify({model:process.env.GROQ_MODEL||'openai/gpt-oss-120b',messages:[{role:'system',content:sysPrompt},...clean],temperature:0.35,max_completion_tokens:400}),signal:controller.signal});
   if(!response.ok){console.error('Groq API returned',response.status);return send(res,502,{error:'assistant_unavailable'})}
   const result=await response.json();const reply=result.choices&&result.choices[0]&&result.choices[0].message&&String(result.choices[0].message.content||'').trim();
   if(!reply)return send(res,502,{error:'empty_reply'});
   send(res,200,{reply});
  }catch(e){console.error('Chat completion failed',e.name==='AbortError'?'timeout':e.message);send(res,502,{error:'assistant_unavailable'})}finally{clearTimeout(timer)}
 }
 // ===== تقييمات جوجل =====
 async function handleReviews(req,res,send){
  if(req.method!=='GET')return send(res,405,{error:'method_not_allowed'});
  const apiKey=process.env.GOOGLE_PLACES_API_KEY;
  if(!apiKey)return send(res,503,{error:'reviews_not_configured'});
  const headers={'Content-Type':'application/json','X-Goog-Api-Key':apiKey};
  try{
   let placeId=process.env.GOOGLE_PLACE_ID,placeName='';
   if(!placeId){
    const brand=((await store.settings()).brand_name||'').trim()||'الحصان';const brandWord=brand.split(/\s+/)[0];
    const search=await fetch('https://places.googleapis.com/v1/places:searchText',{method:'POST',headers:{...headers,'X-Goog-FieldMask':'places.id,places.displayName'},body:JSON.stringify({textQuery:brand+' للاستقدام، السعودية',languageCode:'ar',pageSize:3})});
    if(!search.ok)return send(res,502,{error:'reviews_unavailable'});
    const results=await search.json();const place=(results.places||[]).find(x=>(x.displayName&&x.displayName.text||'').includes(brandWord))||(results.places||[])[0];
    if(!place||!place.id)return send(res,404,{error:'company_place_not_found'});
    placeId=place.id;placeName=place.displayName&&place.displayName.text||'';
   }
   const details=await fetch('https://places.googleapis.com/v1/places/'+encodeURIComponent(placeId)+'?languageCode=ar',{headers:{...headers,'X-Goog-FieldMask':'id,displayName,rating,userRatingCount,reviews,googleMapsUri'}});
   if(!details.ok)return send(res,502,{error:'reviews_unavailable'});
   const place=await details.json();
   const reviews=(place.reviews||[]).map(r=>({rating:r.rating,text:r.text&&r.text.text||'',publishTime:r.publishTime||'',authorName:r.authorAttribution&&r.authorAttribution.displayName||'',authorUri:r.authorAttribution&&r.authorAttribution.uri||''}));
   send(res,200,{name:place.displayName&&place.displayName.text||placeName,rating:place.rating||null,reviewCount:place.userRatingCount||0,reviews,mapsUrl:place.googleMapsUri||''});
  }catch(e){console.error('Google reviews failed',e.message);send(res,502,{error:'reviews_unavailable'})}
 }
 // ===== تحليل السير الذاتية: نفس محرك Render لكن عبر خادم النظام =====
 const EXTRACTION_URL=String(process.env.CV_EXTRACTION_URL||'').replace(/\/+$/,''),EXTRACTION_SECRET=process.env.CV_EXTRACTION_SECRET||'';
 async function callExtraction(path,options={}){const response=await fetch(EXTRACTION_URL+path,{...options,headers:{'Content-Type':'application/json',Authorization:'Bearer '+EXTRACTION_SECRET,...(options.headers||{})},signal:AbortSignal.timeout(12000)});const payload=await response.json().catch(()=>({}));return{response,payload}}
 async function handleExtraction(req,res,send,url,sess){
  const sr=siteRole(sess);
  if(!['super_admin','workers_manager','admin'].includes(sr))return send(res,403,{error:'employee_access_required'});
  if(!EXTRACTION_URL||!EXTRACTION_SECRET)return send(res,503,{error:'cv_extraction_not_configured'});
  try{
   if(req.method==='POST'){
    const b=await jsonBody(req);const cvPath=String(b.cv_path||'').trim(),fileName=String(b.file_name||'').trim();
    const parts=cvPath.split('/');
    if(!cvPath||cvPath.length>900||!cvPath.toLowerCase().endsWith('.pdf')||parts.some(p=>!p||p==='.'||p==='..')||!fileName.toLowerCase().endsWith('.pdf'))return send(res,400,{error:'invalid_pdf_reference'});
    if(!await fileRec('worker-cvs',cvPath))return send(res,404,{error:'private_cv_sign_failed'});
    const absoluteSignedUrl=await signUrl('worker-cvs',cvPath,600,req);
    const started=await callExtraction('/v1/jobs',{method:'POST',body:JSON.stringify({signed_url:absoluteSignedUrl,file_name:fileName,requested_by:String(sess.id)})});
    if(!started.response.ok||!started.payload.job_id){const status=started.response.status===429?429:502;return send(res,status,{error:started.response.status===429?'extraction_service_busy':'extraction_service_unavailable'})}
    return send(res,202,{job_id:started.payload.job_id,status:started.payload.status||'queued'});
   }
   if(req.method==='GET'){
    const jobId=String(url.searchParams.get('job_id')||'');
    if(!/^[0-9a-f-]{36}$/i.test(jobId))return send(res,400,{error:'invalid_job_id'});
    const result=await callExtraction('/v1/jobs/'+encodeURIComponent(jobId)+'?requested_by='+encodeURIComponent(String(sess.id)));
    if(result.response.status===404)return send(res,404,{error:'extraction_job_not_found'});
    if(!result.response.ok)return send(res,502,{error:'extraction_service_unavailable'});
    return send(res,200,result.payload);
   }
   send(res,405,{error:'method_not_allowed'});
  }catch(e){console.error('Worker CV extraction request failed:',e&&e.message||e);send(res,502,{error:'extraction_service_unavailable'})}
 }
 return {SITEROLE,siteRole,handleDb,handleFileGet,handleFilePut,handlePublicPost,handleChat,handleReviews,handleExtraction,checkSign,fileRec,list,backfill:()=>ingest.backfill()};
};
