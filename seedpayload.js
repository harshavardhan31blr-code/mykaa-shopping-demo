/* Builds the first-run database payload (table rows) from data.js. Used once by the bootstrap_catalog
   server function when the Supabase tables are empty, and by supabase/gen_seed.js to write seed.sql. */
(function (root) {
  root.MYKAA_SEED = function () {
    const D = root.SS_DATA;
    const T = new Date(D.TODAY);
    const ago = (iso) => Math.round((T - new Date(iso)) / 864e5);
    const products = D.products.map((p) => ({ id: p.id, type: p.type, cat: p.cat, sub: p.sub, brand: p.brand, name: p.name, color: p.color, hex: p.hex, mrp: p.mrp, price: p.price, disc: p.disc, fees: p.fees, sizes: p.sizes, all_sizes: p.allSizes, size_kind: p.sizeKind, shades: p.shades || null, bias: p.bias, rating: p.rating, rating_count: p.ratingCount, keep_rate: p.keepRate, return_days: p.returnDays, delivery_days: p.deliveryDays, cod_available: p.codAvailable, popularity: p.popularity, is_new: p.isNew, sold_by_brand: p.soldByBrand, batch: p.batch, mfg: p.mfg, expiry: p.expiry, price_history: p.priceHistory, images: p.images || [], image_credit: p.imageCredit || null }));
    const reviews = [];
    D.products.forEach((p) => p.reviews.forEach((r) => reviews.push({ product_id: p.id, reviewer: r.user, city: r.city, stars: r.stars, body: r.text, verified: r.verified, with_photo: r.withPhoto, helpful: r.helpful, days_ago: r.daysAgo, kept: r.kept, height: r.height || null, body_shape: r.body || null, usual_size: r.usual || null, size_bought: r.sizeBought || null, size_kept: r.sizeKept || null, fit: r.fit || null, skin_depth: r.skinDepth == null ? null : r.skinDepth, skin_type: r.skinType || null, shade_bought: r.shadeBought || null })));
    const looks = D.looks.map((l, i) => ({ id: l.id, title: l.title, handle: l.handle, vibe: l.vibe, product_ids: l.items, sort: i }));
    const coupons = D.coupons.map((c) => ({ code: c.code, description: c.desc, min_amount: c.min, flat: c.flat || null, pct: c.pct || null, cap: c.cap || null, cat: c.cat || null }));
    const personas = Object.values(D.users).map((u) => ({
      key: u.key, name: u.name, short: u.short, age: u.age || null, city: u.city || null, pin: u.pin, phone: u.phone || null, label: u.label, lens: u.lens || null,
      trusted: !!u.trusted, keep_rate: u.trust.keepRate, account_months: Math.round(u.trust.accountYears * 12), orders_count: u.trust.orders, prefers_cod: !!u.prefersCod,
      address: u.address, profile: u.profile || null, notify: { orders: true, priceDrop: false, offers: false },
      seed: {
        pin: u.pin, profile: u.profile || null, cart: D.seedCart[u.key] || [], wish: D.seedWish[u.key] || [],
        orders: (D.orders[u.key] || []).map((o) => ({ id: o.id, daysAgo: ago(o.date), stage: o.stage, pay: o.pay || 'upi', items: o.items.map((it) => Object.assign({ id: it.id, size: it.size, qty: it.qty }, it.ret ? { ret: { type: it.ret.type, step: it.ret.step, reason: it.ret.reason, to: it.ret.to || null, instant: it.ret.type === 'refund', verdict: it.ret.verdict || null, verdictNote: it.ret.verdictNote || null, daysAgo: it.ret.times.map(ago) } } : {})) })),
        cases: (D.cases[u.key] || []).map((c) => ({ id: c.id, order: c.order, item: c.item, kind: c.kind, agent: c.agent, openedHours: c.openedHours, promisedHours: c.promisedHours, stage: c.stage, status: c.status, note: c.note }))
      }
    }));
    return { products, reviews, looks, coupons, personas };
  };
})(typeof window !== 'undefined' ? window : globalThis);
