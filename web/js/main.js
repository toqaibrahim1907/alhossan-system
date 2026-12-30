const ADMIN_STORAGE_KEY = 'rakaez-admin-prototype-v1';
const backend = window.RakaezBackend;
// مفتاح واحد لربط محتوى الموقع بالنظام:
// false = الموقع لا يسحب محتواه من إدارة الموقع (الوضع الحالي: الصفحات كما هي في الملفات).
// true  = يعيد تطبيق محتوى الأقسام والعاملات المنشورة من إدارة الموقع كما كان.
const SITE_CONTENT_SYNC = false;
let companyName = 'اتكاء البشرية';
const replaceLegacyBrand = text => typeof text === 'string' ? text.replace(/اتكاء البشرية|الركائز البشرية|الحصان|الركائز(?= في كل خطوة)/g, () => companyName) : text;

function readAdminData() { try { return JSON.parse(localStorage.getItem(ADMIN_STORAGE_KEY) || '{}') } catch { return {} } }
const SITE_THEMES = ['etkaa-light', 'etkaa-dark'];
const THEME_ALIASES = { 'etkaa-light': 'etkaa-light', 'etkaa-dark': 'etkaa-dark', light: 'etkaa-light', dark: 'etkaa-dark', blue: 'etkaa-light', navy: 'etkaa-light', 'sky-light': 'etkaa-light', 'sky-dark': 'etkaa-dark', 'cyan-light': 'etkaa-light', 'cyan-dark': 'etkaa-dark', 'ocean-light': 'etkaa-light', 'teal-light': 'etkaa-light', 'indigo-light': 'etkaa-light', 'blue-gold-light': 'etkaa-light' };
function applyCmsTheme(theme) { const mapped = THEME_ALIASES[theme] || theme; const selected = SITE_THEMES.includes(mapped) ? mapped : 'etkaa-light'; document.documentElement.dataset.siteTheme = selected; document.body.dataset.siteTheme = selected }
if (!document.documentElement.dataset.siteTheme) applyCmsTheme(backend?.ready ? undefined : readAdminData().cms?.theme);
function htmlEscape(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])) }
function getPublicWorkers() {
  const saved = readAdminData();
  if (Array.isArray(saved.workers)) return saved.workers.filter(worker => worker.cvId && worker.publication === 'منشورة' && worker.availability === 'متاحة').map(worker => ({ ref: worker.ref, name: worker.name, photoUrl: worker.photoUrl, cvPath: worker.cvPath, cvFileName: worker.cvFileName, nationality: worker.nationality, profession: worker.profession, service: worker.service, status: worker.availability, age: worker.age, experience: worker.experience, totalRecruitmentCost: worker.totalRecruitmentCost, languages: worker.languages, skills: worker.skills }));
  return [];
}
function workerCard(worker) {
  const details = [worker.age && ['العمر', worker.age], worker.experience && ['الخبرة', worker.experience]].filter(Boolean).map(([label, value]) => `<div><small>${label}</small><span>${htmlEscape(value)}</span></div>`).join('');
  const price = Number(worker.totalRecruitmentCost), priceText = worker.totalRecruitmentCost !== '' && worker.totalRecruitmentCost != null && Number.isFinite(price) ? new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(price) : '';
  const photo = worker.photoUrl ? `<img class="worker-portrait" src="${htmlEscape(worker.photoUrl)}" alt="صورة ${htmlEscape(worker.name || 'العاملة')}" loading="lazy">` : '<span class="worker-avatar" aria-hidden="true">✦</span>';
  const priceLabel = worker.service === 'التأجير' ? 'سعر التأجير الشهري' : 'إجمالي سعر الاستقدام';
  return `<div class="col-md-6 col-lg-4"><article class="worker-card"><div class="worker-photo">${photo}<span class="demo-tag">متاحة</span><span class="worker-photo-ref">${htmlEscape(worker.ref)}</span></div><div class="worker-body"><div class="worker-card-heading"><span class="worker-card-kicker">ملف عاملة منزلية</span><h3>${htmlEscape(worker.name || 'ملف مرشحة')}</h3></div><div class="worker-meta"><span>${htmlEscape(worker.nationality)}</span><span>${htmlEscape(worker.profession)}</span><span>${htmlEscape(worker.service)}</span></div>${details ? `<div class="worker-profile-details">${details}</div>` : ''}${priceText ? `<div class="worker-price"><small>${priceLabel}</small><strong>${htmlEscape(priceText)}</strong></div>` : ''}<button class="worker-order-button" type="button" data-worker-order="${htmlEscape(worker.ref)}">اطلب العاملة <span aria-hidden="true">←</span></button></div></article></div>`;
}
function applyCmsSectionImages(images = {}) { const setImage = (key, selector, position = 'append') => { const imageUrl = images[key], target = document.querySelector(selector); if (!imageUrl || !target) return; let image = target.querySelector(`[data-cms-managed-image="${key}"]`); if (!image) { image = document.createElement('img'); image.dataset.cmsManagedImage = key; image.className = 'cms-managed-image'; image.alt = ''; image.loading = 'lazy'; if (position === 'prepend') target.prepend(image); else target.append(image) } image.src = imageUrl }; setImage('servicesRental', '.rental-panel', 'prepend'); setImage('servicesRecruitment', '.recruit-panel', 'prepend'); setImage('workers', '.workers-preview .container', 'prepend'); const card = document.querySelector('.promise-card'); if (card) { if (images.cta) card.style.backgroundImage = `linear-gradient(105deg,rgba(13,156,137,.87,rgba(16,77,69,.9),url("${images.cta}")`; else card.style.removeProperty('background-image') } }
function applyCmsSectionContent(sections = []) { const get = key => sections.find(item => item && typeof item === 'object' && item.key === key)?.content || {}; const set = (selector, value) => { const node = document.querySelector(selector); if (node && value) node.textContent = replaceLegacyBrand(value) }; const hero = get('hero'), about = get('about'), services = get('services'), workers = get('workers'), cta = get('cta'); set('.hero-copy>.eyebrow', hero.eyebrow); set('.hero-copy h1', hero.title); set('.hero-copy>p', hero.description); set('.about-teaser .eyebrow', about.eyebrow); set('.about-teaser .display-title', about.title); set('.about-teaser .body-copy', about.description); set('.service-switch .section-heading .eyebrow', services.eyebrow); set('.service-switch .section-heading h2', services.title); set('.service-switch .section-heading p', services.description); set('.rental-panel h3', services.rentalTitle); set('.rental-panel p', services.rentalDescription); set('.recruit-panel h3', services.recruitmentTitle); set('.recruit-panel p', services.recruitmentDescription); set('.workers-preview .section-head-row .eyebrow', workers.eyebrow); set('.workers-preview .section-head-row h2', workers.title); set('.workers-preview .section-head-row p', workers.description); set('.promise-card .eyebrow', cta.eyebrow); set('.promise-card h2', cta.title); set('.promise-card p', cta.description); set('.promise-card a.btn', cta.buttonLabel); }
function applyCmsSectionOrder(sections = []) { const main = document.querySelector('main'); if (!main) return; const nodes = [...main.querySelectorAll(':scope > [data-public-section]')]; if (!nodes.length) return; const keys = sections.map(section => typeof section === 'string' ? section : section?.key).filter(key => nodes.some(node => node.dataset.publicSection === key)); for (const node of nodes) if (!keys.includes(node.dataset.publicSection)) keys.push(node.dataset.publicSection); const marker = nodes[nodes.length - 1].nextSibling; const byKey = new Map(nodes.map(node => [node.dataset.publicSection, node])); const fragment = document.createDocumentFragment(); keys.forEach(key => { const node = byKey.get(key); if (node) fragment.append(node) }); main.insertBefore(fragment, marker) } function applyCmsImages(publishedImages) {
  if (backend?.ready && !publishedImages) return;
  const images = publishedImages || readAdminData().cms?.images || {};
  if (images.hero) { const hero = document.querySelector('.hero-image'); if (hero) { const apply = () => { const mobile = window.matchMedia('(max-width: 767px)').matches, overlay = mobile ? 'linear-gradient(0deg,rgba(13,37,54,.97) 0%,rgba(13,37,54,.82) 50%,rgba(13,37,54,.08) 100%)' : 'linear-gradient(270deg,rgba(13,37,54,.93) 0%,rgba(13,37,54,.83) 34%,rgba(13,37,54,.32) 72%,rgba(13,37,54,.05) 100%)'; hero.style.backgroundImage = `${overlay},url("${images.hero}")` }; apply(); window.addEventListener('resize', apply) } }
  if (images.about) document.querySelectorAll('.about-visual img,.visual-frame img').forEach(image => image.src = images.about); applyCmsSectionImages(images);
  const hero = document.querySelector('.hero-image'); if (hero && images.video) { let video = hero.querySelector('.hero-video'); if (!video) { video = document.createElement('video'); video.className = 'hero-video'; video.autoplay = true; video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'metadata'; video.setAttribute('aria-hidden', 'true'); hero.append(video) } if (video.src !== images.video) video.src = images.video; hero.classList.add('has-video'); video.play().catch(() => { }) } else if (hero) { hero.querySelector('.hero-video')?.remove(); hero.classList.remove('has-video') }
}
applyCmsImages();

async function loadPublishedContent() {
  if (!SITE_CONTENT_SYNC) return;
  if (!backend?.ready) return; try {
    const [workerResult, contentResult] = await Promise.all([backend.client.from('published_workers').select('ref,name,photo_path,nationality,profession,service,availability,age,experience,total_recruitment_cost,languages,skills'), backend.client.from('site_content').select('headline,subhead,theme,images,sections,draft,published').eq('id', 1).maybeSingle()]); if (!workerResult.error && workerResult.data) { publicWorkers = await Promise.all(workerResult.data.map(async worker => { let photoUrl = ''; if (worker.photo_path) { const { data, error } = await backend.client.storage.from('worker-photos').download(worker.photo_path); if (!error && data) photoUrl = URL.createObjectURL(data) } return { ...worker, photoUrl, status: worker.availability, totalRecruitmentCost: worker.total_recruitment_cost } })); renderFeaturedWorkers(); refreshPublicWorkers() } if (!contentResult.error && contentResult.data) {
      const row = contentResult.data;
      // Only apply CMS content if the row is published; otherwise keep default HTML content
      if (!row.published) return;
      const content = row;
      // sections column: array of {key, visible, content} — use this as the source of truth
      // draft column may also have updated sections if admin saved a draft after last publish
      const rawSections = content.sections || [];
      applyCmsTheme(content.theme);
      if (content.images) { applyCmsImages(content.images); applyCmsSectionImages(content.images) }
      applyCmsSectionContent(rawSections);
      applyCmsSectionOrder(rawSections);
      for (const section of rawSections) { const key = typeof section === 'string' ? section : section.key, node = document.querySelector(`[data-public-section="${CSS.escape(key)}"]`); if (node && typeof section === 'object') node.hidden = section.visible === false }
      const title = document.querySelector('.hero-copy h1'), description = document.querySelector('.hero-copy>p'), heroContent = rawSections.find(s => s?.key === 'hero')?.content || {};
      if (title && heroContent.title) title.textContent = replaceLegacyBrand(heroContent.title); else if (title && content.headline) title.textContent = replaceLegacyBrand(content.headline);
      if (description && heroContent.description) description.textContent = replaceLegacyBrand(heroContent.description); else if (description && content.subhead) description.textContent = replaceLegacyBrand(content.subhead);
    } if (requestForm) { const note = document.querySelector('.form-note'), submit = requestForm.querySelector('[type="submit"]'); if (note) note.textContent = 'سيصل طلبك مباشرة إلى فريق الشركة لمتابعته.'; if (submit) submit.textContent = 'إرسال الطلب ←' }
  } catch (error) { console.error('Public Supabase query failed', error) }
}

let publicWorkers = backend?.ready ? [] : getPublicWorkers();
let refreshPublicWorkers = () => { };
const featured = document.querySelector('#featuredWorkers');
function renderFeaturedWorkers() { if (featured) featured.innerHTML = publicWorkers.slice(0, 3).map(workerCard).join('') || '<div class="col-12"><div class="preview-note">لا توجد ملفات متاحة منشورة حاليًا.</div></div>' }
renderFeaturedWorkers();
const workerResults = document.querySelector('#workerResults');
if (workerResults) {
  const filters = ['#workerSearch', '#nationalityFilter', '#professionFilter', '#serviceFilter', '#availabilityFilter'].map(selector => document.querySelector(selector));
  function updateWorkers() { const [search, nation, profession, service, status] = filters.map(element => element?.value.trim() || ''); const matches = publicWorkers.filter(worker => (!search || worker.ref.toLowerCase().includes(search.toLowerCase())) && (!nation || worker.nationality === nation) && (!profession || worker.profession === profession) && (!service || worker.service === service) && (!status || worker.status === status)); workerResults.innerHTML = matches.length ? matches.map(workerCard).join('') : '<div class="col-12"><div class="filter-panel text-center py-5 text-secondary">لا توجد بطاقات تطابق خيارات البحث.</div></div>' }
  refreshPublicWorkers = updateWorkers; filters.forEach(element => element?.addEventListener('input', updateWorkers)); filters.forEach(element => element?.addEventListener('change', updateWorkers)); updateWorkers();
}
window.addEventListener('storage', event => { if (event.key !== ADMIN_STORAGE_KEY || backend?.ready) return; const cms = readAdminData().cms || {}; applyCmsImages(); applyCmsTheme(cms.theme); applyCmsSectionContent(cms.sections || []); applyCmsSectionOrder(cms.sections || []); for (const item of cms.sections || []) { const key = item.key || item, node = document.querySelector(`[data-public-section="${CSS.escape(key)}"]`); if (node && typeof item === 'object') node.hidden = item.visible === false } publicWorkers = getPublicWorkers(); renderFeaturedWorkers(); refreshPublicWorkers() });

const SERVICE_LABELS = { rental: 'التأجير', recruitment: 'الاستقدام', naql: 'نقل الخدمات' };
const requestForm = document.querySelector('#requestForm');
if (requestForm) {
  requestForm.addEventListener('submit', async event => {
    event.preventDefault(); if (!requestForm.reportValidity()) return;
    const values = Object.fromEntries(new FormData(requestForm));
    if (backend?.ready) { const id = `RQ-${Date.now().toString().slice(-6)}`, payload = { id, customer_name: values.name, mobile: values.mobile, service: (SERVICE_LABELS[values.service] || 'الاستقدام'), nationality: values.nationality || '', profession: values.profession || '', notes: [values.rentalDuration ? 'مدة التأجير: ' + values.rentalDuration : '', values.notes || ''].filter(Boolean).join(' · ') }; const { error } = await backend.client.from('customer_requests').insert(payload); const message = document.querySelector('#formMessage'); if (error) { message.className = 'form-message show error'; message.textContent = 'تعذر إرسال الطلب الآن. يرجى المحاولة مجددًا أو التواصل عبر الهاتف.'; return } message.className = 'form-message show success'; message.textContent = `تم استلام طلبك بنجاح. رقم المتابعة ${id}.`; requestForm.reset(); return }
    const data = readAdminData(); if (!Array.isArray(data.requests)) data.requests = [];
    const id = `RQ-${Date.now().toString().slice(-6)}`;
    data.requests.unshift({ id, name: values.name, mobile: values.mobile, service: (SERVICE_LABELS[values.service] || 'الاستقدام'), preference: [values.nationality || 'بدون تفضيل', values.profession || 'المهنة غير محددة'].join(' · '), date: new Date().toLocaleString('ar-SA'), status: 'لم يتم التواصل', assignee: 'غير معين', notes: [values.rentalDuration ? 'مدة التأجير: ' + values.rentalDuration : '', values.notes || ''].filter(Boolean).join(' · ') });
    try { localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(data)); const message = document.querySelector('#formMessage'); message.className = 'form-message show success'; message.textContent = `تم حفظ الطلب ${id} في هذا المتصفح وسيظهر في لوحة الإدارة المحلية. لم يتم إرساله إلى خادم الشركة.`; requestForm.reset() } catch { const message = document.querySelector('#formMessage'); message.className = 'form-message show error'; message.textContent = 'تعذر حفظ الطلب محليًا. لم يتم إرساله إلى خادم الشركة.' }
  });
}

let activeWorkerOrder = null;
function getWorkerOrderModal() {
  let element = document.querySelector('#workerOrderModal');
  if (!element) {
    const host = document.createElement('div');
    host.innerHTML = `<div class="modal fade worker-order-modal" id="workerOrderModal" tabindex="-1" aria-labelledby="workerOrderTitle" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content"><div class="modal-header"><div><span class="worker-order-eyebrow">طلب مباشر</span><h2 class="modal-title" id="workerOrderTitle">اطلب العاملة</h2></div><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="إغلاق"></button></div><div class="modal-body"><div class="worker-order-summary"><img data-worker-order-image alt=""><div><strong data-worker-order-name></strong><small data-worker-order-meta></small><span data-worker-order-ref></span></div></div><p class="worker-order-copy">اتركي بياناتك، وسيتواصل معك فريق الشركة لمتابعة الطلب.</p><form id="workerOrderForm"><label class="form-label" for="workerOrderCustomerName">الاسم</label><input class="form-control" id="workerOrderCustomerName" name="name" autocomplete="name" minlength="2" maxlength="100" required><label class="form-label mt-3" for="workerOrderCustomerPhone">رقم الجوال</label><input class="form-control" id="workerOrderCustomerPhone" name="mobile" type="tel" inputmode="tel" autocomplete="tel" minlength="8" maxlength="20" required><p class="form-message" id="workerOrderMessage" role="status" aria-live="polite"></p><button class="btn btn-primary worker-order-submit" type="submit">إرسال الطلب <span aria-hidden="true">←</span></button></form></div></div></div></div>`;
    document.body.append(host.firstElementChild);
    element = document.querySelector('#workerOrderModal');
  }
  return bootstrap.Modal.getOrCreateInstance(element);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-worker-order]');
  if (!button) return;
  const worker = publicWorkers.find(item => item.ref === button.dataset.workerOrder);
  if (!worker) return;
  activeWorkerOrder = worker;
  const modal = document.querySelector('#workerOrderModal') || (getWorkerOrderModal(), document.querySelector('#workerOrderModal'));
  const image = modal.querySelector('[data-worker-order-image]');
  image.src = worker.photoUrl || '';
  image.alt = `صورة ${worker.name || 'العاملة'}`;
  image.hidden = !worker.photoUrl;
  modal.querySelector('[data-worker-order-name]').textContent = worker.name || 'عاملة منزلية';
  modal.querySelector('[data-worker-order-meta]').textContent = [worker.nationality, worker.profession, worker.service].filter(Boolean).join(' · ');
  modal.querySelector('[data-worker-order-ref]').textContent = `الرقم المرجعي ${worker.ref}`;
  modal.querySelector('#workerOrderMessage').className = 'form-message';
  modal.querySelector('#workerOrderMessage').textContent = '';
  modal.querySelector('#workerOrderForm').reset();
  getWorkerOrderModal().show();
});

document.addEventListener('submit', async event => {
  if (event.target?.id !== 'workerOrderForm') return;
  event.preventDefault();
  const form = event.target;
  if (!activeWorkerOrder || !form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form));
  const message = document.querySelector('#workerOrderMessage');
  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  message.className = 'form-message show';
  message.textContent = 'جارٍ إرسال طلبك…';
  const id = `RQ-${Date.now().toString().slice(-6)}`;
  const note = `طلب مباشر للعاملة ${activeWorkerOrder.name || 'عاملة منزلية'} · الرقم المرجعي ${activeWorkerOrder.ref}`;
  try {
    if (backend?.ready) {
      const payload = {
        id, customer_name: String(values.name || '').trim(), mobile: String(values.mobile || '').trim(),
        service: activeWorkerOrder.service === 'التأجير' ? 'التأجير' : 'الاستقدام',
        nationality: activeWorkerOrder.nationality || '', profession: activeWorkerOrder.profession || '',
        worker_ref: activeWorkerOrder.ref, notes: note, status: 'لم يتم التواصل', assignee: null, internal_notes: ''
      };
      const { error } = await backend.client.from('customer_requests').insert(payload);
      if (error) throw error;
    } else {
      const data = readAdminData();
      if (!Array.isArray(data.requests)) data.requests = [];
      data.requests.unshift({
        id, name: String(values.name || '').trim(), mobile: String(values.mobile || '').trim(),
        service: activeWorkerOrder.service === 'التأجير' ? 'التأجير' : 'الاستقدام',
        preference: [activeWorkerOrder.nationality || 'بدون تفضيل', activeWorkerOrder.profession || 'المهنة غير محددة'].join(' · '),
        date: new Date().toLocaleString('ar-SA'), status: 'لم يتم التواصل', assignee: 'غير معين', notes: note,
        workerRef: activeWorkerOrder.ref,
        worker: { ref: activeWorkerOrder.ref, name: activeWorkerOrder.name, photoUrl: activeWorkerOrder.photoUrl, cvPath: activeWorkerOrder.cvPath, cvFileName: activeWorkerOrder.cvFileName }
      });
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(data));
    }
    message.className = 'form-message show success';
    message.textContent = 'تم استلام طلبك بنجاح، وسيتواصل معك فريق الشركة قريبًا.';
    form.reset();
    window.setTimeout(() => getWorkerOrderModal().hide(), 1200);
  } catch (error) {
    console.error('Worker order request failed', error);
    message.className = 'form-message show error';
    message.textContent = 'تعذر إرسال الطلب الآن. تحققي من الاتصال ثم حاولي مرة أخرى.';
  } finally {
    submit.disabled = false;
  }
});

// هوية الموقع (الاسم والشعار والألوان وجهات التواصل) تأتي من ملفات الموقع نفسها، لا من النظام.
// تم إيقاف تطبيق /api/public/brand على الصفحات؛ نقطة النهاية باقية في الخادم دون استخدام.
loadPublishedContent();

// مبدّل الوضع الفاتح/الداكن: يغيّر data-site-theme فورًا ويحفظ الاختيار في المتصفح.
(function () {
  var root = document.documentElement;
  var buttons = document.querySelectorAll('[data-theme-toggle]');
  function isDark() { return root.getAttribute('data-site-theme') === 'etkaa-dark'; }
  function sync() {
    var dark = isDark();
    Array.prototype.forEach.call(buttons, function (b) {
      b.setAttribute('aria-pressed', dark ? 'true' : 'false');
      var label = dark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن';
      b.setAttribute('aria-label', label);
      b.setAttribute('title', label);
    });
  }
  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener('click', function () {
      var next = isDark() ? 'etkaa-light' : 'etkaa-dark';
      root.setAttribute('data-site-theme', next);
      try { localStorage.setItem('etkaa-theme', next); } catch (e) { }
      sync();
    });
  });
  sync();
  // رأس الصفحة: شفاف فوق الغلاف، ويصبح صلبًا عند التمرير.
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-stuck', window.scrollY > 40); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();

// قسم الدول: ظهور متتابع عند الدخول إلى الشاشة.
(function () {
  var sec = document.querySelector('.countries');
  if (!sec) return;
  if (!('IntersectionObserver' in window)) { sec.classList.add('in'); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { sec.classList.add('in'); io.disconnect(); } });
  }, { threshold: 0.18 });
  io.observe(sec);
})();

// قائمة الأسعار المنسدلة: فتح بالنقر، إغلاق بالنقر خارجها أو بمفتاح Escape، وتنقّل بالأسهم.
(function () {
  var drops = document.querySelectorAll('[data-dropdown]');
  Array.prototype.forEach.call(drops, function (dd) {
    var btn = dd.querySelector('.nav-drop');
    var panel = dd.querySelector('.nav-drop-panel');
    if (!btn || !panel) return;
    function set(open) {
      dd.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      set(!dd.classList.contains('open'));
    });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { set(false); btn.focus(); }
      var links = Array.prototype.slice.call(panel.querySelectorAll('a'));
      var i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (links[i + 1] || links[0]).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (links[i - 1] || links[links.length - 1]).focus(); }
    });
  });
})();

// زر واتساب في الشريط: ينكشف الرقم مرة واحدة بعد التحميل ثم يبقى ظاهرًا.
(function () {
  var pill = document.querySelector('.wa-pill');
  if (!pill || !window.matchMedia('(min-width: 993px)').matches) return;
  var key = 'etkaa-wa-revealed', seen = false;
  try { seen = localStorage.getItem(key) === '1'; } catch (e) { }
  function reveal(animate) {
    if (!animate) pill.classList.add('no-anim');
    pill.classList.add('is-open');
    try { localStorage.setItem(key, '1'); } catch (e) { }
  }
  if (seen) reveal(false); else window.setTimeout(function () { reveal(true); }, 900);
})();

/* Hero film: wide clip on desktop, portrait crop on phones, poster and the still photo as fallbacks. */
(function () {
  var v = document.querySelector('.hero-film');
  if (!v) return;
  var wide = 'assets/video/hero-film.mp4', tall = 'assets/video/hero-film-portrait.mp4';
  var phone = window.matchMedia ? window.matchMedia('(max-width:767px)') : null;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var current = '';
  function play() {
    /* the clip is a muted background loop and she wants it playing on phones too, so it is not held
       back by the reduced-motion setting; if the browser refuses to autoplay the poster stays. */
    if (document.hidden) return;
    try { v.muted = true; } catch (e) { }
    var p = v.play();
    if (p && p.catch) p.catch(function () { });
  }
  function apply() {
    var isPhone = !!(phone && phone.matches);
    var src = isPhone ? tall : wide;
    if (src !== current) {
      current = src;
      v.setAttribute('poster', isPhone ? 'assets/images/hero-frame-tall.jpg' : 'assets/images/hero-frame-wide.jpg');
      v.src = src;
      try { v.load(); } catch (e) { }
    }
    play();
  }
  v.addEventListener('error', function () { v.style.display = 'none'; });
  v.addEventListener('loadeddata', play);
  v.addEventListener('canplay', play);
  /* iPhone: Low Power Mode and some data-saver settings block autoplay until the page is touched,
     and a tab that was in the background comes back paused. Try again on the first touch and on return. */
  ['touchstart', 'pointerdown', 'click', 'scroll'].forEach(function (ev) {
    document.addEventListener(ev, play, { passive: true });
  });
  document.addEventListener('visibilitychange', play);
  window.setTimeout(play, 900);
  window.setTimeout(play, 2400);
  apply();
  if (mq) {
    if (mq.addEventListener) mq.addEventListener('change', apply);
    else if (mq.addListener) mq.addListener(apply);
  }
  if (phone) {
    if (phone.addEventListener) phone.addEventListener('change', apply);
    else if (phone.addListener) phone.addListener(apply);
  }
})();
