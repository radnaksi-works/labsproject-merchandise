# Project Handoff: LABSPROJECT 2027 — WISPERIA MERCHANDISE Storefront

**Last Updated:** 2026-12-31  
**Project Folder:** `C:\Users\Dion\.gemini\antigravity\scratch\peace-of-shirt-clone`  
**Previous Conversation Log (optional reference):** `C:\Users\Dion\.gemini\antigravity\brain\b1ca1596-7448-4370-b0e8-c465e35345bd\.system_generated\logs\transcript.jsonl`  
**Git Status:** Not yet initialized (consider `git init` + snapshot commit before redesign edits).

---

## 1. Current Status (Already Built & Verified)
The complete static editorial streetwear storefront is **already built, audited, and passing production builds**.

- **Last verified build:** `npx tsc --noEmit` (exit 0) and `npm run build` (exit 0)
  - `dist/index.html` (`2.68 kB`)
  - `dist/assets/index-CLFHMuXg.css` (`30.38 kB`, `6.35 kB` gzipped)
  - `dist/assets/index-BJnA7Jua.js` (`240.93 kB`, `69.67 kB` gzipped)
- **Dev server:** Stopped during a server restart. Restart anytime with `npm run dev -- --port 5173 --strictPort`.
- **Console / Network:** 0 console errors, 0 console warnings, 0 failed network requests verified on live Chromium across `/`, `/katalog`, `/brand-story`, and `/lookbook` at both desktop (`1280x800`) and mobile (`390x844`).
- **Completed audits:**
  - `/interrogate` adversarial review (fixed hover contrast collisions, WCAG contrast on `#E0488B` small labels, dialog focus trap + `Escape` restore, `mobile-nav` resize scroll-lock cleanup, `?item=` Browser Back history + invalid slug reset, `localStorage` sub-1/negative/NaN cart guards, `MockPaymentView` clipboard rejection handling, `#selected` hash scroll, `SizeChartTable` row borders, catch-all `<Navigate to="/" replace />`).
  - `/unslop` copy cleanup (no parentheticals, mid-sentence colons, abbreviations, mixed EN/ID mid-sentence switches, or internal vendor/revision/dev strings in UI or client bundle).
  - `/no-comments` (`comment-sicko`): 0 comments remain across all 32 files in `src/`.
  - Pre-launch check: dynamic `<title>`, `description`, `og:*`, `twitter:*`, `canonical`, `favicon.svg`, `robots.txt`, absolute `sitemap.xml`, Schema.org JSON-LD (`WebSite` + `Organization`), skip-to-content link, `aria-pressed` toggles, and image compression (editorial JPGs reduced from `2,448 KB` to `449 KB`).

---

## 2. Next Task (Active Priority): BPH-Approved Redesign Direction
**Decision from BPH (2026-12-31):**
- **Design base:** Follow **3MONGKIS** (https://3mongkis.com/) — clean white/neutral canvas, bold sharp-cornered layout, **one signature whimsical accent band** (announcement ticker, scrolled sticky header, and footer), letting WISPERIA's colorful garment graphics lead.
- **Typography:** Simplify from 5 fonts down to **1–2 fonts** (e.g., `Outfit` — same font 3MONGKIS uses — plus optional `IBM Plex Mono` strictly for tabular `Rp` prices, specs, and cm size charts).
- **Content completeness:** Keep **About Us** (`/brand-story`) and add clear, dedicated info pages/sections like the references:
  - Dedicated **Size Guide** (`/size-guide`) with all 3 silhouettes (`Boxy Fit Hoodie`, `Women Crop Fitted Baby Tee`, `Regular T-Shirt`), flat-lay measuring guide, and `1-2 cm` tolerance note (linked in header + footer + product modal).
  - **FAQ & Care / How to Order** (either `/info` or combined cleanly into a tabbed Info page, noting clearly that checkout is currently a demo preview with no WhatsApp link).
- **Loading-in animation (inspired by Cosmonauts `https://wearecosmonauts.com/`):**
  - Cosmonauts uses a fixed full-screen `#preloader` (`#000` background, centered cartoon astronaut running GIF, `0.5s` `opacity` fade-out).
  - Build a lightweight **WISPERIA equivalent** (full-screen `#1A2C5E` night-navy moonlit overlay matching `Petunjuk pengerjaan design.pdf`, animated whimsical star/moon/bunny SVG mascot echoing the PDF's star characters, ~1.2s duration with `0.5s` fade-out). Play once per session via `sessionStorage`, allow click-to-skip, and respect `prefers-reduced-motion`.

### Observed Live Details of the Two Chosen References (2026-12-31)
- **3MONGKIS (`3mongkis.com`):** Pure `#FFFFFF` canvas, `#000000`/`#1A1A1A` text, signature **butter yellow** (`#FDFD96` / `#F6F889` approx.) announcement bar, scrolled sticky header, and 4-column footer + deep crimson badges. Font: `Outfit` (`300`/`400`/`600`, wide-tracked uppercase nav/headings, `0px` corners).
- **Cosmonauts (`wearecosmonauts.com`):** Fixed `#preloader` splash overlay fading out over `0.5s ease-in-out`. Font: `Space Mono`.

### Palette Direction Note (To Confirm Before Coding)
Adapting the 3MONGKIS structure directly to **WISPERIA's key visual (`Petunjuk pengerjaan design.pdf`)** gives two clean 1-accent options:
1. **Butter Starlight (closest to 3MONGKIS + PDF moon yellow `#FFD250`):** `#FFFFFF` canvas, `#F4F4F2` mockup mat, `#1A2C5E` night-navy ink/borders, and `#FBE773` (from PDF palette!) for the announcement bar, scrolled header, and footer.
2. **Periwinkle / Sky Pastel (cooler wonderland feel from PDF `#9BA6E4` / `#B3B7E1`):** `#FFFFFF` canvas, `#F4F5F8` mockup mat, `#1A2C5E` ink, and `#B3B7E1` pastel periwinkle band for ticker/footer.
*(Keep contrast >= 4.5:1 for normal text — dark `#1A2C5E` ink on `#FBE773` or `#B3B7E1` clears WCAG AA comfortably!)*

### Verified Reference Directions (Probed Live on 2026-12-23)

**A. Dark / Cosmic Minimal** *(closest to the dark-navy moonlit key visual PDF)*
- **Cosmonauts Spacewear** — https://wearecosmonauts.com/ (`#121212`, `#FFFFFF`, `#000000` + `#CAFB55` lime & `#9A7CD9` lilac · `Space Mono`)
- **Ageless Galaxy (AGLXY)** — https://aglxy.com/ (`#000000` + `#EE5A24` orange · `Montserrat`, `Roboto Mono`)
- **Sincerely Take Care** — https://www.sincerelytake.care/ (`#000000`, `#080808`, `#5F6360` · Wix Stores build, `Madefor` · video + marquee)

**B. Cool Grey / White + 1 Sharp Accent** *(modern Jakarta streetwear)*
- **Devá States** — https://www.devastat.es/ (`#E5E5E5`, `#FFFFFF`, `#212121` + `#0437F2` cobalt, `#FB8077` coral, `#DE3939` red · marquee)
- **Rawtype Riot** — https://rawtyperiot.co/ (`#121212`, `#FFFFFF`, `#F8F8F8`, `#E8E8E8` + `#DD1D1D` red · `Open Sans`)
- **Zodiac Jakarta** — https://zodiacjakarta.com/ (`#FFFFFF`, `#000000`, `#F6F6F6`, `#404040` + `#DE4C39` vermilion · `Helvetica Neue`)
- **ORBITGear** — https://www.orbitgear.net/ (`#FFFFFF`, `#F1F1F1`, `#363636`, `#000000` + `#FD9A23` amber)
- **Untold** — https://untold.co.id/ (`#151515`, `#FFFFFF`, `#EAEAEA`, `#182B43` slate navy + `#DB4141` red · `Open Sans`, `Figtree`)

**C. Clean Gallery / Monochrome** *(keeps UI neutral so colorful prints & embroidery lead)*
- **K.A.L.A Studio** — https://wearekalastudio.com/ (`#F0EEEB` warm stone, `#FFFFFF`, `#383838`, `#9E9E9E` + `#BF3333` crimson)
- **Sonderlab** — https://sonderlab.co/ (`#000000`, `#FFFFFF`, `#F5F5F5`, `#E4E4E4` · video hero)
- **Masshiro & Co.** — https://www.masshiroandco.com/ (`#000000`, `#FFFFFF` · `Karla` · video + marquee)
- **Studio Moral** — https://www.studiomoral.com/ (`#0B0B0B`, `#FFFFFF`, `#E7EAEC`, `#9CA3AF` · `Inter`, `Albert Sans` · marquee)
- **Sepatu Compass** — https://sepatucompass.com/ (stripped-back archival + marquee)
- **Aesthetic Pleasure** — https://aestheticpleasure.co/ (minimal monochrome · `Arimo` · video hero)
- **Argyle & Oxford** — https://www.argyleandoxford.com/ (`#171717`, `#FFFFFF`, `#E7EAEC` · `Ubuntu` · marquee)
- **BYO** — https://b-yo.com/ (theme `#000000`)

**D. Light & Playful** *(fits whimsical baby tee prints)*
- **3MONGKIS** — https://3mongkis.com/ (`#FFFFFF`, `#F7F7F7` + `#FDFD96` butter yellow · `Outfit`)

*Additional live references probed:* `dominatebrigade.com`, `humblezing.com`, `shopthanksinsomnia.com`, `wessentiels.com`, `thegoodsdept.com`.  
*Skipped/gated during probe:* `public-culture.com` (parked Hostinger page), `thebluesville.com` (music site, not denim brand), `televisistarcatalog.com` & `potmeetspopdenim.com` (Shopify password gates), `maternaldisaster.com` (bot check), `paradiseyouthclub.com` (SSL error), `shopatvelvet.com` (403), `tangan.co` (timeout).

**Key takeaway for the redesign:** Almost every Brightspot/USS site runs a **2-tone neutral base + 0 or 1 sharp accent** and **1–2 font families** (e.g., `Space Mono`, `Montserrat` + `Roboto Mono`, `Inter`, `Karla`, `Outfit`), letting the garment graphics carry the color.

*(Also note: if switching from Warm Cream to a pure dark `#121212` background, keep the garment mockup mats slightly lifted or framed carefully because 4 of the 5 product PNGs are white/misty white/cream and `spiral-tee-*.png` is dark navy.)*

---

## 3. Source Files & Brand Identity
- **Brand Name:** `LABSPROJECT 2027 WISPERIA Merchandise`
- **Tagline:** *Where reality fades and imagination takes its place, a whimsical wonderland awaits in LABSPROJECT 2027.*
- **Instagram:** `https://instagram.com/labs.project` (`@labs.project`)
- **Language & Currency:** Indonesian Rupiah (`Rp` / IDR).
- **Hosting:** `$0` free tier. Primary target is **Vercel** (`vercel.json` SPA rewrite to `/index.html`); `dist/` stays portable for Hostinger `public_html`.
- **Source PDFs:**
  - Key visual & color guide: `C:\Users\Dion\Downloads\Petunjuk pengerjaan design.pdf` (7 pages: moon concept, pastel chalk style, `#1A2C5E` dark navy + pastel swatches, ibisPaint/Procreate brush QRs).
  - Garment mockups & vendor size charts: `C:\Users\Dion\Downloads\penwaran harga merch labschool dec 2026.pdf` (3 pages, Saturasi Wearhouse sheets).

---

## 4. Architecture & File Inventory
- **Tech Stack:** React 18 + Vite 6 + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) + Tailwind CSS v4 (`@tailwindcss/vite`) + `react-router-dom` v6 + `lucide-react`.
- **Current Layout:** Approved Direction B (asymmetric split hero with interactive 5-piece Live Drop Manifest + 2-column flagship hoodie shelf in `#selected`).
- **Routes (keep paths & nav labels):**
  - `/` (`HomePage.tsx`): Hero + manifest, marquee, `#selected`, manifesto, lookbook preview.
  - `/katalog` (`CatalogPage.tsx`, nav label `Products`): Category & size filters, 5-item grid.
  - `/brand-story` (`BrandStoryPage.tsx`, nav label `Our Story`): Concept and craft pillars.
  - `/lookbook` (`LookbookPage.tsx`, nav label `Catalog`): Balanced 3-up portrait row (`PLATE 01–03`) + full-width `PLATE 04`.
  - `*`: `<Navigate to="/" replace />`.
- **Core Files:**
  - `index.html`, `vite.config.ts`, `tsconfig.json`, `vercel.json`, `package.json`
  - `public/`: `favicon.svg`, `llms.txt`, `robots.txt`, `sitemap.xml`
  - `public/images/products/` (8 cleaned transparent RGBA PNGs, anti-aliased edges):
    - `boxy-hoodie-front.png`, `boxy-hoodie-back.png`
    - `swirl-baby-tee-front.png`
    - `spiral-tee-front.png`, `spiral-tee-back.png`
    - `ribbon-tee-front.png`, `ribbon-tee-back.png`
    - `bunny-ringer-baby-tee-front.png`
  - `public/images/editorial/` (4 compressed progressive JPEGs, ~449 KB total):
    - `hero-campaign.jpg` (`1344x756`, `126.3 KB`)
    - `lookbook-01.jpg` (`864x1152`, `90.2 KB`)
    - `lookbook-02.jpg` (`864x1152`, `81.1 KB`)
    - `lookbook-03.jpg` (`864x1152`, `151.4 KB`)
  - `src/styles/tokens.css` (current design tokens, `.dots`, `.dots-mat`, `.vertical-label`, marquee CSS)
  - `src/types/`: `catalog.ts` (branded `IdrAmount`, discriminated `SizeChart`, non-empty tuples), `cart.ts`, `overlay.ts`
  - `src/data/`: `products.ts` (single source of truth; `FLAGSHIP_PRODUCT`, `CORE_PRODUCTS`, `PRODUCTS`, `PRODUCT_BY_SLUG`), `sizeCharts.ts`, `lookbook.ts`, `brand.ts`
  - `src/lib/`: `currency.ts`, `cartStorage.ts` (`localStorage` runtime validator), `filters.ts`
  - `src/hooks/`: `useDialogFocus.ts` (shared focus trap + restore for all 3 dialogs)
  - `src/state/`: `cart.tsx` (reducer + `localStorage` persistence), `overlay.tsx` (single `ActiveOverlay` union synced to `?item=`, resize + route cleanup)
  - `src/components/layout/`: `AppShell.tsx`, `SiteHeader.tsx`, `SiteFooter.tsx`, `MobileNavDrawer.tsx`
  - `src/components/commerce/`: `ProductCard.tsx`, `ProductDetailModal.tsx`, `SizeChartTable.tsx`, `CartDrawer.tsx`, `MockPaymentView.tsx`
  - `src/components/editorial/`: `MarqueeStrip.tsx`, `CornerStamp.tsx`, `SeoHead.tsx`

---

## 5. Locked Product Catalog & Pricing Rules
**Editable placeholder retail prices** live in `src/data/products.ts` (flat across all sizes). **Never re-add vendor HPP/COGS (`internalVendorHppIdr`) to client code or UI**, and **never include WhatsApp checkout links**.

| # | Name | Category | Color & Fit | Fabric & Craft | Sizes | Retail Price (Placeholder) |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | Wisperia Boxy Hoodie | Hoodie | Misty White · Boxy Fit | 280gsm Cotton Fleece, full embroidery (wordmark centered on top of hood) | `S–2XL` | `Rp 349.000` |
| 02 | Wisperia Swirl Baby Tee | Baby Tee | White · Fitted Crop | 24s Cotton Combed Biowash, soft-hand plascharge print | `S–XL` | `Rp 139.000` |
| 03 | Wisperia Spiral Tee | T-Shirt | Dark Navy · Regular Fit | 24s Cotton Combed, 8-color screen print (back-led on cards) | `XS–3XL` | `Rp 159.000` |
| 04 | Wisperia Ribbon Tee | T-Shirt | Cream · Regular Fit | 24s Cotton Combed, 8-color screen print (back-led on cards) | `XS–3XL` | `Rp 159.000` |
| 05 | Wisperia Bunny Ringer Baby Tee | Baby Tee | White with Pink Trim · Fitted Crop | 24s Cotton Combed Biowash, front chest print | `S–XL` | `Rp 139.000` |

*(For actual production orders only — not UI: confirm Saturasi Wearhouse hoodie quote math, as PDF lists `180k + 10k + 30k` but prints `Total: 210k` instead of `220k`, and note `Size > XL` vendor surcharge.)*

### Size Charts (cm, tolerance `1-2 cm`, in `src/data/sizeCharts.ts`)
- **Boxy Fit Hoodie:** `S` 60×62 · `M` 62×64 · `L` 64×66 · `XL` 66×68 · `2XL` 68×70
- **Women Crop Fitted Baby Tee:** `S` 40×50 (sleeve 11) · `M` 42×52 (12) · `L` 44×54 (13) · `XL` 46×56 (14)
- **Regular T-Shirt:** `XS` 45×62 · `S` 47×65 · `M` 50×68 · `L` 53×71 · `XL` 56×74 · `2XL` 59×76 · `3XL` 62×80

---

## 6. Hard Guardrails for Next Session
- **No WhatsApp checkout link** anywhere (keep static `DEMO / TEST ORDER` Bank Transfer & Mock QRIS screen).
- **No vendor HPP / cost data** (`Saturasi Wearhouse`, `210k`, etc.) shipped in client code or visible copy.
- **No React 18 warnings:** Do not pass `fetchPriority` camelCase prop on `<img>` while on React 18.
- **Avoid inline `style` color/background overrides** on elements that use Tailwind `:hover` color inversion utilities (inline styles beat `:hover` and cause invisible `1:1` buttons).
- **Verify contrast** (WCAG AA `>= 4.5:1` for normal text, `>= 3.0:1` for large bold display text) whenever changing palette hexes.
- **Keep `src/` clean:** zero unnecessary comments, zero `!` non-null assertions, strict TypeScript (`npm run typecheck` + `npm run build`), and re-verify in browser at `1280x800` and `390x844`.
- **Windows shell note:** PowerShell 5.1 (use `;` instead of `&&` / `||`). Python path if re-processing images: `C:\Users\Dion\AppData\Local\Python\pythoncore-3.14-64\python.exe`.
