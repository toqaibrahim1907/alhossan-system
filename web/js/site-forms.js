// نوافذ الطلب السريعة: طلب باقة (تأجير/استقدام) وشكوى من التذييل.
// تُرسل البيانات إلى نفس جدولي النظام: customer_requests و customer_complaints.
(() => {
  if (document.querySelector('.admin-page')) return;
  const backend = window.RakaezBackend;
  const digits = v => String(v || '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const validPhone = raw => { const n = digits(raw).replace(/\D/g, '').length; return n >= 8 && n <= 15; };
  const clean = v => String(v || '').replace(/\s+/g, ' ').trim();
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let host = null;
  let lastFocus = null;

  function ensureHost() {
    if (host) return host;
    host = document.createElement('div');
    host.className = 'site-pop';
    host.hidden = true;
    host.innerHTML = '<div class="site-pop-backdrop" data-pop-close></div><div class="site-pop-card" role="dialog" aria-modal="true" aria-labelledby="sitePopTitle"></div>';
    document.body.append(host);
    host.addEventListener('click', e => { if (e.target.closest('[data-pop-close]')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !host.hidden) close(); });
    return host;
  }

  function close() {
    if (!host) return;
    host.hidden = true;
    document.documentElement.classList.remove('site-pop-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function open(html) {
    const h = ensureHost();
    lastFocus = document.activeElement;
    h.querySelector('.site-pop-card').innerHTML = html;
    h.hidden = false;
    document.documentElement.classList.add('site-pop-open');
    const first = h.querySelector('input,textarea');
    if (first && !window.matchMedia('(max-width: 767px)').matches) first.focus();
    return h;
  }

  function setMessage(form, text, kind) {
    const box = form.querySelector('[data-pop-message]');
    if (!box) return;
    box.className = 'form-message show ' + (kind || '');
    box.textContent = text;
  }

  function finish(title, lines, link) {
    const h = ensureHost();
    h.querySelector('.site-pop-card').innerHTML = `
      <button type="button" class="site-pop-close" data-pop-close aria-label="إغلاق">×</button>
      <div class="site-pop-done">
        <span class="site-pop-done-mark" aria-hidden="true">✓</span>
        <h2 id="sitePopTitle">${esc(title)}</h2>
        ${lines.map(l => `<p>${esc(l)}</p>`).join('')}
        ${link ? `<a class="btn btn-primary site-pop-link" href="${esc(link.href)}">${esc(link.label)}</a>` : ''}
        <button type="button" class="site-pop-secondary" data-pop-close>إغلاق</button>
      </div>`;
  }

  function requestId(prefix) { return prefix + Date.now().toString().slice(-(prefix === 'CMP-' ? 8 : 6)); }

  /* ---------- طلب باقة ---------- */
  function packageInfo(card) {
    const isRental = card.classList.contains('rental-package-card');
    const workerLink = card.querySelector('a[href*="worker="]');
    const worker = workerLink ? clean(decodeURIComponent((workerLink.getAttribute('href').match(/worker=([^&]*)/) || [])[1] || '')) : '';
    const name = clean(card.querySelector('h2')?.textContent) || (isRental ? 'تأجير' : 'استقدام');
    let price = '';
    if (isRental) {
      const options = [...card.querySelectorAll('.rental-price-option')]
        .map(o => {
          const label = clean(o.querySelector('span')?.textContent);
          const amount = clean(o.querySelector('strong')?.textContent);
          return [label, amount].filter(Boolean).join(' — ');
        })
        .filter(Boolean);
      price = options.join(' · ');
    } else {
      const amount = clean(card.querySelector('.recruitment-price strong')?.textContent);
      const unit = clean(card.querySelector('.recruitment-price span')?.textContent);
      price = amount ? amount + (unit ? ' ' + unit : ' ريال') : '';
    }
    return { isRental, name, price, worker };
  }

  function openPackage(card) {
    const info = packageInfo(card);
    const service = info.isRental ? 'التأجير' : 'الاستقدام';
    const title = info.worker ? 'اطلب العاملة ' + info.worker : (info.isRental ? 'اطلب باقة ' + info.name : 'اطلب باقة استقدام ' + info.name);
    open(`
      <button type="button" class="site-pop-close" data-pop-close aria-label="إغلاق">×</button>
      <span class="eyebrow"><i></i>${esc(service)}</span>
      <h2 id="sitePopTitle">${esc(title)}</h2>
      ${info.price ? `<p class="site-pop-summary" dir="auto">${esc(info.price)}</p>` : ''}
      <form data-pop-form data-kind="package" novalidate>
        <label class="form-label" for="sitePopName">الاسم</label>
        <input class="form-control" id="sitePopName" name="name" autocomplete="name" minlength="2" maxlength="100" required>
        <label class="form-label mt-3" for="sitePopPhone">رقم الجوال</label>
        <input class="form-control" id="sitePopPhone" name="mobile" type="tel" inputmode="tel" autocomplete="tel" minlength="8" maxlength="20" required>
        <p class="form-message" data-pop-message role="status" aria-live="polite"></p>
        <button class="btn btn-primary site-pop-submit" type="submit">إرسال الطلب <span aria-hidden="true">←</span></button>
        <p class="site-pop-note">يصل الطلب مباشرة إلى فريق الشركة، والدفع لا يتم إلا من خلال منصة مساند.</p>
      </form>`);

    const form = host.querySelector('[data-pop-form]');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form));
      const name = clean(values.name);
      const mobile = digits(values.mobile).trim();
      if (name.length < 2) { setMessage(form, 'اكتب الاسم كاملًا.', 'error'); return; }
      if (!validPhone(mobile)) { setMessage(form, 'رقم الجوال غير واضح. أرسله مع مفتاح الدولة إن أمكن.', 'error'); return; }
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      setMessage(form, 'جارٍ إرسال طلبك…', '');
      const id = requestId('RQ-');
      const notes = [info.worker ? 'طلب العاملة المتاحة فورًا: ' + info.worker : 'طلب باقة ' + info.name, info.price].filter(Boolean).join(' · ');
      try {
        if (!backend?.ready) throw new Error('backend_unavailable');
        const { error } = await backend.client.from('customer_requests').insert({
          id,
          customer_name: name,
          mobile,
          service,
          nationality: info.worker ? '' : info.name,
          profession: '',
          notes
        });
        if (error) throw error;
        finish('تم استلام طلبك', ['رقم المتابعة ' + id + '.', 'سيتواصل معك فريق الشركة لمتابعة الطلب.'], { href: 'track.html?no=' + encodeURIComponent(id), label: 'متابعة حالة الطلب' });
      } catch (error) {
        console.error('Package request failed', error);
        submit.disabled = false;
        setMessage(form, 'تعذر إرسال الطلب الآن. تحقق من الاتصال ثم حاول مرة أخرى، أو تواصل معنا على 920018912.', 'error');
      }
    });
  }

  /* ---------- شكوى ---------- */
  function openComplaint() {
    open(`
      <button type="button" class="site-pop-close" data-pop-close aria-label="إغلاق">×</button>
      <span class="eyebrow"><i></i>الشكاوى</span>
      <h2 id="sitePopTitle">تقديم شكوى</h2>
      <p class="site-pop-summary">اكتب اسمك وتفاصيل الشكوى ورقم جوالك، وتراجعها الإدارة وتتواصل معك.</p>
      <form data-pop-form data-kind="complaint" novalidate>
        <label class="form-label" for="sitePopComplaintName">الاسم</label>
        <input class="form-control" id="sitePopComplaintName" name="name" autocomplete="name" minlength="2" maxlength="100" required>
        <label class="form-label mt-3" for="sitePopComplaint">تفاصيل الشكوى</label>
        <textarea class="form-control" id="sitePopComplaint" name="text" rows="4" minlength="8" maxlength="1200" required></textarea>
        <label class="form-label mt-3" for="sitePopComplaintPhone">رقم الجوال</label>
        <input class="form-control" id="sitePopComplaintPhone" name="mobile" type="tel" inputmode="tel" autocomplete="tel" minlength="8" maxlength="20" required>
        <p class="form-message" data-pop-message role="status" aria-live="polite"></p>
        <button class="btn btn-primary site-pop-submit" type="submit">إرسال الشكوى <span aria-hidden="true">←</span></button>
        <p class="site-pop-note">تُسجل الشكوى برقم مرجعي، ويمكنك متابعة الطلبات من صفحة «متابعة الطلب».</p>
      </form>`);

    const form = host.querySelector('[data-pop-form]');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form));
      const name = clean(values.name);
      const text = clean(values.text);
      const mobile = digits(values.mobile).trim();
      if (name.length < 2) { setMessage(form, 'اكتب الاسم كاملًا.', 'error'); return; }
      if (text.length < 8) { setMessage(form, 'أضف تفاصيل أكثر قليلًا حتى نتمكن من تسجيل الشكوى.', 'error'); return; }
      if (!validPhone(mobile)) { setMessage(form, 'رقم الجوال غير واضح. أرسله مع مفتاح الدولة إن أمكن.', 'error'); return; }
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true;
      setMessage(form, 'جارٍ تسجيل الشكوى…', '');
      const id = requestId('CMP-');
      try {
        if (!backend?.ready) throw new Error('backend_unavailable');
        const { error } = await backend.client.from('customer_complaints').insert({
          id, phone: mobile, complaint_text: 'الاسم: ' + name + ' · ' + text, source: 'website'
        });
        if (error) throw error;
        finish('تم تسجيل شكواك', ['رقم الشكوى ' + id + '.', 'تراجعها الإدارة وتتواصل معك على جوالك.']);
      } catch (error) {
        console.error('Complaint submission failed', error);
        submit.disabled = false;
        setMessage(form, 'تعذر تسجيل الشكوى الآن. تحقق من الاتصال ثم حاول مرة أخرى، أو تواصل معنا على 920018912.', 'error');
      }
    });
  }

  /* ---------- التوصيل ---------- */
  document.addEventListener('click', event => {
    const complaint = event.target.closest('[data-complaint-open]');
    if (complaint) { event.preventDefault(); openComplaint(); return; }
    const card = event.target.closest('.rental-package-card, .recruitment-package-card');
    if (card) { event.preventDefault(); openPackage(card); }
  });
})();
