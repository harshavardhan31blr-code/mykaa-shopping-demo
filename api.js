/* Tiny Supabase REST client (PostgREST + RPC) so the site has no third-party script dependency. */
(function () {
  const C = window.MYKAA_CONFIG || {};
  const base = (C.supabaseUrl || '').replace(/\/$/, '') + '/rest/v1';
  const headers = { apikey: C.supabaseKey, Authorization: 'Bearer ' + C.supabaseKey, 'Content-Type': 'application/json' };
  async function req(method, path, body, extra) {
    const ctrl = new AbortController(); const tm = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(base + path, { method, headers: { ...headers, ...(extra || {}) }, body: body === undefined ? undefined : JSON.stringify(body), signal: ctrl.signal });
      const txt = await r.text(); const data = txt ? JSON.parse(txt) : null;
      if (!r.ok) throw new Error((data && (data.message || data.hint)) || ('HTTP ' + r.status));
      return data;
    } finally { clearTimeout(tm); }
  }
  const enc = encodeURIComponent;
  window.SerenityAPI = {
    enabled: !!(C.supabaseUrl && C.supabaseKey),
    select: (table, query) => req('GET', `/${table}?${query || 'select=*'}`),
    insert: (table, rows) => req('POST', `/${table}`, rows, { Prefer: 'return=representation' }),
    update: (table, filter, patch) => req('PATCH', `/${table}?${filter}`, patch, { Prefer: 'return=representation' }),
    remove: (table, filter) => req('DELETE', `/${table}?${filter}`),
    rpc: (fn, args) => req('POST', `/rpc/${fn}`, args || {}),
    enc
  };
})();
