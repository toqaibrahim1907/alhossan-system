/* Popup الاشتراك: يظهر مرة واحدة فقط في أول زيارة، وبعدها ما يظهرش تاني. */
(() => {
  const SEEN_KEY = 'etkaaSubscribeSeen';
  let seen = false;
  try { seen = localStorage.getItem(SEEN_KEY) === '1' } catch (_) { }
  if (seen) return;

  const modal = document.createElement('div');
  modal.id = 'subscribeModal';
  modal.className = 'modal fade subscribe-modal';
  modal.tabIndex = -1;
  modal.setAttribute('aria-labelledby', 'subscribeTitle');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="modal-dialog modal-dialog-centered subscribe-dialog">
      <div class="modal-content subscribe-card">
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="إغلاق"></button>
        <span class="subscribe-logo" aria-hidden="true"><img class="logo-dark" src="assets/images/etkaa-logo.png" alt=""><img class="logo-light" src="assets/images/etkaa-logo-light.png" alt=""><svg class="subscribe-logo-stroke" viewBox="0 0 120 4" preserveAspectRatio="none"><path d="M1.5 2.2h117"/></svg></span>
        <h2 id="subscribeTitle">اشترك معنا</h2>
        <p>اترك بياناتك ليوصلك كل جديدنا وعروضنا.</p>
        <form id="subscribeForm" novalidate>
          <label class="form-label" for="subscribeName">الاسم</label>
          <input class="form-control" id="subscribeName" name="name" autocomplete="name" minlength="2" maxlength="100" required>
          <label class="form-label" for="subscribeMobile">رقم الجوال</label>
          <input class="form-control" id="subscribeMobile" name="mobile" type="tel" inputmode="tel" autocomplete="tel" minlength="8" maxlength="20" required>
          <label class="form-label" for="subscribeEmail">البريد الإلكتروني <small>(اختياري)</small></label>
          <input class="form-control" id="subscribeEmail" name="email" type="email" autocomplete="email" maxlength="120">
          <p class="form-message" id="subscribeMessage" role="status" aria-live="polite"></p>
          <button class="btn btn-primary subscribe-submit" type="submit">اشترك <span aria-hidden="true">←</span></button>
        </form>
      </div>
    </div>`;
  document.body.append(modal);

  const form = modal.querySelector('#subscribeForm');
  const message = modal.querySelector('#subscribeMessage');

  function setMessage(text, kind) {
    message.textContent = text;
    message.className = 'form-message' + (kind ? ' show ' + kind : '');
  }

  function close() {
    if (window.bootstrap?.Modal) {
      const instance = bootstrap.Modal.getInstance(modal) || bootstrap.Modal.getOrCreateInstance(modal);
      instance.hide();
    }
  }

  const logo = modal.querySelector('.subscribe-logo');
  function drawLogo() { if (logo) logo.classList.add('is-drawing') }

  window.addEventListener('load', () => {
    window.setTimeout(() => {
      try { localStorage.setItem(SEEN_KEY, '1') } catch (_) { }
      if (window.bootstrap?.Modal) {
        const instance = bootstrap.Modal.getOrCreateInstance(modal);
        modal.addEventListener('shown.bs.modal', drawLogo, { once: true });
        window.setTimeout(drawLogo, 500);
        instance.show();
      } else {
        modal.classList.add('show');
        drawLogo();
      }
    }, 1200);
  }, { once: true });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    const name = String(values.name || '').trim();
    const mobile = String(values.mobile || '').replace(/[^\d+]/g, '').trim();
    const email = String(values.email || '').trim();
    if (name.length < 2) { setMessage('اكتب الاسم كاملًا.', 'error'); return }
    if (mobile.replace(/\D/g, '').length < 8) { setMessage('رقم الجوال غير واضح.', 'error'); return }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMessage('البريد الإلكتروني غير صحيح.', 'error'); return }

    const submit = form.querySelector('.subscribe-submit');
    submit.disabled = true;
    setMessage('جارٍ التسجيل…', '');

    const backend = window.RakaezBackend;
    const id = 'SUB-' + Date.now().toString().slice(-6);
    try {
      if (!backend?.ready) throw new Error('backend_unavailable');
      const { error } = await backend.client.from('subscribers').insert({ id, name, mobile, email });
      if (error) throw error;
      form.innerHTML = '<div class="subscribe-success is-drawing"><svg class="subscribe-check" viewBox="0 0 52 52" aria-hidden="true"><circle class="subscribe-check-ring" cx="26" cy="26" r="22.5"/><path class="subscribe-check-mark" d="M15.5 27.4l7.2 7.2 14-14.6"/></svg><p class="subscribe-done">تم الاشتراك</p></div>';
      window.setTimeout(close, 2400);
    } catch (error) {
      console.error('Subscribe failed', error);
      submit.disabled = false;
      setMessage('تعذر التسجيل الآن. جرّب بعد قليل.', 'error');
    }
  });
})();
