// طباعة العقود الرسمية (تأجير / استقدام) كصفحة جاهزة للطباعة وحفظ PDF
const fs=require('fs'),path=require('path');
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dash=v=>(v==null||v==='')?'—':E(v);
const money=n=>Number(n||0).toLocaleString('en-US')+' ر.س';
let FALLBACK='';
try{FALLBACK='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'web','assets','images','logo-mark-refined.png')).toString('base64')}catch(e){}
const css=`@page{size:A4;margin:14mm 14mm 16mm}*{box-sizing:border-box}
body{font-family:'Noto Naskh Arabic','Noto Sans Arabic','Tajawal','Segoe UI',Tahoma,Arial,sans-serif;color:#13233a;font-size:12.5px;line-height:1.7;margin:0;background:#eef1f6}
.page{max-width:794px;margin:16px auto;background:#fff;padding:26px 32px;box-shadow:0 2px 14px rgba(0,0,0,.12)}
.bar{max-width:794px;margin:12px auto 0;display:flex;gap:8px;justify-content:center}
.bar button{font:inherit;padding:9px 22px;border:0;border-radius:8px;background:#0f2744;color:#fff;cursor:pointer}.bar button.s{background:#dfe5ee;color:#0f2744}
.hd{display:flex;align-items:center;justify-content:space-between;border-bottom:3px solid #0f2744;padding-bottom:10px}
.hd .co{display:flex;align-items:center;gap:12px}.hd img{height:60px;width:auto;max-width:150px}
.hd .nm{font-size:22px;font-weight:700;color:#0f2744;line-height:1.3}
.hd .meta{text-align:left;font-size:11px;color:#42536b;line-height:1.7}
h1{text-align:center;font-size:20px;margin:12px 0 2px;color:#0f2744}
.ref{text-align:center;color:#5b6b80;font-size:11.5px;margin-bottom:10px}
h2{font-size:13.5px;background:#eef2f8;color:#0f2744;padding:3px 10px;border-right:4px solid #0f2744;margin:10px 0 4px;page-break-after:avoid}
table{width:100%;border-collapse:collapse}td{padding:3px 8px;border:1px solid #d5dce8;vertical-align:top}
td.k{width:18%;background:#f7f9fc;color:#42536b;font-weight:600}
.cl{margin:0 0 6px;page-break-inside:avoid}.cl b{color:#0f2744}.cl p{margin:1px 0 0;text-align:justify}
.sig{display:flex;gap:18px;margin-top:16px;page-break-inside:avoid}
.sig div{flex:1;border:1px solid #d5dce8;border-radius:6px;padding:8px 12px;height:92px}
.sig b{display:block;color:#0f2744;margin-bottom:4px}.sig small{color:#7a889c}
.ft{margin-top:12px;font-size:10px;color:#7a889c;text-align:center;border-top:1px solid #e1e6ef;padding-top:4px}
@media print{body{background:#fff}.page{margin:0;padding:0;box-shadow:none;max-width:none}.bar{display:none}}`;
function rows(pairs){let h='<table>';for(let i=0;i<pairs.length;i+=2){const a=pairs[i],b=pairs[i+1];h+=`<tr><td class="k">${a[0]}</td><td>${a[1]}</td>`+(b?`<td class="k">${b[0]}</td><td>${b[1]}</td>`:'<td class="k"></td><td></td>')+'</tr>'}return h+'</table>'}
function clauses(list){return list.map((c,i)=>`<div class="cl"><b>${i+1}. ${c[0]}</b><p>${c[1]}</p></div>`).join('')}
function daysBetween(a,b){if(!a||!b)return '';const d=Math.round((new Date(b+'T00:00:00Z')-new Date(a+'T00:00:00Z'))/864e5);return d>0?d+' يوماً':''}
function render(kind,rec,client,worker,brand,today){
 const name=brand.brand_name||'',logo=brand.brand_logo||FALLBACK;
 const meta=[brand.brand_address,brand.brand_phone&&('هاتف: '+brand.brand_phone),brand.brand_email,brand.brand_cr&&('السجل التجاري: '+brand.brand_cr),brand.brand_license&&('الترخيص: '+brand.brand_license),brand.brand_tax&&('الرقم الضريبي: '+brand.brand_tax)].filter(Boolean).map(E).join('<br>');
 const rent=kind==='rental',title=rent?'عقد تأجير عاملة منزلية':'عقد استقدام عاملة منزلية';
 const c=client||{},w=worker||{};
 const party=[['الطرف الأول (المكتب)',dash(name)],['الطرف الثاني (العميل)',dash(rec.client)],['رقم الهوية',dash(c.idno)],['الجوال',dash(c.phone||rec.phone)],['المدينة',dash(c.city||rec.city)],['العنوان',dash(c.address)]];
 if(brand.brand_cr)party.splice(1,0,['السجل التجاري',E(brand.brand_cr)]);
 const wk=[['الاسم',dash(w.name||rec.worker)],['الجنسية',dash(w.nationality||rec.nationality)],['المهنة',dash(w.job||rec.job)],['العمر',dash(w.age)],['الرقم المرجعي',dash(w.ref)],['رقم الجواز',dash(w.passport_no)]];
 if(w.passport_issue)wk.push(['تاريخ إصدار الجواز',E(w.passport_issue)]);
 wk.push(['تاريخ انتهاء الجواز',dash(w.passport_exp)]);
 if(w.passport_place)wk.push(['مكان إصدار الجواز',E(w.passport_place)]);
 if(!rent&&rec.visa)wk.push(['رقم التأشيرة',E(rec.visa)]);
 let terms,cls;
 if(rent){
  terms=[['تاريخ البداية',dash(rec.start)],['تاريخ النهاية',dash(rec.end)],['المدة',dash(rec.pack||daysBetween(rec.start,rec.end))],['المبلغ الإجمالي',money(rec.price)]];
  cls=[['موضوع العقد','يؤجر الطرف الأول إلى الطرف الثاني خدمات العاملة المبينة بياناتها أعلاه، للعمل لديه في المنزل خلال المدة المحددة في هذا العقد.'],
  ['التزامات الطرف الأول','يلتزم الطرف الأول بتسليم العاملة للطرف الثاني في بداية مدة العقد، وبأن تكون بياناتها وأوراقها النظامية سارية خلال مدة العقد، وبمتابعة أي ملاحظات يرفعها الطرف الثاني.'],
  ['التزامات الطرف الثاني','يلتزم الطرف الثاني بتشغيل العاملة في الأعمال المنزلية المتفق عليها فقط، وبحسن معاملتها وتوفير السكن والإعاشة المناسبين لها، وبعدم نقلها إلى جهة أخرى أو تشغيلها لدى الغير دون موافقة الطرف الأول.'],
  ['المبلغ وطريقة السداد','يلتزم الطرف الثاني بسداد المبلغ الإجمالي المبين في هذا العقد وفق الطريقة والمواعيد التي يتفق عليها الطرفان، ويصدر الطرف الأول ما يثبت كل دفعة مستلمة.'],
  ['الاستبدال','عند وجود سبب مبرر لاستبدال العاملة، يرفع الطرف الثاني طلباً إلى الطرف الأول، ويتم الاستبدال بعاملة متاحة وفق الضوابط المعمول بها لدى المكتب وبما يتوافق مع بيانات هذا العقد.'],
  ['التجديد والإنهاء','يجوز تجديد العقد أو تمديده باتفاق الطرفين قبل نهاية مدته، وعند انتهاء المدة تعاد العاملة إلى الطرف الأول وفق الإجراءات المتبعة، ويجوز إنهاء العقد باتفاق مكتوب بين الطرفين.'],
  ['الإشعارات','تعد بيانات التواصل الواردة في هذا العقد هي العنوان المعتمد لتبادل الإشعارات بين الطرفين.'],
  ['حل الخلافات','يسعى الطرفان إلى حل أي خلاف ينشأ عن هذا العقد بالطرق الودية أولاً، وفي حال تعذر ذلك يحال إلى الجهة المختصة وفق الأنظمة المعمول بها.'],
  ['نسخ العقد','حرر هذا العقد من نسختين، بيد كل طرف نسخة للعمل بموجبها.']];
 }else{
  terms=[['رقم الطلب',dash(rec.no)],['تاريخ الطلب',dash(rec.created)],['المبلغ الإجمالي',money(rec.price)],['الوصول المتوقع',dash(rec.eta)]];
  if(rec.warranty_end)terms.push(['نهاية فترة الضمان',E(rec.warranty_end)]);
  cls=[['موضوع العقد','يتولى الطرف الأول استقدام العاملة المبينة بياناتها أعلاه للعمل لدى الطرف الثاني، وفق الطلب المسجل في هذا العقد.'],
  ['التزامات الطرف الأول','يلتزم الطرف الأول بإنجاز إجراءات الاستقدام من الاختيار والتعاقد والفحص الطبي والتأشيرة وحجز التذكرة، وبإبلاغ الطرف الثاني بمراحل الطلب وموعد الوصول المتوقع، وبتسليم العاملة للطرف الثاني عند وصولها.'],
  ['التزامات الطرف الثاني','يلتزم الطرف الثاني بتزويد الطرف الأول بالبيانات والمستندات المطلوبة، وبسداد المبلغ الإجمالي المبين في هذا العقد، واستلام العاملة عند وصولها، وحسن معاملتها وتشغيلها في الأعمال المنزلية المتفق عليها.'],
  ['المبلغ وطريقة السداد','يسدد الطرف الثاني المبلغ الإجمالي المبين في هذا العقد وفق الطريقة والمواعيد التي يتفق عليها الطرفان، ويصدر الطرف الأول ما يثبت كل دفعة مستلمة.'],
  ['الضمان','يمنح الطرف الأول الطرف الثاني فترة ضمان مدتها ثلاثة أشهر تبدأ من تاريخ وصول العاملة'+(rec.warranty_end?'، وتنتهي بحسب سجل الطلب في '+E(rec.warranty_end):'')+'.'],
  ['الاستبدال','خلال فترة الضمان، وعند وجود سبب مبرر لاستبدال العاملة، يرفع الطرف الثاني طلباً إلى الطرف الأول، ويتم الاستبدال وفق الضوابط المعمول بها لدى المكتب وبما يتوافق مع بيانات هذا العقد.'],
  ['الإنهاء','يجوز إنهاء العقد باتفاق مكتوب بين الطرفين، وتسوى المستحقات بينهما وفق بيانات العقد والمبالغ المسجلة.'],
  ['الإشعارات','تعد بيانات التواصل الواردة في هذا العقد هي العنوان المعتمد لتبادل الإشعارات بين الطرفين.'],
  ['حل الخلافات','يسعى الطرفان إلى حل أي خلاف ينشأ عن هذا العقد بالطرق الودية أولاً، وفي حال تعذر ذلك يحال إلى الجهة المختصة وفق الأنظمة المعمول بها.'],
  ['نسخ العقد','حرر هذا العقد من نسختين، بيد كل طرف نسخة للعمل بموجبها.']];
 }
 return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${E(title)} ${E(rec.no)}</title><style>${css}</style></head><body>
<div class="bar"><button onclick="window.print()">طباعة / حفظ PDF</button><button class="s" onclick="window.close()">إغلاق</button></div>
<div class="page"><div class="hd"><div class="co">${logo?`<img src="${E(logo)}" alt="">`:''}<div class="nm">${E(name)}</div></div><div class="meta">${meta}</div></div>
<h1>${title}</h1><div class="ref">رقم العقد: ${dash(rec.no)} &nbsp;|&nbsp; تاريخ التحرير: ${E(today)}</div>
<h2>أولاً: أطراف العقد</h2>${rows(party)}
<h2>ثانياً: بيانات العاملة</h2>${rows(wk)}
<h2>ثالثاً: ${rent?'مدة العقد والمبلغ':'بيانات الطلب والمبلغ'}</h2>${rows(terms)}
<h2>رابعاً: البنود</h2>${clauses(cls)}
<div class="sig"><div><b>الطرف الأول</b>${dash(name)}<br><small>الاسم والتوقيع</small></div><div><b>الطرف الثاني</b>${dash(rec.client)}<br><small>الاسم والتوقيع</small></div></div>
<div class="ft">${E(name)} — عقد رقم ${dash(rec.no)}</div></div></body></html>`}
module.exports={render};
