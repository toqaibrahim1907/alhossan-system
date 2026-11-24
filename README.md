# الحصان - نظام إدارة الاستقدام والتأجير
تشغيل: `node server.js` (Node 22.5+) ثم http://localhost:3000 . البيانات في SQLite (data.db تنشأ تلقائياً فاضية للشغل الفعلي). للبيانات التجريبية اكتبي SEED_DEMO=true في .env قبل أول تشغيل.
الصفحات المصممة (مطابقة لـ Stitch): dashboard, rental-contracts, payroll-management, recruitment-workflow, worker-lifecycle.
باقي الصفحات مبنية بنفس الستايل من المتطلبات وتعمل على API حقيقي.


## تسجيل الدخول
المدير: admin@alhassan.sa / 1234 (غيّريها من صفحة المستخدمين وأضيفي الموظفين من هناك). الصلاحيات حسب مصفوفة الأدوار. لو فعّلتي البيانات التجريبية: user1@alhassan.sa / 1234.


## Supabase
للربط مع Supabase اتبعي SUPABASE-AR.md. بدون ملف .env يشتغل النظام على SQLite.
