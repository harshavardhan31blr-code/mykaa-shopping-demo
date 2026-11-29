/* Serenity: shop with certainty. Plain JS, no build step, works offline. */
(function () {
  const D = window.SS_DATA;
  const P = D.products;
  let byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const API = window.SerenityAPI; let ONLINE = false;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const TODAY = new Date(D.TODAY + 'T10:00:00');
  const fmtDate = (days, base) => { const d = new Date(base || TODAY); d.setDate(d.getDate() + days); return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const fmtIso = (iso) => new Date(iso + 'T10:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- design thinking lens ----------
     Each tag names the pain it answers (ranked in 01-research/04-pain-points-deep-dive.md), what the shopper feels
     with Serenity, and where in our design thinking funnel it came from. */
  const LENS = {
    F1: ['Doorstep Verdict', 'NEW', 'Pain #1 "They rejected my return and kept my money" (severity 5 × frequency 4 = 20)', 'You watch the photos being taken and the refund is decided before the courier leaves.', 'Rakesh, Priya', 'Empathy map: Feel ("treated as a suspect") · Journey low point: Return · Ideas I01, I02, I04–I07'],
    F2: ['Refund Clock', 'NEW', 'Pain #2 "There is no human. The bot loops and closes my ticket" (20)', 'You always know who has your case, how long they have left, and what you are owed if they are late.', 'Rakesh', 'Empathy map: Hear / Pain · Journey low point: Support · Ideas I11–I16, I20, I21'],
    F3: ['Fit Passport', 'NEW EXT.', 'Pain #3 "I\'m gambling on size every time" (20)', 'You pick a size with a reason, not a guess.', 'Priya', 'Empathy map: Think · Journey low point: Evaluate · Ideas I22–I26, I30'],
    F4: ['Shade Passport + Shade-safe Promise', 'NEW', 'Pain #3 "...and shade" (20): an opened lipstick usually cannot be returned', 'You can try a shade without the fear of being stuck with it.', 'Ananya', 'Empathy map: Think / Fear · Ideas I31, I32, I35, I37'],
    F5: ['Packed-for-you Proof', 'NEW', 'Pain #4 "Wrong item, empty box, and I have to prove it" (16)', 'You can see your parcel was packed right before it reaches you.', 'Ananya, Priya', 'Empathy map: Feel ("unboxing anxiety") · Journey low point: Unbox · Ideas I38–I41, I43, I44'],
    F6: ['Freshness & Source Label', 'NEW', 'Pain #5 "Is this genuine? Is it about to expire?" (15)', 'You know the unit is genuine and fresh before you buy it.', 'Ananya', 'Empathy map: Think / Fear · Ideas I46–I50, I52, I53'],
    F7: ['All-in Price + Price Lock', 'NEW', 'Pain #6 "The price I clicked isn\'t the price I pay" (15)', 'The price you clicked is the price you pay, and it stays put.', 'Rakesh', 'Empathy map: Say / Do · Journey low point: Checkout · Ideas I55–I61'],
    F8: ['Honest Reviews', 'NEW', 'Pain #7 "The 4.5★ reviews lie" (12)', 'You can tell what was filtered out and why.', 'Priya, Ananya', 'Empathy map: See / Hear · Ideas I63–I65, I68, I69'],
    F9: ['Good Shopper Score', 'NEW', 'Pains #1 and #3, hidden pain "being treated as a suspect"', 'Keeping what you buy earns perks; returning is never punished.', 'Priya, Ananya, Rakesh', 'Six Thinking Hats (Green) · Ideas I71, I72'],
    F10: ['Simple Mode', 'NEW EXT.', 'Second tier: built for metro English speakers', 'Large text, no timers, fewer banners, Hindi labels.', 'Rakesh', 'Co-creation · Ideas I73, I74'],
    F11: ['Notification budget', 'NEW EXT.', 'Second tier: notification spam', 'You decide how many offers reach you.', 'All', 'Idea I75'],
    X1: ['Shop the Look', 'STANDARD', 'Second tier: "I can\'t find the Instagram look"', 'A standard feature, kept in the background.', 'Priya', 'Cut by the novelty filter'],
    X2: ['Ask family for a second opinion', 'DEMO AID', 'New shoppers hand the phone to family (empathy map)', 'Optional.', 'Rakesh', 'Co-creation'],
    X3: ['Before / after', 'DEMO AID', 'Makes the redesign visible in class', 'Not a product feature.', 'All', 'Tool 1 Visualization']
  };
  const dt = (f) => { const l = LENS[f]; return `<div class="dt"><span class="dt-id">${f}</span><span class="dt-nov ${l[1] === 'STANDARD' || l[1] === 'DEMO AID' ? 'par' : ''}">${l[1]}</span> <b>${l[0]}</b> · <b>Solves:</b> ${l[2]} · <b>Feels like:</b> ${l[3]} · <b>Persona:</b> ${l[4]} · <b>From:</b> ${l[5]}</div>`; };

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
  const KEY = 'mykaa-demo-v4';
  const freshUser = (k) => ({
    bag: k === 'priya' ? [{ id: 1006, size: 'M', qty: 1 }] : k === 'ananya' ? [{ id: 1059, size: 'One Size', qty: 1 }] : [],
    saved: [], wish: k === 'priya' ? [1004, 1032, 1036] : k === 'ananya' ? [1048, 1054] : [1022],
    compare: [], recent: [], cases: seedCases(k),
    orders: JSON.parse(JSON.stringify(D.orders[k] || [])),
    profile: D.users[k].profile ? { ...D.users[k].profile } : null,
    pin: D.users[k].pin,
    notify: { orders: true, priceDrop: false, offers: false }
  });
  function seedCases(k) {
    const now = Date.now();
    return (D.cases[k] || []).map((c) => ({ id: c.id, order: c.order, item: c.item, kind: c.kind, agent: c.agent, status: c.status, stage: c.stage, note: c.note, opened: now - c.openedHours * 36e5, promised: now - c.promisedHours * 36e5, resolved: null, latePaid: 0 }));
  }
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
  const mapRet = (r) => r && !r.archived && { dbId: r.id, type: r.type, step: r.step, reason: r.reason, to: r.to_size, instant: r.instant, guarantee: r.guarantee, amount: r.amount, times: r.times || [], verdict: r.verdict, verdictNote: r.verdict_note };
  const mapCase = (tk, items) => { const it = items.find((x) => x.id === tk.item_id); return { id: tk.id, order: tk.order_id, itemId: tk.item_id, item: it ? it.product_id : null, kind: tk.kind || 'callback', agent: tk.agent, status: tk.status, stage: tk.stage || 1, note: tk.note, opened: Date.parse(tk.opened_at || tk.created_at), promised: Date.parse(tk.promised_at || tk.call_by), resolved: tk.resolved_at ? Date.parse(tk.resolved_at) : null, latePaid: tk.late_paid || 0 }; };
  async function loadUser(k) {
    const [pers, cart, wish, orders] = await Promise.all([
      API.select('personas', 'select=key,pin,profile,notify,trusted,keep_rate,account_months&key=eq.' + API.enc(k)),
      API.select('cart_items', 'select=*&order=id&archived=eq.false&persona=eq.' + API.enc(k)),
      API.select('wishlist', 'select=product_id&order=created_at&archived=eq.false&persona=eq.' + API.enc(k)),
      API.select('orders', 'select=*,order_items(*,returns(*)),support_tickets(*)&order=created_at&archived=eq.false&persona=eq.' + API.enc(k))
    ]);
    const pr = pers[0] || {};
    const st = G.users[k] || freshUser(k);
    st.pin = pr.pin || st.pin; st.profile = pr.profile || null; st.notify = pr.notify || st.notify;
    st.bag = cart.filter((c) => !c.saved_for_later).map((c) => ({ id: c.product_id, size: c.size, qty: c.qty }));
    st.saved = cart.filter((c) => c.saved_for_later).map((c) => ({ id: c.product_id, size: c.size, qty: c.qty }));
    st.wish = wish.map((w) => w.product_id);
    st.cases = [];
    st.orders = orders.map((o) => {
      (o.support_tickets || []).filter((tk) => !tk.archived).forEach((tk) => st.cases.push(mapCase(tk, o.order_items || [])));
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

  /* ---------- new promises: shared logic ---------- */
  const hashN = (str) => { let h = 7; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) % 1000003; return h; };
  // F3 Fit Passport: return rate per size, and the main reason, from this style's fit bias.
  function sizeReturns(p) {
    if (!isFitted(p)) return null;
    const list = p.allSizes, mid = Math.floor(list.length / 2), base = 100 - p.keepRate;
    return list.map((s, i) => {
      const off = p.bias === 'small' ? -(i - mid) : p.bias === 'large' ? i - mid : Math.abs(i - mid) * 0.4;
      const pct = clamp(Math.round(base * 0.55 + off * 6 + (hashN(p.id + s) % 7)), 3, 48);
      const reason = p.bias === 'small' ? (i <= mid ? (p.sizeKind === 'shoe' ? 'Too tight at the toe' : 'Too tight at the waist') : 'Length too long') :
        p.bias === 'large' ? (i >= mid ? 'Too loose at the shoulder' : 'Sleeves too long') : (i < mid ? 'A little snug' : i > mid ? 'A little loose' : 'Colour different from photo');
      return { size: s, pct, reason };
    });
  }
  // How each brand runs, learned from its styles. Used for the cross-brand size table.
  function brandShift(brand, kind) {
    const ps = P.filter((p) => p.brand === brand && p.sizeKind === kind && p.bias);
    if (!ps.length) return 0;
    const v = ps.reduce((s, p) => s + (p.bias === 'small' ? 1 : p.bias === 'large' ? -1 : 0), 0) / ps.length;
    return v > 0.34 ? 1 : v < -0.34 ? -1 : 0;
  }
  function fitPassport() {
    const pr = S.profile; if (!pr) return null;
    const sizes = D.SIZE_SETS.apparel, ui = sizes.indexOf(pr.usualSize);
    const cat = G.who === 'rakesh' ? 'men' : 'women';
    const brands = [...new Set(P.filter((p) => p.sizeKind === 'apparel' && p.cat === cat).map((p) => p.brand))];
    const rows = brands.map((b) => { const sh = brandShift(b, 'apparel'); return { brand: b, size: sizes[clamp(ui + sh, 0, sizes.length - 1)], note: sh > 0 ? 'runs small, go one up' : sh < 0 ? 'runs large, go one down' : 'true to size' }; });
    const shoeBrands = [...new Set(P.filter((p) => p.sizeKind === 'shoe').map((p) => p.brand))];
    const shoes = D.SIZE_SETS.shoe, si = shoes.indexOf(pr.shoe);
    const shoeRows = si < 0 ? [] : shoeBrands.map((b) => { const sh = brandShift(b, 'shoe'); return { brand: b, size: shoes[clamp(si + sh, 0, shoes.length - 1)], note: sh > 0 ? 'runs small' : sh < 0 ? 'runs large' : 'true to size' }; });
    const history = [];
    S.orders.forEach((o) => o.items.forEach((it) => { const p = byId[it.id]; if (!p || !isFitted(p) || o.stage < 4) return; history.push({ p, size: it.size, kept: !it.ret, to: it.ret && it.ret.to, reason: it.ret && it.ret.reason }); }));
    return { rows, shoeRows, history };
  }
  // F4 Shade Passport: your best shade in every foundation and concealer brand.
  function shadePassport() {
    const pr = S.profile; if (!pr) return null;
    const rows = [];
    P.filter((p) => ['foundation', 'concealer'].includes(p.type)).forEach((p) => { const sh = shadeInfo(p); if (sh) rows.push({ p, shade: sh.best.size, hex: sh.best.hex, score: sh.best.score }); });
    const kept = [];
    S.orders.forEach((o) => o.items.forEach((it) => { const p = byId[it.id]; if (p && p.shades && ['foundation', 'concealer'].includes(p.type) && o.stage >= 4) kept.push({ p, shade: it.size }); }));
    return { rows, kept };
  }
  const shadeSafe = (p, size) => { if (!p.shades || !S.profile) return false; const sh = shadeInfo(p); return !!sh && sh.best.size === size; };
  // F8 Honest Reviews: moderation ledger for each product.
  function modLedger(p) {
    const h = hashN('m' + p.id), published = Math.round(p.ratingCount * 0.31);
    const spam = 3 + (h % 9), abuse = h % 4, personal = (h >> 3) % 2;
    return { published, removed: spam + abuse + personal, spam, abuse, personal, negative: 0, still: clamp(p.keepRate - 6 + (h % 7), 55, 97) };
  }
  // F5 Packed-for-you Proof: packing photo, sealed weight and packer for each order.
  function packProof(o) {
    const h = hashN(o.id);
    const grams = o.items.reduce((s, it) => { const p = byId[it.id]; return s + (p.cat === 'beauty' ? 90 : p.sizeKind === 'shoe' ? 820 : p.cat === 'accessories' ? 260 : 340) * it.qty; }, 60) + (h % 40);
    const daysAgo = Math.max(0, Math.round((TODAY - new Date(o.date + 'T10:00:00')) / 864e5));
    return { grams, packer: 'PK-' + (100 + (h % 800)), seal: 'S' + (h % 90000 + 10000), at: fmtDate(-daysAgo), hub: ['Bhiwandi', 'Hoskote', 'Gurugram', 'Kolkata'][h % 4] };
  }
  // F6 Freshness & Source Label: source chain and a unit code for beauty items.
  function sourceChain(p) {
    const h = hashN('s' + p.id), dist = ['Lotus Distributors, Bhiwandi (authorised)', 'Aurum Beauty Supply, Delhi (authorised)', 'Coral Trade Links, Chennai (authorised)'][h % 3];
    return [{ k: 'Made by', v: p.brand, d: p.mfg ? 'on ' + fmtIso(p.mfg) : '' }, { k: 'Distributor', v: p.soldByBrand ? 'Direct from ' + p.brand : dist, d: 'Invoice #' + (h % 9000 + 1000) }, { k: 'Serenity warehouse', v: ['Bhiwandi', 'Hoskote', 'Gurugram'][h % 3], d: 'Stored at 18–24 °C' }];
  }
  const unitCode = (p, extra) => 'MYK-' + p.id + '-' + ((hashN(p.id + (extra || '')) % 900000) + 100000).toString(36).toUpperCase();
  function qrSvg(code) {
    let h = hashN(code); const n = 21, cells = [];
    const finder = (x, y) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let on;
      if (finder(x, y)) { const fx = x >= n - 7 ? x - (n - 7) : x, fy = y >= n - 7 ? y - (n - 7) : y; on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4); }
      else { h = (h * 1103515245 + 12345) % 2147483648; on = (h >> 16) % 2 === 0; }
      if (on) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
    }
    return `<svg viewBox="-1 -1 23 23" class="qr" role="img" aria-label="Unit code ${code}"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#1d1230">${cells.join('')}</g></svg>`;
  }
  // F9 Good Shopper Score: rewards a high keep rate instead of fining returns.
  function shopperScore(u) {
    if (!u || !u.trust || !u.trust.orders) return null;
    const score = u.trust.keepRate;
    const tier = score >= 90 ? 'Gold' : score >= 75 ? 'Silver' : 'Building';
    const perks = tier === 'Gold' ? ['Free express delivery on every order', 'A human calls back in 2 minutes', 'Early access to sales'] : tier === 'Silver' ? ['Free express delivery above ₹999', 'A human calls back in 5 minutes'] : ['Doorstep Verdict and the Refund Clock protect you anyway', 'A human calls back in 10 minutes'];
    const toNext = tier === 'Gold' ? 0 : Math.max(1, Math.ceil(((tier === 'Silver' ? 90 : 75) - score) / 1.5));
    return { score, tier, perks, toNext };
  }
  // F2 Refund Clock: what we owe if we are late (₹25 for each full day past the promise).
  const lateDays = (c) => Math.max(0, Math.floor(((c.resolved || Date.now()) - c.promised) / 864e5));
  const lateOwed = (c) => (c.resolved ? c.latePaid : (c.kind === 'callback' ? 0 : lateDays(c) * 25));
  const KIND = { appeal: 'Doorstep appeal', replacement: 'Instant replacement', authenticity: 'Doubt it? authenticity claim', refund: 'Where is my money?', callback: 'Call back' };
  function clockText(ms) {
    const d = ms - Date.now(), a = Math.abs(d), h = Math.floor(a / 36e5), m = Math.floor((a % 36e5) / 6e4), sec = Math.floor((a % 6e4) / 1e3);
    const txt = h >= 48 ? `${Math.floor(h / 24)}d ${h % 24}h` : `${h}h ${String(m).padStart(2, '0')}m ${String(sec).padStart(2, '0')}s`;
    return d >= 0 ? txt + ' left' : txt + ' late';
  }
  setInterval(() => { $$('[data-clock]').forEach((el) => { const ms = +el.dataset.clock; el.textContent = clockText(ms); el.classList.toggle('late', ms < Date.now()); }); }, 1000);
  const badgeNew = (txt) => `<span class="newchip">${txt || 'NEW'}</span>`;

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
        <div class="allin">${t('All-in price')} · 🔒 Price Lock</div>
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

  // The 9 new promises, in the order of the pains they answer. Each links to where it can be seen in the demo.
  const PROMISES = [
    ['F1', '🚪', 'Doorstep Verdict', 'Accepted at your door means final. Refund at once, with 4 photos you can see.', 'They rejected my return and kept my money', 'orders'],
    ['F2', '⏱️', 'Refund Clock', 'A named person, a deadline that counts down, and ₹25 a day to you if we are late.', 'There is no human. The bot closes my ticket.', 'orders'],
    ['F3', '📏', 'Fit Passport', 'Your size in every brand, and how often each size gets returned, before you buy.', 'I\'m gambling on size every time', 'p/1002'],
    ['F4', '🎨', 'Shade Passport', 'Your shade in every brand. Wrong shade? Return it even after one swatch.', 'An opened lipstick can\'t be returned', 'p/1047'],
    ['F5', '📦', 'Packed-for-you Proof', 'See your item being packed and the sealed weight. Mismatch means instant replacement.', 'Empty box, and I have to prove it', 'orders'],
    ['F6', '🔬', 'Freshness & Source Label', 'Batch, expiry and the months left on the unit you get, plus where it came from.', 'Is this genuine? Is it about to expire?', 'p/1047'],
    ['F7', '🔒', 'Price Lock', 'The listing price is the final price, held 24 h in your bag. If it drops within 7 days, we refund the gap.', 'The price I clicked isn\'t the price I pay', 'bag'],
    ['F8', '🧾', 'Honest Reviews', 'How many reviews we removed and why. Never for being negative.', 'The 4.5★ reviews lie', 'p/1002'],
    ['F9', '🏅', 'Good Shopper Score', 'Your keep rate earns free express delivery and priority help. No returner fees, ever.', 'Returning makes me feel like a suspect', 'profile']
  ];
  const promiseCard = (x) => `<a class="pcard" href="#/${x[5]}"><span class="pc-ico">${x[1]}</span><span class="pc-body"><span class="pc-pain">“${esc(x[4])}”</span><b>${x[2]}</b><span class="pc-txt">${esc(x[3])}</span></span><span class="pc-go">See it →</span></a>`;
  V.home = () => {
    const sc = shopperScore(U), who = G.who;
    const pick = (ids) => ids.map((id) => PROMISES.find((x) => x[0] === id));
    const tile = (id, name, pid) => `<a class="tile" href="#/c/${id}">${productArt(byId[pid])}<div>${t(name)}</div></a>`;
    const TILES = { women: ['Women', 1002], men: ['Men', 1021], beauty: ['Beauty', 1056], footwear: ['Footwear', 1031], accessories: ['Accessories', 1036] };
    const tiles = (order) => `<div class="tiles">${order.map((k) => tile(k, TILES[k][0], TILES[k][1])).join('')}</div>`;
    const looks = D.looks.map((l) => `<a class="look" href="#/look/${l.id}"><div class="look-art">${l.items.slice(0, 3).map((i) => productArt(byId[i])).join('')}</div><b>${esc(l.title)}</b><small>${esc(l.handle)} · Reel</small></a>`).join('');
    const rail = (title, items, link, opts) => items.length ? `<div class="sec-title">${title}${link ? ` <a href="${link}">View all</a>` : ''}</div>${grid(items.slice(0, 10), opts || { why: true })}` : '';
    const fitScore = (p) => { const f = fitInfo(p); return f && f.best.inStock ? f.best.score : 0; };
    const shadeScore = (p) => { const s = shadeInfo(p); return s ? s.best.score : 0; };
    const owed = S.cases.filter((c) => !c.resolved).reduce((s, c) => s + lateOwed(c), 0);
    const openCases = S.cases.filter((c) => !c.resolved);
    const caseStrip = openCases.length ? `<a class="mystrip" href="#/orders"><span class="ms-ico">⏱️</span><span><b>${openCases.length} open case${openCases.length > 1 ? 's' : ''} on your Refund Clock</b><small>${openCases.slice(0, 2).map((c) => esc(c.status)).join(' · ')}</small></span>${owed ? `<span class="ms-amt">₹${owed} owed to you</span>` : '<span class="ms-go">Track →</span>'}</a>` : '';
    const stat = (b, s) => `<div><b>${b}</b><span>${s}</span></div>`;
    const hero = (cls, eyebrow, h, p, ctas, stats) => `<section class="mk-hero ${cls}"><div class="mk-hero-txt"><span class="eyebrow">${eyebrow}</span><h2>${h}</h2><p>${p}</p><div class="row">${ctas}</div></div><div class="mk-hero-stats">${stats}</div></section>`;
    const promisesRow = (ids, title) => `<div class="sec-title">${title}</div><div class="pgrid">${pick(ids).map(promiseCard).join('')}</div>`;
    const scoreStat = sc ? stat(`${sc.score}%`, `Good Shopper Score · ${sc.tier}`) : '';

    if (who === 'priya') {
      const fp = fitPassport(), brands = fp ? fp.rows.length : 0;
      const fits = P.filter((p) => p.cat === 'women' && fitScore(p) >= 85).sort((a, b) => fitScore(b) - fitScore(a));
      const trend = P.filter((p) => (p.sub === 'Co-ords' || p.sub === 'Dresses')).sort((a, b) => (b.isNew - a.isNew) || b.popularity - a.popularity);
      const finish = P.filter((p) => p.sub === 'Heels & Flats' || p.sub === 'Handbags' || p.sub === 'Jewellery').sort((a, b) => b.popularity - a.popularity);
      return hero('priya', `Hi Priya · ${esc(U.city)}`, `Your size is sorted.<br><em>Go chase the trend.</em>`,
        `${esc(S.profile ? S.profile.usualSize : 'M')} in Tavi, Kaia Studio and ${Math.max(0, brands - 2)} more brands. Every dress and co-ord below shows the size that fits you and how often it comes back.`,
        `<a class="btn primary" href="#/c/women">Shop in my size</a><a class="btn ghost-l" href="#/profile">My Fit Passport</a>`,
        stat(esc(S.profile ? S.profile.usualSize : 'M'), `your size in ${brands} brands`) + stat(`${fits.length ? fitScore(fits[0]) : 90}%`, 'best fit score today') + stat('Free', 'exchange if our size is wrong') + scoreStat)
        + caseStrip
        + rail(`Fits you, ${esc(S.profile ? S.profile.usualSize : 'M')} ✓`, fits, '#/c/women')
        + `<div class="sec-title">From the Reels you saved</div><div class="looks">${looks}</div>${dt('X1')}`
        + rail('Trending co-ords and dresses', trend, '#/c/women')
        + promisesRow(['F3', 'F8', 'F7', 'F1'], 'Shop without the size gamble')
        + rail('Finish the look', finish, '#/c/accessories')
        + `<div class="sec-title">${t('Shop by category')}</div>${tiles(['women', 'footwear', 'accessories', 'beauty', 'men'])}`;
    }

    if (who === 'ananya') {
      const pr = S.profile || {}, base = P.find((p) => p.id === 1047), sh = base ? shadeInfo(base) : null;
      const matched = P.filter((p) => p.sizeKind === 'shade' && shadeScore(p) >= 80).sort((a, b) => shadeScore(b) - shadeScore(a));
      const months = (p) => p.expiry ? Math.round((new Date(p.expiry) - TODAY) / (30.4 * 864e5)) : 0;
      const skin = P.filter((p) => p.sizeKind === 'skin').sort((a, b) => months(b) - months(a));
      const bought = []; S.orders.forEach((o) => o.items.forEach((it) => { const p = byId[it.id]; if (p && p.cat === 'beauty' && !bought.includes(p)) bought.push(p); }));
      return hero('ananya', `Hi Ananya · ${esc(pr.skinType || 'Combination')} skin · ${esc(pr.undertone || 'neutral')} undertone`, `${sh ? esc(sh.best.size) : 'Your shade'},<br><em>in every brand.</em>`,
        'Foundations, concealers and lipsticks matched to your skin, from batches with at least 12 months left on the unit you get.',
        `<a class="btn primary" href="#/c/beauty">Shop my shades</a><a class="btn ghost-l" href="#/profile">My Shade Passport</a>`,
        stat(`${matched.length}`, 'products in your shade') + stat('12+ months', 'shelf life on every unit') + stat('1 swatch', 'and a wrong shade still goes back') + scoreStat)
        + caseStrip
        + rail('Matched to your shade', matched, '#/c/beauty')
        + rail(`For ${esc((pr.skinType || 'combination').toLowerCase())} skin · freshest batches first`, skin, '#/c/beauty')
        + promisesRow(['F4', 'F6', 'F5', 'F2'], 'Beauty you can trust')
        + rail('Buy again', bought, '#/orders')
        + `<div class="sec-title">${t('Shop by category')}</div>${tiles(['beauty', 'women', 'accessories', 'footwear', 'men'])}`;
    }

    if (who === 'rakesh') {
      const under = P.filter((p) => (p.cat === 'men' || p.sub === 'Sneakers' || p.sub === 'Watches') && p.price <= 999).sort((a, b) => a.price - b.price);
      const inSize = P.filter((p) => p.cat === 'men' && fitScore(p) >= 80).sort((a, b) => b.rating - a.rating);
      const kept = P.filter((p) => (p.cat === 'men' || p.sub === 'Sneakers') && p.codAvailable).sort((a, b) => b.keepRate - a.keepRate);
      return hero('rakesh', 'Namaste Rakesh · Indore', `The price you see<br><em>is the price you pay.</em>`,
        'Pay on delivery with no extra fee. Your return is decided at your door. If anything goes wrong, a named person calls you back.',
        `<a class="btn primary" href="#/c/men">Shop men</a><button class="btn ghost-l" data-act="simple">${G.simple ? '✓ Simple mode on' : 'Turn on Simple mode'}</button><button class="btn ghost-l" data-act="lang">${G.lang === 'hi' ? 'English' : 'हिंदी में देखें'}</button>`,
        stat('₹0', 'cash on delivery fee') + stat(owed ? `₹${owed}` : '₹25/day', owed ? 'owed to you for our delay' : 'to you if we are late') + stat('At your door', 'return decided with photos') + scoreStat)
        + caseStrip
        + rail('Under ₹999, all-in', under, '#/c/men?sort=price')
        + rail(`Shirts and tees in your size, ${esc(S.profile ? S.profile.usualSize : 'L')}`, inSize, '#/c/men')
        + promisesRow(['F7', 'F1', 'F2', 'F9'], 'No surprises')
        + rail('Most kept by buyers · pay on delivery', kept, '#/c/men')
        + `<div class="sec-title">${t('Shop by category')}</div>${tiles(['men', 'footwear', 'accessories', 'beauty', 'women'])}`;
    }

    // Guest
    const popular = P.slice().sort((a, b) => b.popularity - a.popularity);
    return hero('guest', 'Welcome to Serenity', `You choose the style.<br><em>We carry the risk.</em>`,
      'Returns decided at your door. A named person if anything goes wrong. The price on the card is the price you pay.',
      `<button class="btn primary" data-act="onboard">Set up my Fit & Shade Passport</button><a class="btn ghost-l" href="#/promises">See all 9 promises</a>`,
      stat('₹0', 'added at checkout, ever') + stat('Final at the door', 'no warehouse can reject your return later') + stat('₹25/day', 'paid to you when we are late') + stat('30 sec', 'to set up your Fit Passport'))
      + `<div class="sec-title">The Serenity promises ${badgeNew()}</div><div class="pgrid">${PROMISES.map(promiseCard).join('')}</div>`
      + rail('Popular right now', popular, '#/c/all', {})
      + `<div class="sec-title">${t('Shop by category')}</div>${tiles(['women', 'men', 'beauty', 'footwear', 'accessories'])}`
      + rail('Real price drops', P.filter((p) => p.price <= Math.min(...p.priceHistory) && p.disc >= 20), '#/c/all?sort=disc', {})
      + `<div class="sec-title quiet">Shop the Look</div><div class="looks quiet-row">${looks}</div>${dt('X1')}`;
  };

  /* ---------- all promises: the pain and what the shopper gets ---------- */
  V.promises = () => {
    const rows = [
      ['F1', 'Return rejected after pickup, money held', 'Courier photographs it at your door. Accepted there is final, refund at once. Declined? One-tap appeal, a human decides in 24 h.'],
      ['F2', 'Bot loops, ticket closed without a fix', 'Every money issue gets a named owner, a live countdown and ₹25 a day if late. Only you can close it.'],
      ['F3', 'Size is a gamble', 'Your size in every brand, a fit score, and the return rate of each size with its top reason.'],
      ['F4', 'Wrong shade is a sunk cost', 'Your shade mapped across brands, and a wrong shade can be returned even after one swatch.'],
      ['F5', 'Empty box, wrong item, "prove it"', 'Packing photo, sealed weight and packer ID before delivery. Mismatch plus a short video means instant replacement.'],
      ['F6', 'Fake or expired beauty', 'Batch, manufacture date, guaranteed months left, source chain and a unit code. "Doubt it?" accepts opened products and refunds while the lab tests.'],
      ['F7', 'Fees appear at checkout', 'The listing price includes every fee and never changes up to payment. Bag price held for 24 h; if it drops within 7 days, the difference is refunded.'],
      ['F8', 'Reviews feel fake or filtered', 'Moderation ledger (how many held back and why, never for being negative), people-like-me filter, returns-rate badge.'],
      ['F9', 'Punished for returning', 'A Good Shopper Score that rewards keeping, with rules shown. A return caused by us never counts.']
    ];
    return `<h2>The 9 Serenity promises</h2><p class="lead-line">“You choose the style. We carry the risk.”</p><p class="muted">Nine promises. Each one takes a risk off you.</p>
    <div class="pgrid">${PROMISES.map(promiseCard).join('')}</div>
    <div class="sec-title">The pain, and what you get instead</div>
    <div class="scroll-x"><table class="cmpt gap"><tr><th>#</th><th>Shopper pain</th><th class="mk">With Serenity</th></tr>
    ${rows.map((r) => `<tr><th>${r[0]}</th><td><b>${r[1]}</b></td><td class="mk">${r[2]}</td></tr>`).join('')}</table></div>`;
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
    // Full spread across all ratings (not just the written reviews): a smooth curve around the average, never hiding 1-2 star ratings.
    const rt = +p.rating || 4.2, w = [1, 2, 3, 4, 5].map((s) => Math.max(Math.exp(-Math.pow(s - rt - 0.4, 2) / 1.3), 0.04));
    p.reviews.forEach((r) => { w[r.stars - 1] += 0.08; });
    const n = w.reduce((a, b) => a + b, 0), counts = w;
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
    const guaranteedMonths = monthsLeft >= 24 ? 18 : 12;
    const sr = sizeReturns(p);
    const isShade = p.sizeKind === 'shade';
    let sizeBlock = '';
    if (p.allSizes.length > 1) {
      const scored = f ? f.scores : sh ? sh.scores : p.allSizes.map((s) => ({ size: s, inStock: p.sizes.includes(s) }));
      const best = f ? f.best : sh ? sh.best : null;
      const fp = f ? fitPassport() : null;
      const brandRow = fp ? fp.rows.find((r) => r.brand === p.brand) || fp.shoeRows.find((r) => r.brand === p.brand) : null;
      const others = fp ? (p.sizeKind === 'shoe' ? fp.shoeRows : fp.rows).filter((r) => r.brand !== p.brand).slice(0, 3) : [];
      const spp = sh ? shadePassport() : null;
      const otherShades = spp ? spp.rows.filter((r) => r.p.brand !== p.brand && r.p.type === p.type).slice(0, 3) : [];
      sizeBlock = `
        <div class="row between"><b>${isShade ? t('Select shade') : t('Select size')}</b>${isShade ? '' : '<button class="link" data-act="sizechart">Size chart ›</button>'}</div>
        <div class="sizes ${isShade ? 'shades' : ''}">${scored.map((s) => {
          const sw = isShade ? p.shades.find((x) => x.name === s.size) : null;
          return `<button class="size ${best && best.size === s.size ? 'rec' : ''}" data-act="size" data-size="${esc(s.size)}" ${s.inStock ? '' : 'disabled title="Out of stock"'}>${sw ? `<i class="sw" style="background:${sw.hex}"></i>` : ''}<span>${esc(isShade ? s.size.replace(/^\d+ /, '') : s.size)}</span>${s.score ? `<small>${s.score}%</small>` : ''}</button>`;
        }).join('')}</div>
        ${f ? `<div class="mkcard fit"><div class="mk-head"><span class="mk-ico">📏</span><div><span class="mk-kicker">Fit Passport</span><h4>${p.sizeKind === 'waist' ? 'Waist ' : ''}${esc(f.best.size)} fits you · ${f.best.score}%</h4></div>${badgeNew('NEW')}</div>
          <div class="mk-big">${brandRow ? `In <b>${esc(p.brand)}</b> you are <b>${esc(brandRow.size)}</b> (${brandRow.note})` : ''}${others.length ? ` · ${others.map((r) => `${esc(r.brand)} <b>${esc(r.size)}</b>`).join(' · ')}` : ''}</div>
          ${sr ? `<div class="sizeret"><div class="sr-h">How often each size comes back</div>${sr.map((x) => `<div class="sr-row ${x.size === f.best.size ? 'me' : ''}"><span>${esc(x.size)}</span><i><b style="width:${x.pct * 2}%"></b></i><span>${x.pct}% returned</span><small>${x.pct >= 18 ? esc(x.reason) : 'mostly kept'}</small></div>`).join('')}</div>` : ''}
          <details><summary>Why this size?</summary><ul>${f.why.map((w) => `<li>${w}</li>`).join('')}</ul><div class="small">Score starts at 70, +15 for your usual size, ±10 for how this style runs, +5 when most people like you kept it. <a href="#/profile">See my Fit Passport</a></div></details>
          <div class="mk-foot">🛡️ Fit Guarantee: buy the size we recommend and if it does not fit, the exchange is free and ships the moment we pick up.</div></div>${dt('F3')}` : ''}
        ${sh ? `<div class="mkcard shade"><div class="mk-head"><span class="mk-ico">🎨</span><div><span class="mk-kicker">Shade Passport</span><h4><i class="sw big" style="background:${sh.best.hex}"></i> ${esc(sh.best.size)} · ${sh.best.score}% match</h4></div>${badgeNew('NEW')}</div>
          <div class="mk-big">Matched to your skin: depth ${S.profile.skinDepth}/100, ${esc(S.profile.undertone)} undertone, ${esc(S.profile.skinType.toLowerCase())}.${otherShades.length ? ` Your shade elsewhere: ${otherShades.map((r) => `<span class="shx"><i class="sw" style="background:${r.hex}"></i>${esc(r.p.brand)} ${esc(r.shade)}</span>`).join(' ')}` : ''}</div>
          <div class="tones3">${[['Light', '#f1cfb0'], ['Medium', '#c68a5a'], ['Deep', '#7a4a2c']].map(([n, c]) => `<span><i style="background:${c}"><b style="background:${sh.best.hex}"></b></i>${n} skin</span>`).join('')}<button class="link light" data-act="quiz">Not sure of your undertone? 3 questions</button></div>
          <div class="mk-foot">🛡️ <b>Shade-safe Promise:</b> buy the shade we match and if it is wrong on you, return it even after one swatch.</div></div>${dt('F4')}` : ''}
        ${!S.profile && (isFitted(p) || p.shades) ? `<div class="box onboard"><div><b>Which ${isShade ? 'shade' : 'size'} will work for you?</b><div class="muted">Answer 5 quick questions. We will show your size or shade in every brand.</div></div><button class="btn primary sm" data-act="onboard">Set up in 30 sec</button></div>` : ''}`;
    }
    const fees = p.fees, lock = `<div class="mkcard lock"><div class="mk-head"><span class="mk-ico">🔒</span><div><span class="mk-kicker">All-in Price + Price Lock</span><h4>${inr(p.price)} is what you pay. Locked.</h4></div>${badgeNew('NEW')}</div>
      <div class="receipt"><span>MRP <b>${inr(p.mrp)}</b></span><i>→</i><span>Discount <b class="save">−${inr(p.mrp - p.price)}</b></span><i>→</i><span>Delivery and fees <b>${fees.delivery ? inr(fees.delivery) + ' included' : '₹0'}</b></span><i>→</i><span class="you">You pay <b>${inr(p.price)}</b></span></div>
      <div class="mk-foot">No platform, packaging or COD fee. If your checkout total is ever higher than this, we refund the difference automatically.</div></div>`;
    const fresh = p.batch ? `<div class="mkcard fresh"><div class="mk-head"><span class="mk-ico">🔬</span><div><span class="mk-kicker">Freshness & Source Label</span><h4>At least ${guaranteedMonths} months left on your unit, or a free return</h4></div>${badgeNew('NEW')}</div>
        <div class="freshgrid"><div><small>Batch</small><b>${p.batch}</b></div><div><small>Made</small><b>${fmtIso(p.mfg)}</b></div><div><small>Expires</small><b>${fmtIso(p.expiry)}</b></div><div><small>Shelf life today</small><b>${monthsLeft} months</b></div></div>
        <div class="chain">${sourceChain(p).map((c, i) => `<div class="ch"><span class="ch-n">${i + 1}</span><div><small>${c.k}</small><b>${esc(c.v)}</b><small>${esc(c.d)}</small></div></div>`).join('<span class="ch-arrow">→</span>')}</div>
        <div class="row unitrow">${qrSvg(unitCode(p))}<div class="small"><b>Every unit carries its own code</b> (${unitCode(p)}). Scan it to see this label.<br>Think it is fake? <b>"Doubt it?"</b> accepts opened products and refunds you while the brand's lab tests it.</div></div></div>${dt('F6')}` :
      `<div class="box auth"><h4>🔒 Genuine</h4><div class="authgrid"><div><small>Source</small><b>${p.soldByBrand ? 'Sourced directly from ' + esc(p.brand) : 'Authorised distributor, invoice verified'}</b></div><div><small>Seller</small><b>Serenity Retail (fulfilled by us)</b></div><div><small>Packed with</small><b>Photo and sealed weight</b></div></div></div>`;
    const led = modLedger(p);
    const retChip = sr ? (() => { const r = sr.reduce((a, b) => (b.pct > a.pct ? b : a)); return `<span class="tag pink">Returned by ${100 - p.keepRate}% · top reason: ${esc(r.reason.toLowerCase())}</span>`; })() : `<span class="tag">Returned by ${100 - p.keepRate}%</span>`;
    return `<div class="crumbs"><a href="#/">Home</a> / <a href="#/c/${p.cat}">${t(cat.name)}</a> / ${esc(p.sub)} / <b>${esc(p.brand)}</b></div>
    <div class="pdp">
      <div class="gallery">${[0, 1, 2, 0].map((v, i) => productArt(p, i === 3 ? 1 : v)).join('')}</div>
      <div>
        <h1>${esc(p.brand)}</h1><div class="sub">${esc(p.name)}</div>
        <a href="#reviews" class="rating-pill" data-act="jump-reviews">${p.rating} ★ <span class="muted">| ${p.ratingCount.toLocaleString('en-IN')} ratings · ${keptPct}% kept it</span></a>
        <hr class="hr">
        <div class="price"><b>${inr(p.price)}</b>${p.disc ? `<s>MRP ${inr(p.mrp)}</s><span class="off">(${p.disc}% OFF)</span>` : ''}</div>
        <div class="muted small">${p.price <= minH ? '<b class="save">Lowest price in 30 days</b>' : `30-day low was ${inr(minH)}`} <span class="spark">${p.priceHistory.map((v) => `<i style="height:${25 + ((v - minH) / Math.max(1, maxH - minH)) * 75}%"></i>`).join('')}</span> · no timers, no fake stock alerts</div>
        ${lock}${dt('F7')}
        ${sizeBlock}
        <div class="cta-row"><button class="btn primary" data-act="add" data-id="${p.id}">👜 ${t('Add to bag')}</button><button class="btn" data-act="wish" data-id="${p.id}">${S.wish.includes(p.id) ? '♥ Wishlisted' : '♡ ' + t('Wishlist')}</button></div>
        ${fresh}
        <div class="box quietbox"><div class="row between"><h4 class="top0">${t('Delivery')}</h4></div>
          <div class="row pin"><input id="pin" value="${esc(S.pin)}" maxlength="6" inputmode="numeric" aria-label="Pincode"><button class="btn sm" data-act="pin">Check</button></div>
          <div class="promise">📦 ${t('Arrives by')} <b>${fmtDate(days)}</b>. Late? It goes on your Refund Clock at ₹25 a day.</div>
          <ul class="small">
            <li>${p.returnDays ? `${p.returnDays}-day free pickup. <b>Doorstep Verdict:</b> accepted at your door means the refund starts right there.` : isShade ? 'Shade-safe: a wrong matched shade can be returned after one swatch. Damaged, expired or fake items are refunded at once.' : 'Hygiene item, not returnable once opened. Damaged, expired or fake items are refunded at once.'}</li>
            <li>${p.codAvailable ? t('Pay on delivery') + ' available, ₹0 COD fee' : 'Prepaid only for this item'}</li>
          </ul></div>
      </div>
    </div>
    <section class="reviews" id="reviews">
      <div class="sec-title">${t('Ratings & reviews')} ${badgeNew('Honest Reviews · NEW')}</div>
      <div class="ledger"><span class="lg-ico">🧾</span><div><b>${led.removed} of ${(led.published + led.removed).toLocaleString('en-IN')} written reviews held back</b>: ${led.spam} spam, ${led.abuse} abusive, ${led.personal} off-topic. <b class="zero">None held back for being negative.</b><div class="small muted">${led.still}% still use it after 30 days (we ask every buyer). Reviews written for a free sample are labelled.</div></div>${retChip}</div>
      <div class="revtop"><div class="big">${p.rating} ★<small>${p.ratingCount.toLocaleString('en-IN')} ratings</small></div><div class="bars">${ratingBars(p)}</div><div class="kept"><b>${keptPct}%</b><small>of buyers kept it</small><b>${verified}/${p.reviews.length}</b><small>reviews from verified buyers</small></div></div>
      <div class="row" id="revFilters">${['All', 'People like me', 'Verified only', 'With photos', 'Critical (1–3★)'].map((x, i) => `<button class="chip ${i === 0 ? 'on' : ''}" data-act="revf" data-v="${x}">${x === 'People like me' ? '👥 ' : ''}${x}</button>`).join('')}</div>
      ${dt('F8')}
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
      r.map((x) => `<div class="rv"><div class="row"><span class="stars ${x.stars <= 2 ? 'low' : x.stars === 3 ? 'mid' : ''}">${x.stars} ★</span>${x.verified ? '<span class="tag green">✓ Verified buyer</span>' : '<span class="tag">Not verified</span>'}${x.height ? `<span class="tag">${x.height} cm · ${x.body} · usually ${esc(x.usual)} · kept ${esc(x.sizeKept)}</span>` : ''}${x.skinDepth != null ? `<span class="tag">${x.skinType} skin${x.shadeBought ? ' · bought ' + esc(x.shadeBought) : ''}</span>` : ''}${x.kept ? '<span class="tag green">Kept it</span>' : '<span class="tag pink">Returned</span>'}${hashN(x.user + x.text) % 9 === 0 ? '<span class="tag amber">Got a free sample</span>' : ''}</div>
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
      <div class="lockline">🔒 <b>Price Lock:</b> this matches the listing prices. If you are ever charged more, the gap comes back to you automatically.</div>
      ${note || ''}${cta}
      <button class="pledge" data-act="pledge">🛡️ No dark patterns pledge</button></div>`;
  }

  V.bag = () => {
    if (!S.bag.length) return `<div class="empty"><h3>Your bag is empty</h3><p>Items you add will show up here.</p><a class="btn primary" href="#/wishlist">Add from wishlist</a></div>${savedHtml()}`;
    const t0 = bagTotals(S.bag);
    return `<div class="steps"><span class="on">BAG</span> ─── <span>CHECKOUT</span></div>
    <div class="two"><div>
      <div class="box row between top0"><span>Deliver to: <b>${esc(U.short)}, ${esc(S.pin)}</b></span><button class="btn sm" data-act="share-cart">👪 Ask family for a second opinion</button></div>
      ${dt('X2')}
      ${S.bag.map((it, idx) => { const p = byId[it.id]; const r = recommend(p); return `<div class="line"><a href="#/p/${p.id}">${productArt(p)}</a><div>
        <b>${esc(p.brand)}</b><div class="muted">${esc(p.name)}</div>
        <div class="ctl">${p.allSizes.length > 1 ? `<select data-act="bag-size" data-i="${idx}" aria-label="Size">${p.sizes.map((s) => `<option ${s === it.size ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}
          <select data-act="bag-qty" data-i="${idx}" aria-label="Quantity">${[1, 2, 3, 4, 5].map((q) => `<option ${q === it.qty ? 'selected' : ''}>${q}</option>`).join('')}</select></div>
        ${r ? (r.size === it.size ? `<div class="tag green mt6">✓ ${p.shades ? 'Shade match' : 'Fits you'} ${r.score}%${!p.shades ? ' · Fit Guarantee' : ' · Shade-safe'}</div>` : `<div class="tag amber mt6">Heads up: ${esc(r.size)} suits you better (${r.score}%)</div>`) : ''}
        <div class="price"><b>${inr(p.price * it.qty)}</b>${p.disc ? `<s>${inr(p.mrp * it.qty)}</s><span class="off">${p.disc}% OFF</span>` : ''} <span class="tag lockt">🔒 locked</span></div>
        <details class="small why-price"><summary>Where did my discount go?</summary>MRP ${inr(p.mrp * it.qty)} → discount −${inr((p.mrp - p.price) * it.qty)} → delivery and fees ₹0 extra → <b>you pay ${inr(p.price * it.qty)}</b></details>
        <div class="small">📦 ${t('Arrives by')} <b>${fmtDate(deliveryDays(p, S.pin))}</b> · ${p.returnDays ? `${p.returnDays}-day returns` : 'Non-returnable'}</div>
        <div class="ctl"><button class="btn sm" data-act="bag-later" data-i="${idx}">Save for later</button><button class="btn sm" data-act="bag-wish" data-i="${idx}">Move to wishlist</button><button class="btn sm" data-act="bag-rm" data-i="${idx}">Remove</button></div>
      </div></div>`; }).join('')}
      ${savedHtml()}
    </div>${summaryBox(t0, `<a class="btn primary block" href="#/checkout">${t('Place order')}</a>`, '<div class="muted small">This total will not change at payment.</div>')}${dt('F7')}</div>`;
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
      <div class="row center"><a class="btn primary" href="#/orders">${t('Track order')}</a><a class="btn" href="#/">Continue shopping</a></div>
      <div class="box soft small mt12">📦 <b>Packed-for-you Proof</b> will appear on this order once it is packed: a photo of your item, the sealed weight and the packer's ID.</div></div>${dt('F5')}`;
  };

  /* ---------- orders: Doorstep Verdict, Refund Clock, Packed-for-you Proof ---------- */
  const STAGES = ['Ordered', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
  const RSTEPS = ['Return requested', 'Pickup scheduled', 'Doorstep Verdict', 'Refunded at your door'];
  const XSTEPS = ['Exchange requested', 'Pickup scheduled', 'Doorstep Verdict', 'New size shipped'];
  const ANGLES = ['Front', 'Back', 'Label / tag', 'Close-up'];
  function refundAmount(o, it) { return byId[it.id].price * it.qty; }
  const photos = (p, cls) => `<div class="vphotos ${cls || ''}">${ANGLES.map((a, i) => `<figure class="vp vp${i}">${productArt(p, i % 3)}<figcaption>${a}</figcaption></figure>`).join('')}</div>`;
  function trackerHtml(o, it, k) {
    const r = it.ret, steps = r.type === 'exchange' ? XSTEPS : o.pay === 'cod' ? RSTEPS.slice(0, 3).concat('Refund sent to your bank') : RSTEPS, p = byId[it.id];
    const amt = refundAmount(o, it), done = r.step >= 4, declined = r.verdict === 'declined';
    const appeal = S.cases.find((c) => c.kind === 'appeal' && c.order === o.id && c.item === it.id);
    const to = o.pay === 'cod' ? 'your bank / UPI' : 'your original payment';
    let verdict = '';
    if (r.step >= 3 && r.verdict === 'accepted') verdict = `<div class="verdict ok"><div class="vh">✓ Accepted at your door${r.verdictNote ? ' (' + esc(r.verdictNote) + ')' : ''}. This is final: it cannot be rejected later at a warehouse.</div>${photos(p)}<div class="small">Courier Ramesh K. took these 4 photos with you watching. ${r.type === 'exchange' ? 'Your new size shipped at once.' : r.step >= 4 ? `${inr(amt)} sent to ${to}${o.pay === 'cod' ? '' : ' at the door'}. Store credit only if you choose it, and it never expires.` : `${inr(amt)} is on its way to ${to}. Track it on the Refund Clock above.`}</div></div>`;
    else if (declined) verdict = `<div class="verdict no"><div class="vh">✕ Declined at the door: ${esc(r.verdictNote || 'condition did not match')}</div>${photos(p, 'warn')}<div class="small">You saw the same photos the courier took. A person, not a bot, reviews any appeal within 24 hours.</div>
      ${appeal ? `<div class="small mt6">⏱️ Appeal ${esc(appeal.id)} is with <b>${esc(appeal.agent)}</b>. ${appeal.stage >= 3 ? esc(appeal.status) : 'Follow it on the Refund Clock above.'}</div>` : `<button class="btn sm primary mt6" data-act="appeal" data-o="${o.id}" data-k="${k}">Appeal with these photos (one tap)</button>`}</div>`;
    const tag = done ? (r.type === 'exchange' ? 'New size shipped' : t('Refund credited')) : declined ? (appeal && appeal.stage >= 3 ? 'Appeal accepted' : 'Under appeal') : r.type === 'exchange' ? 'Pickup ' + fmtDate(1) : 'Refund at pickup, ' + fmtDate(1);
    return `<div class="rtrack"><div class="row between"><b>${r.type === 'exchange' ? `Exchange to ${esc(r.to)}` : `Refund of ${inr(amt)} to ${to}`}</b>
      <span class="tag ${done ? 'green' : declined ? 'pink' : 'amber'}">${tag}</span></div>
      <div class="track">${steps.map((s, i) => `<div class="st ${i < r.step ? 'done' : ''} ${i === r.step - 1 ? 'now' : ''} ${i === 2 && declined ? 'bad' : ''}"><i></i>${s}${r.times[i] ? `<em>${fmtIso(r.times[i])}</em>` : ''}</div>`).join('')}</div>
      ${verdict}
      <div class="muted small">Reason: ${esc(r.reason)}${r.guarantee ? ' · 🛡️ Fit Guarantee exchange' : ''}</div>
      ${r.step === 2 ? `<button class="btn sm ghost-dark" data-act="advance" data-o="${o.id}" data-k="${k}">▶ Courier arrives at the door</button>` : !done && !declined ? `<button class="btn sm ghost-dark" data-act="advance" data-o="${o.id}" data-k="${k}">▶ Complete</button>` : ''}</div>`;
  }
  function caseRow(c) {
    const p = c.item ? byId[c.item] : null, late = lateDays(c), owed = lateOwed(c);
    const closed = !!c.resolved;
    return `<div class="clock ${closed ? 'closed' : ''} ${!closed && late ? 'is-late' : ''}">
      <div class="ck-l"><span class="ck-kind">${KIND[c.kind] || 'Case'}</span><b>${p ? esc(p.brand) + ' · ' + esc(p.name) : 'Order ' + esc(c.order)}</b>
        <div class="small">${esc(c.status)}</div>
        <div class="small owner">👤 Owner: <b>${esc(c.agent)}</b> · case ${esc(c.id)}${closed ? '' : ` · <button class="link" data-act="call-owner" data-c="${c.id}">Call ${esc(c.agent)}</button>`}</div>
        ${c.note ? `<div class="small muted">Your note: “${esc(c.note)}”</div>` : ''}
        ${c.kind === 'callback' ? '' : (() => { const lvl = closed ? 0 : late >= 2 ? 3 : late >= 1 ? 2 : 1; return `<div class="ladder">${[esc(c.agent) + ' (owner)', 'Rohit (supervisor)', 'Grievance officer'].map((x, i) => `<span class="${i + 1 === lvl ? 'on' : i + 1 < lvl ? 'past' : ''}">${x}</span>`).join('<i>→</i>')}</div>`; })()}</div>
      <div class="ck-r">${closed ? `<span class="ck-time done">Closed by you</span>` : `<span class="ck-small">Promised by ${new Date(c.promised).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span><span class="ck-time" data-clock="${c.promised}">${clockText(c.promised)}</span>`}
        ${owed ? `<span class="ck-pay">₹${owed} ${closed ? 'paid to you for the delay' : `owed to you so far (${late} day${late > 1 ? 's' : ''} late)`}</span>` : c.kind === 'callback' ? '' : '<span class="ck-small">₹25 a day to you if we miss this</span>'}
        ${closed ? '' : `<div class="row"><button class="btn sm" data-act="case-resolve" data-c="${c.id}">✓ It's fixed, close it</button><button class="btn sm ghost-dark" data-act="case-advance" data-c="${c.id}">▶ Next step</button></div>`}</div></div>`;
  }
  function packHtml(o) {
    if (o.stage < 1) return '';
    const pk = packProof(o), first = byId[o.items[0].id];
    return `<div class="packed"><div class="pk-photo">${productArt(first)}<span class="tape"></span><span class="pk-label">${pk.grams} g · ${pk.seal}</span></div>
      <div class="pk-info"><span class="mk-kicker dark">📦 Packed-for-you Proof ${badgeNew('NEW')}</span><div class="small">Packed ${pk.at} at ${pk.hub} by <b>${pk.packer}</b>. Sealed weight <b>${pk.grams} g</b>, seal <b>${pk.seal}</b>.</div>
        ${o.stage >= 4 ? `<div class="small mt6">Parcel lighter, heavier or not what is in this photo? <button class="btn sm" data-act="mismatch" data-o="${o.id}">Record unboxing, get a replacement now</button></div>` : '<div class="small muted mt6">Check the weight and seal when it arrives. If they do not match, you get an instant replacement.</div>'}</div></div>`;
  }
  V.orders = () => {
    const inflight = [];
    S.orders.forEach((o) => o.items.forEach((it) => { if (it.ret && it.ret.type === 'refund' && it.ret.step < 4) inflight.push({ o, it }); }));
    const credited = [];
    S.orders.forEach((o) => o.items.forEach((it) => { if (it.ret && it.ret.type === 'refund' && it.ret.step >= 4) credited.push({ o, it }); }));
    const open = S.cases.filter((c) => !c.resolved), closed = S.cases.filter((c) => c.resolved);
    const paidLate = S.cases.reduce((s, c) => s + lateOwed(c), 0), openLate = S.cases.some((c) => !c.resolved && lateOwed(c));
    const sc = shopperScore(U);
    const clock = `<div class="clockband"><div class="cb-head"><div><span class="mk-kicker">⏱️ Refund Clock ${badgeNew('NEW')}</span><h3>${t('Where is my money?')} ${inflight.length ? inr(inflight.reduce((s, x) => s + refundAmount(x.o, x.it), 0)) + ' on its way back' : 'Nothing pending'}</h3>
        <div class="small">${inflight.map((x) => `${esc(byId[x.it.id].brand)}: ${x.it.ret.verdict === 'declined' ? 'under appeal' : RSTEPS[x.it.ret.step - 1].toLowerCase()}`).join(' · ') || 'Every rupee you are owed is accounted for.'}${credited.length ? ` · ${credited.length} refund${credited.length > 1 ? 's' : ''} already credited (${inr(credited.reduce((s, x) => s + refundAmount(x.o, x.it), 0))})` : ''}${paidLate ? ` · <b>₹${paidLate} ${openLate ? 'owed' : 'paid'} to you for our delays</b>` : ''}</div></div>
      ${sc ? `<a class="scorechip" href="#/profile"><b>${sc.score}</b><span>Good Shopper Score · ${sc.tier}</span></a>` : ''}</div>
      ${open.length ? open.map(caseRow).join('') : '<div class="small cb-empty">No open cases. Any problem with money, a return or a parcel opens here with a named person and a deadline.</div>'}
      ${closed.length ? `<details class="cb-closed"><summary>${closed.length} closed case${closed.length > 1 ? 's' : ''}</summary>${closed.map(caseRow).join('')}</details>` : ''}
      <div class="small cb-rule">Rules: a named person owns every case and you can reach them in 2 taps. Late cases climb the ladder to a supervisor, then the grievance officer. For every full day we are late, ₹25 goes to your original payment method automatically. Only you can mark a case fixed.</div></div>`;
    if (!S.orders.length) return `<h2>${t('My orders')}</h2>${clock}<div class="empty"><h3>No orders yet</h3></div>`;
    return `<h2>${t('My orders')}</h2>${clock}${dt('F2')}` + [...S.orders].reverse().map((o) => {
      const cb = S.cases.find((c) => c.kind === 'callback' && c.order === o.id && !c.resolved);
      return `<div class="order"><div class="row between"><div><b>${o.id}</b> · ${fmtIso(o.date)} · ${inr(o.total || o.items.reduce((s, i) => s + byId[i.id].price * i.qty, 0))}${o.pay === 'cod' ? ' · Pay on delivery' : ''}</div><span class="tag ${o.stage >= 4 ? 'green' : 'pink'}">${STAGES[o.stage]}</span></div>
        <div class="track">${STAGES.map((s, i) => `<div class="st ${i <= o.stage ? 'done' : ''}"><i></i>${s}</div>`).join('')}</div>
        ${packHtml(o)}
        ${o.items.map((it, k) => { const p = byId[it.id]; const dbt = S.cases.find((c) => c.kind === 'authenticity' && c.order === o.id && c.item === it.id); return `<div class="line mt12"><a href="#/p/${p.id}">${productArt(p)}</a><div><b>${esc(p.brand)}</b><div class="muted">${esc(p.name)} · ${esc(it.size)} · Qty ${it.qty}</div>
          ${it.ret ? trackerHtml(o, it, k) : o.stage >= 4 && p.returnDays ? `<div class="ctl"><button class="btn sm" data-act="return" data-o="${o.id}" data-k="${k}">${t('Return or exchange')}</button><span class="muted small">Free pickup · refund decided at your door</span></div>` :
            o.stage >= 4 && p.cat === 'beauty' ? `<div class="ctl">${shadeSafe(p, it.size) ? `<button class="btn sm" data-act="shade-return" data-o="${o.id}" data-k="${k}">🎨 Wrong shade? Shade-safe return</button>` : ''}${dbt ? '' : `<button class="btn sm" data-act="doubt" data-o="${o.id}" data-k="${k}">🔬 Doubt it? Check if genuine</button>`}<span class="muted small">Unit code ${unitCode(p, o.id)}</span></div>` :
            o.stage < 4 ? `<div class="small mt6">${t('Arrives by')} <b>${fmtDate(o.stage >= 3 ? 0 : 2)}</b></div>` : '<div class="muted small">Not returnable. Damaged or wrong? Use the replacement button above.</div>'}
        </div></div>`; }).join('')}
        <div class="help">${cb ? `<div class="ticket"><b>🎧 ${esc(cb.agent)} will call you</b> · <span data-clock="${cb.promised}">${clockText(cb.promised)}</span></div>` : `<button class="btn sm" data-act="callback" data-o="${o.id}">📞 ${t('Call me back in 10 min')}</button><span class="muted small">A real person${sc && sc.tier === 'Gold' ? ', in 2 minutes for Gold shoppers' : ''}. No chatbot loop.</span>`}</div>
      </div>`;
    }).join('') + dt('F1') + dt('F5');
  };

  V.wishlist = () => {
    if (!S.wish.length) return '<div class="empty"><h3>Your wishlist is empty</h3><p>Tap ♡ on anything you like.</p><a class="btn primary" href="#/">Start shopping</a></div>';
    const items = S.wish.map((id) => byId[id]).filter(Boolean);
    return `<h2>${t('Wishlist')} <small class="muted">${items.length} items</small></h2>
      <div class="box row between soft">${S.notify.priceDrop ? '🔔 Price-drop alerts are on. We tell you once when something here gets cheaper.' : '🔕 Price-drop alerts are off. You will only hear about your orders.'}<a class="btn sm" href="#/profile">Manage</a></div>
      <div class="grid">${items.map((p) => { const minH = Math.min(...p.priceHistory.slice(0, -1)); const drop = p.price < minH; return `<div>${card(p)}<div class="pad10">${drop ? `<div class="tag green">↓ ${inr(minH - p.price)} lower than last week</div>` : ''}<button class="btn sm block mt6" data-act="wish-bag" data-id="${p.id}">Move to bag</button></div></div>`; }).join('')}</div>`;
  };

  V.profile = () => {
    if (!S.profile) return `<h2>Hi there</h2><div class="box onboard"><div><b>You are browsing as a guest</b><div class="muted">Create your Fit & Shade Passport to see your size and shade in every brand, or pick a demo shopper.</div></div><button class="btn primary" data-act="onboard">Set up in 30 sec</button><button class="btn" data-act="who">Switch shopper</button></div>${notifyBox()}`;
    const pr = S.profile, fp = fitPassport(), spp = shadePassport(), sc = shopperScore(U);
    const sel = (k, opts) => `<select data-prof="${k}" id="pf-${k}">${opts.map((o) => `<option ${String(pr[k]) === String(o) ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    const scoreCard = sc ? `<div class="mkcard score"><div class="mk-head"><span class="mk-ico">🏅</span><div><span class="mk-kicker">Good Shopper Score</span><h4>${sc.score} / 100 · ${sc.tier}</h4></div>${badgeNew('NEW')}</div>
      <div class="meter"><i style="width:${sc.score}%"></i><span style="left:75%">Silver 75</span><span style="left:90%">Gold 90</span></div>
      <ul class="small">${sc.perks.map((x) => `<li>✓ ${x}</li>`).join('')}</ul>
      <div class="small">${sc.toNext ? `Keep about ${sc.toNext} more orders to reach ${sc.tier === 'Silver' ? 'Gold' : 'Silver'}. ` : ''}It is your keep rate (${U.trust.keepRate}%). <b>Returns are never fined</b>, and a return caused by a wrong item, damage or our size advice never counts against you.</div>
      <button class="link light" data-act="trust-rules">See every rule</button></div>${dt('F9')}` : '';
    const fitCard = fp ? `<div class="mkcard fit"><div class="mk-head"><span class="mk-ico">📏</span><div><span class="mk-kicker">Fit Passport</span><h4>Your size in every brand</h4></div>${badgeNew('NEW')}</div>
      <div class="scroll-x"><table class="passt"><tr><th>Brand</th><th>Your size</th><th>Why</th></tr>${fp.rows.map((r) => `<tr><td>${esc(r.brand)}</td><td><b>${esc(r.size)}</b></td><td>${r.note}</td></tr>`).join('')}${fp.shoeRows.map((r) => `<tr><td>${esc(r.brand)} (shoes)</td><td><b>${esc(r.size)}</b></td><td>${r.note}</td></tr>`).join('')}</table></div>
      ${fp.history.length ? `<div class="small mt6"><b>Learned from what you kept:</b> ${fp.history.map((h) => `${esc(h.p.brand)} ${esc(h.size)} ${h.kept ? '✓ kept' : h.to ? `→ swapped to ${esc(h.to)} (${esc(h.reason.toLowerCase())})` : `✕ returned (${esc(h.reason.toLowerCase())})`}`).join(' · ')}</div>` : ''}
      <div class="small mt6">It belongs to you: export it or delete it any time. Brands never see it.</div></div>${dt('F3')}` : '';
    const shadeCard = spp ? `<div class="mkcard shade"><div class="mk-head"><span class="mk-ico">🎨</span><div><span class="mk-kicker">Shade Passport</span><h4>Your shade in every brand</h4></div>${badgeNew('NEW')}</div>
      ${spp.kept.length ? `<div class="small">You kept: ${spp.kept.map((k) => `<b>${esc(k.p.brand)} ${esc(k.shade)}</b>`).join(', ')}</div>` : ''}
      <div class="shadegrid">${spp.rows.map((r) => `<a href="#/p/${r.p.id}" class="shrow"><i class="sw big" style="background:${r.hex}"></i><span><b>${esc(r.p.brand)}</b> ${esc(r.p.name)}<small>${esc(r.shade)} · ${r.score}% match</small></span></a>`).join('')}</div>
      <div class="small mt6">🛡️ Shade-safe Promise: buy the shade shown here and you can return it even after one swatch.</div></div>${dt('F4')}` : '';
    return `<h2>${esc(U.name)} <span class="tag">${esc(U.label)}</span> ${sc ? `<span class="tag green">🏅 ${sc.tier} shopper</span>` : ''}</h2>
    <div class="two"><div>
      ${fitCard}${shadeCard}
      <div class="box"><h4>My measurements</h4><p class="muted small top0">Used to score every size and shade for you. Never shared with brands.</p>
        <div class="form"><label>Height (cm)<input type="number" id="pf-height" data-prof="height" value="${pr.height}"></label><label>Weight (kg, optional)<input type="number" id="pf-weight" data-prof="weight" value="${pr.weight}" placeholder="Optional, never shared"></label>
        <label>Usual top size${sel('usualSize', D.SIZE_SETS.apparel)}</label><label>Usual size in 2 brands<input id="pf-brandSizes" data-prof="brandSizes" value="${esc(pr.brandSizes)}"></label>
        <label>Body shape${sel('body', ['Pear', 'Hourglass', 'Rectangle', 'Apple', 'Athletic'])}</label><label>Shoe size${sel('shoe', D.SIZE_SETS.shoe)}</label>
        <label>Undertone${sel('undertone', ['cool', 'neutral', 'warm'])}</label><label>Skin type${sel('skinType', ['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal'])}</label></div>
        <div class="mt12"><b class="small">Skin tone</b><div class="tones">${D.BASE_SHADES.map((s) => `<button class="tone ${Math.abs(s.depth - pr.skinDepth) < 6 ? 'on' : ''}" data-act="tone" data-d="${s.depth}" style="background:${s.hex}" aria-label="${s.name}"></button>`).join('')}</div></div></div>
    </div><div>${scoreCard}${notifyBox()}${dt('F10')}
      <div class="box"><h4>Saved address</h4><div class="small"><span class="tag">${U.address.label}</span> ${esc(U.address.line)}, ${esc(U.address.city)} - ${esc(S.pin)}</div></div>
    </div></div>`;
  };
  function notifyBox() {
    const tog = (k, label, sub, locked) => `<div class="toggle-row"><div><b>${label}</b><div class="muted small">${sub}</div></div><input type="checkbox" id="nt-${k}" data-notify="${k}" ${S.notify[k] ? 'checked' : ''} ${locked ? 'disabled' : ''}></div>`;
    const wk = S.notify.perWeek == null ? (S.notify.offers ? 2 : 0) : S.notify.perWeek;
    return `<div class="box"><h4>Notification budget</h4>
      ${tog('orders', 'Order and refund updates', 'Always on. Only the steps that matter.', true)}
      ${tog('priceDrop', 'Price drops on my wishlist', 'Once per item, never repeated')}
      <div class="toggle-row"><div><b>Offers per week</b><div class="muted small">You set the budget. We never go over it.</div></div><div class="seg">${[0, 2, 5].map((n) => `<button class="${wk === n ? 'on' : ''}" data-act="budget" data-n="${n}">${n}</button>`).join('')}</div></div></div>${dt('F11')}`;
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
    if (!l) return `<h2>${t('Shop the Look')}</h2>${picker}${dt('X1')}`;
    const items = l.items.map((i) => byId[i]);
    const total = items.reduce((s, p) => s + p.price, 0);
    return `<div class="crumbs"><a href="#/">Home</a> / <a href="#/look">${t('Shop the Look')}</a> / ${esc(l.title)}</div>
      <div class="lookhead"><div class="reelmock"><div class="reelbar">${esc(l.handle)} · Reel</div><div class="reelart">${items.map((p) => productArt(p)).join('')}</div><div class="reelcap">${esc(l.vibe)}</div></div>
      <div><h2 class="top0">${esc(l.title)}</h2><p class="muted">We found ${items.length} matching pieces${S.profile ? ', each in your size or shade' : ''}. Complete look: <b>${inr(total)}</b> all-in.</p>
        <button class="btn primary" data-act="addlook" data-l="${l.id}">👜 Add the whole look in my size</button>
        ${dt('X1')}</div></div>
      ${grid(items)}${picker}`;
  };

  /* ---------- Before / after: the 7 pains, today vs Serenity ---------- */
  V['before-after'] = () => {
    const p = byId[1002]; const f = fitInfo(p);
    const pains = [
      ['#1', 'They rejected my return and kept my money', 'Courier picks it up. Days later the warehouse says "used product". Refund refused, no photos shared.', 'Doorstep Verdict: 4 photos at your door, accepted there is final, refund on the spot.', 'orders'],
      ['#2', 'There is no human', 'A chatbot loops, then marks the ticket "resolved" without a reply.', 'Refund Clock: a named person, a live deadline, ₹25 a day if late. Only you can close it.', 'orders'],
      ['#3', 'I\'m gambling on size and shade', 'A size chart in inches. "Recommended: M" with no reason. Opened lipstick is non-returnable.', `Fit Passport${f ? ` ("${esc(f.best.size)} fits you ${f.best.score}%")` : ''} with your size in every brand and per-size return rates. Shade Passport with a shade-safe return.`, 'p/1002'],
      ['#4', 'Empty box, and I have to prove it', 'Accept an open-box delivery and you lose the right to complain later.', 'Packed-for-you Proof: packing photo and sealed weight. Mismatch plus a video means an instant replacement.', 'orders'],
      ['#5', 'Is this genuine? Is it expired?', '"100% authentic" banner. Expiry shown on some pages, sometimes already past.', 'Freshness & Source Label: batch, months left, source chain, unit code, and "Doubt it?" for opened products.', 'p/1047'],
      ['#6', 'The price I clicked isn\'t the price I pay', `Listing ₹${(p.price - 120).toLocaleString('en-IN')}, then +₹29 platform, +₹39 packaging, +₹79 delivery, pre-ticked ₹10 donation.`, `Price Lock: ${inr(p.price)} on the listing is the total. Higher at checkout? The gap is refunded.`, 'bag'],
      ['#7', 'The 4.5★ reviews lie', 'Top reviews only. No way to know what was removed.', 'Honest Reviews: how many removed and why (never for being negative), people-like-me filter, return rate.', 'p/1002']
    ];
    return `<h2>Before and after</h2><p class="muted">Seven things that go wrong when you shop online, and what Serenity does instead.</p>${dt('X3')}
    <div class="ba7">${pains.map((x) => `<div class="ba-row"><div class="ba-pain"><span class="rank">${x[0]}</span>“${esc(x[1])}”</div><div class="ba-before"><small>The pain today</small>${x[2]}</div><div class="ba-after"><small>Serenity</small>${x[3]} <a href="#/${x[4]}">See it →</a></div></div>`).join('')}</div>
    <div class="sec-title">The same product page</div>
    <div class="ba">
      <div class="bcol before"><div class="bhead">Without these promises</div>
        <div class="bart">${productArt(p)}<span class="timer">⏰ Deal ends in 04:59</span></div>
        <b>${esc(p.brand)}</b> <span class="muted">${esc(p.name)}</span>
        <div class="price"><b>${inr(p.price - 120)}</b><s>${inr(p.mrp + 600)}</s><span class="off">(70% OFF*)</span></div>
        <div class="flag">🔥 Only 2 left! 37 people are viewing</div>
        <div class="small">Size: <u>see size chart</u> (bust 34–36 in?)</div>
        <div class="small">4.6 ★ (top reviews only)</div>
        <div class="fees"><b>At checkout you discover:</b><div class="r"><span>Platform fee</span><span>+₹29</span></div><div class="r"><span>Packaging fee</span><span>+₹39</span></div><div class="r"><span>Delivery</span><span>+₹79</span></div><div class="r"><span>"Donate ₹10" (pre-ticked)</span><span>+₹10</span></div><div class="r tot"><span>You actually pay</span><span>${inr(p.price - 120 + 157)}</span></div></div>
        <div class="small">Returns: checked at the warehouse, refund in 7–10 working days. Help: chatbot.</div>
      </div>
      <div class="bcol after"><div class="bhead">Serenity</div>
        <div class="bart">${productArt(p)}</div>
        <b>${esc(p.brand)}</b> <span class="muted">${esc(p.name)}</span>
        <div class="price"><b>${inr(p.price)}</b><s>${inr(p.mrp)}</s><span class="off">(${p.disc}% OFF)</span></div>
        <div class="inclusive">🔒 Price Lock: you pay exactly ${inr(p.price)}.</div>
        ${f ? `<div class="conf hi">${esc(f.best.size)} fits you · ${f.best.score}% · your size in 6 brands</div>` : ''}
        <div class="small">🧾 Reviews: full 1–5★ spread, removal ledger, ${p.keepRate}% kept it</div>
        <div class="small">🚪 Refund decided at your door, with photos</div>
        <div class="small">⏱️ Named person and ₹25 a day if we are late</div>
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
      <div class="personas">${['priya', 'ananya', 'rakesh', 'guest'].map((k) => { const u = D.users[k]; return `<button class="persona ${G.who === k ? 'on' : ''}" data-act="as" data-u="${k}"><span class="av av-${k}">${u.short[0]}</span><span><b>${esc(u.short)}${u.age ? ', ' + u.age : ''}</b><small>${esc(u.label)}${u.city ? ' · ' + esc(u.city) : ''}</small><small>${k === 'priya' ? 'Fashion, Instagram-inspired' : k === 'ananya' ? 'Skincare and makeup' : k === 'rakesh' ? 'Prefers COD, new to the app' : 'No profile, guest checkout'}${shopperScore(u) ? ' · 🏅 ' + shopperScore(u).tier : ''}</small></span></button>`; }).join('')}</div>`);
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

  function startReturn(o, it, type, reason, toSize, guarantee, msg) {
    msg = msg || 'Pickup booked for ' + fmtDate(1) + '. The refund is decided at your door.';
    if (ONLINE && it.itemId) {
      API.rpc('request_return', { p_item: it.itemId, p_type: type, p_reason: reason, p_to_size: toSize, p_guarantee: guarantee })
        .then(() => loadUser(G.who)).then(() => { closeModal(); rerender(); toast(msg); }).catch((err) => toast(err.message));
      return;
    }
    it.ret = { type, step: 2, reason, to: toSize, times: [fmtNext(0), fmtNext(0)], instant: type === 'refund', guarantee: type === 'exchange' && guarantee, verdict: null };
    save(); closeModal(); rerender(); toast(msg);
  }
  function openCase(o, it, kind, msg, note) {
    if (ONLINE) {
      API.rpc('open_case', { p_order: o.id, p_kind: kind, p_item: it ? it.itemId : null, p_note: note || null })
        .then(() => loadUser(G.who)).then(() => { rerender(); toast(msg); window.scrollTo({ top: 0, behavior: 'smooth' }); }).catch((err) => toast(err.message));
      return;
    }
    const due = { appeal: 24, replacement: 24, authenticity: 168, refund: 48 }[kind] * 36e5;
    const agent = { appeal: 'Kavya', replacement: 'Arjun', authenticity: 'Meera', refund: 'Arjun' }[kind];
    const status = { appeal: 'Kavya is reviewing your doorstep photos', replacement: 'Replacement shipped. Keep the parcel, no pickup needed.', authenticity: 'Refunded now. The brand lab is testing your unit.', refund: 'Arjun is checking where your money is' }[kind];
    S.cases.push({ id: 'MK-C' + (4500 + Math.floor(Math.random() * 400)), order: o.id, item: it ? it.id : null, kind, agent, status, stage: kind === 'appeal' || kind === 'refund' ? 1 : 2, note: note || null, opened: Date.now(), promised: Date.now() + due, resolved: null, latePaid: 0 });
    if (kind === 'authenticity' && it) it.ret = { type: 'refund', step: 4, reason: 'Suspected fake (Doubt it? claim)', to: null, times: [fmtNext(0), fmtNext(0), fmtNext(0), fmtNext(0)], instant: true, verdict: 'accepted' };
    save(); rerender(); toast(msg); window.scrollTo({ top: 0, behavior: 'smooth' });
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
        const txt = `${U.short} wants your opinion before buying on Serenity:\n${lines}\nTotal: ${inr(bagTotals(S.bag).total)} (all-in)\nReply 👍 or 👎`;
        modal(`<h3>Ask family for a second opinion</h3><p class="muted small top0">Send this on WhatsApp or SMS. They can reply without installing anything.</p><textarea id="shareTxt" rows="7" readonly>${esc(txt)}</textarea><div class="row right mt12"><button class="btn" data-close>Close</button><button class="btn primary" data-act="copy-share">Copy message</button></div>`);
        break;
      }
      case 'copy-share': { const ta = $('#shareTxt'); const done = () => toast('Copied. Paste it in WhatsApp.'); try { navigator.clipboard.writeText(ta.value).then(done, () => { ta.select(); toast('Selected. Press Ctrl+C to copy.'); }); } catch (err) { ta.select(); toast('Selected. Press Ctrl+C to copy.'); } break; }
      case 'pledge': modal(`<h3>🛡️ Our no dark patterns pledge</h3><p class="small top0">India's CCPA guidelines (2023) list 13 dark patterns. Serenity uses none of them:</p><ol class="pledge-list">${['False urgency (fake timers, "only 2 left")', 'Basket sneaking (items or fees added without asking)', 'Confirm shaming ("No, I don\'t like saving money")', 'Forced action (sign up or share contacts to continue)', 'Subscription trap (hard to cancel)', 'Interface interference (hiding the cheaper option)', 'Bait and switch', 'Drip pricing (fees revealed at checkout)', 'Disguised advertisements', 'Nagging (repeated pop-ups and pushes)', 'Trick questions (confusing opt-outs)', 'SaaS billing (silent recurring charges)', 'Rogue malware (fake "free" downloads)'].map((x) => `<li>✓ No ${x.charAt(0).toLowerCase() + x.slice(1)}</li>`).join('')}</ol><button class="btn primary" data-close>Close</button>`); break;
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
        const r = recommend(p); const guaranteed = r && r.size === it.size;
        modal(`<h3>${t('Return or exchange')}</h3><p><b>${esc(p.brand)}</b> ${esc(p.name)} · ${esc(it.size)}</p>
          <b>What went wrong?</b><div class="quiz-opt" id="retReason">${['Too small', 'Too large', 'Not as pictured', 'Quality issue', 'Changed my mind'].map((x) => `<button class="chip">${x}</button>`).join('')}</div>
          ${p.allSizes.length > 1 && p.sizeKind !== 'shade' ? `<b>Want a different size instead?</b><div class="quiz-opt" id="retSize">${p.sizes.filter((s) => s !== it.size).map((s) => `<button class="chip" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
          <div class="box soft small">🚪 <b>Doorstep Verdict:</b> on ${fmtDate(1)} the courier photographs the item from 4 angles while you watch. If it is accepted at your door, that is final and your ${'refund goes back at once'}. No warehouse can reject it later.${guaranteed ? '<br>🛡️ <b>Fit Guarantee:</b> you bought the size we recommended, so an exchange is free and ships the moment it is picked up.' : ''}<br>This return does not lower your Good Shopper Score.</div>
          <div class="row right"><button class="btn" data-act="ret-go" data-o="${o.id}" data-k="${el.dataset.k}" data-type="refund">Refund</button>${p.allSizes.length > 1 && p.sizeKind !== 'shade' ? `<button class="btn primary" data-act="ret-go" data-o="${o.id}" data-k="${el.dataset.k}" data-type="exchange">Exchange size</button>` : ''}</div>`);
        break;
      }
      case 'ret-go': {
        const o = S.orders.find((x) => x.id === el.dataset.o), it = o.items[+el.dataset.k], p = byId[it.id];
        const reason = $('#retReason .chip.on'); if (!reason) { toast('Pick a reason. It helps the next shopper.'); break; }
        const sz = $('#retSize .chip.on');
        if (el.dataset.type === 'exchange' && !sz) { toast('Pick the size you want instead'); break; }
        const r = recommend(p);
        startReturn(o, it, el.dataset.type, reason.textContent, sz ? sz.dataset.v : null, !!(r && r.size === it.size));
        break;
      }
      case 'shade-return': {
        const o = S.orders.find((x) => x.id === el.dataset.o), it = o.items[+el.dataset.k];
        startReturn(o, it, 'refund', 'Wrong shade (Shade-safe Promise)', null, false, 'Shade-safe return booked. Pickup ' + fmtDate(1) + ', swatched is fine.');
        break;
      }
      case 'advance': {
        const o = S.orders.find((x) => x.id === el.dataset.o), it = o.items[+el.dataset.k], r = it.ret;
        const msg = r.type === 'exchange' ? 'Accepted at your door. Your new size has shipped.' : `Accepted at your door. ${inr(refundAmount(o, it))} refunded on the spot.`;
        if (ONLINE && r.dbId) { API.rpc('advance_return', { p_return: r.dbId }).then(() => loadUser(G.who)).then(() => { rerender(); toast(msg); }).catch((err) => toast(err.message)); break; }
        r.step = 4; r.verdict = 'accepted'; r.times = r.times.slice(0, 2).concat([fmtNext(0), fmtNext(0)]);
        save(); rerender(); toast(msg); break;
      }
      case 'appeal': {
        const o = S.orders.find((x) => x.id === el.dataset.o), it = o.items[+el.dataset.k];
        openCase(o, it, 'appeal', 'Appeal sent with your doorstep photos. Kavya will decide within 24 hours.');
        break;
      }
      case 'mismatch': {
        const o = S.orders.find((x) => x.id === el.dataset.o), pk = packProof(o);
        modal(`<h3>📦 Parcel does not match?</h3><p class="small top0">It was sealed at <b>${pk.grams} g</b> with seal <b>${pk.seal}</b> by ${pk.packer}. Record a short unboxing video and we ship a replacement now. No pickup, no questions.</p>
          <label class="upload">🎥 Add your unboxing video<input type="file" accept="video/*" id="unboxVid"></label>
          <div class="row right mt12"><button class="btn" data-close>Cancel</button><button class="btn primary" data-act="mismatch-go" data-o="${o.id}">Send and get a replacement</button></div>
          <p class="muted small">The video is optional.</p>`);
        break;
      }
      case 'mismatch-go': {
        const o = S.orders.find((x) => x.id === el.dataset.o), f = $('#unboxVid') && $('#unboxVid').files[0];
        closeModal(); openCase(o, o.items[0], 'replacement', 'Replacement shipped. Keep the parcel, no pickup needed.', f ? 'Unboxing video: ' + f.name : 'Unboxing video recorded in the app');
        break;
      }
      case 'doubt': {
        const o = S.orders.find((x) => x.id === el.dataset.o), it = o.items[+el.dataset.k], p = byId[it.id];
        modal(`<h3>🔬 Doubt it?</h3><p class="small top0"><b>${esc(p.brand)} ${esc(p.name)}</b>, unit code ${unitCode(p, o.id)}.</p>
          <ul class="small"><li>Opened or used is fine.</li><li>We refund ${inr(p.price * it.qty)} now, while the brand's lab tests the unit.</li><li>If it is fake, the supplier is removed. If it is genuine, you keep the refund anyway this once.</li></ul>
          <div class="quiz-opt" id="doubtWhy">${['Smell or texture is off', 'Packaging looks different', 'Batch code does not match', 'Skin reaction'].map((x) => `<button class="chip">${x}</button>`).join('')}</div>
          <div class="row right mt12"><button class="btn" data-close>Cancel</button><button class="btn primary" data-act="doubt-go" data-o="${o.id}" data-k="${el.dataset.k}">Refund me and test it</button></div>`);
        break;
      }
      case 'doubt-go': {
        const o = S.orders.find((x) => x.id === el.dataset.o), it = o.items[+el.dataset.k], why = $('#doubtWhy .chip.on');
        closeModal(); openCase(o, it, 'authenticity', `Refunded ${inr(byId[it.id].price * it.qty)} now. The lab report is due in 7 days.`, why ? why.textContent : null);
        break;
      }
      case 'case-advance': {
        const c = S.cases.find((x) => x.id === el.dataset.c);
        if (ONLINE) { API.rpc('advance_case', { p_case: c.id }).then((tk) => loadUser(G.who).then(() => { rerender(); toast(tk.status); })).catch((err) => toast(err.message)); break; }
        c.stage = 3;
        if (c.kind === 'appeal') { c.status = 'Appeal accepted by Kavya. Refund sent to your bank / UPI.'; const o = S.orders.find((x) => x.id === c.order), it = o && o.items.find((x) => x.id === c.item); if (it && it.ret) { it.ret.verdict = 'accepted'; it.ret.verdictNote = 'Accepted on appeal after a human review'; it.ret.step = 4; it.ret.times = it.ret.times.slice(0, 3).concat([fmtNext(0)]); } }
        else c.status = { replacement: 'Replacement delivered.', authenticity: 'Lab result: the unit was not genuine. Supplier removed, your refund stays.', callback: `${c.agent} called you.`, refund: 'Money found and sent back to you.' }[c.kind];
        save(); rerender(); toast(c.status); break;
      }
      case 'case-resolve': {
        const c = S.cases.find((x) => x.id === el.dataset.c);
        if (ONLINE) { API.rpc('resolve_case', { p_case: c.id }).then((tk) => loadUser(G.who).then(() => { rerender(); toast(tk.late_paid ? `Closed. ₹${tk.late_paid} paid to you for the delay.` : 'Closed. Thanks for confirming.'); })).catch((err) => toast(err.message)); break; }
        c.latePaid = c.kind === 'callback' ? 0 : lateDays(c) * 25; c.resolved = Date.now(); c.status = 'Closed by you';
        save(); rerender(); toast(c.latePaid ? `Closed. ₹${c.latePaid} paid to you for the delay.` : 'Closed. Thanks for confirming.'); break;
      }
      case 'quiz': modal(`<h3>Find your undertone</h3><p class="small top0">Three quick questions. No selfie needed.</p>
          ${[['The veins on your wrist look', ['Green', 'Blue or purple', 'Hard to tell']], ['Which jewellery suits you more?', ['Gold', 'Silver', 'Both']], ['In the sun you', ['Tan easily', 'Burn first', 'Do a bit of both']]].map(([q, o], i) => `<b class="small">${q}</b><div class="quiz-opt" id="uq${i}">${o.map((x, j) => `<button class="chip" data-v="${j}">${x}</button>`).join('')}</div>`).join('')}
          <div class="row right mt12"><button class="btn" data-close>Cancel</button><button class="btn primary" data-act="quiz-go">Show my undertone</button></div>`); break;
      case 'quiz-go': { const v = [0, 1, 2].map((i) => { const c = $('#uq' + i + ' .chip.on'); return c ? +c.dataset.v : 2; }); const score = v.filter((x) => x === 0).length - v.filter((x) => x === 1).length; const und = score > 0 ? 'warm' : score < 0 ? 'cool' : 'neutral'; S.profile.undertone = und; save(); closeModal(); rerender(); toast(`Your undertone looks ${und}. Shade matches updated.`); break; }
      case 'budget': S.notify.perWeek = +el.dataset.n; S.notify.offers = S.notify.perWeek > 0; save(); rerender(); toast(S.notify.perWeek ? `At most ${S.notify.perWeek} offers a week` : 'No offers. Only your order updates.'); break;
      case 'call-owner': { const c = S.cases.find((x) => x.id === el.dataset.c); toast(`Calling ${c.agent} directly. No menu, no bot.`); break; }
      case 'callback': {
        const o = S.orders.find((x) => x.id === el.dataset.o), sc = shopperScore(U), mins = sc && sc.tier === 'Gold' ? 2 : 10;
        if (ONLINE) { API.rpc('request_callback', { p_order: o.id }).then((tk) => loadUser(G.who).then(() => { rerender(); toast(`${tk.agent} will call you by ${new Date(tk.call_by).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`); })).catch((err) => toast(err.message)); break; }
        const c = { id: 'MK-T' + (4100 + Math.floor(Math.random() * 800)), order: o.id, item: null, kind: 'callback', agent: 'Kavya', status: 'Calling ' + (U.phone || 'you'), stage: 1, opened: Date.now(), promised: Date.now() + mins * 6e4, resolved: null, latePaid: 0 };
        S.cases.push(c); save(); rerender(); toast(`Kavya will call you within ${mins} minutes`); break;
      }
      case 'trust-rules': modal(`<h3>🏅 Good Shopper Score: every rule, in the open</h3><ul class="small"><li>The score is your keep rate: the share of what you ordered that you kept.</li><li>Returns are never fined and never block your account.</li><li>Returns caused by a wrong, damaged or fake item, or by our size or shade advice, do not count.</li><li>Silver from 75: free express delivery above ₹999, 5-minute callback. Gold from 90: free express on every order, 2-minute callback, early sale access.</li></ul><p class="small">Doorstep Verdict, the Refund Clock and Price Lock apply to everyone, whatever the score.</p><button class="btn primary" data-close>Got it</button>`); break;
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
    $('#catnav').innerHTML = D.CATS.map((c) => `<a href="#/c/${c.id}">${t(c.name)}</a>`).join('') + `<a href="#/promises" class="lookl">✦ Promises</a>`;
    $('#mnav').innerHTML = `<a href="#/promises">✦ Serenity promises</a>` + D.CATS.map((c) => `<a href="#/c/${c.id}">${t(c.name)}</a>`).join('') + `<a href="#/orders">${t('My orders')}</a><a href="#/before-after">Before / after</a><a href="#/look">${t('Shop the Look')}</a>`;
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
  dtT2.addEventListener('click', () => { setDt(!dtOn); toast(dtOn ? 'Design thinking lens on: each tag shows the pain, what the shopper feels and the DT source' : 'Design thinking lens off'); });
  cur = fromHash();
  async function boot() {
    const st = $('#backendState');
    if (API && API.enabled) {
      app.innerHTML = '<div class="empty"><div class="spinner"></div><p>Loading Serenity…</p></div>';
      try { await loadCatalog(); await loadUser(G.who); ONLINE = true; } catch (e) { console.warn('Backend unavailable, using offline demo data', e); ONLINE = false; }
    }
    if (st) { st.textContent = ONLINE ? '● Live: Supabase' : '● Offline demo mode'; st.className = 'backend ' + (ONLINE ? 'on' : 'off'); }
    U = D.users[G.who]; S = G.users[G.who];
    shell();
  }
  boot();
})();
