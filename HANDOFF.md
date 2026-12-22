# Project Handoff: LABSPROJECT 2027 — WISPERIA MERCHANDISE Storefront

## 1. Goal & Brand Identity
Build a **free, lightweight editorial streetwear storefront** for **LABSPROJECT 2027: WISPERIA MERCHANDISE**, inspired by the layout, typography, and editorial vibe of **[peaceofshirt.store](https://peaceofshirt.store/)**.

- **Brand Name:** `LABSPROJECT 2027: WISPERIA MERCHANDISE`
- **Tagline:** *Where reality fades and imagination takes its place, a whimsical wonderland awaits in LABSPROJECT 2027.*
- **Instagram:** `https://instagram.com/labs.project` (`@labs.project`)
- **Language & Currency:** Indonesian Rupiah (`Rp` / IDR) with a mixed **EN/ID editorial tone** matching `peaceofshirt.store`.
- **Budget & Hosting:** **$0 to host and test**. Primary target is **Vercel** (free tier, HTTPS subdomain, `vercel.json` SPA fallback), keeping the built `dist/` folder portable for **Hostinger `public_html`** later if needed.

---

## 2. Reference Site & Typography
Inspected from **`https://peaceofshirt.store/`**:
- **Layout style:** Bold editorial streetwear aesthetic with high-contrast serif/sans pairing, dot-grid backgrounds (`.dots`), corner stamp badge (`↗`), vertical edge labels over hero photography, and an infinite horizontal marquee ticker.
- **Typography (Locked — Google Fonts, keep all 5 matching the reference):**
  - `Barlow Semi Condensed` — display / condensed headings
  - `Manrope` — body / UI sans
  - `IBM Plex Mono` — eyebrows, metadata, tags, size chart labels
  - `Space Grotesk` — geometric headings / wordmark
  - `Instrument Serif` — editorial italic/serif contrast phrases

---

## 3. Locked Visual Design System & Palette
Derived from **[Petunjuk pengerjaan design.pdf](file:///c:/Users/Dion/Downloads/Petunjuk%20pengerjaan%20design.pdf)** (used as the key visual, color palette, and garment spec source):

| Role | Color Name | Hex | Usage |
| --- | --- | --- | --- |
| Background / Surface | Warm Cream | `#F7F4EE` | Primary page canvas, cards, editorial sections |
| Primary Ink / Text | Midnight Navy | `#18223A` | Headings, body text, borders, stamp/badge outlines |
| Accent 1 | Cobalt | `#2458D6` | `Instrument Serif` contrast highlights, stamps, tags, size chart accents |
| Accent 2 | Whimsical Magenta / Coral | `#E0488B` | Infinite marquee strip, primary CTAs, active filter states |

### Visual Assets Strategy (Locked)
- **Product cards & `/katalog`:** Extract the actual mockup imagery from `Petunjuk pengerjaan design.pdf` into local assets (e.g. `src/assets/products/` or `public/images/products/`) for accurate representation of each garment.
- **Hero, campaign & `/lookbook`:** Generate cohesive editorial streetwear visuals matching the **WISPERIA** palette and whimsical wonderland theme, stored locally in-repo.

---

## 4. Locked Tech Stack & Hosting
- **Framework:** React + Vite + TypeScript
- **Routing:** `react-router-dom`
- **Styling:** Tailwind CSS + custom utilities for marquee animation, dot-grid background (`.dots`), and editorial stamp badge
- **Icons:** `lucide-react`
- **State / Cart:** React Context + `localStorage` persistence
- **Product Data:** Local typed module (`src/data/products.ts`) containing all 5 PDF garments, metadata, and cm size charts (*future upgrade path: Google Sheets JSON or Supabase free tier*)
- **Checkout Flow (Locked — Static Mock Only):**
  - Cart drawer displays items, thumbnails, sizes, quantities, and subtotal in `Rp`.
  - Checkout ends on a **static mock Bank Transfer & QRIS payment instructions screen only** (**no WhatsApp** order link).
  - Clearly label dummy test payment details (e.g., `DEMO / TEST ORDER` banner, dummy BCA account number, and generated mock QRIS card).
- **Deployment Config:**
  - Primary: **Vercel** (`vercel.json` with SPA fallback rewrite to `/index.html` for `/katalog`, `/brand-story`, `/lookbook`).
  - Portability: `npm run build` outputs a clean static `dist/` folder that can also be uploaded directly to Hostinger `public_html` (with an optional `.htaccess` rewrite later if moved).

---

## 5. Routes & Page Scope
Keep the original handoff route paths with **English navigation labels**:

| Route | Nav Label | Purpose |
| --- | --- | --- |
| `/` | *(wordmark)* | Landing page: Hero, Marquee, Selected Collection (`#selected`), Manifesto, Lookbook Preview |
| `/katalog` | `Products` | Full 5-item catalog grid with category & size filters, quick-add on cards, and product detail modal w/ cm size charts |
| `/brand-story` | `Our Story` | Editorial brand story, WISPERIA concept, and values |
| `/lookbook` | `Catalog` | Visual journal / campaign photo gallery |

---

## 6. Locked Product Catalog (from `Petunjuk pengerjaan design.pdf`)
**Note on pricing:** The PDF lists *vendor production costs (HPP)* for `QTY 50–100 pcs / artikel` (Saturasi Wearhouse). The storefront uses **editable placeholder retail prices** in `src/data/products.ts` until final selling prices are confirmed.

| # | Working Name | Category | Color & Fit | Fabric & Construction | Artwork Notes | Sizes | Placeholder Retail Price | PDF Vendor HPP Ref |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Wisperia Boxy Hoodie** | Hoodie | Misty White · Boxy Fit | 280gsm Cotton Fleece, **full embroidery (*bordir*)** incl. sleeves | **Revision note:** *"Wisperia"* text moved to top of hood | `S`, `M`, `L`, `XL`, `2XL` | `Rp 349.000` | `Rp 210.000`\* |
| 2 | **Wisperia Swirl Baby Tee** | Baby Tee | White · Fitted Crop | 24s Cotton Combed Biowash, plascharge screen print | Whimsical swirl/portal motif (front) | `S`, `M`, `L`, `XL` | `Rp 139.000` | `Rp 80.000` |
| 3 | **Wisperia Spiral Tee** | T-Shirt | Dark Navy · Regular Fit | 24s Cotton Combed (opt. 20s), 8-color screen print | Cosmic spiral & stars motif (front chest + back) | `XS`, `S`, `M`, `L`, `XL`, `2XL`, `3XL` | `Rp 159.000` | `Rp 88.000` |
| 4 | **Wisperia Ribbon Tee** | T-Shirt | Cream · Regular Fit | 24s Cotton Combed (opt. 20s), 8-color screen print | Dragon/ribbon & stars motif (front chest + back) | `XS`, `S`, `M`, `L`, `XL`, `2XL`, `3XL` | `Rp 159.000` | `Rp 88.000` |
| 5 | **Wisperia Bunny Ringer Baby Tee** | Baby Tee | White w/ Pink Trim · Fitted Crop | 24s Cotton Combed Biowash, front chest print | Whimsical bunny motif (front) | `S`, `M`, `L`, `XL` | `Rp 139.000` | `Rp 80.000` |

*\*PDF lists Hoodie base `Rp 180.000` + Boxy fit `10k` + Sleeve embroidery 2 pts `30k` and prints `Total : 210k` (double-check vendor math `220k` when placing actual production order).*

### Size Charts to Display Inside Product Detail Modal
Source: Saturasi Wearhouse sheets inside `Petunjuk pengerjaan design.pdf`. Measurement tolerance: **1–2 cm**.

**Boxy Fit Hoodie (cm)**
| Size | Width | Length |
| --- | --- | --- |
| S | 60 | 62 |
| M | 62 | 64 |
| L | 64 | 66 |
| XL | 66 | 68 |
| 2XL | 68 | 70 |

**Women Crop Fitted / Baby Tee (cm)**
| Size | Width | Length | Sleeve |
| --- | --- | --- | --- |
| S | 40 | 50 | 11 |
| M | 42 | 52 | 12 |
| L | 44 | 54 | 13 |
| XL | 46 | 56 | 14 |

**Regular T-Shirt (cm)**
| Size | Width | Length |
| --- | --- | --- |
| XS | 45 | 62 |
| S | 47 | 65 |
| M | 50 | 68 |
| L | 53 | 71 |
| XL | 56 | 74 |
| 2XL | 59 | 76 |
| 3XL | 62 | 80 |

---

## 7. Component & Section Checklist

### Global Shell
- **Header (`SiteHeader`):**
  - Wordmark link (`/` — `LABSPROJECT ↗` or `WISPERIA ↗` with edition meta)
  - Desktop nav: `Products` (`/katalog`), `Our Story` (`/brand-story`), `Catalog` (`/lookbook`)
  - Right CTA link: `Browse the collection ↗` (`/katalog`)
  - Cart icon button with live item count badge (opens drawer)
  - Accessible mobile menu toggle (slide-down/drawer nav)
- **Footer (`SiteFooter`):**
  - Wordmark, tagline, Instagram link (`https://instagram.com/labs.project`, `target="_blank" rel="noopener noreferrer"`), copyright, IDR (`Rp`) note
- **Cart Drawer (`CartDrawer`):**
  - Accessible modal drawer (`role="dialog"`, `aria-modal="true"`, Escape & backdrop click to close)
  - Empty state, item list (thumbnail, title, size, quantity +/-, remove), subtotal
  - Checkout step: **static mock Bank Transfer & QRIS** payment instructions screen with clear `DEMO / TEST ORDER` notice
- **Product Detail Modal / Slide-Over (`ProductDetailModal`):**
  - Triggered from product cards on `/` and `/katalog`
  - Mockup image preview, garment specs (fit, fabric, print/embroidery method, colorway), size selector, Add to Cart button
  - Tabbed or collapsible **Size Chart (cm)** table matching the product's silhouette (Boxy Hoodie / Women Crop Fitted / Regular Tee)

### Home Page (`/`) Sections
1. **Hero:** Edition metadata row (`LABSPROJECT 2027` / `WISPERIA EDITION`), large display headline + serif contrast tagline, full-width visual frame with `.dots` background, generated campaign image, vertical edge label, tag pill, footnote, corner stamp badge (`↗`), bottom row with pull quote, primary CTA (`View Collection ↗`), secondary link (`Read Brand Story ↗`), scroll anchor (`#selected`).
2. **Marquee Banner:** Full-bleed Whimsical Magenta (`#E0488B`) strip with seamless infinite horizontal text loop.
3. **Selected Collection (`#selected`):** Eyebrow + heading + `See full collection ↗` link, responsive grid showcasing the 5 WISPERIA pieces with quick-add & click-to-open detail modal, quiet note on `Rp` pricing & test build status.
4. **Manifesto:** Dotted background section with eyebrow, large mixed sans/serif/accent headline, 2 short paragraphs capturing the *"whimsical wonderland"* theme, `Know our story ↗` link, bottom values strip (`✦ imagination · craft · wonderland ✦`).
5. **Lookbook Preview:** 2-column split — generated campaign visual left (dot grid), editorial copy + `Open visual catalog ↗` button right.

### SEO & Metadata
- Page `<title>` & meta description per route
- Open Graph & Twitter Card tags
- Schema.org JSON-LD (`WebSite`, `Organization`)
- Basic `sitemap.xml` and `llms.txt` in `public/`

---

## 8. Out of Scope for Test Version
- WhatsApp order forwarding / checkout link
- Real payment gateway integration (Midtrans / Xendit)
- User authentication / accounts / order history database
- Admin dashboard / CMS
- Paid custom domain purchase (use free Vercel preview URL first)

---

## 9. Acceptance Criteria (Done When...)
- [ ] All 4 routes (`/`, `/katalog`, `/brand-story`, `/lookbook`) render cleanly on mobile and desktop with zero console errors.
- [ ] Color palette matches `#F7F4EE`, `#18223A`, `#2458D6`, `#E0488B` and all 5 Google Fonts load properly.
- [ ] All 5 garments from `Petunjuk pengerjaan design.pdf` appear with extracted mockup images, editable placeholder retail prices (`Rp`), category/size filters on `/katalog`, quick-add on cards, and full cm size charts inside the product detail modal.
- [ ] Cart drawer persists across refreshes (`localStorage`), supports quantity changes/removal, and completes the **static mock Bank Transfer & QRIS** checkout screen (no WhatsApp).
- [ ] Generated hero/campaign/lookbook visuals live locally in-repo and match the WISPERIA editorial vibe.
- [ ] Marquee animation, dot-grid textures, corner stamp, and mobile nav all work properly.
- [ ] `vercel.json` SPA fallback rewrite is included and `npm run build` succeeds with a clean static `dist/` bundle ready for Vercel (or Hostinger `public_html`).
