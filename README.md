# Serenity: shop with certainty (Design Thinking project web app)

The site was called Mykaa in earlier drafts. The GitHub repo and the Supabase project keep their original name, `mykaa-shopping-demo`, and the optional Netlify variables keep the `MYKAA_` prefix, so nothing has to be reconfigured.

Static front end (plain HTML/CSS/JS, no framework) with a **Supabase** backend (project `mykaa-shopping-demo`).
Product photos are freely licensed Pexels images; if an image cannot load, a drawn illustration is shown instead.
If the backend cannot be reached, the site falls back to the bundled demo data (footer shows "Offline demo mode"), so a live demo never breaks.

## Deploy on Netlify (about 3 minutes)
**Option A, drag and drop:** go to app.netlify.com → *Add new site* → *Deploy manually* → drag `serenity-netlify.zip` (or this folder) onto the page. Done.

**Option B, from GitHub:** push this folder to a repo → Netlify → *Add new site* → *Import an existing project* → pick the repo.
Build settings come from `netlify.toml` (publish directory `.`, build command `node scripts/write-config.js`).
Optional environment variables (Site configuration → Environment variables): `MYKAA_SUPABASE_URL`, `MYKAA_SUPABASE_KEY` (see `.env.example`). Without them the values in `config.js` are used.

After deploying, open the site once: the footer should say **● Live: Supabase**. The first visit loads the demo catalogue into the empty database automatically.

## Before the class demo
Click **Reset demo data** in the footer (resets every shopper in the database). Use the shopper switcher (**Priya ▾**) in the header.
Top bar: **Before / after**, **Simple mode**, **हिंदी**, **Design thinking lens** (pale red F1–F11 tags: pain point, NEW chip, what the shopper feels, idea IDs).

## What is new (concept K5 "Serenity Risk Shift")
*You choose the style. We carry the risk.* Every feature below moves a risk from the shopper to the platform. The app never names another shopping platform: the difference should be felt while using it.

| # | Feature | Novelty | Where to see it |
|---|---|---|---|
| F1 | Doorstep Verdict | NEW | My orders: 4 photos at the door, accepted = final, declined → appeal |
| F2 | Refund Clock | NEW | My orders: named owner, live countdown, ladder, ₹25/day late, only you close it |
| F3 | Fit Passport | NEW EXTENSION | Product page and Profile: your size in every brand, per-size return rates |
| F4 | Shade Passport + Shade-safe Promise | NEW | Beauty product page and Profile, undertone quiz, return after one swatch |
| F5 | Packed-for-you Proof | NEW | My orders: packing photo, sealed weight, unboxing video → replacement |
| F6 | Freshness & Source Label | NEW | Beauty product page: batch, months left, source chain, unit code, "Doubt it?" |
| F7 | All-in Price + Price Lock | NEW | Product page, bag and checkout: MRP → discount → fees → you pay, held 24 h |
| F8 | Honest Reviews | NEW | Product page: "held back" ledger, still-using %, free-sample labels |
| F9 | Good Shopper Score | NEW | Profile: keep rate (Priya 82, Ananya 91, Rakesh 64), rules in the open |
| F10 | Simple Mode | NEW EXTENSION | Top bar |
| F11 | Notification budget | NEW EXTENSION | Profile: 0 / 2 / 5 offers a week |

Standard features (Shop the Look, delivery date, size chart) are kept, quietly, in the background.

## A different home page for each shopper
- **Priya** (fashion): "Your size is sorted", dresses and co-ords that fit her, saved Reels, accessories to finish the look.
- **Ananya** (beauty): her shade across brands, skincare for her skin type with the freshest batches first, buy again.
- **Rakesh** (careful, pays on delivery): "The price you see is the price you pay", under ₹999 all-in, his size, Simple mode and Hindi buttons, money owed to him.
- **Guest**: all 9 promises, popular products and a prompt to set up the Fit & Shade Passport.

## Backend (Supabase)
- Tables: products, reviews, looks, coupons, personas, cart_items, wishlist, orders, order_items, returns, support_tickets, events.
- Server functions (prices and totals are computed on the server, so the bag total is exactly what is charged): `quote_cart`, `place_order`, `request_return`, `advance_return`, `request_callback`, `open_case`, `advance_case`, `resolve_case`, `update_persona`, `reset_demo`, `bootstrap_catalog`.
- Row-level security: catalogue is read-only to the public; orders, returns and tickets can only change through the functions above. Cart and wishlist are open to the demo key so personas work without sign-up (fine for a class demo, not for a real shop).
- SQL lives in `supabase/`: `schema.sql`, then `upgrade-v2.sql` (verdict and case columns), `functions.sql`, `bootstrap.sql`, `seed.sql`. All of these are already applied to the `mykaa-shopping-demo` project. Rows are archived, never deleted.

## 8-step demo script (from 04-ten-tools/02-final-concept-and-features.md)
1. **Pain first:** open **Before / after** (the 7 pains, typical app vs Serenity), then the home page as **Priya**.
2. Tavi **Blue Ribbed Knit Co-ord Set** → **Fit Passport** "M fits you · 90%" with per-size return bars (F3) → **Honest Reviews** ledger (F8).
3. Add to bag → **All-in Price + Price Lock**: the same price on the card, in the bag and at payment, held 24 h (F7). Place the order: **Packed-for-you** note.
4. Switch to **Ananya** → Skinvibe **Serum Foundation SPF 20** → **Shade Passport** (F4) → **Freshness & Source Label**, "Doubt it?" (F6).
5. My orders → **Packed-for-you Proof**: "Record unboxing, get a replacement now" (F5) → Mauve Muse lipstick "Doubt it?" case on the **Refund Clock**.
6. Switch to **Rakesh** → My orders → Stridex sneakers **declined at the door** with 4 photos, appeal open with Kavya (F1) → **Refund Clock**: COD refund 3 days late, "₹75 owed to you so far", ladder at grievance officer, "It's fixed, close it" (F2).
7. Profile → **Good Shopper Score** 64 with every rule (F9) → **Simple Mode** and **Notification budget** (F10, F11) → **Design thinking lens** (F12).
8. Close: *"You choose the style. We carry the risk."*
