/* Serenity demo dataset. Every product, brand, price, review and person here is fictional. */
(function () {
  let seed = 31;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const between = (a, b) => Math.round(a + rnd() * (b - a));

  const COLORS = {
    Black: '#2b2b2b', White: '#f4f1ec', Navy: '#25335c', Maroon: '#7a1f3d', Pink: '#f29bb8',
    Mustard: '#d9a227', Olive: '#6b7a3a', Teal: '#1f8a8a', Beige: '#d8c3a5', Red: '#c8323c',
    Blue: '#4a7bd0', Green: '#3f9b6b', Lavender: '#b7a3e0', Brown: '#7b5236', Grey: '#9a9a9a'
  };
  const CATS = [{ id: 'women', name: 'Women' }, { id: 'men', name: 'Men' }, { id: 'beauty', name: 'Beauty' }, { id: 'footwear', name: 'Footwear' }, { id: 'accessories', name: 'Accessories' }];

  // Base shades: depth 0 (fairest) .. 100 (deepest), undertone.
  const BASE_SHADES = [
    { name: '110 Porcelain', hex: '#f3d9c6', depth: 10, und: 'cool' }, { name: '130 Ivory', hex: '#efd0b0', depth: 22, und: 'warm' },
    { name: '220 Sand', hex: '#e2b994', depth: 35, und: 'neutral' }, { name: '240 Honey', hex: '#d9a676', depth: 45, und: 'warm' },
    { name: '320 Caramel', hex: '#c58f5f', depth: 55, und: 'neutral' }, { name: '340 Golden Tan', hex: '#b87c4b', depth: 65, und: 'warm' },
    { name: '420 Cocoa', hex: '#8f5b37', depth: 80, und: 'neutral' }, { name: '450 Espresso', hex: '#6a4127', depth: 92, und: 'cool' }
  ];
  const LIP_SHADES = [
    { name: 'Nude Rose', hex: '#c48b84', depth: 30, und: 'cool' }, { name: 'Brick Spice', hex: '#9c3b2a', depth: 60, und: 'warm' },
    { name: 'Berry Crush', hex: '#7d2448', depth: 70, und: 'cool' }, { name: 'Coral Pop', hex: '#e0604f', depth: 35, und: 'warm' },
    { name: 'Mauve Muse', hex: '#a2626f', depth: 50, und: 'neutral' }, { name: 'Classic Red', hex: '#b81d2b', depth: 50, und: 'neutral' }
  ];

  // type -> [cat, sub, price range, size kind, brands, names, fit bias options]
  const TYPES = {
    coord:     ['women', 'Co-ords', [1199, 3299], 'apparel', ['Kaia Studio', 'Tavi', 'Noor & Co'], ['Linen Shirt & Trouser Co-ord', 'Ribbed Knit Co-ord Set', 'Printed Satin Co-ord', 'Crop Top & Skirt Co-ord']],
    dress:     ['women', 'Dresses', [899, 3499], 'apparel', ['Aaravi', 'Noor & Co', 'Kaia Studio', 'Tavi'], ['Tiered Midi Dress', 'Wrap Maxi Dress', 'A-Line Mini Dress', 'Smocked Fit & Flare Dress']],
    kurta:     ['women', 'Kurtas & Sets', [699, 2999], 'apparel', ['Aaravi', 'Rangsutra Lane', 'Mehr'], ['Printed Straight Kurta', 'Anarkali Kurta Set', 'Block Print Kurta with Palazzo', 'Chikankari Kurta']],
    top:       ['women', 'Tops', [399, 1499], 'apparel', ['Kaia Studio', 'Tavi', 'UrbanHue'], ['Ribbed Crop Top', 'Puff Sleeve Top', 'Satin Cami Top', 'Oversized Graphic Tee']],
    tshirt:    ['men', 'T-Shirts', [349, 1299], 'apparel', ['Northloop', 'UrbanHue', 'Bharat Basics'], ['Oversized Cotton Tee', 'Slim Fit Polo', 'Henley T-Shirt', 'Graphic Crew Neck Tee']],
    shirt:     ['men', 'Shirts', [699, 2499], 'apparel', ['Northloop', 'Weave & Wild', 'Bharat Basics'], ['Linen Casual Shirt', 'Oxford Button-Down', 'Checked Flannel Shirt', 'Mandarin Collar Shirt']],
    jeans:     ['men', 'Jeans', [999, 2999], 'waist', ['Denimora', 'Northloop'], ['Slim Tapered Jeans', 'Relaxed Straight Jeans', 'Stretch Skinny Jeans']],
    sneaker:   ['footwear', 'Sneakers', [1299, 4999], 'shoe', ['Stridex', 'Kicko', 'Northloop'], ['Chunky Sneakers', 'Everyday Low-Top Sneakers', 'Running Shoes', 'Canvas Sneakers']],
    heels:     ['footwear', 'Heels & Flats', [799, 2999], 'shoe', ['Mehr', 'Tavi', 'Kaia Studio'], ['Block Heel Sandals', 'Embellished Flats', 'Strappy Kitten Heels']],
    bag:       ['accessories', 'Handbags', [899, 3999], 'none', ['Carrya', 'Noor & Co'], ['Structured Tote Bag', 'Quilted Sling Bag', 'Mini Shoulder Bag']],
    watch:     ['accessories', 'Watches', [1499, 6999], 'none', ['Tempo', 'Northloop'], ['Analog Leather Watch', 'Minimal Mesh Watch', 'Chronograph Watch']],
    sunglasses:['accessories', 'Sunglasses', [599, 2499], 'none', ['Glaro', 'UrbanHue'], ['Aviator Sunglasses', 'Cat-Eye Sunglasses', 'Wayfarer Sunglasses']],
    earrings:  ['accessories', 'Jewellery', [299, 1999], 'none', ['Mehr', 'Zevar Lane'], ['Gold-Plated Jhumkas', 'Pearl Drop Earrings', 'Oxidised Hoops']],
    foundation:['beauty', 'Foundation', [499, 1899], 'shade', ['Glowzy', 'Skinvibe', 'Rouge Republic'], ['Serum Foundation SPF 20', 'Matte Longwear Foundation', 'Skin Tint', 'Weightless Liquid Foundation']],
    concealer: ['beauty', 'Concealer', [399, 1299], 'shade', ['Glowzy', 'Rouge Republic'], ['Full Cover Concealer', 'Hydrating Under-Eye Concealer', 'Creamy Concealer Stick']],
    lipstick:  ['beauty', 'Lipstick', [299, 1299], 'lip', ['Glowzy', 'Rouge Republic', 'Pure Bloom'], ['Matte Liquid Lipstick', 'Creamy Bullet Lipstick', 'Lip & Cheek Tint', 'Transfer-proof Lip Crayon']],
    serum:     ['beauty', 'Skincare', [399, 1599], 'skin', ['Skinvibe', 'Pure Bloom', 'Dermalea'], ['10% Niacinamide Serum', 'Vitamin C Glow Serum', 'Hyaluronic Acid Serum', 'Retinol Night Serum']],
    sunscreen: ['beauty', 'Sunscreen', [349, 999], 'skin', ['Dermalea', 'Skinvibe', 'Pure Bloom'], ['Gel Sunscreen SPF 50 PA++++', 'Tinted Sunscreen SPF 40', 'Matte Sunscreen for Oily Skin']],
    perfume:   ['beauty', 'Fragrance', [699, 3499], 'skin', ['Attarwala', 'Noor & Co'], ['Oud Eau de Parfum', 'Floral Mist', 'Citrus Eau de Toilette']],
    palette:   ['beauty', 'Eyes', [399, 1999], 'skin', ['Glowzy', 'Rouge Republic'], ['12-Shade Eyeshadow Palette', 'Nude Eyeshadow Palette']]
  };
  const SIZE_SETS = { apparel: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], waist: ['28', '30', '32', '34', '36'], shoe: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'], none: ['One Size'], skin: ['One Size'] };
  const BODY = ['Pear', 'Hourglass', 'Rectangle', 'Apple', 'Athletic'];
  const SKIN_TYPES = ['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal'];
  const FIRST = ['Ananya', 'Rohan', 'Priya', 'Aditya', 'Sneha', 'Karan', 'Meera', 'Arjun', 'Isha', 'Vikram', 'Diya', 'Nikhil', 'Tanvi', 'Rahul', 'Kavya', 'Siddharth', 'Pooja', 'Aman', 'Riya', 'Harsh'];
  const CITIES = ['Bengaluru', 'Mumbai', 'Delhi', 'Pune', 'Hyderabad', 'Indore', 'Kolkata', 'Jaipur', 'Lucknow', 'Kochi'];
  const TEXT = {
    fit: { good: ['Fabric feels premium and breathable.', 'Colour is exactly like the pictures.', 'Stitching quality is very neat.', 'Very comfortable for long college days.', 'Got so many compliments wearing this!'], bad: ['Runs small, I had to exchange for one size up.', 'Colour is a shade darker than shown.', 'Fabric creases easily.', 'Loose around the waist, size down.', 'Thread came off after one wash.'] },
    shoe: { good: ['Super cushioned, walked all day without pain.', 'Looks even better in person.', 'Sole grip is excellent.'], bad: ['Narrow for wide feet.', 'Took a week to break in.', 'Sole started peeling in a month.'] },
    beauty: { good: ['Shade match was spot on for my skin.', 'Lasts the whole day without touch-ups.', 'Lightweight and not cakey.', 'Gentle on my sensitive skin.', 'Batch was fresh, expiry two years away.'], bad: ['Oxidised a shade darker by noon.', 'Broke me out after a week.', 'Fragrance is too strong.', 'Packaging leaked a little.'] },
    other: { good: ['Build quality is solid for the price.', 'Exactly as described.', 'Gift-worthy packaging.', 'Goes with everything.'], bad: ['Smaller than I expected.', 'Strap could be softer.', 'Plating faded after a month.'] }
  };

  const products = [];
  let id = 1001;
  const addDays = (iso, n) => { const d = new Date(iso); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  Object.keys(TYPES).forEach((type) => {
    const [cat, sub, [lo, hi], sizeKind, brands, names] = TYPES[type];
    const count = names.length;
    for (let i = 0; i < count; i++) {
      const colorName = pick(Object.keys(COLORS));
      const mrp = Math.round(between(lo, hi) / 50) * 50 - 1;
      const disc = pick([0, 10, 20, 25, 30, 40, 50]);
      const price = Math.round(mrp * (1 - disc / 100));
      const fitted = ['apparel', 'waist', 'shoe'].includes(sizeKind);
      const shadeSet = sizeKind === 'shade' ? BASE_SHADES : sizeKind === 'lip' ? LIP_SHADES : null;
      const allSizes = shadeSet ? shadeSet.map((s) => s.name) : SIZE_SETS[sizeKind];
      const inStock = allSizes.filter(() => rnd() > 0.15);
      const sizes = inStock.length ? inStock : allSizes.slice(0, 1);
      const bias = fitted ? pick(['small', 'true', 'true', 'large']) : null;
      const rating = Math.round((3.5 + rnd() * 1.3) * 10) / 10;
      const kind = fitted ? (sizeKind === 'shoe' ? 'shoe' : 'fit') : cat === 'beauty' ? 'beauty' : 'other';
      const reviews = [];
      const nRev = between(5, 8);
      for (let r = 0; r < nRev; r++) {
        // realistic spread: some 1–2 star reviews are always present and visible
        const roll = rnd();
        const stars = roll < 0.12 ? 1 : roll < 0.22 ? 2 : roll < 0.35 ? 3 : roll < 0.62 ? 4 : 5;
        const rv = {
          user: pick(FIRST) + ' ' + String.fromCharCode(65 + between(0, 25)) + '.', city: pick(CITIES), stars,
          text: (stars >= 4 ? pick(TEXT[kind].good) + (rnd() > 0.5 ? ' ' + pick(TEXT[kind].good) : '') : pick(TEXT[kind].bad)).trim(),
          verified: rnd() > 0.15, withPhoto: rnd() > 0.65, helpful: between(0, 140), daysAgo: between(1, 200),
          kept: stars >= 3 ? rnd() > 0.1 : rnd() > 0.6
        };
        if (fitted) {
          const set = allSizes;
          const ui = between(1, set.length - 3);
          rv.height = between(150, 182); rv.body = pick(BODY); rv.usual = set[ui];
          const shift = bias === 'small' ? (rnd() < 0.7 ? 1 : 0) : bias === 'large' ? (rnd() < 0.65 ? -1 : 0) : (rnd() < 0.85 ? 0 : pick([-1, 1]));
          rv.sizeBought = set[ui]; rv.sizeKept = set[Math.max(0, Math.min(set.length - 1, ui + shift))];
          rv.fit = shift > 0 ? 'Runs small' : shift < 0 ? 'Runs large' : 'True to size';
          if (shift !== 0) rv.kept = true; // they exchanged and kept the other size
        }
        if (cat === 'beauty') { rv.skinDepth = between(10, 90); rv.skinType = pick(SKIN_TYPES); if (shadeSet) rv.shadeBought = pick(sizes); }
        reviews.push(rv);
      }
      const mfg = addDays('2026-11-29', -between(20, 160));
      const delivery = price >= 999 ? 0 : 39;
      products.push({
        id: id++, type, cat, sub, brand: pick(brands),
        name: (cat === 'beauty' ? '' : colorName + ' ') + names[i % names.length],
        color: colorName, hex: shadeSet ? shadeSet[Math.floor(shadeSet.length / 2)].hex : COLORS[colorName],
        mrp, price, disc,
        fees: { item: price - delivery, delivery, platform: 0 },
        sizes, allSizes, sizeKind: shadeSet ? 'shade' : sizeKind, shades: shadeSet, bias,
        rating, ratingCount: between(40, 9000), reviews,
        keepRate: between(72, 96),
        returnDays: cat === 'beauty' ? 0 : pick([7, 15, 30]),
        deliveryDays: between(2, 5), codAvailable: rnd() > 0.2,
        popularity: between(1, 1000), isNew: rnd() > 0.75,
        soldByBrand: rnd() > 0.12,
        batch: cat === 'beauty' ? 'B' + between(23000, 29999) + String.fromCharCode(65 + between(0, 25)) : null,
        mfg: cat === 'beauty' ? mfg : null,
        expiry: cat === 'beauty' ? addDays(mfg, pick([540, 730, 1095])) : null,
        priceHistory: Array.from({ length: 6 }, () => Math.round(price * (1 + (rnd() - 0.25) * 0.3))).concat([price])
      });
    }
  });


  // Freely licensed photos from Pexels (pexels.com/license). [pexels photo id, colour shown in the photo]
  const PHOTOS = {
    1001: [6580495, 'Red'], 1002: [12958683, 'Blue'], 1003: [14369167, 'White'], 1004: [23883682, 'Pink'],
    1005: [20544951, 'White'], 1006: [16814117, 'Blue'], 1007: [6675408, 'Black'], 1008: [19152364, 'Red'],
    1009: [13178920, 'Blue'], 1010: [40934299, 'Green'], 1011: [35521738, 'Red'], 1012: [28512787, 'Green'],
    1013: [18057071, 'Red'], 1014: [10745029, 'White'], 1015: [12821021, 'Pink'], 1016: [36899309, 'Pink'],
    1017: [9157771, 'White'], 1018: [30725120, 'Brown'], 1019: [13651809, 'Navy'], 1020: [12781928, 'Black'],
    1021: [18399171, 'Beige'], 1022: [4443831, 'Blue'], 1023: [16062780, 'Grey'], 1024: [35415004, 'Pink'],
    1025: [4109797, 'Blue'], 1026: [2129970, 'Blue'], 1027: [65676, 'Black'],
    1028: [8079829, 'Black'], 1029: [12628400, 'White'], 1030: [1456733, 'Grey'], 1031: [31507738, 'White'],
    1032: [17826424, 'Black'], 1033: [23385346, 'White'], 1034: [41295572, 'Red'],
    1035: [9327162, 'Brown'], 1036: [22432991, 'Green'], 1037: [35666033, 'Mustard'],
    1038: [28157826, 'Brown'], 1039: [11732775, 'Grey'], 1040: [16739804, 'Black'],
    1041: [6837218, 'Black'], 1042: [5465834, 'Brown'], 1043: [34467082, 'Black'],
    1044: [33737455, null], 1045: [30025409, null], 1046: [15785528, null],
    1047: [32426538], 1048: [5403543], 1049: [17388273], 1050: [9846610],
    1051: [8990733], 1052: [6954211], 1053: [7510155],
    1054: [34321279], 1055: [7256082], 1056: [7810570], 1057: [7256093],
    1058: [8101534], 1059: [4119559], 1060: [16233812], 1061: [4735943],
    1062: [16378487], 1063: [8384649], 1064: [8157145],
    1065: [15096784], 1066: [36389336], 1067: [1666405],
    1068: [4889720], 1069: [4774061]
  };
  products.forEach((p) => {
    const ph = PHOTOS[p.id]; if (!ph) { p.images = []; return; }
    p.images = [`https://images.pexels.com/photos/${ph[0]}/pexels-photo-${ph[0]}.jpeg?auto=compress&cs=tinysrgb&w=600`];
    p.imageCredit = 'Photo: Pexels #' + ph[0];
    if (ph[1] && p.cat !== 'beauty') { p.name = p.name.replace(p.color, ph[1]); p.color = ph[1]; p.hex = COLORS[ph[1]]; }
    if (ph[1] === null) p.name = p.name.replace(p.color + ' ', '');
  });

  const users = {
    priya: {
      key: 'priya', name: 'Priya Sharma', short: 'Priya', age: 22, city: 'Bengaluru', pin: '560034', phone: '98XXXXXX14', label: 'Trend Chaser',
      lens: 'Fashion lens', trusted: true, trust: { keepRate: 82, accountYears: 3, orders: 46 }, prefersCod: false,
      profile: { height: 160, weight: '', usualSize: 'M', brandSizes: 'M in Kaia Studio, M in Tavi', body: 'Pear', shoe: 'UK 5', skinDepth: 45, undertone: 'warm', skinType: 'Oily' },
      address: { label: 'Home', line: '14, 6th Main, Koramangala 4th Block', city: 'Bengaluru' }
    },
    ananya: {
      key: 'ananya', name: 'Ananya Kulkarni', short: 'Ananya', age: 27, city: 'Pune', pin: '411014', phone: '97XXXXXX03', label: 'Beauty Researcher',
      lens: 'Beauty lens', trusted: true, trust: { keepRate: 91, accountYears: 5, orders: 71 }, prefersCod: false,
      profile: { height: 165, weight: '', usualSize: 'S', brandSizes: 'S in Noor & Co, S in Aaravi', body: 'Hourglass', shoe: 'UK 6', skinDepth: 55, undertone: 'neutral', skinType: 'Combination' },
      address: { label: 'Home', line: 'B-702, Sai Heights, Viman Nagar', city: 'Pune' }
    },
    rakesh: {
      key: 'rakesh', name: 'Rakesh Verma', short: 'Rakesh', age: 34, city: 'Indore', pin: '452010', phone: '94XXXXXX88', label: 'Careful Value Seeker',
      lens: 'Tier-2 shopper', trusted: false, trust: { keepRate: 64, accountYears: 0.3, orders: 11 }, prefersCod: true,
      profile: { height: 175, weight: '', usualSize: 'L', brandSizes: 'L in Northloop', body: 'Rectangle', shoe: 'UK 9', skinDepth: 65, undertone: 'warm', skinType: 'Normal' },
      address: { label: 'Home', line: '27, Scheme No. 54, Vijay Nagar', city: 'Indore' }
    },
    guest: {
      key: 'guest', name: 'Guest', short: 'Guest', city: '', pin: '110001', phone: '', label: 'Not signed in', trusted: false, trust: { keepRate: 0, accountYears: 0, orders: 0 },
      profile: null, address: { label: 'New address', line: 'Enter at checkout', city: '' }
    }
  };

  // Orders per persona. status: forward stage; ret: return/refund tracker state.
  const T = (() => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); })(); // always today, so the demo dates stay fresh
  const orders = {
    priya: [
      { id: 'MK240981', date: addDays(T, -12), items: [{ id: 1002, size: 'M', qty: 1 }], stage: 4 },
      { id: 'MK241102', date: addDays(T, -9), items: [{ id: 1005, size: 'S', qty: 1, ret: { type: 'exchange', step: 3, verdict: 'accepted', reason: 'Too small', to: 'M', times: [addDays(T, -5), addDays(T, -4), addDays(T, -4), addDays(T, -3)] } }], stage: 4 },
      { id: 'MK241256', date: addDays(T, -6), items: [{ id: 1013, size: 'M', qty: 1, ret: { type: 'refund', step: 2, reason: 'Not as pictured', times: [addDays(T, -2), addDays(T, -1), T] } }], stage: 4 },
      { id: 'MK241337', date: addDays(T, -2), items: [{ id: 1031, size: 'UK 5', qty: 1 }, { id: 1049, size: '240 Honey', qty: 1 }], stage: 3 },
      { id: 'MK241390', date: addDays(T, -1), items: [{ id: 1017, size: 'M', qty: 1 }], stage: 2 }
    ],
    ananya: [
      { id: 'MK239870', date: addDays(T, -20), items: [{ id: 1047, size: '320 Caramel', qty: 1 }, { id: 1007, size: 'S', qty: 1 }], stage: 4 },
      { id: 'MK240455', date: addDays(T, -11), items: [{ id: 1058, size: 'One Size', qty: 1 }, { id: 1062, size: 'One Size', qty: 1 }], stage: 4 },
      { id: 'MK241008', date: addDays(T, -8), items: [{ id: 1009, size: 'S', qty: 1, ret: { type: 'refund', step: 4, verdict: 'accepted', reason: 'Quality issue', times: [addDays(T, -6), addDays(T, -5), addDays(T, -5), addDays(T, -5)] } }], stage: 4 },
      { id: 'MK241311', date: addDays(T, -4), items: [{ id: 1056, size: 'Mauve Muse', qty: 1, ret: { type: 'refund', step: 4, verdict: 'accepted', reason: 'Suspected fake (Doubt it? claim)', times: [addDays(T, -1), addDays(T, -1), addDays(T, -1), addDays(T, -1)] } }], stage: 4 },
      { id: 'MK241377', date: addDays(T, -1), items: [{ id: 1060, size: 'One Size', qty: 1 }], stage: 1 }
    ],
    rakesh: [
      { id: 'MK240600', date: addDays(T, -15), items: [{ id: 1021, size: 'L', qty: 1, ret: { type: 'refund', step: 3, verdict: 'accepted', reason: 'Too large', times: [addDays(T, -7), addDays(T, -6), addDays(T, -5)] } }], stage: 4, pay: 'cod' },
      { id: 'MK241020', date: addDays(T, -7), items: [{ id: 1029, size: 'UK 10', qty: 1, ret: { type: 'refund', step: 3, verdict: 'declined', verdictNote: 'Courier marked: sole looks worn', reason: 'Too large', times: [addDays(T, -4), addDays(T, -4), addDays(T, -3)] } }], stage: 4, pay: 'cod' },
      { id: 'MK241355', date: addDays(T, -2), items: [{ id: 1040, size: 'One Size', qty: 1 }], stage: 3, pay: 'cod' }
    ],
    guest: []
  };

  // Open cases on the Refund Clock (a promised deadline, a named owner, ₹25 a day if we are late).
  const cases = {
    priya: [], guest: [],
    ananya: [{ id: 'MK-C4390', order: 'MK241311', item: 1056, kind: 'authenticity', agent: 'Meera', openedHours: 26, promisedHours: -142, stage: 2, status: 'Refunded ₹600 now. The brand lab is testing your unit.', note: 'The smell is off and the batch code is printed crooked.' }],
    rakesh: [
      { id: 'MK-C4471', order: 'MK241020', item: 1029, kind: 'appeal', agent: 'Kavya', openedHours: 2, promisedHours: -22, stage: 1, status: 'Kavya is reviewing your doorstep photos', note: 'I only tried them indoors on the carpet. The sole is clean.' },
      { id: 'MK-C4402', order: 'MK240600', item: 1021, kind: 'refund', agent: 'Arjun', openedHours: 120, promisedHours: 73, stage: 1, status: 'Bank transfer of ₹937 for your COD return is late. Arjun is chasing the bank.', note: null }
    ]
  };

  const looks = [
    { id: 'campus', title: 'Campus casual', handle: '@stylebyriya', items: [1013, 1031, 1042], vibe: 'Crop top, sneakers, cat-eye shades' },
    { id: 'coord', title: 'Brunch co-ord', handle: '@mumbaimuse', items: [1002, 1032, 1036, 1046], vibe: 'Linen co-ord, block heels, sling bag, hoops' },
    { id: 'wedding', title: 'Wedding guest', handle: '@desidrape', items: [1010, 1044, 1033], vibe: 'Anarkali, jhumkas, embellished flats' },
    { id: 'glow', title: 'Everyday glow', handle: '@glowwithnaina', items: [1049, 1058, 1062], vibe: 'Skin tint, niacinamide, gel sunscreen' }
  ];

  const coupons = [
    { code: 'FIRST200', desc: 'Flat ₹200 off on orders above ₹999', min: 999, flat: 200 },
    { code: 'STYLE15', desc: '15% off up to ₹500 on orders above ₹1,499', min: 1499, pct: 15, cap: 500 },
    { code: 'GLOW10', desc: '10% off up to ₹300 on Beauty', min: 499, pct: 10, cap: 300, cat: 'beauty' }
  ];

  const seedCart = { priya: [{ id: 1006, size: 'M', qty: 1 }], ananya: [{ id: 1059, size: 'One Size', qty: 1 }], rakesh: [], guest: [] };
  const seedWish = { priya: [1004, 1032, 1036], ananya: [1048, 1054], rakesh: [1022], guest: [] };
  window.SS_DATA = { cases, seedCart, seedWish, products, CATS, COLORS, users, orders, looks, coupons, SIZE_SETS, BASE_SHADES, LIP_SHADES, TODAY: T };
})();
