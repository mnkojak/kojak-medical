# Kojak Medical — Phase 1

Bilingual (Arabic / English) catalog and admin panel for the medical devices agency.
Static site (GitHub Pages / Netlify) + Supabase database.

## Files
| File | What it is |
|---|---|
| `index.html` | Public catalog: search, categories, USD / SYP / both |
| `admin.html` | Admin panel: products, categories, Excel import, exchange rate, settings, audit log |
| `assets/config.js` | Supabase URL + publishable key (never put the secret key here) |
| `assets/i18n.js` | All Arabic and English texts |
| `assets/common.js` | Shared helpers |
| `assets/style.css` | Design (light + dark) |

## Publish on GitHub Pages
1. Create a repo (e.g. `kojak-medical`) and upload all files, keeping the `assets` folder.
2. Repo → Settings → Pages → Source: *Deploy from a branch* → `main` / root → Save.
3. Site: `https://<username>.github.io/kojak-medical/` — admin at `/admin.html`.

## Excel import columns
`sku, barcode, name_ar, name_en, category_ar, category_en, price_usd, unit_ar, unit_en,
track_serial, track_batch, warranty_months, description_ar, description_en, image_url, is_public`

Required: `sku`, `name_ar`, `name_en`, `price_usd`. Yes/no columns accept yes/no, نعم/لا, 1/0.
Same `sku` → product is updated; new `sku` → product is added. Only columns present in the file are changed.
