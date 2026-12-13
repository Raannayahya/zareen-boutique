# ZAREEN — Women's Clothing Boutique (Full-Stack Website)

A ready-to-customize Pakistani women's clothing store built with **HTML, CSS, Vanilla JavaScript, Node.js, Express, and SQLite**.

## Included Pages & Features
- **Home (`index.html`)** — Editorial hero banner, Shop by Collection cards, Featured Collection, About section, and Footer.
- **Ready-to-Wear (`ready-to-wear.html`)** — Stitched pret ensembles with `XS–XL` size selector, fabric filters, and search.
- **Unstitched Collections** — `unstitched.html` (All 12 sets), `unstitched-lawn.html`, `unstitched-khaddar.html`, and `unstitched-silk.html`.
- **All Products (`products.html`)** — Complete catalog with live search and category filtering.
- **Add to Bag & COD Checkout (`checkout.html`)** — Slide-over Shopping Bag drawer, Cash on Delivery (COD) checkout saved to SQLite, and live Order Tracking (`ZRN-XXXX`).
- **Admin Panel (`admin.html`)** — Protected dashboard to view/update COD order statuses and add, edit, upload images for, or toggle stock on products.
- **Direct WhatsApp Ordering** — Configured for `+92 307 5333840` (`web.whatsapp.com` on desktop, `wa.me` on mobile).

## Default Admin Login
- **URL:** `/admin.html`
- **Email:** `admin@zareenatelier.pk`
- **Password:** `Zareen@2026`

> For live production, set custom environment variables: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`.

## How to Run & Test Locally on Your PC
1. Install **Node.js 22+** from https://nodejs.org
2. Extract `zareen-boutique-website.zip` into a folder and open a terminal inside that folder.
3. Run:
   ```bash
   npm install
   npm start
   ```
4. Open your browser:
   - Storefront: `http://localhost:8080`
   - Checkout & Tracking: `http://localhost:8080/checkout.html`
   - Admin Panel: `http://localhost:8080/admin.html`

## How to Deploy Live (Render / Railway)
1. Upload this folder to a **GitHub** repository.
2. Create a free Web Service on **Render.com** or **Railway.app** connected to that repo.
3. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variables:** `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`
4. Attach a persistent disk/volume for `data/` and `uploads/` (or upgrade `db.js` to Supabase/PostgreSQL + Cloudinary when scaling).
