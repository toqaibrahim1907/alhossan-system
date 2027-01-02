/* بديل خفيف لـ Tailwind CDN: يربط ملف CSS المبني مسبقًا بدل توليد الأنماط داخل المتصفح */
window.tailwind=window.tailwind||{config:{}};
(function(){var a=location.pathname.indexOf('/site-admin')===0;
document.write('<link rel="stylesheet" href="/static/'+(a?'tw-admin.css':'tw.css')+'">')})();
