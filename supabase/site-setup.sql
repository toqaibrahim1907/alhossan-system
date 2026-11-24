-- يُنفَّذ مرة واحدة في Supabase الخاص بالموقع (rakaaez) > SQL Editor > Run. آمن لو اتكرر.
-- قراءة فقط: يعطي المفتاح السري (service_role) الذي يستخدمه نظام الحصان صلاحية قراءة الطلبات والشكاوى.
-- لا يغيّر أي صلاحية لـ anon أو authenticated، ولا سياسات RLS، ولا يكتب في أي جدول.
grant usage on schema public to service_role;
grant select on public.customer_requests, public.customer_complaints to service_role;
notify pgrst, 'reload schema';
