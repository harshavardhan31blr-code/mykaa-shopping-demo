# Mykaa: shop with certainty (Design Thinking project web app)

Static front end (plain HTML/CSS/JS, no framework) with a **Supabase** backend (project `mykaa-shopping-demo`).
Product photos are freely licensed Pexels images; if an image cannot load, a drawn illustration is shown instead.
If the backend cannot be reached, the site falls back to the bundled demo data (footer shows "Offline demo mode"), so a live demo never breaks.

## Deploy on Netlify (about 3 minutes)
**Option A, drag and drop:** go to app.netlify.com → *Add new site* → *Deploy manually* → drag `mykaa-netlify.zip` (or this folder) onto the page. Done.

**Option B, from GitHub:** push this folder to a repo → Netlify → *Add new site* → *Import an existing project* → pick the repo.
Build settings come from `netlify.toml` (publish directory `.`, build command `node scripts/write-config.js`).
Optional environment variables (Site configuration → Environment variables): `MYKAA_SUPABASE_URL`, `MYKAA_SUPABASE_KEY` (see `.env.example`). Without them the values in `config.js` are used.

After deploying, open the site once: the footer should say **● Live: Supabase**. The first visit loads the demo catalogue into the empty database automatically.

## Before the class demo
Click **Reset demo data** in the footer (resets every shopper in the database). Use the shopper switcher (**Priya ▾**) in the header.
Top bar: **Before / after**, **Simple mode**, **हिंदी**, **Design thinking lens** (yellow F1–F17 tags with pain point, persona, idea IDs and funnel step).

## Backend (Supabase)
- Tables: products, reviews, looks, coupons, personas, cart_items, wishlist, orders, order_items, returns, support_tickets, events.
- Server functions (prices and totals are computed on the server, so the bag total is exactly what is charged): `quote_cart`, `place_order`, `request_return`, `advance_return`, `request_callback`, `update_persona`, `reset_demo`, `bootstrap_catalog`.
- Row-level security: catalogue is read-only to the public; orders, returns and tickets can only change through the functions above. Cart and wishlist are open to the demo key so personas work without sign-up (fine for a class demo, not for a real shop).
- SQL lives in `supabase/` (`functions.sql`, `bootstrap.sql`, `seed.sql`).

## 5-minute demo script (from 04-ten-tools/02-final-concept-and-features.md)
1. As **Priya**: Shop the Look → paste any Reel link (or pick "Brunch co-ord") → "Add the whole look in my size" (F12).
2. Open the Tavi **Blue Ribbed Knit Co-ord Set** → "M fits you · 90%" → *Why this size?* (F2) → *People like me* reviews (F4) → change pincode, see the guaranteed date (F8).
3. Bag → all-in price, auto coupon, same total at checkout, nothing pre-ticked, no-dark-patterns pledge (F6, F7). Share cart button (F17).
4. Switch to **Ananya** → Beauty → Skinvibe **Serum Foundation SPF 20** → Shade match (F3) → Genuine & fresh panel with batch and expiry (F5).
5. **My orders** → "Where is my money?" → Return or exchange the Kaia Studio dress → "Demo: move to next step" → refund credited at pickup (F9, F10) → Call me back in 10 min (F11).
6. Switch to **Rakesh** → Simple mode + हिंदी (F13), notification settings in Profile (F14) → Design thinking lens (F15) → Before / after (F16).
