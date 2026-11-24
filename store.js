// طبقة تخزين موحدة: Supabase إن وُجدت المفاتيح، وإلا SQLite محلي. تستخدمها server.js و import-site.js
const fs=require('fs'),path=require('path');
try{for(const l of fs.readFileSync(path.join(__dirname,'.env'),'utf8').split(/\r?\n/)){const m=/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(l);if(m&&!l.trim().startsWith('#')&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')}}catch(e){}
const SB_URL=(process.env.SUPABASE_URL||'').replace(/\/+$/,''),SB_KEY=process.env.SUPABASE_SERVICE_KEY||'';
const USE_SB=!!(SB_URL&&SB_KEY);
const keyInfo=()=>{if(SB_KEY.startsWith('sb_secret_'))return 'sb_secret';if(SB_KEY.startsWith('sb_publishable_'))return 'sb_publishable (مفتاح عام، خطأ)';try{return 'JWT role='+JSON.parse(Buffer.from(SB_KEY.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'),'base64').toString()).role}catch(e){return 'غير معروف (طول '+SB_KEY.length+')'}};
let store;
if(USE_SB){
 const H={apikey:SB_KEY,'content-type':'application/json'};if(SB_KEY.startsWith('eyJ'))H.authorization='Bearer '+SB_KEY;
 const rq=async(m,p,b,extra={})=>{let r;try{r=await fetch(SB_URL+'/rest/v1/'+p,{method:m,headers:{...H,...extra},body:b===undefined?undefined:JSON.stringify(b)})}catch(e){throw new Error('تعذّر الوصول إلى Supabase. راجعي قيمة SUPABASE_URL في ملف .env واتصالك بالإنترنت.')}const t=await r.text();if(!r.ok){let msg=t;try{msg=JSON.parse(t).message||t}catch(e){}if(r.status===404||/relation|schema cache/i.test(msg))throw new Error('جداول قاعدة البيانات غير موجودة في Supabase. نفّذي ملف supabase/schema.sql في SQL Editor أولاً. ('+msg+')');if(r.status===401||r.status===403){throw new Error('Supabase رفض الطلب ('+msg+'). نوع المفتاح الذي قرأه السيرفر: '+keyInfo()+'. شغلي الأمر: node diagnose.js وابعتي الناتج. وأعيدي تشغيل supabase/schema.sql كاملاً في SQL Editor.')}throw new Error('Supabase: '+msg)}return t?JSON.parse(t):null};
 store={name:'Supabase',
  async init(){await rq('GET','records?select=id&limit=1')},
  async count(){const r=await rq('GET','records?select=id&limit=1');return r.length},
  async list(e,a){let out=[],off=0;for(;;){const r=await rq('GET',`records?entity=eq.${encodeURIComponent(e)}&archived=eq.${a}&order=created.desc,id.desc&select=id,data&limit=1000&offset=${off}`);out=out.concat(r.map(x=>({_rid:x.id,id:x.id,...x.data})));if(r.length<1000)break;off+=1000}return out},
  async get(id){const r=await rq('GET',`records?id=eq.${+id}&select=id,data`);return r[0]?{_rid:r[0].id,id:r[0].id,...r[0].data}:null},
  async insert(e,d,created){const r=await rq('POST','records',{entity:e,data:d,archived:0,created:created||''},{Prefer:'return=representation'});return r[0].id},
  async bulk(rows){for(let i=0;i<rows.length;i+=300)await rq('POST','records',rows.slice(i,i+300).map(x=>({entity:x[0],data:x[1],archived:0,created:x[2]||''})),{Prefer:'return=minimal'})},
  async update(id,d){await rq('PATCH',`records?id=eq.${+id}`,{data:d})},
  async archive(id,e){await rq('PATCH',`records?id=eq.${+id}&entity=eq.${encodeURIComponent(e)}`,{archived:1})},
  async purge(e){await rq('DELETE',`records?entity=eq.${encodeURIComponent(e)}`)},
  async settings(){const r=await rq('GET','settings?select=k,v');return Object.fromEntries(r.map(x=>[x.k,x.v]))},
  async setSetting(k,v){await rq('POST','settings?on_conflict=k',{k,v},{Prefer:'resolution=merge-duplicates,return=minimal'})}}
}else{
 const {DatabaseSync}=require('node:sqlite');
 const db=new DatabaseSync(process.env.DB||path.join(__dirname,'data.db'));
 db.exec(`create table if not exists records(id integer primary key autoincrement,entity text,data text,archived integer default 0,created text);create table if not exists settings(k text primary key,v text);create index if not exists ix on records(entity,archived)`);
 store={name:'SQLite',
  async init(){},
  async count(){return db.prepare('select count(*) c from records').get().c},
  async list(e,a){return db.prepare('select id,data from records where entity=? and archived=? order by created desc,id desc').all(e,a).map(r=>({_rid:r.id,id:r.id,...JSON.parse(r.data)}))},
  async get(id){const r=db.prepare('select id,data from records where id=?').get(+id);return r?{_rid:r.id,id:r.id,...JSON.parse(r.data)}:null},
  async insert(e,d,created){return Number(db.prepare('insert into records(entity,data,created) values(?,?,?)').run(e,JSON.stringify(d),created||'').lastInsertRowid)},
  async bulk(rows){const st=db.prepare('insert into records(entity,data,created) values(?,?,?)');for(const x of rows)st.run(x[0],JSON.stringify(x[1]),x[2]||'')},
  async update(id,d){db.prepare('update records set data=? where id=?').run(JSON.stringify(d),+id)},
  async archive(id,e){db.prepare('update records set archived=1 where id=? and entity=?').run(+id,e)},
  async purge(e){db.prepare('delete from records where entity=?').run(e)},
  async settings(){return Object.fromEntries(db.prepare('select k,v from settings').all().map(r=>[r.k,r.v]))},
  async setSetting(k,v){db.prepare('insert or replace into settings values(?,?)').run(k,v)}}
}
module.exports={store,USE_SB,SB_URL,SB_KEY};
