(() => {
  if (document.querySelector('.admin-page')) return;
  const UNIFIED = '920018912';
  const shell = document.createElement('section');
  shell.className = 'support-chat';
  shell.innerHTML = `<button class="support-chat-launch" type="button" aria-label="افتح مساعد خدمة العملاء" aria-expanded="false"><span aria-hidden="true">☏</span><span>كيف نساعدك؟</span></button><div class="support-chat-panel" role="dialog" aria-label="مساعد خدمة العملاء" hidden><header class="support-chat-head"><div class="support-chat-id"><span class="support-chat-logo"><img src="assets/images/etkaa-logo.png" alt="اتكاء البشرية"></span><span class="support-chat-title"><strong>كيف نساعدك؟</strong><small>مساعد اتكاء البشرية</small></span></div><button type="button" class="support-chat-close" aria-label="إغلاق المحادثة">×</button></header><div class="support-chat-messages" aria-live="polite"><div class="support-message assistant">أهلًا بك في اتكاء البشرية. اختر موضوعًا وسنساعدك مباشرة.</div></div><div class="support-chat-actions"><p class="support-chat-actions-title">اختر موضوعًا</p><button type="button" data-chat-choice="contact">أرقام خدمة العملاء</button><button type="button" data-chat-choice="inquiry">استفسار جديد</button><button type="button" data-chat-choice="followup">متابعة استفسار</button><button type="button" data-chat-choice="complaint">تقديم شكوى</button><button type="button" data-chat-choice="rental">أسعار التأجير</button><button type="button" data-chat-choice="recruitment">أسعار الاستقدام</button><button type="button" data-chat-choice="workers">العاملات المتاحات</button></div><button class="support-chat-menu" type="button" data-chat-menu hidden><span aria-hidden="true">↩</span> العودة للقائمة الرئيسية</button><form class="support-chat-form"><textarea rows="1" maxlength="1200" placeholder="اكتب استفسارك…" aria-label="اكتب رسالتك" required></textarea><button type="submit">إرسال</button></form><small class="support-chat-privacy">لتسجيل شكوى أو استفسار، سيُطلب وصف الموضوع ورقم هاتفك لمتابعته من الإدارة.</small></div>`;
  document.body.append(shell);

  const panel = shell.querySelector('.support-chat-panel');
  const launch = shell.querySelector('.support-chat-launch');
  const input = shell.querySelector('textarea');
  const messages = shell.querySelector('.support-chat-messages');
  const actions = shell.querySelector('.support-chat-actions');
  const menuButton = shell.querySelector('[data-chat-menu]');
  const backend = window.RakaezBackend;
  const form = shell.querySelector('.support-chat-form');

  let history = [];
  let step = '';
  let draftText = '';
  let draftName = '';
  let busy = false;

  function addMessage(text, who = 'assistant') {
    const node = document.createElement('div');
    node.className = `support-message ${who}`;
    node.textContent = text;
    messages.append(node);
    messages.scrollTop = messages.scrollHeight;
    return node;
  }

  function addCard(build) {
    const box = document.createElement('div');
    box.className = 'support-message assistant support-chat-card';
    build(box);
    messages.append(box);
    messages.scrollTop = messages.scrollHeight;
    return box;
  }

  function addLink(box, href, label) {
    const a = document.createElement('a');
    a.className = 'support-chat-link';
    a.href = href;
    a.textContent = label;
    box.append(a);
    return a;
  }

  function row(box, label, value) {
    const r = document.createElement('div');
    r.className = 'support-chat-row';
    const s = document.createElement('span');
    s.textContent = label;
    const b = document.createElement('b');
    b.textContent = value;
    if (/^[\d+]+$/.test(value)) b.setAttribute('dir', 'ltr');
    r.append(s, b);
    box.append(r);
    return r;
  }

  function resetFlow(placeholder = 'اكتب استفسارك…') {
    step = '';
    draftText = '';
    draftName = '';
    input.placeholder = placeholder;
  }

  // بعد اختيار موضوع تختفي القائمة، ويظهر زر العودة إليها.
  function enterFlow() {
    actions.hidden = true;
    menuButton.hidden = false;
    messages.scrollTop = messages.scrollHeight;
  }

  function backToMenu() {
    actions.hidden = false;
    menuButton.hidden = true;
    resetFlow();
    addMessage('اختر موضوعًا آخر من القائمة، أو اكتب سؤالك في الأسفل.');
    input.focus();
  }

  let brandCache = null;
  async function getBrand() {
    if (brandCache) return brandCache;
    try {
      const r = await fetch('/api/public/brand', { cache: 'no-store' });
      brandCache = r.ok ? await r.json() : {};
    } catch (e) { brandCache = {}; }
    return brandCache;
  }

  async function addContacts() {
    const b = await getBrand();
    const phone = String(b.phone || UNIFIED).trim();
    const whatsapp = String(b.whatsapp || UNIFIED).replace(/\D/g, '');
    addMessage('هذه أرقام خدمة العملاء. نستقبل اتصالك ورسائلك.');
    addCard(box => {
      row(box, 'الرقم الموحد', phone);
      const links = document.createElement('div');
      links.className = 'support-chat-row';
      const call = document.createElement('a');
      call.href = 'tel:' + phone.replace(/\s/g, '');
      call.textContent = 'اتصال';
      const wa = document.createElement('a');
      wa.href = 'https://wa.me/966' + whatsapp.replace(/^0+/, '');
      wa.target = '_blank';
      wa.rel = 'noopener';
      wa.textContent = 'واتساب';
      links.append(call, wa);
      box.append(links);
      if (b.email && String(b.email).trim()) {
        const em = document.createElement('small');
        em.textContent = 'البريد: ' + String(b.email).trim();
        box.append(em);
      }
    });
    addMessage('هل أساعدك في شيء آخر؟');
  }

  async function addPrices(kind) {
    addCard(box => {
      const title = document.createElement('b');
      title.textContent = kind === 'rental' ? 'باقات التأجير الحالية' : 'أسعار الاستقدام';
      box.append(title);
      if (kind === 'rental') {
        box.dataset.pending = 'rental';
        const note = document.createElement('small');
        note.textContent = 'جارٍ قراءة الأسعار من النظام…';
        box.append(note);
        fetch('/api/public/packages', { cache: 'no-store' })
          .then(r => (r.ok ? r.json() : []))
          .then(list => {
            note.remove();
            if (!Array.isArray(list) || !list.length) {
              const empty = document.createElement('small');
              empty.textContent = 'الأسعار تُحدَّث حاليًا — تواصل مع خدمة العملاء.';
              box.append(empty);
              return;
            }
            const ul = document.createElement('ul');
            ul.style.margin = '0';
            ul.style.paddingInlineStart = '18px';
            for (const p of list) {
              const li = document.createElement('li');
              li.textContent = p.name + ' — ' + p.price + ' ريال' + (p.days ? ' / ' + p.days + ' يوم' : '');
              ul.append(li);
            }
            box.append(ul);
            const src = document.createElement('small');
            src.textContent = 'الأسعار تُقرأ من النظام مباشرة وتتحدث مع كل تغيير.';
            box.append(src);
          })
          .catch(() => {
            note.textContent = 'تعذر قراءة الأسعار الآن — تواصل مع خدمة العملاء.';
          });
      } else {
        const note = document.createElement('small');
        note.textContent = 'أسعار الاستقدام تختلف حسب الجنسية والمهنة. اكتب التفاصيل أو تواصل مع خدمة العملاء لمعرفة السعر الحالي.';
        box.append(note);
      }
    });
  }

  function startComplaint() {
    draftText = '';
    step = 'complaint-details';
    addMessage('اكتب تفاصيل الشكوى باختصار، وبعدها أطلب اسمك ورقم جوالك لتسجيلها ومتابعتها.');
    input.placeholder = 'تفاصيل الشكوى…';
  }

  function startInquiry() {
    draftText = '';
    step = 'inquiry-details';
    addMessage('اكتب استفسارك باختصار، وبعدها أطلب اسمك ورقم جوالك، ونرجع لك.');
    input.placeholder = 'اكتب استفسارك…';
  }

  function startFollowup() {
    step = 'followup-number';
    addMessage('اكتب رقم الاستفسار أو الطلب، مثال: RQ-123456.');
    input.placeholder = 'رقم الاستفسار';
  }

  function digits(value) {
    return value.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  }

  function validPhone(raw) {
    const n = digits(raw).replace(/\D/g, '').length;
    return n >= 8 && n <= 15;
  }

  async function saveInquiry(rawPhone) {
    const phone = digits(rawPhone).trim();
    const id = `RQ-${Date.now().toString().slice(-6)}`;
    if (!backend?.ready) {
      addMessage('التسجيل غير متاح الآن. اكتب استفسارك من صفحة «اطلب خدمتك» أو تواصل مع خدمة العملاء.');
      resetFlow();
      return;
    }
    try {
      const { error } = await backend.client.from('customer_requests').insert({
        id,
        customer_name: draftName || 'استفسار من المحادثة',
        mobile: phone,
        service: 'الاستقدام',
        nationality: '',
        profession: '',
        notes: draftText
      });
      if (error) throw error;
      addMessage('تم تسجيل استفسارك.');
      addCard(box => {
        const t = document.createElement('b');
        t.textContent = 'رقم الاستفسار ' + id;
        const note = document.createElement('small');
        note.textContent = 'لم يتم تأجير أو استقدام أي عاملة بعد. فريقنا يراجع الاستفسار ويتواصل معك خلال يوم عمل.';
        box.append(t, note);
        addLink(box, 'track.html?no=' + encodeURIComponent(id), 'متابعة حالة الاستفسار');
      });
    } catch (error) {
      console.error('Inquiry submission failed', error);
      addMessage('تعذر تسجيل الاستفسار إلكترونيًا. استخدم صفحة «اطلب خدمتك» أو أرقام خدمة العملاء.');
    }
    resetFlow();
  }

  async function saveComplaint(rawPhone) {
    const phone = digits(rawPhone).trim();
    const id = `CMP-${Date.now().toString().slice(-8)}`;
    if (!backend?.ready) {
      addMessage('التسجيل غير متاح الآن. اتصل بخدمة العملاء من قائمة الأرقام.');
      resetFlow();
      return;
    }
    try {
      const { error } = await backend.client.from('customer_complaints').insert({
        id, phone, complaint_text: (draftName ? 'الاسم: ' + draftName + ' · ' : '') + draftText, source: 'chatbot'
      });
      if (error) throw error;
      addMessage('تم تسجيل شكواك.');
      addCard(box => {
        const t = document.createElement('b');
        t.textContent = 'رقم الشكوى ' + id;
        const note = document.createElement('small');
        note.textContent = 'تراجعها الإدارة وتتواصل معك على جوالك.';
        box.append(t, note);
      });
    } catch (error) {
      console.error('Complaint submission failed', error);
      addMessage('تعذر تسجيل الشكوى إلكترونيًا. استخدم أرقام خدمة العملاء في القائمة.');
    }
    resetFlow();
  }

  function showFollowup(rawNo) {
    const no = digits(rawNo).trim().toUpperCase();
    if (!/^[A-Z]{2}-?\d{3,}/.test(no)) {
      addMessage('الرقم غير واضح. مثال على الصيغة: RQ-123456.');
      return;
    }
    addMessage('سنفتح صفحة المتابعة برقم ' + no + '. أدخل رقم جوالك المسجل لعرض الحالة.');
    addCard(box => {
      const t = document.createElement('b');
      t.textContent = no;
      box.append(t);
      addLink(box, 'track.html?no=' + encodeURIComponent(no), 'فتح صفحة المتابعة');
    });
    resetFlow();
  }

  function showWorkers() {
    addMessage('بطاقات العاملات المتاحات تُحدَّث من النظام، ويمكنك تصفيتها حسب الجنسية والمهنة والخدمة.');
    addCard(box => {
      const t = document.createElement('b');
      t.textContent = 'العاملات المتاحات';
      box.append(t);
      addLink(box, 'workers.html', 'عرض العاملات المتاحات');
    });
    resetFlow();
  }

  function syncVisualViewport() {
    const viewport = window.visualViewport;
    if (!viewport) return;
    shell.style.setProperty('--chat-visual-height', `${viewport.height}px`);
    shell.style.setProperty('--chat-visual-top', `${viewport.offsetTop}px`);
  }
  syncVisualViewport();
  window.visualViewport?.addEventListener('resize', syncVisualViewport);
  window.visualViewport?.addEventListener('scroll', syncVisualViewport);
  window.addEventListener('orientationchange', () => setTimeout(syncVisualViewport, 120));

  function open() {
    panel.hidden = false;
    shell.classList.add('is-open');
    launch.setAttribute('aria-expanded', 'true');
    if (!window.matchMedia('(max-width: 767px)').matches) input.focus();
  }

  function localAnswer(text) {
    if (/استقدام/.test(text)) return 'أسعار الاستقدام تختلف حسب الجنسية والمهنة — تواصل مع خدمة العملاء من زر «أرقام خدمة العملاء».';
    if (/تأجير|إيجار|ايجار/.test(text)) return 'باقات التأجير الحالية تظهر من زر «أسعار التأجير» وتُقرأ من النظام مباشرة.';
    return 'نقدم خدمتي تأجير العمالة المنزلية والاستقدام. اختر أحد الأزرار لعرض المعلومات المتاحة.';
  }

  async function askModel(text) {
    const node = addMessage('لحظة، أجهز لك الإجابة…');
    history.push({ role: 'user', content: text });
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-10) })
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'chat unavailable');
      node.textContent = data.reply;
      history.push({ role: 'assistant', content: data.reply });
    } catch {
      node.textContent = localAnswer(text);
      history.push({ role: 'assistant', content: node.textContent });
    }
    messages.scrollTop = messages.scrollHeight;
  }

  async function send(text) {
    if (busy || !text.trim()) return;
    busy = true;
    addMessage(text, 'user');
    input.value = '';
    try {
      if (step === 'complaint-details') {
        draftText = text.trim();
        if (draftText.length < 8) { addMessage('أضف تفاصيل أكثر قليلًا حتى نتمكن من تسجيل الشكوى.'); return; }
        step = 'complaint-name';
        addMessage('شكرًا. اكتب اسمك ليظهر مع الشكوى، وبعده رقم جوالك.');
        input.placeholder = 'الاسم';
        return;
      }
      if (step === 'complaint-name') {
        draftName = text.trim();
        if (draftName.length < 2) { addMessage('اكتب الاسم كاملًا.'); return; }
        step = 'complaint-phone';
        addMessage('تمام. سيُرسل اسمك ووصف الشكوى ورقم جوالك إلى الإدارة. اكتب رقم الجوال الآن.');
        input.placeholder = 'رقم الجوال';
        return;
      }
      if (step === 'complaint-phone') {
        if (!validPhone(text)) { addMessage('رقم الهاتف غير واضح. أرسله مع مفتاح الدولة إن أمكن.'); return; }
        await saveComplaint(text);
        return;
      }
      if (step === 'inquiry-details') {
        draftText = text.trim();
        if (draftText.length < 6) { addMessage('أضف تفاصيل أكثر قليلًا حتى نسجل الاستفسار بشكل واضح.'); return; }
        step = 'inquiry-name';
        addMessage('تمام. اكتب اسمك ليصل مع الاستفسار لفريق الشركة.');
        input.placeholder = 'الاسم';
        return;
      }
      if (step === 'inquiry-name') {
        draftName = text.trim();
        if (draftName.length < 2) { addMessage('اكتب الاسم كاملًا.'); return; }
        step = 'inquiry-phone';
        addMessage('تمام. اكتب رقم جوالك لنرجع لك عليه.');
        input.placeholder = 'رقم الجوال';
        return;
      }
      if (step === 'inquiry-phone') {
        if (!validPhone(text)) { addMessage('رقم الجوال غير واضح. أرسله مع مفتاح الدولة إن أمكن.'); return; }
        await saveInquiry(text);
        return;
      }
      if (step === 'followup-number') { showFollowup(text); return; }
      if (/شكوى|اشتكي|بلاغ|complaint|complain/i.test(text)) { enterFlow(); startComplaint(); return; }
      if (/رقم|هاتف|اتصال|تواصل|جوال/.test(text)) { enterFlow(); await addContacts(); return; }
      if (/استقدام/.test(text)) { enterFlow(); await addPrices('recruitment'); return; }
      if (/تأجير|إيجار|ايجار/.test(text)) { enterFlow(); await addPrices('rental'); return; }
      await askModel(text);
    } finally {
      busy = false;
      input.focus();
    }
  }

  launch.addEventListener('click', open);
  shell.querySelector('.support-chat-close').addEventListener('click', () => {
    panel.hidden = true;
    shell.classList.remove('is-open');
    launch.setAttribute('aria-expanded', 'false');
    launch.focus();
  });
  menuButton.addEventListener('click', backToMenu);

  const labels = {
    contact: 'أرقام خدمة العملاء',
    inquiry: 'استفسار جديد',
    followup: 'متابعة استفسار',
    complaint: 'تقديم شكوى',
    rental: 'أسعار التأجير',
    recruitment: 'أسعار الاستقدام',
    workers: 'العاملات المتاحات'
  };

  shell.querySelectorAll('[data-chat-choice]').forEach(button => {
    button.addEventListener('click', async () => {
      open();
      const choice = button.dataset.chatChoice;
      addMessage(labels[choice] || '', 'user');
      enterFlow();
      resetFlow();
      if (choice === 'contact') { await addContacts(); return; }
      if (choice === 'complaint') { startComplaint(); return; }
      if (choice === 'inquiry') { startInquiry(); return; }
      if (choice === 'followup') { startFollowup(); return; }
      if (choice === 'workers') { showWorkers(); return; }
      await addPrices(choice);
    });
  });

  form.addEventListener('submit', e => { e.preventDefault(); send(input.value); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
  });
})();
