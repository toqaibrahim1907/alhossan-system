const http=require('http'),fs=require('fs'),path=require('path');
const {store,USE_SB,SB_URL,SB_KEY}=require('./store.js');
const seedAll=require('./seed.js');
const stripId=r=>{const {id,_rid,...x}=r;return x};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.mp4':'video/mp4','.webm':'video/webm','.json':'application/json; charset=utf-8'};
const zlib=require('node:zlib');
const COMPRESSIBLE=/^(?:text\/|application\/(?:json|javascript|xml|manifest)|image\/svg\+xml)/i;
const wantsEnc=req=>{const a=String((req&&req.headers&&req.headers['accept-encoding'])||'');return {br:/\bbr\b/.test(a),gz:/\bgzip\b/.test(a)}};
const send=(res,c,b,ct='application/json')=>{
 const str=typeof b==='string'?b:JSON.stringify(b);
 const type=/charset=/.test(ct)?ct:ct+'; charset=utf-8';
 const buf=Buffer.from(str,'utf8');
 const h={'content-type':type,'cache-control':'no-store'};
 const acc=wantsEnc(res.req);
 const plain=()=>{h['content-length']=buf.length;res.writeHead(c,h);res.end(buf)};
 if(buf.length>1024&&COMPRESSIBLE.test(type)&&(acc.br||acc.gz)){
  const done=(e2,out,enc)=>{if(e2||!out)return plain();h['content-encoding']=enc;h['vary']='Accept-Encoding';h['content-length']=out.length;res.writeHead(c,h);res.end(out)};
  if(acc.br)return zlib.brotliCompress(buf,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:4}},(e2,out)=>done(e2,out,'br'));
  return zlib.gzip(buf,{level:6},(e2,out)=>done(e2,out,'gzip'));
 }
 return plain();
};
const body=req=>new Promise(r=>{let b='';req.on('data',c=>b+=c);req.on('end',()=>r(b?JSON.parse(b):{}))});
const list=(e,a)=>store.list(e,a);
const crypto=require('node:crypto');
const hashPw=(pw,salt=crypto.randomBytes(8).toString('hex'))=>salt+':'+crypto.scryptSync(String(pw),salt,32).toString('hex');
const checkPw=(pw,h)=>{if(!h)return false;const [s,x]=h.split(':');return hashPw(pw,s)===h};
const genPw=()=>crypto.randomBytes(6).toString('base64url');
const SESS_DAYS=7;
const sessCache=new Map(); // كاش ثوانٍ قليلة فوق جلسات قاعدة البيانات
async function getSess(req){if(process.env.AUTOLOGIN)return {id:0,name:'محمد الشمري',role:'المدير',login:'demo'};const m=/(?:^|; )sid=([a-f0-9]+)/.exec(req.headers.cookie||'');if(!m)return null;const t=m[1],c=sessCache.get(t);if(c&&c.until>Date.now())return c.sess;
 const row=(await list('sessions',0)).find(s=>s.token===t);
 if(!row||!row.exp||+row.exp<Date.now()){sessCache.delete(t);return null}
 const sess={id:row.uid,name:row.name,role:row.role,login:row.login};sessCache.set(t,{sess,until:Date.now()+30000});return sess}
async function saveSess(t,us){await store.insert('sessions',{token:t,uid:us.id,name:us.name,role:us.role,login:us.login,exp:Date.now()+SESS_DAYS*864e5,created:today()},today());sessCache.delete(t)}
async function dropSess(t){const row=(await list('sessions',0)).find(s=>s.token===t);if(row)await store.archive(row._rid||row.id,'sessions');sessCache.delete(t)}
async function dropUserSess(uid){for(const s of (await list('sessions',0)).filter(x=>String(x.uid)===String(uid))){await store.archive(s._rid||s.id,'sessions');sessCache.delete(s.token)}}
const loginFails=new Map(); // حد محاولات الدخول: 5 محاولات ثم انتظار 10 دقائق
const ROLES=['المدير','موظف استقدام','موظف إيجار','موارد بشرية','مبيعات','خدمة عملاء','موظف'];
const DEFM=[[1,1,1,1,1,1],[1,1,1,0,1,1],[1,1,0,0,1,1],[1,0,1,0,1,1],[1,1,1,0,1,1],[1,1,1,0,0,0],[1,0,0,1,0,0],[1,0,0,0,0,0],[1,0,0,0,0,0]];
let MC=null;const matrix=async()=>{if(MC&&Date.now()-MC.t<5000)return MC.m;const r=(await store.settings()).roles;MC={t:Date.now(),m:r?JSON.parse(r):DEFM};return MC.m};
const can=(role,menu,M)=>{if(role==='المدير')return true;const j=ROLES.indexOf(role);return j>=0&&!!M[menu][j]};
const pgArr=v=>{if(v==null)return null;if(Array.isArray(v))return v.map(String).filter(Boolean);
 if(typeof v==='string'){const s=v.trim();if(!s)return null;
  try{const j=JSON.parse(s);if(Array.isArray(j))return j.map(String).filter(Boolean)}catch(_){}
  if((s.startsWith('{')&&s.endsWith('}'))||(s.startsWith('[')&&s.endsWith(']')))return s.slice(1,-1).split(',').map(x=>x.trim().replace(/^["']|["']$/g,'')).filter(Boolean);
  return s.split(',').map(x=>x.trim()).filter(Boolean)}
 return null};
const isMgr=sess=>!!sess&&sess.role==='المدير';
let EMPC=null;
async function isEmployee(name){const n=String(name||'');if(EMPC&&Date.now()-EMPC.t<60000)return EMPC.v.some(e=>String(e.name||'')===n);
 const rows=await list('employees',0);EMPC={t:Date.now(),v:rows};return rows.some(e=>String(e.name||'')===n)}
async function userPages(sess,row){if(!sess||isMgr(sess))return null;const u=row!==undefined?row:(sess.id?await store.get(sess.id):null);
 const p=u?pgArr(u.pages):null;
 if(p)return new Set(['dashboard','profile','my-file','my-leaves',...p]);
 return null}
async function canApproveLeaves(sess){if(!sess)return false;if(['المدير','موارد بشرية'].includes(sess.role))return true;const p=await userPages(sess);return !!(p&&p.has('leaves'))}
async function canHrPage(sess,slug){if(!sess)return false;if(['المدير','موارد بشرية'].includes(sess.role))return true;const p=await userPages(sess);return !!(p&&p.has(slug))}
async function canPage(sess,slug,M){if(!sess)return false;if(isMgr(sess))return true;if(slug==='profile'||slug==='my-file'||slug==='my-leaves')return true;
 const p=await userPages(sess);if(p)return p.has(slug)||(slug==='client-file'&&p.has('clients'));
 if(slug==='audit-log'||slug==='employees')return sess.role==='موارد بشرية';
 if(sess.role==='موظف')return false;
 if(slug==='hr-policies'||slug==='leaves')return sess.role==='موارد بشرية';
 return can(sess.role,PAGEMENU[slug]??0,M)}
async function canMenu(sess,mn,M){if(!sess)return false;if(sess.role==='المدير')return true;
 const p=await userPages(sess);if(p)return Object.entries(PAGEMENU).some(([sl,m])=>m===mn&&p.has(sl));
 return can(sess.role,mn,M)}
const ENTMENU={policies:6,leaves:6,clients:1,complaints:1,orders:2,rentals:3,packages:3,payments:3,workers:4,housing:5,employees:6,users:8,movements:0,evaluations:7,performance:7,notes:1,attachments:1};
const OPENREAD=new Set(['workers','orders','housing','complaints','rentals','movements','clients','packages']);
const ENTPAGE={employees:'employees',policies:'hr-policies',leaves:'leaves',users:'users-permissions',evaluations:'performance',performance:'performance',movements:'worker-lifecycle',housing:'housing-workers',workers:'rental-workers',orders:'recruitment-workflow',rentals:'rental-contracts',clients:'clients',complaints:'complaints-disputes',packages:'payroll-packages',payments:'payroll-management',notes:'clients',attachments:'clients'}
const PAGEMENU={'dashboard':0,'clients':1,'website-hub':1,'complaints-disputes':1,'recruitment-dashboard':2,'recruitment-workflow':2,'recruitment-import-export':2,'rental-dashboard':3,'rental-contracts':3,'payroll-management':3,'payroll-packages':3,'rental-workers':4,'accommodation-dashboard':5,'housing-workers':5,'worker-lifecycle':5,'hr-management':6,'rental-reports':7,'recruitment-reports':7,'users-permissions':8,'client-file':1,'performance':7,'hr-policies':6,'leaves':6,'my-leaves':6,'audit-log':6,'employees':6,'my-file':6};
const MENUS_ALL=(role,M)=>Array.from({length:9},(_,i)=>can(role,i,M));
const strip=r=>{if(!r)return r;const {hash,_rid,...x}=r;return x};
const today=()=>new Date().toISOString().slice(0,10);
const ins=(e,d)=>store.insert(e,d,d.created||today());
const upd=async(id,d)=>{const r=await store.get(id);const m=stripId({...r,...d});for(const k in m)if(m[k]===undefined)delete m[k];await store.update(id,m)};
const findW=async n=>(await list('workers',0)).find(w=>w.name===n||w.ref===n);

async function checkExpiries(){
 try{
  const TD=today(),inN=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10),d30=inN(30),d7=inN(7);
  const nots=await list('notifications',0),has=k=>nots.some(n=>(n.text||'').includes(k));
  const us=await list('users',0),mgrs=us.filter(u=>u.role==='\u0627\u0644\u0645\u062f\u064a\u0631'&&u.status==='active').map(u=>u.name);
  const roleUsers=rx=>us.filter(u=>u.status==='active'&&rx.test(u.role||'')).map(u=>u.name);
  const notify=async(users,text,link,key)=>{if(has(key))return;const to=users.length?users:mgrs;for(const un of to)await ins('notifications',{user:un,text:text,link:link||'',read:0,created:TD})};
  for(const w of await list('workers',0)){
   if(!w.passport_exp)continue;const key='w'+(w._rid||w.id)+'-pass',users=roleUsers(/\u0627\u0633\u062a\u0642\u062f\u0627\u0645|\u0625\u064a\u062c\u0627\u0631/);
   if(w.passport_exp<=d7)await notify(users,'\u0639\u0627\u062c\u0644: \u062c\u0648\u0627\u0632 \u0627\u0644\u0639\u0627\u0645\u0644\u0629 '+w.name+' ('+(w.ref||'')+') \u064a\u0646\u062a\u0647\u064a \u062e\u0644\u0627\u0644 \u0623\u0633\u0628\u0648\u0639: '+w.passport_exp+' ['+key+'-7]','/rental-workers',key+'-7');
   else if(w.passport_exp<=d30)await notify(users,'\u062c\u0648\u0627\u0632 \u0627\u0644\u0639\u0627\u0645\u0644\u0629 '+w.name+' ('+(w.ref||'')+') \u064a\u0646\u062a\u0647\u064a \u062e\u0644\u0627\u0644 \u0634\u0647\u0631: '+w.passport_exp+' ['+key+'-30]','/rental-workers',key+'-30');
  }
  const d90=inN(90),d14=inN(14);
  for(const w of await list('workers',0)){
   const usr=roleUsers(/\u0627\u0633\u062a\u0642\u062f\u0627\u0645|\u0625\u064a\u062c\u0627\u0631/),k0='w'+(w._rid||w.id);
   if(w.contract_end){
    if(w.contract_end<=d14)await notify(usr,'\u0639\u0627\u062c\u0644: \u0639\u0642\u062f \u0627\u0644\u0639\u0627\u0645\u0644\u0629 '+w.name+' ('+(w.ref||'')+') \u064a\u0646\u062a\u0647\u064a \u062e\u0644\u0627\u0644 \u0623\u0633\u0628\u0648\u0639\u064a\u0646: '+w.contract_end+' ['+k0+'-ctr-14]','/rental-workers',k0+'-ctr-14');
    else if(w.contract_end<=d90)await notify(usr,'\u0639\u0642\u062f \u0627\u0644\u0639\u0627\u0645\u0644\u0629 '+w.name+' ('+(w.ref||'')+') \u064a\u0646\u062a\u0647\u064a \u062e\u0644\u0627\u0644 \u0669\u0660 \u064a\u0648\u0645: '+w.contract_end+' ['+k0+'-ctr-90]','/rental-workers',k0+'-ctr-90');
   }
   if(w.warranty_end&&w.warranty_end<=d14)await notify(usr,'\u0636\u0645\u0627\u0646 \u0627\u0633\u062a\u0642\u062f\u0627\u0645 \u0627\u0644\u0639\u0627\u0645\u0644\u0629 '+w.name+' \u064a\u0646\u062a\u0647\u064a \u062e\u0644\u0627\u0644 \u0623\u0633\u0628\u0648\u0639\u064a\u0646: '+w.warranty_end+' ['+k0+'-war]','/rental-workers',k0+'-war');
  }
  for(const r of await list('rentals',0)){
   if(!r.end||r.status==='ended'||r.status==='\u0645\u0646\u062a\u0647\u064a')continue;
   const key='r'+(r._rid||r.id)+'-end',users=r.assignee?[r.assignee]:roleUsers(/\u0625\u064a\u062c\u0627\u0631/);
   const lng=(r.start&&(new Date(r.end)-new Date(r.start))>500*864e5)?' (\u0639\u0642\u062f \u0633\u0646\u062a\u064a\u0646)':'';
   if(r.end<=d7)await notify(users,'\u0639\u0627\u062c\u0644: \u0639\u0642\u062f \u0627\u0644\u062a\u0623\u062c\u064a\u0631 '+r.no+lng+' \u0644\u0644\u0639\u0627\u0645\u0644\u0629 '+(r.worker||'')+' \u064a\u0646\u062a\u0647\u064a \u062e\u0644\u0627\u0644 \u0623\u0633\u0628\u0648\u0639: '+r.end+' ['+key+'-7]','/rental-contracts',key+'-7');
   else if(r.end<=d30)await notify(users,'\u0639\u0642\u062f \u0627\u0644\u062a\u0623\u062c\u064a\u0631 '+r.no+lng+' \u0644\u0644\u0639\u0627\u0645\u0644\u0629 '+(r.worker||'')+' \u064a\u0646\u062a\u0647\u064a \u062e\u0644\u0627\u0644 \u0634\u0647\u0631: '+r.end+' — \u062c\u062f\u062f\u064a \u0627\u0644\u0639\u0642\u062f \u0648\u0627\u0644\u0625\u0642\u0627\u0645\u0629 ['+key+'-30]','/rental-contracts',key+'-30');
  }
  for(const h of await list('housing',0)){
   if(!h.entry)continue;
   const days=Math.floor((Date.now()-new Date(h.entry))/864e5);
   if(days<14)continue;
   const wk=Math.floor(days/7),key='h'+(h._rid||h.id)+'-stay-'+wk;
   const users=[...new Set(roleUsers(/إيجار|استقدام/).concat(mgrs))];
   await notify(users,'العاملة '+(h.name||'')+' في السكن منذ '+days+' يوم ('+(h.purpose||'')+') — تحتاج متابعة وتحريك ملفها ['+key+']','/housing-workers',key);
  }
  // استحقاق الرواتب: من يوم دخول السكن (salary_start)، يتكرر نفس اليوم شهرياً، ولا يقف طالما العاملة في النظام. يوم >28 يتحول لليوم 1 (تعويض الشهور الناقصة).
  {const month=TD.slice(0,7),dayN=+TD.slice(8,10);
   const pays=await list('payments',0);
   const paidThis=new Set(pays.filter(p=>String(p.month||'')===month).map(p=>String(p.worker||'')));
   const dueDay=w=>{const s=String(w.salary_start||w.contract_start||w.arrival||w.created||'');const d=+s.slice(8,10);return (d>=1&&d<=28)?d:1};
   const wUsers=[...new Set(roleUsers(/إيجار|استقدام/).concat(mgrs))];
   for(const w of await list('workers',0)){
    if(!(+w.salary>0))continue;
    if(!w.salary_start&&!['rented','housed'].includes(w.status))continue;
    if(paidThis.has(w.name))continue;
    const dd=dueDay(w),kd='sal-'+(w._rid||w.id)+'-'+month;
    if(dayN===dd)await notify(wUsers,'استحقاق راتب: راتب العاملة '+w.name+' ('+(+w.salary||0)+' ر.س) مستحق اليوم — سجليه من مسيرات الرواتب ['+kd+']','/payroll-management',kd);
    else if(dayN>dd)await notify(wUsers,'راتب متأخر: راتب العاملة '+w.name+' ('+(+w.salary||0)+' ر.س) كان مستحقاً يوم '+dd+' من هذا الشهر ولم يُسجَّل ['+kd+'-late]','/payroll-management',kd+'-late');
   }}
 }catch(e){console.log('reminders:',e.message)}
}
const logm=async(t,who,src,worker)=>ins('movements',{text:t,who:who||'النظام',source:src||'النظام',worker:worker||'',created:today()});
const site=require('./siteapi.js')({store,list,today,send,can});
async function siteThemeName() {
 // ثيم الموقع يُقرأ من محتوى الموقع في النظام (إدارة الموقع ← ألوان الموقع).
 // أي قيمة قديمة تُترجم إلى النسخة الفاتحة حتى لا يظهر الموقع مكسورًا.
 try {
  const rows = await list('site_content', 0);
  const row = rows.find(r => r && r.slot === 1) || rows.find(r => r && String(r.content_id || r.cid || r.key) === '1') || null;
  const t = String((row && row.theme) || '').trim();
  const map = { 'etkaa-light': 'etkaa-light', 'etkaa-dark': 'etkaa-dark', dark: 'etkaa-dark', 'sky-dark': 'etkaa-dark', 'cyan-dark': 'etkaa-dark' };
  return map[t] || 'etkaa-light';
 } catch (e) { return 'etkaa-light' }
}
async function servePublicPage(res, page) {
 let html;
 try { html = await fs.promises.readFile(path.join(__dirname, 'web', page), 'utf8'); }
 catch (error) { if (error.code === 'ENOENT') return send(res, 404, '404', 'text/plain'); throw error; }
 // الصفحة تُقدَّم كما هي على القرص: الاسم والشعار والألوان من ملفات الموقع نفسها.
 // العمل الوحيد المتبقي هنا هو لصق الثيم المختار من إدارة الموقع على وسم html.
 const theme = await siteThemeName();
 html = html.replace(/<html([^>]*)>/i, (m, attrs) => {
  const clean = String(attrs).replace(/\s*data-site-theme="[^"]*"/i, '');
  return '<html' + clean + ' data-site-theme="' + theme + '">';
 });
 return send(res, 200, html, 'text/html');
}
const fileCache=new Map(),CACHE_MAX=2*1024*1024;
function fileEntry(ff,cb){fs.stat(ff,(e,st)=>{if(e)return cb(e);const key=ff+'|'+st.size+'|'+Math.round(st.mtimeMs);
 const hit=fileCache.get(key);if(hit)return cb(null,hit);
 fs.readFile(ff,(e2,buf)=>{if(e2)return cb(e2);
  const ent={buf,etag:'"'+st.size.toString(16)+'-'+Math.round(st.mtimeMs).toString(16)+'"',gz:null,br:null};
  if(st.size<=CACHE_MAX){fileCache.set(key,ent);if(fileCache.size>300)fileCache.delete(fileCache.keys().next().value)}
  cb(null,ent)})})}
function serveFile(res,ff,opts){const o=opts||{};
 fileEntry(ff,(er,ent)=>{if(er||!ent){res.writeHead(404);return res.end('404')}
  const ext=path.extname(ff).toLowerCase();
  const type=o.type||types[ext]||'application/octet-stream';
  const h={'content-type':type,'etag':ent.etag,'cache-control':o.cache||'public, max-age=3600'};
  const inm=String((res.req&&res.req.headers&&res.req.headers['if-none-match'])||'');
  if(inm&&inm.split(',').map(x=>x.trim()).indexOf(ent.etag)>=0){res.writeHead(304,h);return res.end()}
  const finish=(buf,enc)=>{if(enc){h['content-encoding']=enc;h['vary']='Accept-Encoding'}h['content-length']=buf.length;res.writeHead(200,h);res.end(buf)};
  const acc=wantsEnc(res.req);
  if(COMPRESSIBLE.test(type)&&ent.buf.length>1024){
   if(acc.br){if(ent.br)return finish(ent.br,'br');return zlib.brotliCompress(ent.buf,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:5}},(e3,out)=>{if(e3)return finish(ent.buf,null);ent.br=out;finish(out,'br')})}
   if(acc.gz){if(ent.gz)return finish(ent.gz,'gzip');return zlib.gzip(ent.buf,{level:6},(e3,out)=>{if(e3)return finish(ent.buf,null);ent.gz=out;finish(out,'gzip')})}
  }
  finish(ent.buf,null)})}
function serveStatic(res,base,rel){const r=path.normalize(decodeURIComponent(rel)).replace(/^(\.\.[\/\\])+/,'');const ff=path.join(base,r);if(!ff.startsWith(base))return send(res,403,{error:'x'});
 const text=/[.](js|css|html)$/i.test(ff);
 return serveFile(res,ff,{cache:text?'public, no-cache':'public, max-age=3600'})}
async function toHousing(w,purpose,src){if(!(await list('housing',0)).some(h=>h.name===w.name))await ins('housing',{name:w.name,building:'سكن النرجس',room:'غرفة 1',capacity:4,purpose,entry:today(),days:0,cost:350,status:'in',source:src,created:today()});await upd(w.id,w.salary_start?{status:'housed'}:{status:'housed',salary_start:today()});await logm('دخول '+w.name+' إلى السكن: '+purpose,null,src,w.name)}
async function outHousing(w,status,why,src){for(const h of (await list('housing',0)).filter(h=>h.name===w.name))await store.archive(h.id,'housing');await upd(w.id,{status});await logm('خروج '+w.name+' من السكن: '+why,null,src,w.name)}
const STAGES=['new','select','contract','visa','travel','arrival','delivery','warranty','done'];
const leaveDayCount=(from,to,pol)=>{const a=new Date(String(from||'')+'T00:00:00Z'),z=new Date(String(to||'')+'T00:00:00Z');
 if(isNaN(a.getTime())||isNaN(z.getTime())||z<a)return 0;let n=0;const d=new Date(a);
 while(d<=z){const wd=d.getUTCDay();if(pol&&+pol.weekend?true:(pol&&!+pol.weekend?(wd!==5&&wd!==6):true))n++;d.setUTCDate(d.getUTCDate()+1)}
 return n};
async function leaveBalance(employee,pol,excludeId){if(!pol)return 0;const yr=today().slice(0,4);
 const ls=(await list('leaves',0)).filter(l=>String(l.employee||'')===String(employee||'')&&l.status==='approved'&&String(l.type||'')===String(pol.code||'')&&String(l.from||'').slice(0,4)===yr&&String(l._rid||l.id)!==String(excludeId||''));
 const used=ls.reduce((t,l)=>t+(+l.days||0),0);return Math.max(0,(+pol.days||0)-used)}
async function notifyUsers(names,text,link){for(const n of new Set((names||[]).filter(Boolean)))await ins('notifications',{user:n,text:String(text||''),link:link||'',read:0,created:today()})}
async function leaveApprovers(){return (await list('users',0)).filter(u=>u.status==='active'&&(['المدير','موارد بشرية'].includes(u.role)||(pgArr(u.pages)||[]).includes('leaves'))).map(u=>u.name)}
async function leaveOwnerUsers(name){const us=(await list('users',0)).filter(u=>u.name===name||u.employee===name).map(u=>u.name);return us.length?us:[name]}

async function rules(e,id,before,b,isNew,sess){
 if(e==='complaints'&&isNew){
  const norm=p=>String(p||'').replace(/\D/g,'').slice(-9);
  const cls=await list('clients',0);
  let cl=cls.find(x=>String(x.name||'')===String(b.client||''))||(norm(b.phone)?cls.find(x=>norm(x.phone)===norm(b.phone)):null);
  if(!cl&&String(b.new_client_name||'').trim()){
   const nm=String(b.new_client_name).trim(),ph=String(b.new_client_phone||'').trim();
   const cid=await store.insert('clients',{name:nm,type:'فرد',idno:'',phone:ph,city:'',assignee:sess?sess.name:'',status:'active',dues:0,complaints:0,source:'إضافة يدوية',created:today()},today());
   cl={id:cid,name:nm,phone:ph};
  }
  if(!cl)throw new Error('اختاري عميلاً مسجلاً أو أضيفي عميلاً جديداً — لا تُحفظ الشكوى بدون عميل');
  b.client=cl.name;if(!b.phone&&cl.phone)b.phone=cl.phone;
  delete b.new_client_name;delete b.new_client_phone;
 }
 if(e==='leaves'){
  const pols=await list('policies',0),findPol=c=>pols.find(x=>String(x.code||'')===String(c||''))||pols.find(x=>String(x.name||'')===String(c||''));
  if(isNew){
   if(!b.employee)throw new Error('اختر الموظف');
   const p=findPol(b.type);if(!p)throw new Error('نوع الإجازة غير موجود');
   if(!b.from||!b.to)throw new Error('حدد تاريخ البداية والنهاية');
   if(String(b.to)<String(b.from))throw new Error('تاريخ النهاية قبل تاريخ البداية');
   const days=leaveDayCount(b.from,b.to,p);if(!days)throw new Error('مدة الإجازة صفر — تحقق من التواريخ');
   b.type=p.code;b.type_name=p.name;b.policy_id=p._rid||p.id;b.days=days;b.pay_pct=p.pay_pct||'100%';b.status='pending';
   if(+p.days>0){const rem=await leaveBalance(b.employee,p);if(rem<=0)throw new Error('لا يوجد رصيد متبقٍ من '+p.name+' لهذا الموظف');}
   if(+p.doc_required===1&&!b.attachment_data)throw new Error('«'+p.name+'» تتطلب رفع مستند — أرفقي المستند قبل إرسال الطلب');
   delete b.decided_by;delete b.decided_at;
   await notifyUsers(await leaveApprovers(),'طلب إجازة جديد من '+b.employee+' — '+p.name+' '+days+' أيام','/leaves');
  }else{
   if(sess&&!(await canApproveLeaves(sess))){
    if(b.status!=='cancelled')throw new Error('غير مصرح');
    if(String(before.employee||'')!==String(sess.name||''))throw new Error('غير مصرح');
   }
   if(b.status&&b.status!==before.status){
    const p=findPol(before.type);
    if(b.status==='approved'){
     const rem=await leaveBalance(before.employee,p,before._rid||before.id);
     if(p&&+p.days>0&&rem<(+before.days||0))throw new Error('الرصيد المتبقي '+rem+' يوم فقط، والطلب '+(before.days||0)+' يوم');
     b.decided_at=today();b.decided_by=sess?sess.name:'';
     await notifyUsers(await leaveOwnerUsers(before.employee),'تمت الموافقة على إجازتك '+(before.type_name||'')+' ('+(before.days||0)+' أيام)','/my-leaves');
    }else if(b.status==='rejected'){
     b.decided_at=today();b.decided_by=sess?sess.name:'';
     await notifyUsers(await leaveOwnerUsers(before.employee),'تم رفض إجازتك '+(before.type_name||'')+(b.decision_note?' — '+b.decision_note:''),'/my-leaves');
    }
   }
  }
 }
 if(!isNew&&e==='clients'&&b.name&&b.name!==before.name){const o=before.name;for(const x of (await list('orders',0)).filter(x=>x.client===o))await upd(x.id,{client:b.name});for(const x of (await list('rentals',0)).filter(x=>x.client===o))await upd(x.id,{client:b.name});for(const x of (await list('complaints',0)).filter(x=>x.client===o))await upd(x.id,{client:b.name})}
 if(isNew&&(e==='orders'||e==='rentals')&&b.client){const cl=(await list('clients',0)).find(x=>x.name===b.client||(b.phone&&x.phone&&x.phone===b.phone));if(!cl)await ins('clients',{name:b.client,type:'فرد',idno:b.idno||'',phone:b.phone||'',city:b.city||'',assignee:b.assignee||'',status:'pending',dues:0,complaints:0,source:b.source==='الموقع'?'الموقع':(e==='orders'?'عقد استقدام':'عقد إيجار'),site_id:b.site_id||'',created:today()})}
 if(!isNew&&e==='workers'&&b.name&&b.name!==before.name){const o=before.name;for(const x of (await list('orders',0)).filter(x=>x.worker===o))await upd(x.id,{worker:b.name});for(const x of (await list('rentals',0)).filter(x=>x.worker===o))await upd(x.id,{worker:b.name});for(const x of (await list('housing',0)).filter(x=>x.name===o))await upd(x.id,{name:b.name});for(const x of (await list('payments',0)).filter(x=>x.worker===o))await upd(x.id,{worker:b.name})}
 if(e==='rentals'){
  if(isNew&&b.worker){const w=await findW(b.worker);if(!w)throw new Error('العاملة غير موجودة');if(w.status==='rented'||w.status==='reserved')throw new Error('العاملة غير متاحة للتأجير ('+w.status+')');await outHousing(w,'rented','تسليم بموجب عقد إيجار '+(b.no||''),'من عقد الإيجار')}
  if(!isNew&&b.replace_worker){const old=await findW(before.worker),nw=await findW(b.replace_worker);if(!nw)throw new Error('العاملة البديلة غير موجودة');if(nw.status==='rented'||nw.status==='reserved')throw new Error('العاملة البديلة غير متاحة');if(old)await toHousing(old,'فترة الضمان أو الاستبدال','من عقد الإيجار');await outHousing(nw,'rented','استبدال في العقد '+before.no,'من عقد الإيجار');await upd(id,{worker:nw.name});await logm('استبدال '+before.worker+' بـ '+nw.name+' في العقد '+before.no)}
  if(!isNew&&b.status==='ended'&&before.status!=='ended'){const w=await findW(before.worker);if(w)await toHousing(w,'عائدة من عميل','من عقد الإيجار')}}
 if(e==='orders'){
  const after={...before,...b};
  if(isNew&&b.no){const all=await list('orders',0);if(all.some(x=>x.no===b.no)){let mx=5000;for(const x of all){const m=/^R-(\d+)$/.exec(x.no||'');if(m)mx=Math.max(mx,+m[1])}b.no='R-'+(mx+1)}}
  if(!isNew&&b.stage&&b.stage!==before.stage&&STAGES.indexOf(b.stage)>STAGES.indexOf('select')&&!String(after.worker||'').trim())throw new Error('يرجى اختيار العاملة أولاً قبل نقل الطلب للمرحلة التالية');
  if(!isNew&&b.stage&&b.stage!==before.stage){
   if(STAGES.indexOf(b.stage)<STAGES.indexOf(before.stage)&&!b.force)throw new Error('لا يمكن الرجوع لمرحلة سابقة');
   if(b.stage==='arrival'&&!before.arrived_at)b.arrived_at=today();
   if(b.stage==='delivery'&&!before.delivered_at)b.delivered_at=today();
   await logm('طلب '+(before.no||id)+': '+before.stage+' ← '+b.stage,null,'من طلب الاستقدام');
   const w=after.worker&&await findW(after.worker);
   if(w){if(b.stage==='select'||b.stage==='contract')await upd(w.id,{status:'reserved'});
    if(b.stage==='arrival')await toHousing(w,'انتظار التسليم لعميل','من طلب الاستقدام');
    if(b.stage==='delivery')await outHousing(w,'delivered','تسليم للعميل '+(before.client||''),'من طلب الاستقدام')}}
  if(isNew&&b.worker){const w=await findW(b.worker);if(w){if(w.status==='rented'||w.status==='reserved')throw new Error('العاملة غير متاحة');await upd(w.id,{status:'reserved'});await logm('حجز '+w.name+' لطلب '+(b.no||''),null,'من طلب الاستقدام')}}}
}
// ===== سجل نشاط الفريق =====
const PAGE_AR={'dashboard':'لوحة التحكم الرئيسية','clients':'العملاء','website-hub':'نظرة عامة الموقع','complaints-disputes':'الشكاوى والبلاغات','recruitment-dashboard':'متابعة الاستقدام','recruitment-workflow':'عقود ومراحل الطلب','recruitment-import-export':'الاستيراد والتصدير','recruitment-reports':'تقارير الاستقدام','rental-dashboard':'مؤشرات التأجير','rental-contracts':'عقود التأجير','payroll-management':'مسيرات الرواتب','payroll-packages':'باقات التأجير','rental-workers':'إدارة العاملات','accommodation-dashboard':'لوحة تحكم السكن','housing-workers':'النزيلات في السكن','worker-lifecycle':'سجل الحركات والدورة','hr-management':'الموظفون والصلاحيات','performance':'أداء الموظفين','users-permissions':'المستخدمون والصلاحيات','hr-policies':'سياسات الإجازات','leaves':'الإجازات','my-leaves':'إجازاتي','audit-log':'سجل نشاط الفريق','employees':'ملفات الموظفين','my-file':'ملفي','profile':'بروفايلي','client-file':'ملف العميل','cv-database':'السير الذاتية'};
const ENT_AR={clients:'عميل',workers:'عاملة',orders:'طلب استقدام',rentals:'عقد تأجير',packages:'باقة',housing:'سكن',complaints:'شكوى',payments:'دفعة',movements:'حركة',evaluations:'تقييم',notes:'ملاحظة',attachments:'مرفق',employees:'موظف',users:'مستخدم',policies:'سياسة إجازة',leaves:'طلب إجازة',emp_docs:'مستند',site_requests:'طلب موقع',site_complaints:'شكوى موقع'};
const FIELD_AR={name:'الاسم',phone:'الجوال',email:'البريد',idno:'الهوية',birth:'تاريخ الميلاد',address:'العنوان',emergency:'جهة اتصال الطوارئ',insurance_exp:'انتهاء التأمين',job:'المسمى',dept:'القسم',hire:'تاريخ بدء العمل',empno:'الرقم الوظيفي',delegate:'المفوض',photo:'الصورة',status:'الحالة',stage:'المرحلة',price:'السعر',cost:'التكلفة',salary:'الراتب',sal_basic:'الراتب الأساسي',sal_house:'بدل السكن',sal_trans:'بدل النقل',sal_other:'بدلات أخرى',allow_self:'صلاحية استكمال الملف',active:'التفعيل',note:'ملاحظة',desc:'الوصف',days:'الأيام',pay_pct:'نسبة الأجر',client:'العميل',worker:'العاملة',nationality:'الجنسية',avail:'الإتاحة',building:'السكن',room:'الغرفة',purpose:'الغرض',entry:'الدخول',end:'النهاية',start:'البداية',paid:'الدفع',salary_paid:'تحويل الراتب',assignee:'الموظف المسؤول',subject:'الموضوع',amount:'المبلغ',month:'الشهر',type:'النوع',from:'من',to:'إلى',role:'الدور',login:'الدخول',password:'كلمة المرور',ref:'الرقم المرجعي',passport_no:'رقم الجواز',passport_exp:'انتهاء الجواز',contract_no:'رقم العقد',contract_end:'انتهاء العقد',warranty_end:'نهاية الضمان',office:'المكتب',service:'نوع التسجيل',age:'العمر',capacity:'السعة',pages:'الصلاحيات',employee:'الموظف',decision_note:'ملاحظة القرار',done_today:'إنجاز اليوم',productivity:'الإنتاجية',manager_eval:'التقييم',eval_approved:'اعتماد التقييم',rating:'التقييم',text:'النص',kind:'النوع',doc_required:'مستند مطلوب',weekend:'احتساب الويكند'};
const actDevice=ua=>{ua=String(ua||'');const b=/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/Chrome\//.test(ua)?'Chrome':/Firefox\//.test(ua)?'Firefox':/Safari\//.test(ua)?'Safari':'متصفح آخر';
 const o=/Windows/.test(ua)?'ويندوز':/Android/.test(ua)?'أندرويد':/iPhone/.test(ua)?'آيفون':/iPad/.test(ua)?'آيباد':/Mac OS X/.test(ua)?'ماك':/Linux/.test(ua)?'لينكس':'جهاز آخر';return b+' — '+o};
const actIp=req=>{let h=String(((req.headers&&req.headers['x-forwarded-for'])||'').split(',')[0]||(req.socket&&req.socket.remoteAddress)||'').replace(/^::ffff:/,'').trim();const p=h.split('.');return p.length===4?p[0]+'.'+p[1]+'.x.x':(h?h.slice(0,10):'')};
const actRec=(e,d)=>{if(!d||typeof d!=='object')return ENT_AR[e]||e;const nm=d.name||d.no||d.client||d.subject||d.text||d.employee||d.worker||'';const ex=ENT_AR[e]||e;return nm?(ex+' — '+String(nm).slice(0,60)):ex};
const actFields=d=>{if(!d||typeof d!=='object')return '';return Object.keys(d).filter(k=>!['created','id','_rid','source','hash'].includes(k)).map(k=>FIELD_AR[k]||k).slice(0,8).join('، ')};
function logAct(sess,action,entity,record,details,req){try{if(!sess||!sess.name)return;const ts=new Date().toISOString();
 store.insert('activity',{ts,employee:String(sess.name),login:String(sess.login||''),role:String(sess.role||''),action:String(action||''),entity:String(entity||''),record:String(record||'').slice(0,120),details:String(details||'').slice(0,240),device:actDevice(req&&req.headers&&req.headers['user-agent']),ip:req?actIp(req):'',created:ts.slice(0,10)},ts.slice(0,10)).catch(()=>{})}catch(e){}}
const openSeen=new Map();
function logOpen(sess,slug,req){try{const k=sess.name+'|'+slug,now=Date.now();if(openSeen.get(k)&&now-openSeen.get(k)<60000)return;openSeen.set(k,now);
 logAct(sess,'open',slug,PAGE_AR[slug]||slug,'فتح صفحة «'+(PAGE_AR[slug]||slug)+'»',req)}catch(e){}}
async function pruneActivity(){try{const cut=new Date(Date.now()-365*864e5).toISOString().slice(0,10);const rows=await list('activity',0);let n=0;
 for(const r of rows)if(String(r.ts||r.created||'')<cut){await store.archive(r.id,'activity');n++}
 if(n)console.log('أُرشف '+n+' حركة قديمة من سجل النشاط (أقدم من سنة)')}catch(e){}}

const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://x');let u=url.pathname;
 if(u.startsWith('/static/'))return serveStatic(res,path.join(__dirname,'public'),u.slice('/static/'.length));
 const sess=await getSess(req);const M=sess?await matrix():null;
 if(u==='/api/login'&&req.method==='POST'){const b=await body(req);
  const fk=(actIp(req)||'?')+'|'+String((b&&b.login)||'').slice(0,80);const fr=loginFails.get(fk);
  if(fr&&fr.until>Date.now())return send(res,429,{error:'محاولات كثيرة — جرّبي بعد '+Math.ceil((fr.until-Date.now())/60000)+' دقيقة'});
  const us=(await list('users',0)).find(x=>x.login===b.login);
  if(!us||us.status==='disabled'||!checkPw(b.password,us.hash)){const n=(fr?fr.n:0)+1;loginFails.set(fk,{n,until:n>=5?Date.now()+600000:0});return send(res,401,{error:'بيانات الدخول غير صحيحة'})}
  loginFails.delete(fk);
  for(const s of (await list('sessions',0)).filter(x=>!x.exp||+x.exp<Date.now())){try{await store.archive(s._rid||s.id,'sessions')}catch(e){}}
  const t=crypto.randomBytes(24).toString('hex');await saveSess(t,us);res.setHeader('set-cookie','sid='+t+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+(SESS_DAYS*86400)+((req.headers['x-forwarded-proto']==='https')?'; Secure':''));logAct({id:us.id,name:us.name,role:us.role,login:us.login},'login','users',us.name,'تسجيل دخول من '+(actIp(req)||'جهاز غير معروف'),req);return send(res,200,{ok:1,must_change:+us.must_change===1?1:0})}
 if(u==='/api/logout'){const m=/sid=([a-f0-9]+)/.exec(req.headers.cookie||'');if(m)await dropSess(m[1]);res.setHeader('set-cookie','sid=; Path=/; Max-Age=0');return send(res,200,{ok:1})}
 if(u==='/login'){return serveFile(res,path.join(__dirname,'public','login.html'),{type:'text/html; charset=utf-8',cache:'no-cache'})}
 // ===== موقع العملاء: عام بلا تسجيل دخول =====
 if(u==='/api/chat')return site.handleChat(req,res,send);
 if(u==='/api/reviews')return site.handleReviews(req,res,send);
 if(u==='/api/public/requests'&&req.method==='POST')return site.handlePublicPost(req,res,send,'requests');
 if(u==='/api/public/complaints'&&req.method==='POST')return site.handlePublicPost(req,res,send,'complaints');
 if(u==='/api/public/subscribers'&&req.method==='POST')return site.handlePublicPost(req,res,send,'subscribers');
 if(u==='/api/public/packages'){const pk=await list('packages',0);return send(res,200,pk.map(p=>({name:p.name,days:p.days,price:p.price})))}
 if(u==='/api/public/track'){const no=(url.searchParams.get('no')||'').trim(),ph=(url.searchParams.get('phone')||'').replace(/\D/g,'').slice(-9);
  const phOk=c=>{const p=String(c&&c.phone||'').replace(/\D/g,'').slice(-9);return p&&ph&&p===ph};
  const ords=await list('orders',0),cls=await list('clients',0),rnts=await list('rentals',0);
  const ST={new:'طلب جديد',select:'اختيار العاملة',contract:'تسجيل العقد',visa:'الفحص الطبي والتأشيرة',travel:'حجز التذكرة',arrival:'الوصول',delivery:'التسليم',warranty:'الضمان'},ORD=['new','select','contract','visa','travel','arrival','delivery','warranty'];
  const o=ords.find(x=>(x.no||'')===no);
  if(o){const c=cls.find(x=>x.name===o.client);if(!phOk(c)&&!phOk(o))return send(res,404,{error:'رقم الطلب أو رقم الجوال غير صحيح'});
   return send(res,200,{kind:'طلب استقدام',no:o.no,stage_label:ST[o.stage]||o.stage||'',worker:o.worker||'',eta:o.eta||'',steps:ORD.map(k=>({label:ST[k],done:ORD.indexOf(k)<=ORD.indexOf(o.stage)}))})}
  const r=rnts.find(x=>(x.no||'')===no);
  if(r){const c=cls.find(x=>x.name===r.client);if(!phOk(c))return send(res,404,{error:'رقم الطلب أو رقم الجوال غير صحيح'});
   return send(res,200,{kind:'عقد تأجير',no:r.no,stage_label:({active:'ساري',late:'متأخر السداد',ended:'منتهي'})[r.status]||r.status||'',worker:r.worker||'',end:r.end||'',steps:[]})}
  return send(res,404,{error:'رقم الطلب غير موجود'})}
 if(u==='/api/public/brand'){const s2=await store.settings();return send(res,200,{name:s2.brand_name||'',logo:s2.brand_logo||'',primary:s2.brand_primary||'',primary2:s2.brand_primary2||'',accent:s2.brand_accent||'',email:s2.brand_email||'',phone:s2.brand_phone||'',whatsapp:s2.brand_whatsapp||'',address:s2.brand_address||''})}
 if(u==='/api/public/available-now'){const ws=(await list('workers',0)).filter(w=>w.status==='متاحة فوري'||w.status==='housed'||(w.status==='available'&&w.avail!=='recruit'));return send(res,200,ws.map(w=>({name:w.name,nationality:w.nationality||'',job:w.job||'',age:w.age||'',salary:w.salary||''})))}
 if(u.startsWith('/api/site-signed/')){const j=await site.checkSign(u.slice('/api/site-signed/'.length));if(!j)return send(res,403,{error:'الرابط منتهي أو غير صالح'});const f=await site.fileRec(j.b,j.p);if(!f)return send(res,404,{error:'الملف غير موجود'});res.writeHead(200,{'content-type':f.type||'application/octet-stream','cache-control':'private, no-store'});return res.end(Buffer.from(f.data,'base64'))}
 if(u.startsWith('/w-file/'))return site.handleFileGet(req,res,send,u,sess);
 if(u==='/api/site-db')return site.handleDb(req,res,send,sess);
 if(u==='/w'||u==='/w/'){res.writeHead(302,{location:'/w/index.html'});return res.end()}
 if(/^\/w\/[a-z-]+\.html$/.test(u))return await servePublicPage(res,u.slice(3));
 if(u.startsWith('/w/'))return serveStatic(res,path.join(__dirname,'web'),u.slice(2));
 if(u.startsWith('/css/')||u.startsWith('/js/')||u.startsWith('/assets/'))return serveStatic(res,path.join(__dirname,'web'),u);
 // ===== لوحة إدارة الموقع: بتسجيل دخول النظام =====
 if(u==='/site-admin'||u==='/site-admin/'){if(!sess){res.writeHead(302,{location:'/login'});return res.end()}res.writeHead(302,{location:'/site-admin/index.html'});return res.end()}
 if(u.startsWith('/site-admin/')){
  if(!sess){res.writeHead(302,{location:'/login'});return res.end()}
  if(!can(sess.role,1,M)){res.writeHead(302,{location:'/dashboard'});return res.end()}
  return serveStatic(res,path.join(__dirname,'web','admin'),u.slice('/site-admin'.length))}
 if(u.startsWith('/api/site-file/')&&req.method==='PUT'){if(!sess)return send(res,401,{error:'يجب تسجيل الدخول'});return site.handleFilePut(req,res,send,u,sess)}
 if(u==='/api/worker-extraction'){if(!sess)return send(res,401,{error:'يجب تسجيل الدخول'});return site.handleExtraction(req,res,send,url,sess)}
 // ===== النظام =====
 if(!u.startsWith('/static/')){
  if(!sess){if(u.startsWith('/api/'))return send(res,401,{error:'يجب تسجيل الدخول'});res.writeHead(302,{location:'/login'});return res.end()}
  {const mc=/^\/contract\/(rental|order)\/(\d+)$/.exec(u);if(mc){const rent=mc[1]==='rental';if(!(await canPage(sess,rent?'rental-contracts':'recruitment-workflow',M))){res.writeHead(302,{location:'/dashboard'});return res.end()}
   const rec=(await list(rent?'rentals':'orders',0)).find(x=>String(x.id)===mc[2]);if(!rec){res.writeHead(404,{'content-type':'text/plain; charset=utf-8'});return res.end('العقد غير موجود')}
   const cl=(await list('clients',0)).find(x=>x.name===rec.client),wk=rec.worker?(await list('workers',0)).find(x=>x.name===rec.worker||x.ref===rec.worker):null;
   const html=require('./contract.js').render(rent?'rental':'order',rec,cl,wk,await store.settings(),today());res.writeHead(200,{'content-type':'text/html; charset=utf-8'});return res.end(html)}}
  if(u==='/api/summary'&&req.method==='GET'){
   const scope=url.searchParams.get('scope')||'full';
   const [wS,oS,cS]=await Promise.all([list('workers',0),list('orders',0),list('complaints',0)]);
   const badges={workers:wS.length,ordersOpen:oS.filter(x=>!['delivery','warranty'].includes(x.stage)).length,complaintsOpen:cS.filter(x=>!['closed','مغلقة'].includes(x.status)).length};
   if(scope==='badges')return send(res,200,badges);
   const [hS,rS,mS,clS]=await Promise.all([list('housing',0),list('rentals',0),list('movements',0),list('clients',0)]);
   const siteOk=await canPage(sess,'website-hub',M);
   const siteRows=siteOk?await list('site_requests',0):null;
   const phone=new Map(clS.map(c=>[String(c.name||''),String(c.phone||'')]));
   return send(res,200,{
    ...badges,
    workers:wS.map(x=>({status:x.status||'',avail:x.avail||''})),
    orders:oS.map(x=>({id:x.id,stage:x.stage||'',client:x.client||'',worker:x.worker||'',ticket:x.ticket||'',ticket_date:x.ticket_date||'',ticket_from:x.ticket_from||'',ticket_to:x.ticket_to||'',phone:phone.get(String(x.client||''))||''})),
    housing:hS.map(x=>({name:x.name||''})),
    complaints:cS.map(x=>({status:x.status||''})),
    rentals:rS.map(x=>({no:x.no||'',worker:x.worker||'',client:x.client||'',city:x.city||'',end:x.end||'',price:x.price||'',status:x.status||''})),
    movements:mS.slice(0,6).map(x=>({text:x.text||'',created:x.created||'',who:x.who||'',worker:x.worker||''})),
    site:siteRows?siteRows.filter(r=>['لم يتم التواصل','new'].includes(r.status)).length:null
   });
  }
  if(u==='/api/dashboard-site-count'&&req.method==='GET'){
   if(!(await canPage(sess,'website-hub',M)))return send(res,403,{error:'ليس لديك صلاحية على هذا القسم'});
   const rows=await list('site_requests',0);
   return send(res,200,{count:rows.filter(row=>['لم يتم التواصل','new'].includes(row.status)).length});
  }
  if(u==='/api/me'){
   const meU=sess.id?await store.get(sess.id):null;
   if(sess.id&&(!meU||meU.status==='disabled'))return send(res,401,{error:'الحساب غير متاح'});
   if(meU){sess.name=meU.name;sess.login=meU.login;sess.role=meU.role}
   const pgs=await userPages(sess,meU);
  const isEmp=await isEmployee(sess.name);
  return send(res,200,{id:sess.id,name:sess.name,role:sess.role,login:sess.login||'',photo:(meU&&meU.photo)||'',phone:(meU&&meU.phone)||'',must_change:(meU&&+meU.must_change===1)?1:0,siteRole:site.siteRole(sess),perm:MENUS_ALL(sess.role,M),pages:pgs?[...pgs]:null,emp:isEmp,staff:sess.role!=='المدير'})}
 // ===== بروفايل المستخدم + التنبيهات + الصفحة الشخصية =====
 if(u==='/api/leave-balance'){const emp=url.searchParams.get('employee')||(sess&&sess.name)||'';const pols=(await list('policies',0)).filter(p=>+p.active!==0);
  const out=[];for(const p of pols)out.push({code:p.code,name:p.name,days:+p.days||0,remaining:await leaveBalance(emp,p),pay_pct:p.pay_pct||''});
  return send(res,200,{employee:emp,items:out})}
 {const mlv=/^\/api\/leaves\/(\d+)\/attachment$/.exec(u);if(mlv&&req.method==='GET'){const l=await store.get(+mlv[1]);if(!l||!l.attachment_data)return send(res,404,{error:'لا يوجد مرفق'});
  if(!(await canApproveLeaves(sess))&&String(l.employee||'')!==String(sess.name||''))return send(res,403,{error:'غير مصرح'});
  const buf=Buffer.from(String(l.attachment_data),'base64');res.writeHead(200,{'content-type':l.attachment_type||'application/octet-stream','content-disposition':"inline; filename*=UTF-8''"+encodeURIComponent(l.attachment||'file'),'content-length':buf.length});return res.end(buf)}}
 if(u==='/api/staff-account'&&req.method==='POST'){if(!(await canHrPage(sess,'employees')))return send(res,403,{error:'غير مصرح'});
  const b=await body(req);const login=String(b.login||'').trim(),nm=String(b.name||'').trim();if(!nm)return send(res,400,{error:'اسم الموظف مطلوب'});
  if(!login)return send(res,400,{error:'أدخل بريد أو جوال الدخول'});
  const pw=String(b.password||'').trim();if(pw.length<4)return send(res,400,{error:'كلمة المرور 4 أحرف على الأقل'});
  const us=await list('users',0);if(us.some(x=>String(x.login||'').toLowerCase()===login.toLowerCase()))return send(res,409,{error:'هذا الدخول مستخدم مسبقاً'});
  const id=await store.insert('users',{name:nm,login,hash:hashPw(pw),role:'موظف',employee:nm,pages:['my-leaves'],status:'active',must_change:1,source:'الموظفون',created:today()},today());
  return send(res,200,{id})}
 if(u==='/api/staff'){const us=await list('users',0);return send(res,200,us.filter(x=>x.status!=='disabled').map(x=>({name:x.name,photo:x.photo||''})))}
 if(u==='/api/profile'){
  const meU=sess.id?await store.get(sess.id):null;if(!meU)return send(res,404,{error:'غير موجود'});
  if(req.method==='PATCH'){const b=await body(req);const d={};
   if(b.name&&String(b.name).trim())d.name=String(b.name).trim();
   if(b.phone!==undefined)d.phone=String(b.phone).slice(0,30);
   if(b.job!==undefined)d.job=String(b.job).slice(0,80);
   if(b.branch!==undefined)d.branch=String(b.branch).slice(0,80);
   if(b.photo!==undefined)d.photo=String(b.photo).slice(0,400000);
   if(b.login!==undefined){const lg=String(b.login).trim().slice(0,120);
    if(!lg)return send(res,400,{error:'البريد أو الجوال مطلوب'});
    if((await list('users',0)).some(x=>String(x.id)!==String(meU.id)&&String(x.login||'').toLowerCase()===lg.toLowerCase()))return send(res,409,{error:'هذا البريد مستخدم لحساب آخر'});
    d.login=lg}
   if(b.password){if(String(b.password).length<4)return send(res,400,{error:'الباسورد قصير'});d.hash=hashPw(b.password);d.must_change=0}
   await upd(sess.id,d);
   if(d.name||d.login){if(d.name)sess.name=d.name;if(d.login)sess.login=d.login;
    for(const s of (await list('sessions',0)).filter(x=>String(x.uid)===String(sess.id))){try{await store.update(s._rid||s.id,{token:s.token,uid:s.uid,name:sess.name,role:s.role,login:sess.login,exp:s.exp,created:s.created})}catch(e){}sessCache.delete(s.token)}}
   return send(res,200,{ok:1})}
  const{hash:_h,_rid:_r,...pub}=meU;
  try{const acts=(await list('activity',0)).filter(a=>String(a.action||'')==='login'&&String(a.employee||'')===String(meU.name||''));acts.sort((a,b)=>String(b.ts||'').localeCompare(String(a.ts||'')));pub.last_login=acts.length?acts[0].ts:null}catch(e){pub.last_login=null}
  return send(res,200,pub)}
 if(u==='/api/notifications'){
  if(req.method==='POST'){const b=await body(req);const ids=new Set((b.ids||[]).map(Number));const ns=await list('notifications',0);
   for(const n of ns)if((n.user===sess.name||n.user===sess.login)&&(b.all||ids.has(n._rid)))await upd(n._rid,{read:1});
   return send(res,200,{ok:1})}
  const ns=(await list('notifications',0)).filter(n=>n.user===sess.name||n.user===sess.login).slice(0,30);
  return send(res,200,{unread:ns.filter(n=>!n.read).length,items:ns.map(n=>({id:n._rid,text:n.text,link:n.link||'',read:!!n.read,created:n.created||''}))})}
 if(u==='/api/my-summary'){
  const nm=sess.name,mo=today().slice(0,7);
  const ords=await list('orders',0),rnts=await list('rentals',0),cmps=await list('complaints',0),cls=await list('clients',0);
  const mineO=ords.filter(r=>r.assignee===nm),mineR=rnts.filter(r=>r.assignee===nm),mineC=cmps.filter(r=>r.assignee===nm),mineCl=cls.filter(r=>r.assignee===nm);
  const mineSR=(await list('site_requests',0)).filter(r=>String(r.assignee||'')===String(sess.id)&&!['مكتمل','معتذر عنه'].includes(r.status));
  const tasks=[
   ...mineSR.slice(0,4).map(r=>({kind:r.service==='التأجير'?'طلب تأجير':'طلب استقدام',label:(r.id||'')+' — '+(r.customer_name||''),sub:'من الموقع — '+(r.status||''),link:'/website-hub'})),
   ...mineO.filter(r=>!['delivery','warranty','done'].includes(r.stage)).slice(0,6).map(r=>({kind:'طلب استقدام',label:(r.no||'')+' — '+(r.client||''),sub:'المرحلة: '+(({new:'طلب جديد',select:'اختيار العاملة',contract:'التعاقد',visa:'التأشيرة',travel:'السفر',arrival:'الوصول'})[r.stage]||r.stage||''),link:'/recruitment-workflow'})),
   ...mineR.filter(r=>r.status!=='ended').slice(0,4).map(r=>({kind:'عقد إيجار',label:(r.no||'')+' — '+(r.client||''),sub:r.worker||'',link:'/rental-contracts'})),
   ...mineC.filter(r=>r.status!=='closed').slice(0,4).map(r=>({kind:'شكوى',label:(r.client||r.phone||'')+' — '+(r.subject||'').slice(0,40),sub:'مفتوحة',link:'/complaints-disputes'}))].slice(0,10);
  const inM=r=>(r.created||'').slice(0,7)===mo;
  const ach={orders:mineO.filter(inM).length,rentals:mineR.filter(inM).length,clients:mineCl.filter(inM).length,complaints:mineC.filter(r=>inM(r)&&r.status==='closed').length};
  ach.points=ach.orders*3+ach.rentals*3+ach.clients+ach.complaints*2;
  return send(res,200,{tasks,ach})}

 {const HRR=await canHrPage(sess,'employees'),AUD=await canHrPage(sess,'audit-log');
  const actFilter=()=>({employee:url.searchParams.get('employee')||'',action:url.searchParams.get('action')||'',from:url.searchParams.get('from')||'',to:url.searchParams.get('to')||'',q:(url.searchParams.get('q')||'').trim().toLowerCase()});
  const actRows=async()=>{const f=actFilter();const all=await list('activity',0);
   return all.filter(r=>{const d=String(r.ts||r.created||'').slice(0,10);
    if(f.employee&&String(r.employee||'')!==f.employee)return false;
    if(f.action&&String(r.action||'')!==f.action)return false;
    if(f.from&&d<f.from)return false;if(f.to&&d>f.to)return false;
    if(f.q&&!((r.employee||'')+' '+(r.record||'')+' '+(r.details||'')+' '+(r.device||'')).toLowerCase().includes(f.q))return false;return true}).sort((a,b)=>String(b.ts||'').localeCompare(String(a.ts||'')))};
  if(u==='/api/activity'&&req.method==='GET'){
   if(!AUD)return send(res,403,{error:'سجل النشاط متاح للمدير والموارد البشرية فقط'});
   const per=Math.min(200,Math.max(10,+url.searchParams.get('per')||50));let page=Math.max(1,+url.searchParams.get('page')||1);
   const rows=await actRows(),all=await list('activity',0),day=today();
   const td=all.filter(r=>String(r.ts||'').slice(0,10)===day);
   const last=all.filter(r=>r.action==='login').sort((a,b)=>String(b.ts||'').localeCompare(String(a.ts||'')))[0]||null;
   const pages=Math.max(1,Math.ceil(rows.length/per));if(page>pages)page=pages;
   return send(res,200,{total:rows.length,page,pages,per,
    rows:rows.slice((page-1)*per,page*per).map(r=>({id:r.id,ts:r.ts,employee:r.employee,role:r.role,action:r.action,record:r.record,details:r.details,device:r.device})),
    stats:{today:td.length,users:new Set(td.map(r=>r.employee)).size,lastLogin:last?{employee:last.employee,ts:last.ts}:null},
    employees:[...new Set(all.map(r=>r.employee).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'ar'))})}
  if(u==='/api/activity/export.csv'&&req.method==='GET'){
   if(!AUD)return send(res,403,{error:'غير مصرح'});
   const rows=await actRows(),LBL={login:'تسجيل دخول',open:'فتح قسم',create:'إضافة',edit:'تعديل',approve:'قبول طلب',reject:'رفض طلب',upload:'رفع مستند',archive:'أرشفة'};
   const csv=['الوقت,الموظف,الدور,الإجراء,السجل,الجهاز,التفاصيل',...rows.map(r=>[r.ts,r.employee,r.role,LBL[r.action]||r.action,r.record,r.device,r.details].map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(','))].join('\r\n');
   res.writeHead(200,{'content-type':'text/csv; charset=utf-8','content-disposition':'attachment; filename="activity-log.csv"','cache-control':'no-store'});
   return res.end('\ufeff'+csv)}
  const empByName=async n=>(await list('employees',0)).find(e=>String(e.name||'')===String(n||''));
  const docsOf=async n=>(await list('emp_docs',0)).filter(d=>String(d.employee||'')===String(n||''));
  const DOC_KINDS=['iqama','passport','insurance','contract'];
  const DOC_AR={iqama:'الهوية / الإقامة',passport:'الجواز',insurance:'التأمين الطبي',contract:'العقد'};
  const FILE_FIELDS=[['name','الاسم'],['phone','الجوال'],['email','البريد الإلكتروني'],['idno','رقم الهوية / الإقامة'],['birth','تاريخ الميلاد'],['address','العنوان'],['emergency','جهة اتصال للطوارئ'],['insurance_exp','انتهاء التأمين الطبي'],['job','المسمى الوظيفي'],['dept','القسم'],['hire','تاريخ بدء العمل'],['photo','الصورة الشخصية']];
  const filePct=(e,ds)=>{let d=0;FILE_FIELDS.forEach(f=>{if(e&&e[f[0]])d++});DOC_KINDS.forEach(k=>{if(ds.some(x=>x.kind===k))d++});return Math.round(d/(FILE_FIELDS.length+DOC_KINDS.length)*100)};
  const docMeta=ds=>ds.map(d=>({id:d.id,employee:d.employee,kind:d.kind,filename:d.filename,size:d.size,at:d.at,by:d.by}));
  if(u==='/api/emp-file'&&req.method==='GET'){
   const id=url.searchParams.get('id'),nm=url.searchParams.get('name');
   const e=id?await store.get(+id):await empByName(nm);
   if(!e)return send(res,404,{error:'ملف الموظف غير موجود'});
   const self=String(e.name)===String(sess.name);if(!HRR&&!self)return send(res,403,{error:'غير مصرح'});
   const ds=docMeta(await docsOf(e.name));
   const us=(await list('users',0)).find(x=>String(x.employee||'')===String(e.name)||String(x.name||'')===String(e.name))||null;
   return send(res,200,{emp:strip(e),docs:ds,pct:filePct(e,ds),allow_self:+e.allow_self===1,login:us?{login:us.login,status:us.status,role:us.role}:null})}
  if(u==='/api/emp-file'&&req.method==='PATCH'){
   if(!HRR)return send(res,403,{error:'غير مصرح — تعديل ملف الموظف من الموارد البشرية فقط'});
   const b=await body(req);const id=+b.id;const before=await store.get(id);
   if(!before)return send(res,404,{error:'ملف الموظف غير موجود'});
   const d={};['phone','email','idno','birth','address','emergency','insurance_exp','job','dept','hire','empno','delegate','photo','sal_basic','sal_house','sal_trans','sal_other','notes'].forEach(k=>{if(b[k]!==undefined)d[k]=String(b[k]).slice(0,400000)});
   if(b.allow_self!==undefined)d.allow_self=b.allow_self?1:0;
   if(b.name&&String(b.name).trim()&&String(b.name).trim()!==before.name)d.name=String(b.name).trim();
   if(!Object.keys(d).length)return send(res,400,{error:'لا توجد بيانات للحفظ'});
   await upd(id,d);
   logAct(sess,'edit','employees','موظف — '+before.name,'تعديل ملف الموظف: '+actFields(d),req);
   const e=await store.get(id),ds=docMeta(await docsOf(e.name));
   return send(res,200,{ok:1,emp:strip(e),pct:filePct(e,ds),docs:ds,allow_self:+e.allow_self===1})}
  if(u==='/api/emp-file/doc'&&req.method==='POST'){
   const b=await body(req);const e=await empByName(String(b.employee||'').trim());
   if(!e)return send(res,404,{error:'ملف الموظف غير موجود'});
   const self=String(e.name)===String(sess.name);
   if(!HRR&&!(self&&+e.allow_self===1))return send(res,403,{error:'رفع المستندات غير مسموح لك — اطلب من الموارد البشرية تفعيل «السماح للموظف باستكمال ملفه»'});
   const kind=String(b.kind||'');if(DOC_KINDS.indexOf(kind)<0)return send(res,400,{error:'نوع المستند غير معروف'});
   const data=String(b.data||'');if(!data)return send(res,400,{error:'لم يتم اختيار ملف'});
   if(data.length>5.6*1024*1024)return send(res,400,{error:'حجم المستند أكبر من 4 ميجابايت'});
   const at=today();
   for(const d of await docsOf(e.name))if(d.kind===kind)await store.archive(d.id,'emp_docs');
   const id=await store.insert('emp_docs',{employee:e.name,kind,filename:String(b.filename||'doc').slice(0,160),type:String(b.type||'application/octet-stream').slice(0,80),size:Math.round(data.length*3/4),data,at,by:sess.name,created:at},at);
   logAct(sess,'upload','emp_docs',e.name+' — '+(DOC_AR[kind]||kind),'رفع مستند '+(DOC_AR[kind]||kind)+(self?' (من صفحة ملفي)':''),req);
   const ds=docMeta(await docsOf(e.name));
   return send(res,200,{id,pct:filePct(e,ds),docs:ds})}
  if(u==='/api/emp-docs'&&req.method==='GET'){
   if(!HRR)return send(res,403,{error:'غير مصرح'});
   return send(res,200,docMeta(await list('emp_docs',0)))}
  {const m=/^\/api\/emp-doc\/(\d+)\/file$/.exec(u);if(m&&req.method==='GET'){
   const d=await store.get(+m[1]);if(!d||!d.data)return send(res,404,{error:'المستند غير موجود'});
   if(!HRR&&String(d.employee||'')!==String(sess.name))return send(res,403,{error:'غير مصرح'});
   const buf=Buffer.from(String(d.data),'base64');
   res.writeHead(200,{'content-type':d.type||'application/octet-stream','content-disposition':"inline; filename*=UTF-8''"+encodeURIComponent(d.filename||'file'),'content-length':buf.length,'cache-control':'no-store'});return res.end(buf)}}
  if(u==='/api/my-file'&&req.method==='GET'){
   const e=await empByName(sess.name);if(!e)return send(res,404,{error:'لا يوجد ملف موظف مرتبط بحسابك — تواصل مع الموارد البشرية'});
   const ds=docMeta(await docsOf(e.name));const us=sess.id?await store.get(sess.id):null;
   return send(res,200,{emp:strip(e),docs:ds,pct:filePct(e,ds),allow_self:+e.allow_self===1,user:us?{login:us.login,photo:us.photo||'',name:us.name}:null})}
  if(u==='/api/my-file'&&req.method==='PATCH'){
   const e=await empByName(sess.name);if(!e)return send(res,404,{error:'لا يوجد ملف موظف مرتبط بحسابك'});
   const b=await body(req),allow=+e.allow_self===1,d={},touched=[];
   if(b.photo!==undefined){d.photo=String(b.photo).slice(0,400000);if(sess.id)await upd(sess.id,{photo:d.photo})}
   if(b.password){if(String(b.password).length<4)return send(res,400,{error:'كلمة المرور 4 أحرف على الأقل'});
    if(!sess.id)return send(res,400,{error:'لا يوجد حساب دخول مرتبط بملفك'});
    await upd(sess.id,{hash:hashPw(String(b.password)),must_change:0});logAct(sess,'edit','users',sess.name,'تغيير كلمة المرور من صفحة ملفي',req)}
   const EDIT=['phone','email','birth','address','emergency','idno'];
   const asked=EDIT.filter(k=>b[k]!==undefined);
   if(asked.length&&!allow)return send(res,403,{error:'الموارد البشرية لم تسمح لك باستكمال ملفك بعد — هذه الحقول تُعدّل من عندهم'});
   asked.forEach(k=>{d[k]=String(b[k]).slice(0,300);touched.push(k)});
   if(Object.keys(d).length)await upd(e.id,d);
   if(touched.length)logAct(sess,'edit','employees','موظف — '+e.name,'استكمال بياناته: '+touched.map(k=>FIELD_AR[k]||k).join('، '),req);
   const e2=await store.get(e.id),ds=docMeta(await docsOf(e2.name));
   return send(res,200,{ok:1,emp:strip(e2),docs:ds,pct:filePct(e2,ds),allow_self:+e2.allow_self===1})}
  if(u==='/api/my-file/doc'&&req.method==='POST'){
   const e=await empByName(sess.name);if(!e)return send(res,404,{error:'لا يوجد ملف موظف مرتبط بحسابك'});
   const b=await body(req),kind=String(b.kind||'');if(DOC_KINDS.indexOf(kind)<0)return send(res,400,{error:'نوع المستند غير معروف'});
   const data=String(b.data||'');if(!data)return send(res,400,{error:'لم يتم اختيار ملف'});
   if(data.length>5.6*1024*1024)return send(res,400,{error:'حجم المستند أكبر من 4 ميجابايت'});
   const at=today();
   for(const d of await docsOf(e.name))if(d.kind===kind)await store.archive(d.id,'emp_docs');
   const id=await store.insert('emp_docs',{employee:e.name,kind,filename:String(b.filename||'doc').slice(0,160),type:String(b.type||'application/octet-stream').slice(0,80),size:Math.round(data.length*3/4),data,at,by:sess.name,created:at},at);
   logAct(sess,'upload','emp_docs',e.name+' — '+(DOC_AR[kind]||kind),'رفع مستند '+(DOC_AR[kind]||kind)+' (من صفحة ملفي)',req);
   const ds=docMeta(await docsOf(e.name));
   return send(res,200,{id,pct:filePct(e,ds),docs:ds})}
  if(u==='/api/hr-people'&&req.method==='GET'){
   if(!(await canHrPage(sess,'employees')))return send(res,403,{error:'غير مصرح'});
   const empsAll=await list('employees',0),usrsAll=await list('users',0),docsAll=await list('emp_docs',0);
   const nz=x=>String(x||'').trim();
   const byName=new Map();usrsAll.forEach(x=>{const k=nz(x.employee)||nz(x.name);if(k&&!byName.has(k))byName.set(k,x)});
   const used=new Set();
   const people=empsAll.map(e=>{const u2=byName.get(nz(e.name))||null;if(u2)used.add(u2.id);const ds=docsAll.filter(d=>nz(d.employee)===nz(e.name));
    return {empId:e.id,name:e.name||'',job:e.job||'',dept:e.dept||'',phone:e.phone||'',photo:e.photo||'',empStatus:e.status||'active',pct:filePct(e,ds),docs:ds.length,userId:u2?u2.id:null,login:u2?String(u2.login||''):'',role:u2?String(u2.role||''):'',pages:u2?pgArr(u2.pages):null,accStatus:u2?String(u2.status||'active'):null}});
   usrsAll.filter(x=>!used.has(x.id)).forEach(x=>people.push({empId:null,name:x.name||'',job:'',dept:'',phone:x.phone||'',photo:x.photo||'',empStatus:'',pct:null,docs:0,userId:x.id,login:String(x.login||''),role:String(x.role||''),pages:pgArr(x.pages),accStatus:String(x.status||'active')}));
   const counts={total:people.length,withLogin:people.filter(p=>p.userId).length,noLogin:people.filter(p=>!p.userId).length,disabled:people.filter(p=>p.accStatus==='disabled'||p.empStatus==='disabled').length};
   return send(res,200,{people,counts})}
 }
  if(!u.startsWith('/api/')){const slug=(u==='/'?'dashboard':u.slice(1).replace(/[^a-z-]/g,''));if(slug==='hr-management'||slug==='users-permissions'){res.writeHead(302,{location:'/employees'});return res.end()}if(slug in PAGEMENU&&!(await canPage(sess,slug,M))){res.writeHead(302,{location:(sess.role==='المدير'?'/dashboard':'/my-leaves')});return res.end()}}
  else{const e0=u.split('/')[2];if(e0==='settings'){if(req.method==='PUT'&&sess.role!=='المدير')return send(res,403,{error:'غير مصرح'})}
   else{const mn=ENTMENU[e0];const isRead=req.method==='GET'&&!u.includes('export.csv');if(mn===undefined&&sess.role!=='المدير')return send(res,403,{error:'غير مصرح'});
    if(mn!==undefined){
     const isWrite=req.method!=='GET',hrRole=['المدير','موارد بشرية'].includes(sess.role),pgS=await userPages(sess);let allow;
     const hasEmpF=async()=>!!(await list('employees',0)).find(e=>String(e.name||'')===String(sess.name||''));
     if(e0==='policies')allow=!isWrite||hrRole||!!(pgS&&pgS.has('hr-policies'));
     else if(e0==='leaves')allow=hrRole||sess.role!=='المدير'||!!(pgS&&(pgS.has('leaves')||pgS.has('my-leaves')))||await hasEmpF();
     else{const pgOk=pgS?!!(ENTPAGE[e0]&&pgS.has(ENTPAGE[e0])):(await canMenu(sess,mn,M));allow=pgOk||(isRead&&OPENREAD.has(e0))||(isRead&&e0==='payments'&&!!(pgS&&pgS.has('clients')))||(e0==='movements'&&req.method==='POST')}
     if(!allow)return send(res,403,{error:'ليس لديك صلاحية على هذا القسم'})}}}}
 if(u.startsWith('/api/')){const p=u.split('/').filter(Boolean),e=p[1];
  {const mcv=/^\/api\/workers\/(\d+)\/cv$/.exec(u);if(mcv&&req.method==='GET'){const w=await store.get(+mcv[1]);if(!w)return send(res,404,{error:'العاملة غير موجودة'});
   const ats=(await list('attachments',0)).filter(a=>String(a.worker_id)===String(mcv[1])).sort((a,b)=>String(b.created||'').localeCompare(String(a.created||'')));
   if(ats.length){const full=await store.get(ats[0]._rid||ats[0].id);if(full&&full.data){const buf=Buffer.from(String(full.data),'base64');res.writeHead(200,{'content-type':'application/pdf','content-disposition':"inline; filename*=UTF-8''"+encodeURIComponent(full.filename||'cv.pdf'),'content-length':buf.length,'cache-control':'no-store'});return res.end(buf)}}
   return send(res,404,{error:'لا توجد سيرة مرفوعة لهذه العاملة'})}}
  {const m2=/^\/api\/workers\/(\d+)\/return$/.exec(u);if(m2&&req.method==='POST'){const w=await store.get(+m2[1]);if(!w)return send(res,404,{error:'العاملة غير موجودة'});
   const b=await body(req);
   await upd(w._rid||w.id,{status:'متاحة فوري',avail:'recruit'});
   if(!(await list('housing',0)).some(h=>h.name===w.name))await ins('housing',{name:w.name,building:'سكن الانتظار',room:'',capacity:1,purpose:'راجعة من كفيل — بانتظار نقل الكفالة',entry:today(),days:0,cost:0,status:'in',source:'رجوع من كفيل',created:today()});
   await logm('رجوع العاملة '+w.name+' من الكفيل'+(b.reason?' — السبب: '+b.reason:'')+' وأصبحت متاحة فوري للتأجير',null,'رجوع من كفيل',w.name);
   return send(res,200,{ok:1})}}
  if(u==='/api/admin/reset'&&req.method==='POST'){if(sess.role!=='المدير')return send(res,403,{error:'غير مصرح — للمدير فقط'});
   const KEEP=['users'];const ents=['clients','workers','orders','rentals','housing','complaints','payments','movements','evaluations','notes','attachments','packages','employees','site_requests','site_complaints','site_workers'];
   for(const en of ents)await store.purge(en);
   return send(res,200,{ok:1,purged:ents.length})}
  if(e==='settings'){if(req.method==='PUT'){const b=await body(req);for(const k in b)await store.setSetting(k,String(b[k]));MC=null}return send(res,200,await store.settings())}
  if(e==='performance'){const month=url.searchParams.get('month')||today().slice(0,7);const inM=r=>(r.created||'').slice(0,7)===month,inD=r=>(r.created||'')===today();
   const all={orders:await list('orders',0),rentals:await list('rentals',0),clients:await list('clients',0),complaints:await list('complaints',0),payments:await list('payments',0)};const ev=(await list('evaluations',0)).filter(x=>x.month===month);
   const rows=(await list('employees',0)).map(emp=>{const mine=k=>all[k].filter(r=>(r.assignee===emp.name||r.by===emp.name));const pts=f=>mine('orders').filter(f).length*3+mine('rentals').filter(f).length*3+mine('clients').filter(f).length+mine('complaints').filter(r=>f(r)&&r.status==='closed').length*2+mine('payments').filter(f).length;
    const e1=ev.find(x=>x.employee===emp.name);return {employee:emp.name,job:emp.job,orders:mine('orders').filter(inM).length,rentals:mine('rentals').filter(inM).length,clients:mine('clients').filter(inM).length,complaints:mine('complaints').filter(r=>inM(r)&&r.status==='closed').length,today_points:pts(inD),month_points:pts(inM),rating:e1?e1.rating:null,eval_id:e1?e1.id:null}});
   const max=Math.max(1,...rows.map(r=>r.month_points));rows.forEach(r=>{r.productivity=Math.round(r.month_points/max*100);r.final=r.rating==null?null:Math.round(r.productivity*0.6+r.rating*20*0.4)});return send(res,200,rows)}
  if(e==='attachments'&&p[3]==='file'){const d=await store.get(+p[2]);if(!d)return send(res,404,{error:'not found'});res.writeHead(200,{'content-type':d.type||'application/octet-stream','content-disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(d.filename)});return res.end(Buffer.from(d.data,'base64'))}
  if(p[2]==='export.csv'){let rows=await list(e,0);const ids=url.searchParams.get('ids');if(ids)rows=rows.filter(r=>ids.split(',').includes(String(r.id)));const cols=(url.searchParams.get('cols')||'').split(',').filter(Boolean).map(c=>c.split(':'));const cs=cols.length?cols:Object.keys(rows[0]||{}).map(k=>[k,k]);
   res.writeHead(200,{'content-type':'text/csv; charset=utf-8','content-disposition':`attachment; filename="${e}.csv"`});return res.end('﻿'+[cs.map(c=>c[1]).join(','),...rows.map(r=>cs.map(c=>'"'+String(r[c[0]]??'').replace(/"/g,'""')+'"').join(','))].join('\r\n'))}
  if(req.method==='GET'&&!p[2]){let rs=(await list(e,url.searchParams.get('archived')==='1'?1:0)).map(strip);if(sess&&e==='leaves'&&!(await canApproveLeaves(sess)))rs=rs.filter(r=>String(r.employee||'')===String(sess.name||''));if(sess&&sess.role==='موظف'&&e==='policies')rs=rs.filter(r=>+r.active!==0);rs=rs.map(r=>e==='attachments'?{...r,data:undefined}:r);if(sess&&sess.role!=='المدير'&&['orders','clients','complaints','rentals','movements'].includes(e))rs=rs.map(r=>r.assignee&&r.assignee!==sess.name?{...r,assignee:''}:r);return send(res,200,rs)}
  if(req.method==='POST'&&!p[2]){const b=await body(req);b.created=b.created||today();if(sess&&e==='leaves'&&!(await canApproveLeaves(sess))){b.employee=sess.name;b.status='pending';}if(sess&&['orders','rentals','clients','complaints'].includes(e))b.assignee=sess.name;let genPwOut='';if(e==='users'){b.must_change=1;if(b.password){b.hash=hashPw(b.password);delete b.password}else{genPwOut=genPw();b.hash=hashPw(genPwOut)}}await rules(e,0,null,b,true,sess);if(e==='employees')EMPC=null;const nid=await store.insert(e,b,b.created||'');logAct(sess,'create',e,actRec(e,b),'إضافة '+actRec(e,b),req);return send(res,200,{id:nid,...(genPwOut?{generated_password:genPwOut,password_note:'كلمة مرور مؤقتة تظهر مرة واحدة — انقليها للموظف ليغيّرها عند أول دخول'}:{})})}
  if(req.method==='POST'&&p[3]==='archive'){const bfr=await store.get(+p[2]);await store.archive(+p[2],e);if(e==='employees')EMPC=null;logAct(sess,'archive',e,actRec(e,bfr),'أرشفة '+actRec(e,bfr),req);return send(res,200,{ok:1})}
  if(req.method==='PATCH'){const b=await body(req);const before=await store.get(+p[2]);if(!before)return send(res,404,{error:'not found'});if(sess&&e==='leaves'&&!(await canApproveLeaves(sess))){if(String(before.employee||'')!==String(sess.name||''))return send(res,403,{error:'غير مصرح'});if(b.status!=='cancelled')return send(res,403,{error:'غير مصرح'});}const pwReset=!!(e==='users'&&b.password);if(pwReset){b.hash=hashPw(b.password);b.must_change=1;delete b.password}const {id:_i,...bd}=before;await rules(e,+p[2],bd,b,false,sess);delete b.replace_worker;await upd(+p[2],b);if(e==='employees')EMPC=null;if(e==='users'&&(b.status==='disabled'||pwReset))await dropUserSess(+p[2]);{const ACTN=(e==='leaves'&&b.status==='approved')?'approve':((e==='leaves'&&b.status==='rejected')?'reject':'edit');const recLbl=(e==='leaves')?((before.type_name||before.type||'إجازة')+' — '+(before.employee||'')):actRec(e,before);const dtl=ACTN==='approve'?('قبول طلب إجازة '+(before.employee||'')):ACTN==='reject'?('رفض طلب إجازة '+(before.employee||'')):('تعديل '+recLbl+': '+actFields(b));logAct(sess,ACTN,e,recLbl,dtl,req)}return send(res,200,{ok:1})}
  return send(res,404,{error:'not found'})}
 if(!u.startsWith('/api/')&&!u.startsWith('/static/')&&req.method==='GET'&&sess){const sl=(u==='/'?'dashboard':u.slice(1).replace(/[^a-z-]/g,''));if(PAGEMENU[sl]!==undefined)logOpen(sess,sl,req)}
 if(u==='/')u='/dashboard';
 const f=u.startsWith('/static/')?path.join(__dirname,'public',path.basename(u)):path.join(__dirname,'pages',u.slice(1).replace(/[^a-z-]/g,'')+'.html');
 serveFile(res,f,{type:/[.]html$/.test(f)?'text/html; charset=utf-8':undefined,cache:/[.](html|js|css)$/.test(f)?'private, no-cache':'public, max-age=3600'})}catch(err){send(res,String(err.message).includes('غير')?409:500,{error:String(err.message||err)})}});

(async()=>{try{await store.init();if(site.backfill)site.backfill().catch(e=>console.log('backfill:',e.message));
 if(!(await store.count())){
  if(process.env.SEED_DEMO!=='true'){const apw=genPw();await store.bulk([['users',{name:'المدير',login:'admin@alhassan.sa',role:'المدير',employee:'المدير',status:'active',must_change:1,source:'النظام',created:today(),hash:hashPw(apw)}]]);console.log('أنشئ مستخدم المدير admin@alhassan.sa بكلمة مرور مؤقتة: '+apw+' — تظهر هنا مرة واحدة، غيّريها فور الدخول')}
  else{const rows=[];for(const [e,l] of Object.entries(seedAll))for(const r of l)rows.push([e,r,r.created||'']);await store.bulk(rows)}}
 if(!(await list('policies',0)).length){
  const POLS=[['إجازة سنوية','annual',21,'100%','رصيد 21 يوماً سنوياً بأجر كامل، ويزيد إلى 30 يوماً بعد إتمام 5 سنوات خدمة. تحتاج موافقة المدير.','نظام العمل م.109',1,0],
   ['إجازة مرضية','sick',120,'100% / 75% / 0%','30 يوماً بأجر كامل، ثم 60 يوماً بثلاثة أرباع الأجر، ثم 30 يوماً بدون أجر. تحتاج تقريراً طبياً معتمداً.','نظام العمل م.117',1,1],
   ['إجازة وضع (أمومة)','maternity',70,'100%','إجازة وضع لمدة 10 أسابيع كاملة الأجر.','نظام العمل م.151',1,1],
   ['إجازة مولود جديد (أبوة)','paternity',3,'100%','3 أيام لمن يُرزق بمولود.','نظام العمل م.113',1,1],
   ['إجازة زواج','marriage',5,'100%','5 أيام، تُمنح مرة واحدة خلال مدة الخدمة.','نظام العمل م.113',1,1],
   ['إجازة وفاة زوج أو أصل أو فرع','bereavement-1',5,'100%','5 أيام عند وفاة الزوج أو أحد الأصول أو الفروع.','نظام العمل م.113',1,1],
   ['إجازة وفاة أخ أو أخت','bereavement-2',3,'100%','3 أيام عند وفاة الأخ أو الأخت.','نظام العمل م.113',1,1],
   ['إجازة عدة الوفاة','iddah',130,'100%','4 أشهر و10 أيام لزوجة المتوفى.','نظام العمل م.160',1,1],
   ['إجازة حج','hajj',10,'100%','10 أيام مرة واحدة خلال الخدمة، بعد إتمام سنتين خدمة.','نظام العمل م.114',1,1],
   ['إجازة اختبارات','exams',5,'100%','5 أيام كحد أقصى لأداء الاختبارات، بموجب إثبات من الجهة التعليمية.','سياسة داخلية',1,1],
   ['إجازة بدون راتب','unpaid',0,'0%','بموافقة المدير، بحد أقصى 30 يوماً في السنة.','نظام العمل م.116',1,0]];
  for(const [name,code,days,pct,desc,ref,weekend,doc] of POLS)await store.insert('policies',{name,code,days,pay_pct:pct,desc,ref,weekend,doc_required:doc,active:1,source:'النظام',created:today()},today());
  console.log('أُنشئت 11 سياسة إجازة افتراضية')}
 const usL=await list('users',0),adm=usL.find(u=>u.login==='admin@alhassan.sa');
 if(!adm){const apw2=genPw();await store.insert('users',{name:'المدير',login:'admin@alhassan.sa',role:'المدير',employee:'المدير',status:'active',must_change:1,source:'النظام',created:today(),hash:hashPw(apw2)},today());console.log('أنشئ مستخدم المدير admin@alhassan.sa بكلمة مرور مؤقتة: '+apw2+' — تظهر هنا مرة واحدة، غيّريها فور الدخول')}
 else if(process.env.ADMIN_RESET==='1'){const apw3=genPw();await upd(adm.id,{hash:hashPw(apw3),must_change:1});console.log('أعيد تعيين باسورد المدير. كلمة المرور المؤقتة: '+apw3+' — تظهر هنا مرة واحدة')}
 for(const u of await list('users',0)){if(!u.hash){const bpw=genPw();await upd(u.id,{hash:hashPw(bpw),must_change:1});console.log('كلمة مرور مؤقتة للمستخدم '+(u.login||u.name)+': '+bpw)}}
 {const hAll=await list('housing',0);for(const w of await list('workers',0)){if(!w.salary_start&&w.status==='housed'){const hh=hAll.find(x=>x.name===w.name);if(hh&&hh.entry)await upd(w.id,{salary_start:hh.entry})}}}
 server.listen(process.env.PORT||3000,()=>console.log('up ('+store.name+') http://localhost:'+(process.env.PORT||3000)));
 checkExpiries();setInterval(checkExpiries,6*3600*1000);
 pruneActivity();setInterval(pruneActivity,24*3600*1000);
 if(process.env.SITE_SYNC==='1'){try{require('./sitesync')(store,list,today)}catch(e){console.error('sitesync',e.message)}}
}catch(e){console.error('\nخطأ في الاتصال بقاعدة البيانات ('+store.name+'):\n'+e.message+'\n');process.exit(1)}})();

