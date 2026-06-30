// ============================================================
//  Lightweight Supabase REST client (no npm, no build step)
//  Uses the Supabase PostgREST + Storage APIs directly via fetch
// ============================================================

const SB = {
  // ── REST: Table operations ─────────────────────────────────
  async select(table, opts = {}) {
    let url = `${SUPABASE_URL}/rest/v1/${table}?`;
    if (opts.order)  url += `order=${opts.order}&`;
    if (opts.limit)  url += `limit=${opts.limit}&`;
    if (opts.filter) url += `${opts.filter}&`;
    if (opts.select) url += `select=${opts.select}&`;
    else             url += `select=*&`;
    const res = await fetch(url, { headers: this._headers() });
    if (!res.ok) throw await res.json();
    return res.json();
  },

  async insert(table, data) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: { ...this._headers(), 'Prefer': 'return=representation' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw await res.json();
    return res.json();
  },

  async update(table, match, data) {
    const [col, val] = Object.entries(match)[0];
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${col}=eq.${encodeURIComponent(val)}`, {
      method: 'PATCH',
      headers: { ...this._headers(), 'Prefer': 'return=representation' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw await res.json();
    return res.json();
  },

  async delete(table, match) {
    const [col, val] = Object.entries(match)[0];
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${col}=eq.${encodeURIComponent(val)}`, {
      method: 'DELETE',
      headers: this._headers()
    });
    if (!res.ok) throw await res.json();
    return true;
  },

  async deleteAll(table) {
    // delete where id > 0 (all rows)
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?id=gt.0`, {
      method: 'DELETE',
      headers: this._headers()
    });
    return res.ok;
  },

  // ── Settings helpers ───────────────────────────────────────
  async getSettings() {
    const rows = await this.select('settings');
    const map = {};
    rows.forEach(r => map[r.key] = r.value);
    return map;
  },

  async setSetting(key, value) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/settings?key=eq.${encodeURIComponent(key)}`,
      {
        method: 'PATCH',
        headers: { ...this._headers(), 'Prefer': 'return=representation' },
        body: JSON.stringify({ value })
      }
    );
    if (!res.ok) throw await res.json();
    return res.json();
  },

  // ── Storage: Upload image file ────────────────────────────
  async uploadImage(file, path) {
    const res = await fetch(
      `${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${path}`,
      {
        method: 'POST',
        headers: {
          'apikey':        SUPABASE_ANON,
          'Authorization': `Bearer ${SUPABASE_ANON}`,
          'Content-Type':  file.type,
          'x-upsert':      'true'
        },
        body: file
      }
    );
    if (!res.ok) { const e = await res.json(); throw e; }
    // Return public URL
    return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${path}`;
  },

  async deleteImage(path) {
    const res = await fetch(
      `${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${path}`,
      {
        method: 'DELETE',
        headers: {
          'apikey':        SUPABASE_ANON,
          'Authorization': `Bearer ${SUPABASE_ANON}`
        }
      }
    );
    return res.ok;
  },

  // ── Internal ──────────────────────────────────────────────
  _headers() {
    return {
      'apikey':        SUPABASE_ANON,
      'Authorization': `Bearer ${SUPABASE_ANON}`,
      'Content-Type':  'application/json'
    };
  }
};

// ── Shared toast ──────────────────────────────────────────────
function toast(msg, type = '') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = 'show' + (type ? ' ' + type : '');
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.className = ''; }, 3200);
}

// ── Shared date formatter ─────────────────────────────────────
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ── Config check ──────────────────────────────────────────────
function checkConfig() {
  if (!CONFIG_READY) {
    const msg = `
      ⚠️ Supabase not configured yet!

      Open js/config.js and replace:
        • SUPABASE_URL  → your project URL
        • SUPABASE_ANON → your anon/public key

      Get these from: Supabase Dashboard → Project Settings → API
    `;
    const el = document.querySelector('#configWarning');
    if (el) { el.textContent = msg; el.style.display = 'block'; }
    console.warn(msg);
    return false;
  }
  return true;
}
