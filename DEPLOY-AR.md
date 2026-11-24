# نشر نظام الحصان — دليل خطوة بخطوة

هذا الدليل يغطي: رفع الكود على GitHub، ثم النشر على Railway (النظام كاملًا) أو Railway + Vercel (الموقع على Vercel والنظام على Railway).

---

## أولًا: رفع الكود على GitHub (من جهازك، 5 دقائق)

1. افتحي https://github.com/new وأنشئي ريبو جديد:
   - الاسم المقترح: `alhassan-system`
   - النوع: **Private** (مُستحسن — نظام داخلي)
   - لا تضيفي README ولا .gitignore (الريبو جاهز فيه كل شيء).
2. فكي ضغط ملف `alhassan-repo.zip` في مجلد، ثم افتحي الطرفية (Terminal) داخله ونفذي:

```bash
git remote add origin https://github.com/اسم-المستخدم/alhassan-system.git
git branch -M main
git push -u origin main
```

(سيطلب تسجيل دخول GitHub مرة واحدة.)

> ملاحظة: قاعدة البيانات (data.db) وملف .env غير موجودين في الريبو عمدًا — بياناتك وأسرارك تبقى على جهازك فقط.

---

## ثانيًا: النشر على Railway (الخيار الموصى به — كل شيء في مكان واحد)

Railway يشغّل النظام كاملًا: لوحة التحكم + الموقع + الـ API على رابط واحد.

1. افتحي https://railway.app وسجلي دخول بحساب GitHub.
2. **New Project ← Deploy from GitHub repo** واختاري `alhassan-system`.
3. Railway سيكتشف Node.js تلقائيًا ويشغّل `node server.js` (الإعدادات جاهزة في railway.json و Procfile).
4. من تبويب **Variables** أضيفي متغيرات البيئة (انظري قسم المتغيرات بالأسفل).
5. من **Settings ← Domains** اضغطي **Generate Domain** للحصول على رابط عام.
6. **مهم — قاعدة البيانات:** لكي لا تضيع البيانات عند كل إعادة نشر، فعّلي أحد الخيارين:
   - **الأسهل:** Settings ← Volumes ← أضيفي Volume على المسار `/app/data` ثم عيّني المتغير `DB=/app/data/data.db`.
   - **الأقوى (مُستحسن للإنتاج):** أنشئي مشروع Supabase مجاني وضعي `SUPABASE_URL` و `SUPABASE_SERVICE_KEY` في المتغيرات — النظام سيتعامل مع Supabase تلقائيًا.

## ثالثًا (اختياري): الموقع العام على Vercel

لو تبغين الموقع (الصفحات العامة فقط) على Vercel والنظام على Railway:

1. انشري على Railway أولًا وانسخي رابطه.
2. في ملف `vercel.json` استبدلي `RAILWAY-APP-URL` برابط Railway الفعلي.
3. في Vercel: **Add New ← Project ← Import** الريبو نفسه — Vercel سيقرأ vercel.json وينشر مجلد `web/` كموقع ثابت، وطلبات الـ API ستتحول تلقائيًا إلى Railway.

> لو اخترتِ خيار Railway فقط (الموصى به)، لا تحتاجين Vercel إطلاقًا — الموقع يعمل من نفس رابط Railway على المسار `/w/index.html`.

---

## متغيرات البيئة (Variables)

| المتغير | مطلوب؟ | الوصف |
|---|---|---|
| `PORT` | لا (Railway يضبطه) | منفذ التشغيل |
| `DB` | نعم مع Volume | مسار ملف SQLite مثل `/app/data/data.db` |
| `SUPABASE_URL` + `SUPABASE_SERVICE_KEY` | بديل عن DB | قاعدة Supabase للإنتاج |
| `PUBLIC_BASE_URL` | نعم بعد النشر | رابط النظام العام (روابط سير العاملات الموقعة) |
| `GROQ_API_KEY` | اختياري | شات بوت الموقع |
| `GOOGLE_PLACES_API_KEY` + `GOOGLE_PLACE_ID` | اختياري | تقييمات Google في الموقع |
| `CV_EXTRACTION_URL` + `CV_EXTRACTION_SECRET` | اختياري | استخراج السير الذاتية |
| `AUTOLOGIN` | **أبدًا في النشر** | تطوير محلي فقط |

## أول دخول بعد النشر

- رابط النظام: `https://رابطك/`
- رابط الموقع العام: `https://رابطك/w/index.html`
- المستخدم الافتراضي: `admin@alhassan.sa` / `1234` — **غيّري كلمة المرور فورًا من صفحة المستخدمون والصلاحيات.**
