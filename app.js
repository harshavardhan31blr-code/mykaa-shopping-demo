/* Mykaa: shop with certainty. Plain JS, no build step, works offline. */
(function () {
  const D = window.SS_DATA;
  const P = D.products;
  let byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const API = window.MykaaAPI; let ONLINE = false;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const TODAY = new Date(D.TODAY + 'T10:00:00');
  const fmtDate = (days, base) => { const d = new Date(base || TODAY); d.setDate(d.getDate() + days); return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const fmtIso = (iso) => new Date(iso + 'T10:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- design thinking lens (F15) ---------- */
  const LENS = {
    F1: ['My Fit & Beauty profile', 'Size chart does not answer "will it fit me" (assumption A3 failed)', 'Priya, Ananya', 'Brainstorm H1, co-creation change 3', 'I01, I69'],
    F2: ['Fit Confidence score', 'Size and fit is the top return reason; fashion returns run 20–25% [S6]', 'Priya', 'Concept A, co-creation change 1', 'I02–I06'],
    F3: ['Shade Match', 'A wrong shade usually cannot be returned [S6]', 'Ananya', 'Concept A', 'I12, I14'],
    F4: ['Reviews from people like me', 'Only 18% trust ratings; 58% say negatives are hidden [S10]', 'Priya, Ananya', 'Brainstorm H3, co-creation "what people kept"', 'I25–I29'],
    F5: ['Authenticity & freshness panel', '1 in 5 shoppers got a fake, worst in cosmetics [S4]', 'Ananya', 'Brainstorm H2', 'I17, I18, I19, I21, I22'],
    F6: ['All-in honest price', 'Drip pricing seen by 75%; 40% abandon over extra costs [S1, S3b]', 'Rakesh', 'Concept B', 'I32, I33, I35, I36'],
    F7: ['Honest checkout', '97% of platforms use dark patterns [S3b]; COD used as insurance (A8)', 'Rakesh', 'Concept B', 'I34, I37–I40'],
    F8: ['Delivery date promise', 'Shoppers need date certainty for planned buys (A12)', 'Priya', 'Value Proposition Canvas, job 4', 'I41'],
    F9: ['Order & Refund Tracker', 'Refund delay is 26% and customer care 43% of complaints [S9]', 'Rakesh', 'Concept C, SCAMPER "Adapt"', 'I45, I47, I48'],
    F10: ['Instant refund + Fit Guarantee', 'Frequent returners get penalised [S7]', 'Priya, Ananya', 'Six Thinking Hats (Green), SCAMPER "Reverse"', 'I46, I10, I68'],
    F11: ['One-tap human help', 'Chatbots fail to resolve issues (A6)', 'Rakesh', 'Brainstorm H6', 'I53, I54, I55'],
    F12: ['Shop the Look', '30% of shopping journeys start on social media [S12]', 'Priya', 'Concept D', 'I58'],
    F13: ['Simple Mode + Hindi', '65% of new shoppers are from Tier-2+ cities [S2]', 'Rakesh', 'Brainstorm H8, co-creation change 6', 'I63, I64'],
    F14: ['Notification control centre', 'Nagging is 17% of complaints [S3a]; A10 failed', 'All', 'Brainstorm H8', 'I67'],
    F16: ['Before / after compare', 'Makes the redesign visible in class', 'All', 'Visualization, storyboard', 'Tool 1 Visualization'],
    F17: ['Share cart for a second opinion', 'New shoppers hand the phone to family (empathy map 5)', 'Rakesh', 'Co-creation idea']
  };
  const dt = (f) => { const l = LENS[f]; return `<div class="dt"><span class="dt-id">${f}</span> <b>${l[0]}</b> · <b>Solves:</b> ${l[1]} · <b>Persona:</b> ${l[2]} · <b>Ideas:</b> ${l[4] || '–'} · <b>Funnel:</b> ${l[3]}</div>`; };

  /* ---------- Hindi labels (F13) ---------- */
  const HI = {
    Women: 'महिलाएँ', Men: 'पुरुष', Beauty: 'ब्यूटी', Footwear: 'जूते', Accessories: 'एक्सेसरीज़', Profile: 'प्रोफ़ाइल', Wishlist: 'विशलिस्ट', Bag: 'बैग',
    'Add to bag': 'बैग में डालें', 'Select size': 'साइज़ चुनें', 'Select shade': 'शेड चुनें', 'Place order': 'ऑर्डर करें', 'My orders': 'मेरे ऑर्डर',
    'Price details': 'कीमत की जानकारी', 'Total amount': 'कुल रकम', 'Delivery': 'डिलीवरी', 'Arrives by': 'पहुँचेगा', 'Call me back in 10 min': '10 मिनट में कॉल करें',
    'Return or exchange': 'वापसी या बदलाव', 'Where is my money?': 'मेरा पैसा कहाँ है?', 'Shop the Look': 'लुक खरीदें', 'Similar products': 'मिलते-जुलते प्रोडक्ट',
    'Ratings & reviews': 'रेटिंग और रिव्यू', 'Pay': 'भुगतान करें', 'Search': 'खोजें', 'Pay on delivery': 'डिलीवरी पर भुगतान', 'All-in price': 'पूरी कीमत, कोई छुपा शुल्क नहीं',
    'Shop by category': 'कैटेगरी से खरीदें', 'Picked for you': 'आपके लिए चुने गए', 'Refund credited': 'रिफ़ंड जमा हुआ', 'Track order': 'ऑर्डर ट्रैक करें'
  };
  const t = (s) => (G.lang === 'hi' && HI[s] ? `${HI[s]}` : s);

  /* ---------- state (per persona) ---------- */
  const KEY = 'mykaa-demo-v3';
  const freshUser = (k) => ({
    bag: k === 'priya' ? [{ id: 1006, size: 'M', qty: 1 }] : k === 'ananya' ? [{ id: 1059, size: 'One Size', qty: 1 }] : [],
    saved: [], wish: k === 'priya' ? [1004, 1032, 1036] : k === 'ananya' ? [1048, 1054] : [1022],
    compare: [], recent: [], tickets: {},
    orders: JSON.parse(JSON.stringify(D.orders[k] || [])),
    profile: D.users[k].profile ? { ...D.users[k].profile } : null,
    pin: D.users[k].pin,
    notify: { orders: true, priceDrop: false, offers: false }
  });
  const freshAll = () => ({ who: 'priya', lang: 'en', simple: false, users: { priya: freshUser('priya'), ananya: freshUser('ananya'), rakesh: freshUser('rakesh'), guest: freshUser('guest') } });
  let G;
  try { G = JSON.parse(localStorage.getItem(KEY)) || freshAll(); } catch (e) { G = freshAll(); }
  if (!G.users || !G.users.priya) G = freshAll();
  let U = D.users[G.who], S = G.users[G.who];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} badges(); scheduleSync(); };

  /* ---------- Supabase sync ---------- */
  let syncTimer = null, syncChain = Promise.resolve(), lastPushed = {};
  function scheduleSync() { if (!ONLINE) return; clearTimeout(syncTimer); syncTimer = setTimeout(() => { syncChain = syncChain.then(pushState).catch(syncErr); }, 250); }
  function flushSync() { if (!ONLINE) return Promise.resolve(); clearTimeout(syncTimer); syncChain = syncChain.then(pushState).catch(syncErr); return syncChain; }
  function syncErr(err) { console.warn('sync failed', err); toast('Could not save to the server: ' + err.message); }
  async function pushState() {
    const k = G.who, st = G.users[k]; if (!st) return;
    const cart = JSON.stringify([st.bag, st.saved]), wish = JSON.stringify(st.wish), per = JSON.stringify([st.profile, st.notify, st.pin]);
    const last = lastPushed[k] || {};
    if (last.cart !== cart) {
      await API.remove('cart_items', 'persona=eq.' + API.enc(k));
      const rows = st.bag.map((i) => ({ persona: k, product_id: i.id, size: i.size, qty: i.qty, saved_for_later: false })).concat(st.saved.map((i) => ({ persona: k, product_id: i.id, size: i.size, qty: i.qty, saved_for_later: true })));
      if (rows.length) await API.insert('cart_items', rows);
    }
    if (last.wish !== wish) {
      await API.remove('wishlist', 'persona=eq.' + API.enc(k));
      if (st.wish.length) await API.insert('wishlist', st.wish.map((id) => ({ persona: k, product_id: id })));
    }
    if (last.per !== per) await API.rpc('update_persona', { p_persona: k, p_profile: st.profile, p_notify: st.notify, p_pin: st.pin });
    lastPushed[k] = { cart, wish, per };
  }
  const mapRet = (r) => r && { dbId: r.id, type: r.type, step: r.step, reason: r.reason, to: r.to_size, instant: r.instant, guarantee: r.guarantee, amount: r.amount, times: r.times || [] };
  async function loadUser(k) {
    const [pers, cart, wish, orders] = await Promise.all([
      API.select('personas', 'select=key,pin,profile,notify,trusted,keep_rate,account_months&key=eq.' + API.enc(k)),
      API.select('cart_items', 'select=*&order=id&persona=eq.' + API.enc(k)),
      API.select('wishlist', 'select=product_id&order=created_at&persona=eq.' + API.enc(k)),
      API.select('orders', 'select=*,order_items(*,returns(*)),support_tickets(*)&order=created_at&persona=eq.' + API.enc(k))
    ]);
    const pr = pers[0] || {};
    const st = G.users[k] || freshUser(k);
    st.pin = pr.pin || st.pin; st.profile = pr.profile || null; st.notify = pr.notify || st.notify;
    st.bag = cart.filter((c) => !c.saved_for_later).map((c) => ({ id: c.product_id, size: c.size, qty: c.qty }));
    st.saved = cart.filter((c) => c.saved_for_later).map((c) => ({ id: c.product_id, size: c.size, qty: c.qty }));
    st.wish = wish.map((w) => w.product_id);
    st.tickets = {};
    st.orders = orders.map((o) => {
      const tk = (o.support_tickets || [])[0];
      if (tk) st.tickets[o.id] = { id: tk.id, agent: tk.agent, status: 'Calling ' + (D.users[k].phone || 'you') + ' by ' + new Date(tk.call_by).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) };
      return { id: o.id, date: o.created_on, stage: o.stage, total: o.total, pay: o.pay, items: (o.order_items || []).sort((a, b) => a.id - b.id).map((it) => ({ itemId: it.id, id: it.product_id, size: it.size, qty: it.qty, ret: mapRet((Array.isArray(it.returns) ? it.returns[0] : it.returns)) })) };
    });
    G.users[k] = st;
    if (G.who === k) S = st;
    lastPushed[k] = { cart: JSON.stringify([st.bag, st.saved]), wish: JSON.stringify(st.wish), per: JSON.stringify([st.profile, st.notify, st.pin]) };
  }
  const camel = (r) => ({ id: r.id, type: r.type, cat: r.cat, sub: r.sub, brand: r.brand, name: r.name, color: r.color, hex: r.hex, mrp: r.mrp, price: r.price, disc: r.disc, fees: r.fees, sizes: r.sizes, allSizes: r.all_sizes, sizeKind: r.size_kind, shades: r.shades, bias: r.bias, rating: +r.rating, ratingCount: r.rating_count, keepRate: r.keep_rate, returnDays: r.return_days, deliveryDays: r.delivery_days, codAvailable: r.cod_available, popularity: r.popularity, isNew: r.is_new, soldByBrand: r.sold_by_brand, batch: r.batch, mfg: r.mfg, expiry: r.expiry, priceHistory: r.price_history, images: r.images || [], imageCredit: r.image_credit, reviews: [] });
  async function loadCatalog() {
    let prods = await API.select('products', 'select=*&order=id');
    if (!prods.length) {
      // First run on a fresh database: load the demo catalogue from data.js (the server only accepts this once, into empty tables).
      await API.rpc('bootstrap_catalog', { payload: bootstrapPayload() });
      prods = await API.select('products', 'select=*&order=id');
    }
    const [revs, looks, coupons, personas] = await Promise.all([API.select('reviews', 'select=*&order=id'), API.select('looks', 'select=*&order=sort'), API.select('coupons', 'select=*'), API.select('personas', 'select=*')]);
    const list = prods.map(camel); const idx = Object.fromEntries(list.map((p) => [p.id, p]));
    revs.forEach((r) => { const p = idx[r.product_id]; if (p) p.reviews.push({ user: r.reviewer, city: r.city, stars: r.stars, text: r.body, verified: r.verified, withPhoto: r.with_photo, helpful: r.helpful, daysAgo: r.days_ago, kept: r.kept, height: r.height, body: r.body_shape, usual: r.usual_size, sizeBought: r.size_bought, sizeKept: r.size_kept, fit: r.fit, skinDepth: r.skin_depth, skinType: r.skin_type, shadeBought: r.shade_bought }); });
    P.length = 0; list.forEach((p) => P.push(p)); byId = idx;
    D.looks = looks.map((l) => ({ id: l.id, title: l.title, handle: l.handle, vibe: l.vibe, items: l.product_ids }));
    D.coupons = coupons.map((c) => ({ code: c.code, desc: c.description, min: c.min_amount, flat: c.flat, pct: c.pct, cap: c.cap, cat: c.cat }));
    personas.forEach((p) => { const u = D.users[p.key] || (D.users[p.key] = {}); Object.assign(u, { key: p.key, name: p.name, short: p.short, age: p.age, city: p.city, pin: p.pin, phone: p.phone, label: p.label, lens: p.lens, trusted: p.trusted, trust: { keepRate: p.keep_rate, accountYears: Math.round(p.account_months / 1.2) / 10, orders: p.orders_count }, prefersCod: p.prefers_cod, address: p.address }); });
  }
  function bootstrapPayload() { return window.MYKAA_SEED ? window.MYKAA_SEED() : null; }
  async function switchUser(k) {
    await flushSync();
    G.who = k; U = D.users[k]; S = G.users[k];
    if (ONLINE) { try { await loadUser(k); } catch (e) { syncErr(e); } }
    try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {}
    shell();
  }

  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('show'), 2600); }
  function modal(html) { $('#modal').innerHTML = html; $('#modalBack').classList.add('show'); }
  function closeModal() { $('#modalBack').classList.remove('show'); }
  $('#modalBack').addEventListener('click', (e) => { if (e.target.id === 'modalBack' || e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  function badges() {
    $('#bagCount').textContent = S.bag.reduce((s, i) => s + i.qty, 0) || '';
    $('#wishCount').textContent = S.wish.length || '';
    const tray = $('#compareTray');
    if (S.compare.length) {
      tray.innerHTML = `<span>${S.compare.length} to compare</span><button class="btn sm ghost" data-act="cmp-clear">Clear</button><a class="btn primary sm" href="#/compare">Compare now</a>`;
      tray.classList.add('show');
    } else tray.classList.remove('show');
  }

  /* ---------- fit, shade and trust logic ---------- */
  const WAIST = { XS: '28', S: '28', M: '30', L: '32', XL: '34', XXL: '36' };
  const isFitted = (p) => ['apparel', 'waist', 'shoe'].includes(p.sizeKind);
  function usualFor(p, pr) { return p.sizeKind === 'apparel' ? pr.usualSize : p.sizeKind === 'waist' ? WAIST[pr.usualSize] : pr.shoe; }
  // F2: start 70; +15 matches your usual size in similar brands; ±10 for the product's fit bias; +5 if ≥60% of similar-height reviewers kept it; clamp 40–97.
  function fitInfo(p) {
    const pr = S.profile; if (!pr || !isFitted(p)) return null;
    const list = p.allSizes, usual = usualFor(p, pr), ui = list.indexOf(usual);
    if (ui < 0) return null;
    const shift = p.bias === 'small' ? 1 : p.bias === 'large' ? -1 : 0;
    const target = clamp(ui + shift, 0, list.length - 1);
    let sim = p.reviews.filter((r) => r.height && Math.abs(r.height - pr.height) <= 7);
    const simLabel = sim.length >= 2 ? `people your height (${pr.height - 7}–${pr.height + 7} cm)` : 'reviewers';
    if (sim.length < 2) sim = p.reviews.filter((r) => r.height);
    const moved = (r) => list.indexOf(r.sizeKept) - list.indexOf(r.usual);
    const pctShift = sim.length ? Math.round((sim.filter((r) => moved(r) === shift).length / sim.length) * 100) : 0;
    const scores = list.map((s, i) => {
      let sc = 70;
      if (i === ui) sc += 15;
      if (shift && i === target) sc += 10;
      if (shift && i === ui) sc -= 10;
      if (i === target && pctShift >= 60) sc += 5;
      if (i === target && p.keepRate >= 90) sc += 1;
      sc -= Math.abs(i - target) * (i === ui ? 0 : 14);
      return { size: s, score: clamp(sc, 40, 97), inStock: p.sizes.includes(s) };
    });
    const best = [...scores].sort((a, b) => b.score - a.score)[0];
    const why = [
      `Your usual size is <b>${esc(usual)}</b> (${esc(pr.brandSizes)}).`,
      p.bias === 'true' ? `This style is true to size: <b>${pctShift}%</b> of ${simLabel} kept their usual size.` :
        `This style runs ${p.bias}: <b>${pctShift}%</b> of ${simLabel} kept one size ${p.bias === 'small' ? 'up' : 'down'}.`,
      `${p.keepRate}% of buyers kept this product.`
    ];
    if (!best.inStock) why.push(`${esc(best.size)} is sold out right now. We can tell you once when it is back.`);
    return { scores, best, why, bias: p.bias, pctShift };
  }
  function shadeInfo(p) {
    const pr = S.profile; if (!pr || !p.shades) return null;
    const lip = p.type === 'lipstick';
    const scores = p.shades.map((sh) => {
      const und = sh.und === pr.undertone ? 0 : sh.und === 'neutral' || pr.undertone === 'neutral' ? 6 : 14;
      const dist = (lip ? Math.abs(sh.depth - pr.skinDepth) * 0.45 : Math.abs(sh.depth - pr.skinDepth)) + und;
      return { size: sh.name, hex: sh.hex, score: clamp(Math.round(95 - dist * 0.9), 50, 95), inStock: p.sizes.includes(sh.name) };
    });
    const best = [...scores].filter((s) => s.inStock).sort((a, b) => b.score - a.score)[0] || scores[0];
    return { scores, best };
  }
  function recommend(p) { const f = fitInfo(p) || shadeInfo(p); return f ? f.best : null; }
  function peopleLikeMe(p, r) {
    const pr = S.profile; if (!pr) return false;
    if (r.height) return Math.abs(r.height - pr.height) <= 7 || r.body === pr.body;
    if (r.skinDepth != null) return Math.abs(r.skinDepth - pr.skinDepth) <= 15 || r.skinType === pr.skinType;
    return false;
  }
  function deliveryDays(p, pin) { const extra = /^56/.test(pin || '') ? 0 : /^(41|40|11)/.test(pin || '') ? 1 : 2; return p.deliveryDays + extra; }
  function bestCoupon(items, subtotal) {
    let best = null;
    D.coupons.forEach((c) => {
      const base = c.cat ? items.filter((i) => byId[i.id].cat === c.cat).reduce((s, i) => s + byId[i.id].price * i.qty, 0) : subtotal;
      if (base < c.min) return;
      const val = c.flat || Math.min(c.cap, Math.round(base * c.pct / 100));
      if (!best || val > best.val) best = { ...c, val };
    });
    return best;
  }
  function whyFor(p) {
    if (S.wish.some((id) => byId[id] && byId[id].sub === p.sub)) return `Because you wishlisted ${p.sub.toLowerCase()}`;
    if (S.recent.some((id) => byId[id] && byId[id].sub === p.sub)) return `Because you viewed ${p.sub.toLowerCase()}`;
    const f = fitInfo(p); if (f && f.best.score >= 88 && f.best.inStock) return `${f.best.size} fits you · ${f.best.score}%`;
    const s = shadeInfo(p); if (s && s.best.score >= 85) return `Shade match ${s.best.score}%`;
    return '';
  }

  /* ---------- product card ---------- */
  function card(p, opts = {}) {
    const wished = S.wish.includes(p.id), cmp = S.compare.includes(p.id);
    const f = fitInfo(p), sh = shadeInfo(p);
    const conf = f ? `<span class="conf ${f.best.score >= 85 ? 'hi' : f.best.score >= 70 ? 'mid' : 'lo'}">${p.sizeKind === 'waist' ? 'Waist ' : ''}${esc(f.best.size)} fits you · ${f.best.score}%</span>` :
      sh ? `<span class="conf ${sh.best.score >= 85 ? 'hi' : 'mid'}"><i class="dot" style="background:${sh.best.hex}"></i>${esc(sh.best.size.replace(/^\d+ /, ''))} · ${sh.best.score}% match</span>` : '';
    const why = opts.why ? whyFor(p) : '';
    return `<div class="card">
      <a href="#/p/${p.id}" class="img">${productArt(p)}<span class="rating">${p.rating} ★ | ${p.ratingCount > 999 ? (p.ratingCount / 1000).toFixed(1) + 'k' : p.ratingCount}</span></a>
      <button class="wish ${wished ? 'on' : ''}" data-act="wish" data-id="${p.id}" aria-label="Wishlist">${wished ? '♥' : '♡'}</button>
      <label class="cmp"><input type="checkbox" data-act="cmp" data-id="${p.id}" ${cmp ? 'checked' : ''}> Compare</label>
      <a href="#/p/${p.id}" class="body">
        <div class="brand">${esc(p.brand)}</div><div class="name">${esc(p.name)}</div>
        <div class="price"><b>${inr(p.price)}</b>${p.disc ? `<s>${inr(p.mrp)}</s><span class="off">(${p.disc}% OFF)</span>` : ''}</div>
        <div class="allin">${t('All-in price')}</div>
        ${conf ? `<div class="meta">${conf}</div>` : ''}
        ${why ? `<div class="why">✦ ${esc(why)}</div>` : ''}
      </a></div>`;
  }
  const grid = (items, opts) => `<div class="grid">${(G.simple ? items.slice(0, 8) : items).map((p) => card(p, opts)).join('')}</div>`;

  /* ---------- search ---------- */
  const SYN = { coord: ['coord', 'co-ord', 'coords', 'co-ords', 'set'], dress: ['dress', 'dresses', 'frock'], kurta: ['kurta', 'kurti', 'ethnic', 'anarkali', 'wedding'], top: ['top', 'tops', 'crop'], tshirt: ['tshirt', 't-shirt', 'tee', 'polo'], shirt: ['shirt', 'shirts', 'office'], jeans: ['jeans', 'denim'], sneaker: ['sneaker', 'sneakers', 'shoes', 'running'], heels: ['heels', 'sandals', 'flats'], bag: ['bag', 'tote', 'sling', 'handbag', 'gift'], watch: ['watch', 'watches', 'gift'], sunglasses: ['sunglasses', 'shades', 'goggles'], earrings: ['earrings', 'jhumka', 'jhumkas', 'jewellery', 'jewelry'], foundation: ['foundation', 'tint', 'base'], concealer: ['concealer'], lipstick: ['lipstick', 'lip', 'lips'], serum: ['serum', 'skincare', 'oily', 'acne', 'glow', 'niacinamide'], sunscreen: ['sunscreen', 'spf', 'sunblock', 'oily'], perfume: ['perfume', 'fragrance', 'attar', 'gift'], palette: ['eyeshadow', 'palette', 'eyes'] };
  function parseQuery(q) {
    const s = q.toLowerCase();
    const out = { types: [], colors: [], max: null, min: null, words: [] };
    const under = s.match(/(?:under|below|less than|<)\s*₹?\s*(\d{3,5})/); if (under) out.max = +under[1];
    const above = s.match(/(?:above|over|more than|>)\s*₹?\s*(\d{3,5})/); if (above) out.min = +above[1];
    Object.entries(SYN).forEach(([type, ws]) => { if (ws.some((w) => new RegExp('(^|\\W)' + w + '(\\W|$)').test(s))) out.types.push(type); });
    Object.keys(D.COLORS).forEach((c) => { if (new RegExp('\\b' + c.toLowerCase() + '\\b').test(s)) out.colors.push(c); });
    out.words = s.replace(/(under|below|above|over|less than|more than)\s*₹?\s*\d+/g, '').split(/\s+/).filter((w) => w.length > 2 && !['for', 'and', 'with', 'the', 'skin', 'wear'].includes(w));
    return out;
  }
  function searchProducts(q) {
    const pq = parseQuery(q);
    return P.filter((p) => {
      if (pq.max && p.price > pq.max) return false;
      if (pq.min && p.price < pq.min) return false;
      if (pq.colors.length && !pq.colors.includes(p.color)) return false;
      if (pq.types.length) return pq.types.includes(p.type);
      const hay = (p.brand + ' ' + p.name + ' ' + p.sub + ' ' + p.cat).toLowerCase();
      return pq.words.length ? pq.words.some((w) => hay.includes(w)) : true;
    });
  }
  const searchEl = $('#search'), sugEl = $('#suggest');
  searchEl.addEventListener('input', () => {
    const q = searchEl.value.trim();
    if (q.length < 2) { sugEl.classList.remove('show'); return; }
    const res = searchProducts(q), pq = parseQuery(q);
    const chips = []; if (pq.max) chips.push(`under ${inr(pq.max)}`); if (pq.colors.length) chips.push(pq.colors.join(', '));
    sugEl.innerHTML = `<a href="#/search/${encodeURIComponent(q)}"><span>See all results for “${esc(q)}”</span><small>${res.length} items${chips.length ? ' · ' + chips.join(' · ') : ''}</small></a>` +
      res.slice(0, 4).map((p) => `<a href="#/p/${p.id}"><span>${esc(p.brand)} · ${esc(p.name)}</span><small>${inr(p.price)}</small></a>`).join('');
    sugEl.classList.add('show');
  });
  searchEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && searchEl.value.trim()) { nav('search/' + searchEl.value.trim()); sugEl.classList.remove('show'); searchEl.blur(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.search-wrap') || e.target.closest('.suggest a')) sugEl.classList.remove('show'); });

  /* ---------- views ---------- */
  const app = $('#app');
  const V = {};

  V.home = () => {
    const recs = P.filter((p) => whyFor(p)).sort((a, b) => b.rating - a.rating).slice(0, 10);
    const tile = (id, name, pid) => `<a class="tile" href="#/c/${id}">${productArt(byId[pid])}<div>${t(name)}</div></a>`;
    const looks = D.looks.map((l) => `<a class="look" href="#/look/${l.id}"><div class="look-art">${l.items.slice(0, 3).map((i) => productArt(byId[i])).join('')}</div><b>${esc(l.title)}</b><small>${esc(l.handle)} · Reel</small></a>`).join('');
    return `
    <section class="hero">
      <div class="banner b1"><span class="eyebrow">Hi ${esc(U.short)}${U.label && G.who !== 'guest' ? ' · ' + esc(U.label) : ''}</span><h2>Shop with certainty</h2><p>Your size, your shade, the final price and a refund you can see. Before you pay.</p><a class="btn" href="#/c/women">Explore Women</a></div>
      <div class="banner b2"><span class="eyebrow">Saw it on a Reel?</span><h2>${t('Shop the Look')}</h2><p>Paste the link, get the look in your size.</p><a class="btn" href="#/look">Paste a Reel</a></div>
    </section>
    ${G.who === 'guest' ? `<div class="box onboard"><div><b>Set up your Fit & Beauty profile in 30 seconds</b><div class="muted">So every product shows the size and shade that will work on you.</div></div><button class="btn primary" data-act="onboard">Start</button></div>${dt('F1')}` : ''}
    <div class="sec-title">${t('Shop the Look')} <a href="#/look">Paste a Reel link</a></div>
    <div class="looks">${looks}</div>
    ${dt('F12')}
    <div class="sec-title">${t('Shop by category')}</div>
    <div class="tiles">${tile('women', 'Women', 1002)}${tile('men', 'Men', 1021)}${tile('beauty', 'Beauty', 1056)}${tile('footwear', 'Footwear', 1031)}${tile('accessories', 'Accessories', 1036)}</div>
    <div class="sec-title">${t('Picked for you')} <a href="#/c/all">View all</a></div>
    ${grid(recs.length ? recs : P.slice(0, 10), { why: true })}
    <div class="sec-title">Real price drops <a href="#/c/all?sort=disc">View all</a></div>
    <p class="muted" style="margin-top:-8px">Only items selling at their lowest price in 30 days. No countdown timers, no fake "only 2 left".</p>
    ${grid(P.filter((p) => p.price <= Math.min(...p.priceHistory) && p.disc >= 20).slice(0, 10))}`;
  };

  // listing
  let F = {};
  function resetFilters() { F = { sub: [], brand: [], color: [], price: null, rating: 0, disc: 0, mySize: false, fastDel: false, sort: 'rec' }; }
  resetFilters();
  let lastListKey = '';
  function listView(title, base, key, query) {
    if (key !== lastListKey) { resetFilters(); lastListKey = key; const sp = new URLSearchParams(cur.split('?')[1] || ''); if (sp.get('sort')) F.sort = sp.get('sort'); }
    const pq = query ? parseQuery(query) : null;
    const count = (field, val) => base.filter((p) => p[field] === val).length;
    const bands = [[0, 499], [500, 999], [1000, 1999], [2000, 3999], [4000, 99999]];
    let items = base.filter((p) => {
      if (F.sub.length && !F.sub.includes(p.sub)) return false;
      if (F.brand.length && !F.brand.includes(p.brand)) return false;
      if (F.color.length && !F.color.includes(p.color)) return false;
      if (F.price && (p.price < F.price[0] || p.price > F.price[1])) return false;
      if (F.rating && p.rating < F.rating) return false;
      if (F.disc && p.disc < F.disc) return false;
      if (F.fastDel && deliveryDays(p, S.pin) > 3) return false;
      if (F.mySize) { const r = recommend(p); if (r && !r.inStock) return false; }
      return true;
    });
    const fitSort = (p) => { const r = recommend(p); return r ? r.score : 60; };
    const sorters = { rec: (a, b) => (b.rating * 200 + b.popularity) - (a.rating * 200 + a.popularity), fit: (a, b) => fitSort(b) - fitSort(a), new: (a, b) => b.isNew - a.isNew, lo: (a, b) => a.price - b.price, hi: (a, b) => b.price - a.price, disc: (a, b) => b.disc - a.disc, rating: (a, b) => b.rating - a.rating };
    items.sort(sorters[F.sort] || sorters.rec);
    const subs = [...new Set(base.map((p) => p.sub))], brands = [...new Set(base.map((p) => p.brand))].sort(), colors = [...new Set(base.filter((p) => p.cat !== 'beauty').map((p) => p.color))];
    const cb = (g, v, label, n) => `<label><input type="checkbox" data-f="${g}" value="${esc(v)}" ${F[g].includes(v) ? 'checked' : ''}> ${label} <span class="cnt">(${n})</span></label>`;
    const applied = [];
    if (pq && pq.max) applied.push(`Under ${inr(pq.max)} (from your search)`);
    if (pq && pq.colors.length) applied.push(pq.colors.join(', ') + ' (from your search)');
    ['sub', 'brand', 'color'].forEach((g) => F[g].forEach((v) => applied.push(v)));
    if (F.mySize) applied.push('In my size or shade'); if (F.fastDel) applied.push('Arrives in 3 days');
    return `<div class="crumbs"><a href="#/">Home</a> / ${esc(title)}</div>
    <div class="listing">
      <aside class="filters" id="filters">
        <div class="row between"><b>FILTERS</b><button class="link" data-act="clear-f">Clear all</button></div>
        <h4>Shop with certainty</h4>
        <label><input type="checkbox" data-t="mySize" ${F.mySize ? 'checked' : ''}> Only my size / shade in stock</label>
        <label><input type="checkbox" data-t="fastDel" ${F.fastDel ? 'checked' : ''}> Arrives in 3 days to ${esc(S.pin)}</label>
        <h4>Category</h4>${subs.map((s) => cb('sub', s, s, count('sub', s))).join('')}
        <h4>Brand</h4>${brands.map((s) => cb('brand', s, s, count('brand', s))).join('')}
        <h4>Price</h4>${bands.map(([a, b]) => `<label><input type="radio" name="price" data-price="${a}-${b}" ${F.price && F.price[0] === a ? 'checked' : ''}> ${b > 9999 ? inr(a) + '+' : inr(a) + ' to ' + inr(b)}</label>`).join('')}
        ${colors.length ? `<h4>Colour</h4>${colors.map((c) => cb('color', c, `<span class="swatch" style="background:${D.COLORS[c]}"></span>${c}`, count('color', c))).join('')}` : ''}
        <h4>Customer rating</h4>${[4.5, 4, 3.5].map((r) => `<label><input type="radio" name="rating" data-rating="${r}" ${F.rating === r ? 'checked' : ''}> ${r} ★ & above</label>`).join('')}
        <h4>Discount</h4>${[20, 40].map((d) => `<label><input type="radio" name="disc" data-disc="${d}" ${F.disc === d ? 'checked' : ''}> ${d}% and above</label>`).join('')}
      </aside>
      <section>
        <div class="list-head"><h1>${esc(title)} <small>· ${items.length} items</small></h1>
          <div class="row"><button class="btn sm mobile-only" data-act="toggle-f">Filters</button>
          <select class="sortsel" id="sort" aria-label="Sort">${[['rec', 'Recommended'], ['fit', 'Best fit for me'], ['new', "What's new"], ['rating', 'Customer rating'], ['disc', 'Better discount'], ['lo', 'Price: low to high'], ['hi', 'Price: high to low']].map(([v, l]) => `<option value="${v}" ${F.sort === v ? 'selected' : ''}>Sort by: ${l}</option>`).join('')}</select></div></div>
        ${applied.length ? `<div class="applied">${applied.map((a) => `<span class="chip on">${esc(a)}</span>`).join('')}</div>` : ''}
        ${items.length ? grid(items) : `<div class="empty"><h3>No exact matches</h3><p>Try removing a filter. Your size or budget may be too narrow here.</p><button class="btn" data-act="clear-f">Clear filters</button></div>`}
      </section></div>`;
  }
  V.cat = (id) => { if (id === 'all') return listView('All products', P, 'all'); const c = D.CATS.find((x) => x.id === id); return c ? listView(t(c.name), P.filter((p) => p.cat === id), 'c-' + id) : notFound(); };
  V.search = (q) => listView(`Results for “${q}”`, searchProducts(q), 's-' + q, q);

  function ratingBars(p) {
    const counts = [0, 0, 0, 0, 0];
    p.reviews.forEach((r) => counts[r.stars - 1]++);
    const n = p.reviews.length;
    return [5, 4, 3, 2, 1].map((s) => { const pct = Math.round((counts[s - 1] / n) * 100); return `<div class="rbar"><span>${s} ★</span><i><b style="width:${pct}%;background:${s >= 4 ? 'var(--green)' : s === 3 ? 'var(--amber)' : '#f16565'}"></b></i><span>${pct}%</span></div>`; }).join('');
  }

  V.product = (id) => {
    const p = byId[id]; if (!p) return notFound();
    S.recent = [p.id, ...S.recent.filter((x) => x !== p.id)].slice(0, 8); save();
    const f = fitInfo(p), sh = shadeInfo(p);
    const days = deliveryDays(p, S.pin);
    const minH = Math.min(...p.priceHistory), maxH = Math.max(...p.priceHistory);
    const similar = P.filter((x) => x.sub === p.sub && x.id !== p.id).slice(0, 5);
    const cat = D.CATS.find((c) => c.id === p.cat);
    const verified = p.reviews.filter((r) => r.verified).length;
    const keptPct = p.keepRate;
    const monthsLeft = p.expiry ? Math.round((new Date(p.expiry) - TODAY) / (30.4 * 864e5)) : 0;
    let sizeBlock = '';
    if (p.allSizes.length > 1) {
      const scored = f ? f.scores : sh ? sh.scores : p.allSizes.map((s) => ({ size: s, inStock: p.sizes.includes(s) }));
      const best = f ? f.best : sh ? sh.best : null;
      const isShade = p.sizeKind === 'shade';
      sizeBlock = `
        <div class="row between"><b>${isShade ? t('Select shade') : t('Select size')}</b>${isShade ? '' : '<button class="link" data-act="sizechart">Size chart ›</button>'}</div>
        <div class="sizes ${isShade ? 'shades' : ''}">${scored.map((s) => {
          const sw = isShade ? p.shades.find((x) => x.name === s.size) : null;
          return `<button class="size ${best && best.size === s.size ? 'rec' : ''}" data-act="size" data-size="${esc(s.size)}" ${s.inStock ? '' : 'disabled title="Out of stock"'}>${sw ? `<i class="sw" style="background:${sw.hex}"></i>` : ''}<span>${esc(isShade ? s.size.replace(/^\d+ /, '') : s.size)}</span>${s.score ? `<small>${s.score}%</small>` : ''}</button>`;
        }).join('')}</div>
        ${f ? `<div class="box confbox"><div class="row between"><h4>✓ ${esc(f.best.size)} fits you · ${f.best.score}%</h4><span class="tag ${f.bias === 'true' ? 'green' : 'amber'}">${f.bias === 'true' ? 'True to size' : 'Runs ' + f.bias}</span></div>
          <div class="muted">${f.bias === 'true' ? `${f.pctShift}% of people your height kept their usual size.` : `Runs ${f.bias}: ${f.pctShift}% of people your height chose one size ${f.bias === 'small' ? 'up' : 'down'}.`}</div>
          <details><summary>Why this size?</summary><ul>${f.why.map((w) => `<li>${w}</li>`).join('')}</ul><div class="muted">Score starts at 70, +15 for your usual size, ±10 for how this style runs, +5 when most people like you kept it. <a href="#/profile">Edit my profile</a></div></details>
          ${U.trusted ? '<div class="fitg">🛡️ <b>Fit Guarantee:</b> buy the recommended size and if it does not fit, the exchange is free and instant.</div>' : ''}</div>${dt('F2')}` : ''}
        ${sh ? `<div class="box confbox"><h4><i class="sw big" style="background:${sh.best.hex}"></i> Shade match ${sh.best.score}%: ${esc(sh.best.size)}</h4><div class="muted">Matched to your skin (depth ${S.profile.skinDepth}/100, ${esc(S.profile.undertone)} undertone, ${esc(S.profile.skinType.toLowerCase())} skin). <a href="#/profile">Edit</a></div></div>${dt('F3')}` : ''}
        ${!S.profile && (isFitted(p) || p.shades) ? `<div class="box onboard"><div><b>Which ${isShade ? 'shade' : 'size'} will work for you?</b><div class="muted">Answer 5 quick questions and we will show a match score on every product.</div></div><button class="btn primary sm" data-act="onboard">Set up in 30 sec</button></div>${dt('F1')}` : ''}`;
    }
    return `<div class="crumbs"><a href="#/">Home</a> / <a href="#/c/${p.cat}">${t(cat.name)}</a> / ${esc(p.sub)} / <b>${esc(p.brand)}</b></div>
    <div class="pdp">
      <div class="gallery">${[0, 1, 2, 0].map((v, i) => productArt(p, i === 3 ? 1 : v)).join('')}</div>
      <div>
        <h1>${esc(p.brand)}</h1><div class="sub">${esc(p.name)}</div>
        <a href="#reviews" class="rating-pill" data-act="jump-reviews">${p.rating} ★ <span class="muted">| ${p.ratingCount.toLocaleString('en-IN')} ratings · ${keptPct}% kept it</span></a>
        <hr class="hr">
        <div class="price"><b>${inr(p.price)}</b>${p.disc ? `<s>MRP ${inr(p.mrp)}</s><span class="off">(${p.disc}% OFF)</span>` : ''}</div>
        <div class="inclusive">✓ ${t('All-in price')}. This is exactly what you pay. <button class="link" data-act="breakdown">Price breakdown</button></div>
        <div id="breakdown" class="breakdown" hidden><div class="r"><span>Item price (incl. GST)</span><span>${inr(p.fees.item)}</span></div><div class="r"><span>Delivery</span><span>${p.fees.delivery ? inr(p.fees.delivery) + ' (included)' : 'Free'}</span></div><div class="r"><span>Platform / packaging / convenience fee</span><span>₹0</span></div><div class="r tot"><span>You pay</span><span>${inr(p.price)}</span></div></div>
        <div class="muted small">${p.price <= minH ? '<b class="save">Lowest price in 30 days</b>' : `30-day low was ${inr(minH)}`} <span class="spark">${p.priceHistory.map((v) => `<i style="height:${25 + ((v - minH) / Math.max(1, maxH - minH)) * 75}%"></i>`).join('')}</span></div>
        ${dt('F6')}
        ${sizeBlock}
        <div class="cta-row"><button class="btn primary" data-act="add" data-id="${p.id}">👜 ${t('Add to bag')}</button><button class="btn" data-act="wish" data-id="${p.id}">${S.wish.includes(p.id) ? '♥ Wishlisted' : '♡ ' + t('Wishlist')}</button></div>
        <div class="box"><h4>${t('Delivery')}</h4>
          <div class="row pin"><input id="pin" value="${esc(S.pin)}" maxlength="6" inputmode="numeric" aria-label="Pincode"><button class="btn sm" data-act="pin">Check</button></div>
          <div class="promise">📦 ${t('Arrives by')} <b>${fmtDate(days)}</b> · <span class="tag green">guaranteed</span></div>
          <ul class="small">
            <li>${p.returnDays ? `${p.returnDays}-day free pickup return or exchange. ${U.trusted ? '<b>Instant refund at pickup</b> (you are a Trusted Shopper).' : 'Refund within 48 hours of pickup.'}` : 'Not returnable once opened (hygiene). Damaged, expired or wrong items are replaced free.'}</li>
            <li>${p.codAvailable ? t('Pay on delivery') + ' available, no extra fee' : 'Prepaid only for this item'}</li>
          </ul>${dt('F8')}</div>
        <div class="box auth"><h4>🔒 Genuine & fresh</h4>
          <div class="authgrid"><div><small>Source</small><b>${p.soldByBrand ? 'Sourced directly from ' + esc(p.brand) : 'Authorised distributor, invoice verified'}</b></div>
          ${p.batch ? `<div><small>Batch no.</small><b>${p.batch}</b></div><div><small>Manufactured</small><b>${fmtIso(p.mfg)}</b></div><div><small>Expires</small><b>${fmtIso(p.expiry)}</b></div>` : '<div><small>Seller</small><b>Mykaa Retail (fulfilled by us)</b></div><div><small>Quality check</small><b>Checked before dispatch</b></div>'}</div>
          ${p.batch ? `<div class="muted small">${monthsLeft} months of shelf life left. We never ship beauty with less than 12 months.</div>` : ''}</div>
        ${p.cat === 'beauty' ? dt('F5') : ''}
      </div>
    </div>
    <section class="reviews" id="reviews">
      <div class="sec-title">${t('Ratings & reviews')}</div>
      <div class="revtop"><div class="big">${p.rating} ★<small>${p.ratingCount.toLocaleString('en-IN')} ratings</small></div><div class="bars">${ratingBars(p)}</div><div class="kept"><b>${keptPct}%</b><small>of buyers kept it</small><b>${verified}/${p.reviews.length}</b><small>reviews from verified buyers</small></div></div>
      <div class="row" id="revFilters">${['All', 'People like me', 'Verified only', 'With photos', 'Critical (1–3★)'].map((x, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-act="revf" data-v="${x}">${x === 'People like me' ? '👥 ' : ''}${x}</button>`).join('')}</div>
      ${dt('F4')}
      <div id="revList">${reviewsHtml(p, 'All')}</div>
    </section>
    <div class="sec-title">${t('Similar products')}</div>${grid(similar)}`;
  };
  function reviewsHtml(p, filt) {
    let r = [...p.reviews].sort((a, b) => b.helpful - a.helpful);
    if (filt === 'Verified only') r = r.filter((x) => x.verified);
    else if (filt === 'With photos') r = r.filter((x) => x.withPhoto);
    else if (filt === 'Critical (1–3★)') r = r.filter((x) => x.stars <= 3);
    else if (filt === 'People like me') { if (!S.profile) return '<div class="empty">Set up your profile to see reviews from people like you. <button class="btn sm primary" data-act="onboard">Set up</button></div>'; r = r.filter((x) => peopleLikeMe(p, x)); }
    if (!r.length) return '<div class="empty">No reviews match this filter yet.</div>';
    return (filt === 'People like me' ? `<div class="muted small" style="margin-top:8px">Showing ${r.length} reviews from shoppers ${p.cat === 'beauty' ? 'with a skin tone or type like yours' : `within 7 cm of your height (${S.profile.height} cm) or with a ${S.profile.body.toLowerCase()} body shape`}.</div>` : '') +
      r.map((x) => `<div class="rv"><div class="row"><span class="stars ${x.stars <= 2 ? 'low' : x.stars === 3 ? 'mid' : ''}">${x.stars} ★</span>${x.verified ? '<span class="tag green">✓ Verified buyer</span>' : '<span class="tag">Not verified</span>'}${x.height ? `<span class="tag">${x.height} cm · ${x.body} · usually ${esc(x.usual)} · kept ${esc(x.sizeKept)}</span>` : ''}${x.skinDepth != null ? `<span class="tag">${x.skinType} skin${x.shadeBought ? ' · bought ' + esc(x.shadeBought) : ''}</span>` : ''}${x.kept ? '<span class="tag green">Kept it</span>' : '<span class="tag pink">Returned</span>'}</div>
      <p>${esc(x.text)}</p>${x.withPhoto ? `<div class="rvphoto">${productArt(p, 1)}</div>` : ''}<small class="muted">${esc(x.user)}, ${esc(x.city)} · ${x.daysAgo} days ago · 👍 ${x.helpful} found helpful</small></div>`).join('');
  }

  function bagTotals(items, extras = 0) {
    const mrp = items.reduce((s, i) => s + byId[i.id].mrp * i.qty, 0);
    const sub = items.reduce((s, i) => s + byId[i.id].price * i.qty, 0);
    const coupon = bestCoupon(items, sub);
    const total = sub - (coupon ? coupon.val : 0) + extras;
    return { mrp, sub, coupon, extras, total, saved: mrp - sub + (coupon ? coupon.val : 0) };
  }
  function summaryBox(t0, cta, note) {
    return `<div class="summary-box"><b>${t('Price details').toUpperCase()} (${S.bag.reduce((s, i) => s + i.qty, 0)} items)</b>
      ${t0.coupon ? `<div class="coupon">🎟️ <b>${t0.coupon.code}</b> applied for you: ${esc(t0.coupon.desc)}. <span class="save">−${inr(t0.coupon.val)}</span><br><small class="muted">We always pick the best coupon. No code hunting.</small></div>` : ''}
      <div class="r"><span>Total MRP</span><span>${inr(t0.mrp)}</span></div>
      <div class="r"><span>Discount on MRP</span><span class="save">−${inr(t0.mrp - t0.sub)}</span></div>
      ${t0.coupon ? `<div class="r"><span>Coupon ${t0.coupon.code}</span><span class="save">−${inr(t0.coupon.val)}</span></div>` : ''}
      <div class="r"><span>Delivery</span><span class="save">Included</span></div>
      <div class="r"><span>Platform / packaging / COD fee</span><span class="save">₹0</span></div>
      ${t0.extras ? `<div class="r"><span>Gift wrap (you added)</span><span>${inr(t0.extras)}</span></div>` : ''}
      <div class="r tot"><span>${t('Total amount')}</span><span>${inr(t0.total)}</span></div>
      <div class="save small">You save ${inr(t0.saved)} on this order</div>
      ${note || ''}${cta}
      <button class="pledge" data-act="pledge">🛡️ No dark patterns pledge</button></div>`;
  }

  V.bag = () => {
    if (!S.bag.length) return `<div class="empty"><h3>Your bag is empty</h3><p>Items you add will show up here.</p><a class="btn primary" href="#/wishlist">Add from wishlist</a></div>${savedHtml()}`;
    const t0 = bagTotals(S.bag);
    return `<div class="steps"><span class="on">BAG</span> ─── <span>CHECKOUT</span></div>
    <div class="two"><div>
      <div class="box row between top0"><span>Deliver to: <b>${esc(U.short)}, ${esc(S.pin)}</b></span><button class="btn sm" data-act="share-cart">👪 Ask family for a second opinion</button></div>
      ${dt('F17')}
      ${S.bag.map((it, idx) => { const p = byId[it.id]; const r = recommend(p); return `<div class="line"><a href="#/p/${p.id}">${productArt(p)}</a><div>
        <b>${esc(p.brand)}</b><div class="muted">${esc(p.name)}</div>
        <div class="ctl">${p.allSizes.length > 1 ? `<select data-act="bag-size" data-i="${idx}" aria-label="Size">${p.sizes.map((s) => `<option ${s === it.size ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}
          <select data-act="bag-qty" data-i="${idx}" aria-label="Quantity">${[1, 2, 3, 4, 5].map((q) => `<option ${q === it.qty ? 'selected' : ''}>${q}</option>`).join('')}</select></div>
        ${r ? (r.size === it.size ? `<div class="tag green mt6">✓ ${p.shades ? 'Shade match' : 'Fits you'} ${r.score}%${U.trusted && !p.shades ? ' · Fit Guarantee' : ''}</div>` : `<div class="tag amber mt6">Heads up: ${esc(r.size)} suits you better (${r.score}%)</div>`) : ''}
        <div class="price"><b>${inr(p.price * it.qty)}</b>${p.disc ? `<s>${inr(p.mrp * it.qty)}</s><span class="off">${p.disc}% OFF</span>` : ''}</div>
        <div class="small">📦 ${t('Arrives by')} <b>${fmtDate(deliveryDays(p, S.pin))}</b> · ${p.returnDays ? `${p.returnDays}-day returns` : 'Non-returnable'}</div>
        <div class="ctl"><button class="btn sm" data-act="bag-later" data-i="${idx}">Save for later</button><button class="btn sm" data-act="bag-wish" data-i="${idx}">Move to wishlist</button><button class="btn sm" data-act="bag-rm" data-i="${idx}">Remove</button></div>
      </div></div>`; }).join('')}
      ${savedHtml()}
    </div>${summaryBox(t0, `<a class="btn primary block" href="#/checkout">${t('Place order')}</a>`, '<div class="muted small">This total will not change at payment.</div>')}${dt('F6')}</div>`;
  };
  function savedHtml() {
    if (!S.saved.length) return '';
    return `<div class="sec-title">Saved for later (${S.saved.length})</div>` + S.saved.map((it, idx) => { const p = byId[it.id]; return `<div class="line"><a href="#/p/${p.id}">${productArt(p)}</a><div><b>${esc(p.brand)}</b><div class="muted">${esc(p.name)} · ${esc(it.size)}</div><div class="price"><b>${inr(p.price)}</b></div><div class="ctl"><button class="btn sm primary" data-act="saved-bag" data-i="${idx}">Move to bag</button><button class="btn sm" data-act="saved-rm" data-i="${idx}">Remove</button></div></div></div>`; }).join('');
  }

  let pay = null, giftWrap = false;
  V.checkout = () => {
    if (!S.bag.length) { setTimeout(() => nav('bag')); return ''; }
    if (!pay) pay = U.prefersCod ? 'cod' : 'upi';
    const t0 = bagTotals(S.bag, giftWrap ? 30 : 0);
    const latest = Math.max(...S.bag.map((i) => deliveryDays(byId[i.id], S.pin)));
    const allCod = S.bag.every((i) => byId[i.id].codAvailable);
    if (pay === 'cod' && !allCod) pay = 'upi';
    const guest = G.who === 'guest';
    return `<div class="steps"><span class="on">BAG</span> ─── <span class="on">CHECKOUT</span></div>
    <div class="two"><div>
      ${guest ? `<div class="box top0"><h4>Checkout as guest. No account, no OTP wall.</h4><div class="form"><label>Full name<input id="g-name" placeholder="e.g. Meena Joshi"></label><label>Mobile<input id="g-phone" inputmode="numeric" placeholder="10-digit number"></label><label>Address<input id="g-addr" placeholder="House, street, area"></label><label>Pincode<input id="g-pin" value="${esc(S.pin)}" inputmode="numeric"></label></div></div>` :
      `<h3 class="top0">Delivery address</h3><label class="addr on"><input type="radio" checked><div><b>${esc(U.name)}</b> <span class="tag">${U.address.label}</span><div>${esc(U.address.line)}, ${esc(U.address.city)} - ${esc(S.pin)}</div><small class="muted">Mobile: ${U.phone}</small></div></label>`}
      <div class="box promise">📦 Everything ${t('Arrives by').toLowerCase()} <b>${fmtDate(latest)}</b>, guaranteed. One package.</div>
      <h3>Optional extras</h3>
      <label class="optin"><input type="checkbox" id="giftwrap" data-act="giftwrap" ${giftWrap ? 'checked' : ''}> Gift wrap with a handwritten note (+₹30) <span class="muted small">Nothing here is pre-ticked.</span></label>
      <h3>Payment</h3>
      <div class="pay">${[['upi', 'UPI (GPay, PhonePe, Paytm)', 'Refund protected: returns go straight back to your UPI.'], ['card', 'Credit / Debit card', 'Refund protected. Saved card •••• 4821'], ['cod', t('Pay on delivery'), allCod ? 'Cash or UPI at the door. ₹0 COD fee.' : 'Not available for one item in your bag']].map(([v, l, d]) => `<label><input type="radio" name="pay" data-act="pay" value="${v}" ${pay === v ? 'checked' : ''} ${v === 'cod' && !allCod ? 'disabled' : ''}><div><b>${l}</b><div class="muted small">${d}</div></div></label>`).join('')}</div>
      ${dt('F7')}
    </div>${summaryBox(t0, `<button class="btn primary block" data-act="place">${t('Pay')} ${inr(t0.total)}${pay === 'cod' ? ' on delivery' : ''}</button>`, '<div class="muted small">Same total as your bag. Nothing added at this step.</div>')}</div>`;
  };

  V.order = (oid) => {
    const o = S.orders.find((x) => x.id === oid); if (!o) return notFound();
    const latest = Math.max(...o.items.map((i) => deliveryDays(byId[i.id], S.pin)));
    return `<div class="success"><div class="tick">✓</div><h2>Order placed</h2><p>Order <b>${o.id}</b> · ${inr(o.total)} · ${t('Arrives by').toLowerCase()} <b>${fmtDate(latest)}</b></p>
      <p class="muted">You will only hear from us about this order${S.notify.priceDrop || S.notify.offers ? ' and the alerts you chose' : ''}. <a href="#/profile" class="pinkl">Change notifications</a></p>
      <div class="row center"><a class="btn primary" href="#/orders">${t('Track order')}</a><a class="btn" href="#/">Continue shopping</a></div></div>${dt('F14')}`;
  };

  /* ---------- orders & refund tracker (F9–F11) ---------- */
  const STAGES = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
  const RSTEPS = ['Return requested', 'Pickup scheduled', 'Picked up · QC photo', 'Refund credited'];
  const XSTEPS = ['Exchange requested', 'Pickup scheduled', 'Picked up · QC photo', 'New size shipped'];
  function refundAmount(o, it) { return byId[it.id].price * it.qty; }
  function trackerHtml(o, it, k) {
    const r = it.ret, steps = r.type === 'exchange' ? XSTEPS : RSTEPS;
    const amt = refundAmount(o, it);
    const done = r.step >= 4;
    const eta = r.instant ? 'credited at pickup' : `by ${fmtDate(2, new Date((r.times[2] || D.TODAY) + 'T10:00:00'))}`;
    return `<div class="rtrack"><div class="row between"><b>${r.type === 'exchange' ? `Exchange to ${esc(r.to)}` : `Refund of ${inr(amt)} to ${o.pay === 'cod' ? 'your bank / UPI' : 'original payment'}`}</b>
      <span class="tag ${done ? 'green' : 'amber'}">${done ? (r.type === 'exchange' ? 'Exchange shipped' : t('Refund credited')) : r.type === 'exchange' ? 'In progress' : 'Refund ' + eta}</span></div>
      <div class="track">${steps.map((s, i) => `<div class="st ${i < r.step ? 'done' : ''} ${i === r.step - 1 ? 'now' : ''}"><i></i>${s}${r.times[i] ? `<em>${fmtIso(r.times[i])}</em>` : ''}${i === 2 && r.step >= 3 ? `<span class="qc">${productArt(byId[it.id], 1)}</span>` : ''}</div>`).join('')}</div>
      <div class="muted small">Reason: ${esc(r.reason)}${r.instant ? ' · ⚡ Instant refund (Trusted Shopper)' : ''}${r.guarantee ? ' · 🛡️ Fit Guarantee exchange' : ''}</div>
      ${!done ? `<button class="btn sm ghost-dark" data-act="advance" data-o="${o.id}" data-k="${k}">▶ Demo: move to next step</button>` : ''}</div>`;
  }
  V.orders = () => {
    const inflight = [];
    S.orders.forEach((o) => o.items.forEach((it) => { if (it.ret && it.ret.type === 'refund' && it.ret.step < 4) inflight.push({ o, it }); }));
    const credited = [];
    S.orders.forEach((o) => o.items.forEach((it) => { if (it.ret && it.ret.type === 'refund' && it.ret.step >= 4) credited.push({ o, it }); }));
    const money = `<div class="money"><div><span class="eyebrow-d">${t('Where is my money?')}</span><h3>${inflight.length ? inr(inflight.reduce((s, x) => s + refundAmount(x.o, x.it), 0)) + ' on its way back' : 'No refunds pending'}</h3>
      <div class="small">${inflight.map((x) => `${esc(byId[x.it.id].brand)}: ${RSTEPS[x.it.ret.step - 1]}`).join(' · ') || 'Every rupee you are owed is accounted for.'}${credited.length ? ` · ${credited.length} refund${credited.length > 1 ? 's' : ''} already credited (${inr(credited.reduce((s, x) => s + refundAmount(x.o, x.it), 0))})` : ''}</div></div>
      <div class="trustcard">${U.trusted ? `<b>⚡ Trusted Shopper</b><div class="small">Refunds credited at pickup. You qualify because ${U.trust.keepRate}% of your orders were kept and your account is ${U.trust.accountYears} years old.</div>` : `<b>Trusted Shopper: not yet</b><div class="small">Unlocks with 6 months of account age and an 80% keep rate. You are at ${Math.round(U.trust.accountYears * 12)} months, ${U.trust.keepRate}% kept. Refunds now take up to 48 h after pickup.</div>`}<button class="link" data-act="trust-rules">See the rules</button></div></div>`;
    if (!S.orders.length) return `<h2>${t('My orders')}</h2>${money}<div class="empty"><h3>No orders yet</h3></div>`;
    return `<h2>${t('My orders')}</h2>${money}${dt('F9')}${dt('F10')}` + [...S.orders].reverse().map((o) => {
      const tk = S.tickets[o.id];
      return `<div class="order"><div class="row between"><div><b>${o.id}</b> · ${fmtIso(o.date)} · ${inr(o.total || o.items.reduce((s, i) => s + byId[i.id].price * i.qty, 0))}${o.pay === 'cod' ? ' · Pay on delivery' : ''}</div><span class="tag ${o.stage >= 4 ? 'green' : 'pink'}">${STAGES[o.stage]}</span></div>
        <div class="track">${STAGES.map((s, i) => `<div class="st ${i <= o.stage ? 'done' : ''}"><i></i>${s}</div>`).join('')}</div>
        ${o.items.map((it, k) => { const p = byId[it.id]; return `<div class="line mt12"><a href="#/p/${p.id}">${productArt(p)}</a><div><b>${esc(p.brand)}</b><div class="muted">${esc(p.name)} · ${esc(it.size)} · Qty ${it.qty}</div>
          ${it.ret ? trackerHtml(o, it, k) : o.stage >= 4 && p.returnDays ? `<div class="ctl"><button class="btn sm" data-act="return" data-o="${o.id}" data-k="${k}">${t('Return or exchange')}</button><span class="muted small">Free pickup · ${p.returnDays}-day window</span></div>` : o.stage < 4 ? `<div class="small mt6">${t('Arrives by')} <b>${fmtDate(o.stage >= 3 ? 0 : 2)}</b></div>` : '<div class="muted small">Not returnable. Damaged or expired? Call us below.</div>'}
        </div></div>`; }).join('')}
        <div class="help">${tk ? `<div class="ticket"><b>🎧 ${tk.agent} is handling your case</b> · Ticket ${tk.id} · ${tk.status}</div>` : `<button class="btn sm" data-act="callback" data-o="${o.id}">📞 ${t('Call me back in 10 min')}</button><span class="muted small">A real person, no chatbot loop</span>`}</div>
      </div>`;
    }).join('') + dt('F11');
  };

  V.wishlist = () => {
    if (!S.wish.length) return '<div class="empty"><h3>Your wishlist is empty</h3><p>Tap ♡ on anything you like.</p><a class="btn primary" href="#/">Start shopping</a></div>';
    const items = S.wish.map((id) => byId[id]).filter(Boolean);
    return `<h2>${t('Wishlist')} <small class="muted">${items.length} items</small></h2>
      <div class="box row between soft">${S.notify.priceDrop ? '🔔 Price-drop alerts are on. We tell you once when something here gets cheaper.' : '🔕 Price-drop alerts are off. You will only hear about your orders.'}<a class="btn sm" href="#/profile">Manage</a></div>
      <div class="grid">${items.map((p) => { const minH = Math.min(...p.priceHistory.slice(0, -1)); const drop = p.price < minH; return `<div>${card(p)}<div class="pad10">${drop ? `<div class="tag green">↓ ${inr(minH - p.price)} lower than last week</div>` : ''}<button class="btn sm block mt6" data-act="wish-bag" data-id="${p.id}">Move to bag</button></div></div>`; }).join('')}</div>`;
  };

  V.profile = () => {
    if (!S.profile) return `<h2>Hi there</h2><div class="box onboard"><div><b>You are browsing as a guest</b><div class="muted">Create a Fit & Beauty profile to see match scores, or pick a demo shopper.</div></div><button class="btn primary" data-act="onboard">Set up in 30 sec</button><button class="btn" data-act="who">Switch shopper</button></div>${notifyBox()}`;
    const pr = S.profile;
    const sel = (k, opts) => `<select data-prof="${k}" id="pf-${k}">${opts.map((o) => `<option ${String(pr[k]) === String(o) ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    return `<h2>${esc(U.name)} <span class="tag">${esc(U.label)}</span> ${U.trusted ? '<span class="tag green">⚡ Trusted Shopper</span>' : ''}</h2>
    <div class="two"><div>
      <div class="box top0"><h4>My Fit & Beauty profile</h4><p class="muted small top0">Used to score every size and shade for you. Never shared with brands.</p>
        <div class="form"><label>Height (cm)<input type="number" id="pf-height" data-prof="height" value="${pr.height}"></label><label>Weight (kg, optional)<input type="number" id="pf-weight" data-prof="weight" value="${pr.weight}" placeholder="Optional, never shared"></label>
        <label>Usual top size${sel('usualSize', D.SIZE_SETS.apparel)}</label><label>Usual size in 2 brands<input id="pf-brandSizes" data-prof="brandSizes" value="${esc(pr.brandSizes)}"></label>
        <label>Body shape${sel('body', ['Pear', 'Hourglass', 'Rectangle', 'Apple', 'Athletic'])}</label><label>Shoe size${sel('shoe', D.SIZE_SETS.shoe)}</label>
        <label>Undertone${sel('undertone', ['cool', 'neutral', 'warm'])}</label><label>Skin type${sel('skinType', ['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal'])}</label></div>
        <div class="mt12"><b class="small">Skin tone</b><div class="tones">${D.BASE_SHADES.map((s) => `<button class="tone ${Math.abs(s.depth - pr.skinDepth) < 6 ? 'on' : ''}" data-act="tone" data-d="${s.depth}" style="background:${s.hex}" aria-label="${s.name}"></button>`).join('')}</div></div></div>
      ${dt('F1')}
    </div><div>${notifyBox()}
      <div class="box"><h4>Saved address</h4><div class="small"><span class="tag">${U.address.label}</span> ${esc(U.address.line)}, ${esc(U.address.city)} - ${esc(S.pin)}</div></div>
    </div></div>`;
  };
  function notifyBox() {
    const tog = (k, label, sub, locked) => `<div class="toggle-row"><div><b>${label}</b><div class="muted small">${sub}</div></div><input type="checkbox" id="nt-${k}" data-notify="${k}" ${S.notify[k] ? 'checked' : ''} ${locked ? 'disabled' : ''}></div>`;
    return `<div class="box"><h4>Notifications, on your terms</h4>
      ${tog('orders', 'Order and refund updates', 'Always on. Only the steps that matter.', true)}
      ${tog('priceDrop', 'Price drops on my wishlist', 'Once per item, never repeated')}
      ${tog('offers', 'Sales and offers', 'Off by default. At most one a week.')}</div>${dt('F14')}`;
  }

  V.compare = () => {
    const items = S.compare.map((id) => byId[id]).filter(Boolean);
    if (items.length < 2) return `<div class="empty"><h3>Pick at least 2 products to compare</h3><p>Tick “Compare” on any product card.</p><a class="btn primary" href="#/c/all">Browse products</a></div>`;
    const best = (fn, dir) => { const vals = items.map(fn); const b = dir === 'min' ? Math.min(...vals) : Math.max(...vals); return (p) => fn(p) === b ? 'best' : ''; };
    const bp = best((p) => p.price, 'min'), br = best((p) => p.rating, 'max'), bd = best((p) => deliveryDays(p, S.pin), 'min'), bk = best((p) => p.keepRate, 'max');
    const row = (label, fn, cls) => `<tr><th>${label}</th>${items.map((p) => `<td class="${cls ? cls(p) : ''}">${fn(p)}</td>`).join('')}</tr>`;
    return `<h2>Compare</h2><div class="scroll-x"><table class="cmpt">
      ${row('', (p) => `<a href="#/p/${p.id}">${productArt(p)}</a><div><b>${esc(p.brand)}</b><br>${esc(p.name)}</div><button class="link" data-act="cmp-rm" data-id="${p.id}">Remove</button>`)}
      ${row('All-in price', (p) => `<b>${inr(p.price)}</b>`, bp)}
      ${row('Rating', (p) => `${p.rating} ★ (${p.ratingCount.toLocaleString('en-IN')})`, br)}
      ${row('Kept by buyers', (p) => p.keepRate + '%', bk)}
      ${row('Match for you', (p) => { const r = recommend(p); return r ? `${esc(r.size)} · ${r.score}% ${r.inStock ? '' : '(sold out)'}` : 'n/a'; })}
      ${row(t('Arrives by'), (p) => fmtDate(deliveryDays(p, S.pin)), bd)}
      ${row('Returns', (p) => p.returnDays ? p.returnDays + ' days, free pickup' : 'Not returnable')}
      ${row('', (p) => `<button class="btn primary sm" data-act="add" data-id="${p.id}">${t('Add to bag')}</button>`)}
    </table></div>`;
  };

  /* ---------- Shop the Look (F12) ---------- */
  V.look = (lid) => {
    const l = D.looks.find((x) => x.id === lid);
    const picker = `<div class="box reel"><h4>📲 Paste a Reel or post link</h4><div class="row"><input id="reelUrl" placeholder="https://www.instagram.com/reel/..." aria-label="Reel link"><button class="btn primary" data-act="reel">Find this look</button></div>
      <div class="muted small mt6">Or try a sample:</div><div class="looks sm">${D.looks.map((x) => `<a class="look ${l && l.id === x.id ? 'on' : ''}" href="#/look/${x.id}"><div class="look-art">${x.items.slice(0, 3).map((i) => productArt(byId[i])).join('')}</div><b>${esc(x.title)}</b><small>${esc(x.handle)}</small></a>`).join('')}</div></div>`;
    if (!l) return `<h2>${t('Shop the Look')}</h2>${picker}${dt('F12')}`;
    const items = l.items.map((i) => byId[i]);
    const total = items.reduce((s, p) => s + p.price, 0);
    return `<div class="crumbs"><a href="#/">Home</a> / <a href="#/look">${t('Shop the Look')}</a> / ${esc(l.title)}</div>
      <div class="lookhead"><div class="reelmock"><div class="reelbar">${esc(l.handle)} · Reel</div><div class="reelart">${items.map((p) => productArt(p)).join('')}</div><div class="reelcap">${esc(l.vibe)}</div></div>
      <div><h2 class="top0">${esc(l.title)}</h2><p class="muted">We found ${items.length} matching pieces${S.profile ? ', each in your size or shade' : ''}. Complete look: <b>${inr(total)}</b> all-in.</p>
        <button class="btn primary" data-act="addlook" data-l="${l.id}">👜 Add the whole look in my size</button>
        ${dt('F12')}</div></div>
      ${grid(items)}${picker}`;
  };

  /* ---------- Before / after (F16) ---------- */
  V['before-after'] = () => {
    const p = byId[1002]; const f = fitInfo(p);
    return `<h2>Before and after</h2><p class="muted">The same co-ord set on a typical shopping app today, and on Mykaa.</p>${dt('F16')}
    <div class="ba">
      <div class="bcol before"><div class="bhead">Typical app today</div>
        <div class="bart">${productArt(p)}<span class="timer">⏰ Deal ends in 04:59</span></div>
        <b>${esc(p.brand)}</b> <span class="muted">${esc(p.name)}</span>
        <div class="price"><b>${inr(p.price - 120)}</b><s>${inr(p.mrp + 600)}</s><span class="off">(70% OFF*)</span></div>
        <div class="flag">🔥 Only 2 left! 37 people are viewing</div>
        <div class="small">Size: <u>see size chart</u> (bust 34–36 in?)</div>
        <div class="small">4.6 ★ (top reviews only)</div>
        <div class="fees"><b>At checkout you discover:</b><div class="r"><span>Platform fee</span><span>+₹29</span></div><div class="r"><span>Packaging fee</span><span>+₹39</span></div><div class="r"><span>Delivery</span><span>+₹79</span></div><div class="r"><span>"Donate ₹10" (pre-ticked)</span><span>+₹10</span></div><div class="r tot"><span>You actually pay</span><span>${inr(p.price - 120 + 157)}</span></div></div>
        <div class="small">Returns: refund in 7–10 working days. Help: chatbot.</div>
      </div>
      <div class="bcol after"><div class="bhead">Mykaa</div>
        <div class="bart">${productArt(p)}</div>
        <b>${esc(p.brand)}</b> <span class="muted">${esc(p.name)}</span>
        <div class="price"><b>${inr(p.price)}</b><s>${inr(p.mrp)}</s><span class="off">(${p.disc}% OFF)</span></div>
        <div class="inclusive">✓ All-in price. You pay exactly ${inr(p.price)}.</div>
        ${f ? `<div class="conf hi">${esc(f.best.size)} fits you · ${f.best.score}%</div>` : ''}
        <div class="small">Reviews: full 1–5★ spread, "people like me" filter, ${p.keepRate}% kept it</div>
        <div class="small">📦 Arrives by ${fmtDate(deliveryDays(p, S.pin))}, guaranteed</div>
        <div class="small">⚡ Refund at pickup for Trusted Shoppers · Fit Guarantee</div>
        <div class="small">📞 Call me back in 10 min, a real person</div>
        <a class="btn primary sm mt12" href="#/p/${p.id}">Open the real page</a>
      </div></div>`;
  };

  function notFound() { return '<div class="empty"><h3>Page not found</h3><a class="btn primary" href="#/">Go home</a></div>'; }

  /* ---------- router ---------- */
  let cur = '', lastQ = '';
  const toHash = (path) => { const [a, ...b] = path.split('?')[0].split('/').filter(Boolean); if (!a) return ''; if (a === 'search') return 'search'; return b.length ? a + '-' + b.join('-') : a; };
  function fromHash() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('/')) return h.slice(1);
    if (h === 'search') return 'search/' + lastQ;
    if (h === 'before-after') return h;
    const m = h.match(/^(p|c|order|look)-(.+)$/); if (m) return m[1] + '/' + m[2];
    return h;
  }
  function nav(path) {
    path = path.replace(/^#?\/?/, '');
    cur = path;
    if (path.startsWith('search/')) lastQ = path.slice(7);
    const hh = toHash(path);
    if (location.hash.slice(1) !== hh) { nav.silent = true; try { location.hash = hh; } catch (e) {} }
    route();
  }
  window.addEventListener('hashchange', () => { if (nav.silent) { nav.silent = false; return; } const p = fromHash(); if (toHash(p) !== toHash(cur) || p.startsWith('search')) { cur = p; route(); } });
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#/"]'); if (!a) return; e.preventDefault(); nav(decodeURIComponent(a.getAttribute('href').slice(2))); }, true);
  let selectedSize = null;
  function route() {
    const parts = cur.split('?')[0].split('/').filter(Boolean);
    let html;
    selectedSize = null; closeModal();
    if (!parts.length) html = V.home();
    else if (parts[0] === 'c') html = V.cat(parts[1]);
    else if (parts[0] === 'search') html = V.search(parts.slice(1).join('/'));
    else if (parts[0] === 'p') html = V.product(+parts[1]);
    else if (V[parts[0]]) html = V[parts[0]](parts[1]);
    else html = notFound();
    app.innerHTML = html;
    $$('#catnav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#/c/' + parts[1]));
    if (parts[0] === 'p') { const r = recommend(byId[+parts[1]]); if (r && r.inStock) selectedSize = r.size; markSize(); }
    searchEl.value = parts[0] === 'search' ? parts.slice(1).join('/') : '';
    if (!route.keepScroll) window.scrollTo(0, 0);
    route.keepScroll = false;
    badges();
  }
  function rerender() { const y = window.scrollY; route.keepScroll = true; route(); window.scrollTo(0, y); }
  function markSize() { $$('.size').forEach((b) => b.classList.toggle('on', b.dataset.size === selectedSize)); }

  /* ---------- actions ---------- */
  function addToBag(id, size, quiet) {
    const p = byId[id];
    if (p.allSizes.length > 1 && !size) { const r = recommend(p); size = r && r.inStock ? r.size : null; }
    if (p.allSizes.length > 1 && !size) { if (!quiet) toast('Please pick a size first'); return false; }
    size = size || p.sizes[0];
    const ex = S.bag.find((i) => i.id === id && i.size === size);
    if (ex) ex.qty++; else S.bag.push({ id, size, qty: 1 });
    save(); if (!quiet) toast(`Added ${p.brand} (${size}) to bag`); return true;
  }
  function personaPicker() {
    modal(`<h3>Shop as…</h3><p class="muted small top0">Demo shoppers from our personas. Each has their own profile, bag and orders.</p>
      <div class="personas">${['priya', 'ananya', 'rakesh', 'guest'].map((k) => { const u = D.users[k]; return `<button class="persona ${G.who === k ? 'on' : ''}" data-act="as" data-u="${k}"><span class="av av-${k}">${u.short[0]}</span><span><b>${esc(u.short)}${u.age ? ', ' + u.age : ''}</b><small>${esc(u.label)}${u.city ? ' · ' + esc(u.city) : ''}</small><small>${k === 'priya' ? 'Fashion, Instagram-inspired' : k === 'ananya' ? 'Skincare and makeup' : k === 'rakesh' ? 'Prefers COD, new to the app' : 'No profile, guest checkout'}${u.trusted ? ' · ⚡ Trusted' : ''}</small></span></button>`; }).join('')}</div>`);
  }
  function onboarding() {
    const tones = D.BASE_SHADES.map((s) => `<button class="tone" data-v="${s.depth}" style="background:${s.hex}" aria-label="${s.name}"></button>`).join('');
    modal(`<h3>Your Fit & Beauty profile</h3><p class="muted small top0">30 seconds. Never shared with brands.</p>
      <div class="form"><label>Height (cm)<input type="number" id="ob-h" value="162"></label><label>Usual size<select id="ob-s">${D.SIZE_SETS.apparel.map((s) => `<option ${s === 'M' ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label>Body shape<select id="ob-b">${['Pear', 'Hourglass', 'Rectangle', 'Apple', 'Athletic'].map((s) => `<option>${s}</option>`).join('')}</select></label><label>Weight (optional)<input type="number" id="ob-w" placeholder="Optional"></label>
      <label>Undertone<select id="ob-u"><option>warm</option><option>neutral</option><option>cool</option></select></label><label>Skin type<select id="ob-t">${['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal'].map((s) => `<option>${s}</option>`).join('')}</select></label></div>
      <div class="mt12"><b class="small">Skin tone</b><div class="tones quiz-opt" id="ob-tone">${tones}</div></div>
      <div class="row right mt12"><button class="btn" data-close>Later</button><button class="btn primary" data-act="ob-save">Save profile</button></div>`);
  }

  document.addEventListener('click', (e) => {
    const qo = e.target.closest('.quiz-opt > *');
    if (qo) { $$('.quiz-opt > *', qo.parentNode).forEach((c) => c.classList.remove('on')); qo.classList.add('on'); return; }
    const el = e.target.closest('[data-act]'); if (!el) return;
    if (el.tagName === 'INPUT' || el.tagName === 'SELECT') return;
    const a = el.dataset.act, id = +el.dataset.id;
    switch (a) {
      case 'wish': e.preventDefault(); if (S.wish.includes(id)) { S.wish = S.wish.filter((x) => x !== id); toast('Removed from wishlist'); } else { S.wish.push(id); toast(S.notify.priceDrop ? 'Wishlisted. We will tell you once if the price drops.' : 'Wishlisted'); } save(); rerender(); break;
      case 'add': if (addToBag(id, selectedSize)) { el.textContent = '✓ Added. Go to bag →'; el.dataset.act = 'gobag'; } break;
      case 'gobag': nav('bag'); break;
      case 'size': selectedSize = el.dataset.size; markSize(); break;
      case 'breakdown': $('#breakdown').hidden = !$('#breakdown').hidden; break;
      case 'sizechart': modal(`<h3>Size chart (inches)</h3><div class="scroll-x"><table class="cmpt"><tr><th>Size</th><td>Bust</td><td>Waist</td><td>Hip</td></tr>${[['XS', 32, 26, 35], ['S', 34, 28, 37], ['M', 36, 30, 39], ['L', 38, 32, 41], ['XL', 40, 34, 43], ['XXL', 42, 36, 45]].map((r) => `<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</table></div><p class="muted small">You should not need this. The Fit Confidence score already reads it for you.</p><button class="btn primary" data-close>Got it</button>`); break;
      case 'pin': { const v = $('#pin').value.trim(); if (!/^\d{6}$/.test(v)) { toast('Enter a 6-digit pincode'); break; } S.pin = v; save(); rerender(); toast('Delivery date updated for ' + v); break; }
      case 'jump-reviews': e.preventDefault(); $('#reviews').scrollIntoView({ behavior: 'smooth' }); break;
      case 'revf': { $$('#revFilters .chip').forEach((c) => c.classList.toggle('on', c === el)); $('#revList').innerHTML = reviewsHtml(byId[+cur.split('/')[1]], el.dataset.v); break; }
      case 'clear-f': resetFilters(); rerender(); break;
      case 'toggle-f': $('#filters').classList.toggle('open'); break;
      case 'bag-rm': S.bag.splice(+el.dataset.i, 1); save(); rerender(); toast('Removed from bag'); break;
      case 'bag-later': S.saved.push(S.bag.splice(+el.dataset.i, 1)[0]); save(); rerender(); toast('Saved for later'); break;
      case 'bag-wish': { const it = S.bag.splice(+el.dataset.i, 1)[0]; if (!S.wish.includes(it.id)) S.wish.push(it.id); save(); rerender(); toast('Moved to wishlist'); break; }
      case 'saved-bag': S.bag.push(S.saved.splice(+el.dataset.i, 1)[0]); save(); rerender(); break;
      case 'saved-rm': S.saved.splice(+el.dataset.i, 1); save(); rerender(); break;
      case 'wish-bag': if (addToBag(id)) { S.wish = S.wish.filter((x) => x !== id); save(); rerender(); } break;
      case 'share-cart': {
        const lines = S.bag.map((i, n) => `${n + 1}. ${byId[i.id].brand} ${byId[i.id].name} (${i.size}) – ${inr(byId[i.id].price * i.qty)}`).join('\n');
        const txt = `${U.short} wants your opinion before buying on Mykaa:\n${lines}\nTotal: ${inr(bagTotals(S.bag).total)} (all-in)\nReply 👍 or 👎`;
        modal(`<h3>Ask family for a second opinion</h3><p class="muted small top0">Send this on WhatsApp or SMS. They can reply without installing anything.</p><textarea id="shareTxt" rows="7" readonly>${esc(txt)}</textarea><div class="row right mt12"><button class="btn" data-close>Close</button><button class="btn primary" data-act="copy-share">Copy message</button></div>`);
        break;
      }
      case 'copy-share': { const ta = $('#shareTxt'); const done = () => toast('Copied. Paste it in WhatsApp.'); try { navigator.clipboard.writeText(ta.value).then(done, () => { ta.select(); toast('Selected. Press Ctrl+C to copy.'); }); } catch (err) { ta.select(); toast('Selected. Press Ctrl+C to copy.'); } break; }
      case 'pledge': modal(`<h3>🛡️ Our no dark patterns pledge</h3><p class="small top0">India's CCPA guidelines (2023) list 13 dark patterns. Mykaa uses none of them:</p><ol class="pledge-list">${['False urgency (fake timers, "only 2 left")', 'Basket sneaking (items or fees added without asking)', 'Confirm shaming ("No, I don\'t like saving money")', 'Forced action (sign up or share contacts to continue)', 'Subscription trap (hard to cancel)', 'Interface interference (hiding the cheaper option)', 'Bait and switch', 'Drip pricing (fees revealed at checkout)', 'Disguised advertisements', 'Nagging (repeated pop-ups and pushes)', 'Trick questions (confusing opt-outs)', 'SaaS billing (silent recurring charges)', 'Rogue malware (fake "free" downloads)'].map((x) => `<li>✓ No ${x.charAt(0).toLowerCase() + x.slice(1)}</li>`).join('')}</ol><button class="btn primary" data-close>Close</button>`); break;
      case 'place': {
        if (G.who === 'guest') { const nm = $('#g-name').value.trim(), ph = $('#g-phone').value.trim(), pin = $('#g-pin').value.trim(); if (!nm || !/^\d{10}$/.test(ph) || !/^\d{6}$/.test(pin)) { toast('Add your name, a 10-digit mobile and a 6-digit pincode'); break; } S.pin = pin; }
        if (ONLINE) {
          el.disabled = true; el.textContent = pay === 'cod' ? 'Confirming…' : 'Processing payment…';
          const guest = G.who === 'guest' ? { name: $('#g-name').value.trim(), phone: $('#g-phone').value.trim(), pin: $('#g-pin').value.trim() } : null;
          flushSync().then(() => API.rpc('place_order', { p_persona: G.who, p_pay: pay, p_gift: giftWrap, p_guest: guest }))
            .then(async (res) => { giftWrap = false; pay = null; await loadUser(G.who); save(); nav('order/' + res.id); })
            .catch((err) => { el.disabled = false; el.textContent = 'Try again'; toast(err.message); });
          break;
        }
        const t0 = bagTotals(S.bag, giftWrap ? 30 : 0);
        const o = { id: 'MK' + (241500 + Math.floor(Math.random() * 400)), date: D.TODAY, items: S.bag.map((i) => ({ ...i })), stage: 0, total: t0.total, pay };
        el.disabled = true; el.textContent = pay === 'cod' ? 'Confirming…' : 'Processing payment…';
        setTimeout(() => { S.orders.push(o); S.bag = []; giftWrap = false; pay = null; save(); nav('order/' + o.id); }, 900);
        break;
      }
      case 'return': {
        const o = S.orders.find((x) => x.id === el.dataset.o), it = o.items[+el.dataset.k], p = byId[it.id];
        const r = recommend(p); const guaranteed = U.trusted && r && r.size === it.size;
        modal(`<h3>${t('Return or exchange')}</h3><p><b>${esc(p.brand)}</b> ${esc(p.name)} · ${esc(it.size)}</p>
          <b>What went wrong?</b><div class="quiz-opt" id="retReason">${['Too small', 'Too large', 'Not as pictured', 'Quality issue', 'Changed my mind'].map((x) => `<button class="chip">${x}</button>`).join('')}</div>
          ${p.allSizes.length > 1 && p.sizeKind !== 'shade' ? `<b>Want a different size instead?</b><div class="quiz-opt" id="retSize">${p.sizes.filter((s) => s !== it.size).map((s) => `<button class="chip" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
          <div class="box soft small">${guaranteed ? '🛡️ <b>Fit Guarantee applies:</b> you bought the size we recommended, so the exchange is free and ships the moment we pick up.<br>' : ''}${U.trusted ? '⚡ <b>Instant refund:</b> as a Trusted Shopper, your money is credited when the courier picks up.' : 'Refund is credited within 48 hours of pickup, and you can watch every step.'}<br>Free pickup ${fmtDate(1)}.</div>
          <div class="row right"><button class="btn" data-act="ret-go" data-o="${o.id}" data-k="${el.dataset.k}" data-type="refund">Refund</button>${p.allSizes.length > 1 && p.sizeKind !== 'shade' ? `<button class="btn primary" data-act="ret-go" data-o="${o.id}" data-k="${el.dataset.k}" data-type="exchange">Exchange size</button>` : ''}</div>`);
        break;
      }
      case 'ret-go': {
        const o = S.orders.find((x) => x.id === el.dataset.o), it = o.items[+el.dataset.k], p = byId[it.id];
        const reason = $('#retReason .chip.on'); if (!reason) { toast('Pick a reason. It helps the next shopper.'); break; }
        const sz = $('#retSize .chip.on');
        if (el.dataset.type === 'exchange' && !sz) { toast('Pick the size you want instead'); break; }
        const r = recommend(p);
        if (ONLINE && it.itemId) {
          API.rpc('request_return', { p_item: it.itemId, p_type: el.dataset.type, p_reason: reason.textContent, p_to_size: sz ? sz.dataset.v : null, p_guarantee: !!(r && r.size === it.size) })
            .then(() => loadUser(G.who)).then(() => { closeModal(); rerender(); toast('Pickup scheduled for ' + fmtDate(1)); }).catch((err) => toast(err.message));
          break;
        }
        it.ret = { type: el.dataset.type, step: 2, reason: reason.textContent, to: sz ? sz.dataset.v : null, times: [D.TODAY, D.TODAY], instant: el.dataset.type === 'refund' && U.trusted, guarantee: el.dataset.type === 'exchange' && U.trusted && r && r.size === it.size };
        save(); closeModal(); rerender(); toast('Pickup scheduled for ' + fmtDate(1)); break;
      }
      case 'advance': {
        const o = S.orders.find((x) => x.id === el.dataset.o), it = o.items[+el.dataset.k], r = it.ret;
        if (ONLINE && r.dbId) {
          API.rpc('advance_return', { p_return: r.dbId }).then((nr) => loadUser(G.who).then(() => { rerender(); toast(nr.step >= 4 ? (nr.type === 'exchange' ? 'Picked up. Your new size has shipped.' : `${inr(nr.amount)} refunded`) : 'Picked up. QC photo attached.'); })).catch((err) => toast(err.message));
          break;
        }
        r.step++; r.times[r.step - 1] = r.step === 3 ? fmtNext(1) : fmtNext(r.instant || r.type === 'exchange' ? 1 : 3);
        if (r.step === 3 && (r.instant || r.guarantee)) { r.step = 4; r.times[3] = r.times[2]; toast(r.type === 'exchange' ? 'Picked up. Your new size has shipped.' : `Picked up. ${inr(refundAmount(o, it))} refunded instantly.`); }
        else toast(r.step === 4 ? (r.type === 'exchange' ? 'New size shipped' : `${inr(refundAmount(o, it))} credited`) : 'Picked up. QC photo attached.');
        save(); rerender(); break;
      }
      case 'callback': {
        if (ONLINE) { API.rpc('request_callback', { p_order: el.dataset.o }).then((tk) => loadUser(G.who).then(() => { rerender(); toast(`${tk.agent} will call you by ${new Date(tk.call_by).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`); })).catch((err) => toast(err.message)); break; }
        const o = el.dataset.o; const when = new Date(Date.now() + 10 * 60000).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
        S.tickets[o] = { id: 'SS-T' + (4100 + Math.floor(Math.random() * 800)), agent: 'Kavya', status: `Calling ${U.phone || 'you'} by ${when}` };
        save(); rerender(); toast(`Kavya will call you by ${when}`); break;
      }
      case 'trust-rules': modal(`<h3>⚡ Trusted Shopper: the rules, in the open</h3><ul class="small"><li>Account at least 6 months old</li><li>At least 80% of your orders kept (returns for wrong size we recommended do not count against you)</li><li>No refund disputes in the last year</li></ul><p class="small">Trusted Shoppers get refunds credited at pickup. Everyone else gets theirs within 48 hours of pickup, with every step visible.</p><button class="btn primary" data-close>Got it</button>`); break;
      case 'reel': { const u = ($('#reelUrl').value || '').trim(); if (!u) { toast('Paste a link, or pick a sample look'); break; } let h = 0; for (const c of u) h = (h * 31 + c.charCodeAt(0)) % 997; nav('look/' + D.looks[h % D.looks.length].id); toast('Look found. Matched to our catalogue.'); break; }
      case 'addlook': { const l = D.looks.find((x) => x.id === el.dataset.l); let n = 0; l.items.forEach((i) => { if (addToBag(i, null, true)) n++; }); toast(`${n} items added in your size`); badges(); break; }
      case 'who': personaPicker(); break;
      case 'as': switchUser(el.dataset.u); closeModal(); nav(''); toast(`Now shopping as ${D.users[el.dataset.u].short}`); break;
      case 'onboard': onboarding(); break;
      case 'ob-save': {
        const tone = $('#ob-tone .on');
        S.profile = { height: +$('#ob-h').value || 162, weight: $('#ob-w').value, usualSize: $('#ob-s').value, brandSizes: $('#ob-s').value + ' in most brands', body: $('#ob-b').value, shoe: 'UK 6', skinDepth: tone ? +tone.dataset.v : 45, undertone: $('#ob-u').value, skinType: $('#ob-t').value };
        save(); closeModal(); rerender(); toast('Profile saved. Match scores are now on every product.'); break;
      }
      case 'tone': S.profile.skinDepth = +el.dataset.d; save(); rerender(); toast('Skin tone updated'); break;
      case 'cmp-rm': S.compare = S.compare.filter((x) => x !== id); save(); rerender(); break;
      case 'cmp-clear': S.compare = []; save(); rerender(); break;
      case 'simple': G.simple = !G.simple; save(); shell(); break;
      case 'lang': G.lang = G.lang === 'hi' ? 'en' : 'hi'; save(); shell(); break;
    }
  });
  function fmtNext(days) { const d = new Date(TODAY); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); }

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.f) { const g = F[el.dataset.f]; if (el.checked) g.push(el.value); else g.splice(g.indexOf(el.value), 1); rerender(); }
    else if (el.dataset.t) { F[el.dataset.t] = el.checked; rerender(); }
    else if (el.dataset.price) { F.price = el.dataset.price.split('-').map(Number); rerender(); }
    else if (el.dataset.rating) { F.rating = +el.dataset.rating; rerender(); }
    else if (el.dataset.disc) { F.disc = +el.dataset.disc; rerender(); }
    else if (el.id === 'sort') { F.sort = el.value; rerender(); }
    else if (el.dataset.act === 'cmp') { const id = +el.dataset.id; if (el.checked) { if (S.compare.length >= 3) { el.checked = false; toast('You can compare up to 3 items'); return; } S.compare.push(id); } else S.compare = S.compare.filter((x) => x !== id); save(); }
    else if (el.dataset.act === 'bag-size') { S.bag[+el.dataset.i].size = el.value; save(); rerender(); }
    else if (el.dataset.act === 'bag-qty') { S.bag[+el.dataset.i].qty = +el.value; save(); rerender(); }
    else if (el.dataset.act === 'pay') { pay = el.value; rerender(); }
    else if (el.dataset.act === 'giftwrap') { giftWrap = el.checked; rerender(); }
    else if (el.dataset.prof) { S.profile[el.dataset.prof] = el.type === 'number' && el.value !== '' ? +el.value : el.value; save(); toast('Profile updated. Scores recalculated.'); }
    else if (el.dataset.notify) { S.notify[el.dataset.notify] = el.checked; save(); toast('Notification preference saved'); }
  });

  /* ---------- shell ---------- */
  function shell() {
    document.body.classList.toggle('simple', G.simple);
    document.documentElement.lang = G.lang === 'hi' ? 'hi' : 'en';
    $('#catnav').innerHTML = D.CATS.map((c) => `<a href="#/c/${c.id}">${t(c.name)}</a>`).join('') + `<a href="#/look" class="lookl">${t('Shop the Look')}</a>`;
    $('#mnav').innerHTML = D.CATS.map((c) => `<a href="#/c/${c.id}">${t(c.name)}</a>`).join('') + `<a href="#/look">${t('Shop the Look')}</a><a href="#/orders">${t('My orders')}</a><a href="#/before-after">Before / after</a>`;
    $('#lblProfile').textContent = t('Profile'); $('#lblWish').textContent = t('Wishlist'); $('#lblBag').textContent = t('Bag');
    $('#whoBtn').innerHTML = `<span class="av av-${G.who}">${U.short[0]}</span><span class="who-txt">${esc(U.short)} ▾</span>`;
    $('#simpleBtn').classList.toggle('on', G.simple); $('#simpleBtn').textContent = G.simple ? '✓ Simple mode' : 'Simple mode';
    $('#langBtn').classList.toggle('on', G.lang === 'hi'); $('#langBtn').textContent = G.lang === 'hi' ? 'English' : 'हिंदी';
    searchEl.placeholder = G.lang === 'hi' ? 'खोजें: "काली ड्रेस 1500 से कम"' : "Search 'black dress under 1500' or 'sunscreen for oily skin'";
    route();
  }
  $('#menuBtn').addEventListener('click', () => $('#mnav').classList.toggle('open'));
  document.addEventListener('click', (e) => { if (e.target.closest('#mnav a')) $('#mnav').classList.remove('open'); });
  $('#whoBtn').addEventListener('click', personaPicker);
  $('#simpleBtn').dataset.act = 'simple'; $('#langBtn').dataset.act = 'lang';
  $('#resetDemo').addEventListener('click', async () => {
    const keep = G.who; const lang = G.lang, simple = G.simple;
    if (ONLINE) { try { clearTimeout(syncTimer); await syncChain; await API.rpc('reset_demo', {}); G = freshAll(); G.who = keep; G.lang = lang; G.simple = simple; lastPushed = {}; await loadUser(keep); } catch (e) { syncErr(e); return; } }
    else { G = freshAll(); G.who = keep; }
    U = D.users[keep]; S = G.users[keep]; try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} nav(''); shell(); toast('Demo data reset for all shoppers');
  });
  const dtT = $('#dtToggle'), dtT2 = $('#dtToggle2');
  let dtOn = false; try { dtOn = localStorage.getItem('mykaa-dt') === '1'; } catch (e) {}
  const setDt = (v) => { dtOn = v; dtT.checked = v; dtT2.classList.toggle('on', v); document.body.classList.toggle('show-dt', v); try { localStorage.setItem('mykaa-dt', v ? '1' : '0'); } catch (e) {} };
  setDt(dtOn);
  dtT.addEventListener('change', () => setDt(dtT.checked));
  dtT2.addEventListener('click', () => { setDt(!dtOn); toast(dtOn ? 'Design thinking lens on: yellow tags show where each feature came from' : 'Design thinking lens off'); });
  cur = fromHash();
  async function boot() {
    const st = $('#backendState');
    if (API && API.enabled) {
      app.innerHTML = '<div class="empty"><div class="spinner"></div><p>Loading Mykaa…</p></div>';
      try { await loadCatalog(); await loadUser(G.who); ONLINE = true; } catch (e) { console.warn('Backend unavailable, using offline demo data', e); ONLINE = false; }
    }
    if (st) { st.textContent = ONLINE ? '● Live: Supabase' : '● Offline demo mode'; st.className = 'backend ' + (ONLINE ? 'on' : 'off'); }
    U = D.users[G.who]; S = G.users[G.who];
    shell();
  }
  boot();
})();
