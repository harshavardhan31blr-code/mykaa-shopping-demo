/* Product illustrations drawn as inline SVG so the demo never depends on image hosting or Wi-Fi. */
(function () {
  const BG = ['#fde7ef', '#eef3fb', '#fdf3e3', '#eaf6f0', '#f3eefb', '#fbeeea'];
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, v + amt));
    const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  const shapes = {
    coord: (c, d) => `<path d="M80 34 h40 l20 12 -8 16 -10-5 v26 H78 V57 l-10 5 -8-16z" fill="${c}"/><path d="M90 34 q10 10 20 0" stroke="${d}" stroke-width="3" fill="none"/><path d="M76 92 h48 l6 82 h-22 l-8-60 -8 60 H70z" fill="${c}"/><rect x="76" y="92" width="48" height="7" fill="${d}"/>`,
    concealer: (c, d) => `<rect x="88" y="40" width="24" height="56" rx="6" fill="#222"/><rect x="84" y="94" width="32" height="76" rx="8" fill="${c}" stroke="${d}" stroke-width="2"/><rect x="90" y="120" width="20" height="30" rx="3" fill="#fff" opacity=".8"/>`,
    sunscreen: (c, d) => `<path d="M72 60 h56 l-6 104 h-44z" fill="#fff" stroke="${d}" stroke-width="2"/><rect x="82" y="164" width="36" height="12" rx="3" fill="#f5a623"/><rect x="78" y="80" width="44" height="40" rx="4" fill="#f5a623" opacity=".85"/><text x="100" y="106" font-size="14" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="700">SPF</text>`,
    dress: (c, d) => `<path d="M85 40 h30 l6 22 -10 8 26 100 H63 l26-100 -10-8z" fill="${c}"/><path d="M85 40 q15 14 30 0" stroke="${d}" stroke-width="3" fill="none"/><path d="M70 140 q30 10 60 0" stroke="${d}" stroke-width="2" fill="none" opacity=".5"/>`,
    kurta: (c, d) => `<path d="M80 38 h40 l26 18 -10 18 -12-6 v102 H76 V68 l-12 6 -10-18z" fill="${c}"/><path d="M92 38 l8 18 8-18" stroke="${d}" stroke-width="3" fill="none"/><g fill="${d}" opacity=".55"><circle cx="90" cy="110" r="3"/><circle cx="110" cy="110" r="3"/><circle cx="100" cy="130" r="3"/><circle cx="90" cy="150" r="3"/><circle cx="110" cy="150" r="3"/></g>`,
    top: (c, d) => `<path d="M78 55 h44 l22 14 -10 18 -10-5 v48 H76 v-48 l-10 5 -10-18z" fill="${c}"/><path d="M88 55 q12 12 24 0" stroke="${d}" stroke-width="3" fill="none"/>`,
    tshirt: (c, d) => `<path d="M76 48 h48 l28 18 -12 22 -14-8 v86 H74 V80 l-14 8 -12-22z" fill="${c}"/><path d="M88 48 q12 12 24 0" stroke="${d}" stroke-width="3" fill="none"/>`,
    shirt: (c, d) => `<path d="M76 46 h48 l28 18 -12 22 -14-8 v88 H74 V78 l-14 8 -12-22z" fill="${c}"/><path d="M88 46 l12 16 12-16" stroke="${d}" stroke-width="3" fill="${shade(c,25)}"/><line x1="100" y1="62" x2="100" y2="166" stroke="${d}" stroke-width="2"/><g fill="${d}"><circle cx="104" cy="80" r="2"/><circle cx="104" cy="100" r="2"/><circle cx="104" cy="120" r="2"/><circle cx="104" cy="140" r="2"/></g>`,
    jeans: (c, d) => `<path d="M72 40 h56 l6 130 h-26 l-8-90 -8 90 H66z" fill="${c}"/><rect x="72" y="40" width="56" height="10" fill="${d}"/><path d="M80 52 q8 14 18 0 M102 52 q8 14 18 0" stroke="${shade(c,40)}" stroke-width="2" fill="none"/>`,
    sneaker: (c, d) => `<path d="M40 130 q4-36 34-40 l22 8 q30 6 52 20 q22 8 18 24 H40z" fill="${c}"/><rect x="38" y="138" width="130" height="12" rx="6" fill="#fff" stroke="${d}" stroke-width="2"/><path d="M80 100 l10 20 M92 102 l10 20 M104 106 l8 18" stroke="#fff" stroke-width="3"/>`,
    heels: (c, d) => `<path d="M50 140 q40-10 60-50 q8-10 20 0 q20 30 30 50 H140 l-4 30 h-8 l2-30 H50z" fill="${c}"/><path d="M60 140 q30-6 50-36" stroke="${d}" stroke-width="2" fill="none"/>`,
    bag: (c, d) => `<path d="M80 80 q0-34 20-34 q20 0 20 34" stroke="${d}" stroke-width="6" fill="none"/><rect x="56" y="78" width="88" height="86" rx="12" fill="${c}"/><rect x="92" y="98" width="16" height="10" rx="2" fill="#e6c36a"/>`,
    watch: (c, d) => `<rect x="86" y="30" width="28" height="140" rx="10" fill="${c}"/><circle cx="100" cy="100" r="34" fill="#f8f6f2" stroke="${d}" stroke-width="6"/><line x1="100" y1="100" x2="100" y2="78" stroke="#333" stroke-width="3"/><line x1="100" y1="100" x2="116" y2="104" stroke="#333" stroke-width="3"/>`,
    sunglasses: (c, d) => `<path d="M40 92 h120" stroke="${d}" stroke-width="5"/><ellipse cx="72" cy="104" rx="28" ry="20" fill="${c}"/><ellipse cx="128" cy="104" rx="28" ry="20" fill="${c}"/><path d="M60 96 q8-6 16 0 M116 96 q8-6 16 0" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/>`,
    earrings: (c, d) => `<g fill="#d9a227"><circle cx="76" cy="60" r="6"/><circle cx="124" cy="60" r="6"/></g><path d="M58 100 q18-34 36 0z M106 100 q18-34 36 0z" fill="#d9a227"/><g fill="${c}"><circle cx="66" cy="108" r="5"/><circle cx="76" cy="112" r="5"/><circle cx="86" cy="108" r="5"/><circle cx="114" cy="108" r="5"/><circle cx="124" cy="112" r="5"/><circle cx="134" cy="108" r="5"/></g><line x1="76" y1="66" x2="76" y2="78" stroke="#d9a227" stroke-width="3"/><line x1="124" y1="66" x2="124" y2="78" stroke="#d9a227" stroke-width="3"/>`,
    lipstick: (c, d) => `<rect x="82" y="110" width="36" height="60" rx="4" fill="#222"/><rect x="86" y="88" width="28" height="26" fill="#d9a227"/><path d="M88 88 V58 l24-14 V88z" fill="${c}"/>`,
    foundation: (c, d) => `<rect x="70" y="70" width="60" height="100" rx="14" fill="${shade(c,60)}" stroke="${d}" stroke-width="2"/><rect x="84" y="44" width="32" height="28" rx="4" fill="#222"/><rect x="78" y="110" width="44" height="24" rx="4" fill="#fff" opacity=".8"/>`,
    serum: (c, d) => `<rect x="74" y="80" width="52" height="90" rx="10" fill="${c}" opacity=".85"/><rect x="86" y="58" width="28" height="24" fill="#222"/><ellipse cx="100" cy="54" rx="12" ry="10" fill="#222"/><rect x="82" y="112" width="36" height="30" rx="3" fill="#fff" opacity=".85"/>`,
    perfume: (c, d) => `<rect x="62" y="76" width="76" height="92" rx="16" fill="${c}" opacity=".8"/><rect x="88" y="52" width="24" height="26" fill="#d9a227"/><rect x="84" y="40" width="32" height="14" rx="3" fill="#333"/><path d="M76 92 q10 40 0 64" stroke="#fff" stroke-width="4" opacity=".4" fill="none"/>`,
    palette: (c, d) => `<rect x="46" y="66" width="108" height="76" rx="8" fill="#222"/>${[0,1,2,3].map(i=>[0,1].map(j=>`<rect x="${54+i*25}" y="${74+j*32}" width="19" height="26" rx="3" fill="${shade(c, (i*18 - j*30))}"/>`).join('')).join('')}`
  };
  const POS = ['50% 30%', '50% 15%', '50% 60%'];
  window.productArt = function (p, variant) {
    const svg = window.productSvg(p, variant);
    if (!p.images || !p.images.length) return svg;
    const v = variant || 0;
    return `<span class="pimg"><img src="${p.images[0]}" alt="${p.name.replace(/"/g, '')}" loading="lazy" referrerpolicy="no-referrer" style="object-position:${POS[v % 3]}${v === 2 ? ';transform:scale(1.25)' : ''}" onerror="this.parentNode.classList.add('fail')">${svg}</span>`;
  };
  window.productSvg = function (p, variant) {
    const v = variant || 0;
    const bg = BG[(p.id + v) % BG.length];
    const c = p.cat === 'beauty' && p.type !== 'palette' && p.type !== 'serum' ? p.hex : p.hex;
    const d = shade(p.hex, -45);
    const rot = v === 1 ? 'rotate(-8 100 100)' : v === 2 ? 'translate(100 100) scale(1.25) translate(-100 -100)' : '';
    return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.name}"><rect width="200" height="200" fill="${bg}"/><ellipse cx="100" cy="182" rx="60" ry="6" fill="#000" opacity=".06"/><g transform="${rot}">${(shapes[p.type] || shapes.top)(c, d)}</g></svg>`;
  };
})();
