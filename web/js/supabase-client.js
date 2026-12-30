// طبقة الربط المحلية: نفس واجهة RakaezBackend التي تتوقعها صفحات الموقع ولوحة الإدارة،
// لكن كل القراءة والكتابة تتم عبر خادم نظام الحصان (تسجيل دخول النظام + قاعدة بياناته).
(() => {
  const enc = p => String(p).split('/').map(encodeURIComponent).join('/');
  let meCache = null;
  async function me() {
    if (meCache) return meCache;
    meCache = (async () => {
      try {
        const r = await fetch('/api/me', { headers: { Accept: 'application/json' } });
        if (!r.ok) return null;
        const j = await r.json();
        if (!j || !j.siteRole) return null;
        return { id: String(j.id), name: j.name, role: j.role, siteRole: j.siteRole };
      } catch { return null }
    })();
    return meCache;
  }
  async function dbCall(payload) {
    try {
      const r = await fetch('/api/site-db', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return { data: null, error: { message: j.error || ('http_' + r.status), code: j.code } };
      return { data: j.data ?? null, error: null };
    } catch (e) { return { data: null, error: { message: e.message || 'network_error' } } }
  }
  async function publicInsert(kind, body) {
    try {
      const r = await fetch('/api/public/' + kind, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return { data: null, error: { message: j.error || ('http_' + r.status) } };
      return { data: j.data ?? null, error: null };
    } catch (e) { return { data: null, error: { message: e.message || 'network_error' } } }
  }
  function qb(table) {
    const st = { table, op: null, cols: '*', filters: [], order: null, body: null, onConflict: null, want: null };
    const q = {
      select(cols) { if (!st.op) st.op = 'select'; if (cols) st.cols = cols; return q },
      insert(rows) { st.op = 'insert'; st.body = rows; return q },
      upsert(rows, opts) { st.op = 'upsert'; st.body = rows; st.onConflict = opts && opts.onConflict || null; return q },
      update(obj) { st.op = 'update'; st.body = obj; return q },
      delete() { st.op = 'delete'; return q },
      eq(col, val) { st.filters.push({ col, val }); return q },
      order(col, opts) { st.order = { col, ascending: !opts || opts.ascending !== false }; return q },
      single() { st.want = 'single'; return q },
      maybeSingle() { st.want = 'maybeSingle'; return q },
      then(res, rej) { return exec().then(res, rej) },
      catch(rej) { return exec().catch(rej) },
      finally(f) { return exec().finally(f) }
    };
    async function exec() {
      if (st.op === 'insert' && st.table === 'customer_requests') return publicInsert('requests', Array.isArray(st.body) ? st.body[0] : st.body);
      if (st.op === 'insert' && st.table === 'customer_complaints') return publicInsert('complaints', Array.isArray(st.body) ? st.body[0] : st.body);
      if (st.op === 'insert' && st.table === 'subscribers') return publicInsert('subscribers', Array.isArray(st.body) ? st.body[0] : st.body);
      return dbCall(st);
    }
    return q;
  }
  function storageBucket(bucket) {
    return {
      async upload(path, file, opts = {}) {
        try {
          const r = await fetch('/api/site-file/' + bucket + '/' + enc(path) + (opts.upsert ? '?upsert=1' : ''), {
            method: 'PUT', headers: { 'Content-Type': opts.contentType || (file && file.type) || 'application/octet-stream' }, body: file
          });
          if (!r.ok) { const j = await r.json().catch(() => ({})); return { data: null, error: { message: j.error || 'upload_failed' } } }
          return { data: { path }, error: null };
        } catch (e) { return { data: null, error: { message: e.message || 'upload_failed' } } }
      },
      async download(path) {
        try {
          const r = await fetch('/w-file/' + bucket + '/' + enc(path));
          if (!r.ok) return { data: null, error: { message: 'download_failed_' + r.status } };
          return { data: await r.blob(), error: null };
        } catch (e) { return { data: null, error: { message: e.message || 'download_failed' } } }
      },
      getPublicUrl(path) { return { data: { publicUrl: '/w-file/' + bucket + '/' + enc(path) } } },
      async createSignedUrl(path, secs) {
        const { data, error } = await dbCall({ table: '__sign', op: 'sign', body: { bucket, path, secs } });
        if (error) return { data: null, error };
        return { data: { signedUrl: data.signedUrl }, error: null };
      },
      async remove(paths) {
        const { error } = await dbCall({ table: '__file', op: 'delete', body: { bucket, paths } });
        return { data: null, error };
      }
    };
  }
  const client = {
    from: qb,
    storage: { from: storageBucket },
    auth: {
      async getSession() {
        const m = await me();
        return { data: { session: m ? { access_token: 'system', user: { id: m.id } } : null }, error: null };
      }
    }
  };
  async function requireRole(roles) {
    const m = await me();
    if (!m) { location.href = 'login.html'; return null }
    if (!roles.includes(m.siteRole)) { location.href = 'login.html?error=role'; return null }
    return { session: { access_token: 'system', user: { id: m.id } }, profile: { full_name: m.name, role: m.siteRole, active: true } };
  }
  async function signOut() { try { await fetch('/api/logout') } catch { } location.href = '/login' }
  async function createEmployee(body) {
    try {
      const r = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return { error: { message: j.error || 'create_failed' } };
      return { error: null, id: j.id };
    } catch (e) { return { error: { message: e.message || 'create_failed' } } }
  }
  window.RakaezBackend = { client, ready: true, requireRole, signOut, createEmployee };
})();
