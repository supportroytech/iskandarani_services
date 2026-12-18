# Iskandarani — Website

Arabic/English site for Iskandarani (Travel • Translation • Processing • Student Services). Visitors pick services, fill a form, and finish on WhatsApp. Admins edit required documents and review saved form submissions.

## Run locally
```bash
ADMIN_PASSWORD='your-password' python3 serve.py
```
Open http://127.0.0.1:8765/ — admin at http://127.0.0.1:8765/admin

## Structure
- `index.html` — public site
- `admin.html` — requirements editor + incoming submissions + CSV/JSON download
- `privacy.html` — privacy policy
- `404.html` / `500.html` — production error pages
- `robots.txt` / `sitemap.xml` — SEO
- `_headers` — Cloudflare Pages security headers
- `js/` — catalogue, UI, admin, published JSON
- `functions/` — Cloudflare Pages API (auth, settings, requirements, submissions)
- `serve.py` — local server with the same API behaviour

## Form submissions
When a visitor sends a request from checkout, the payload is saved via `POST /api/submissions` (also opens WhatsApp). Admins see records under **الطلبات الواردة** and can download CSV or JSON. The raw file `js/submissions.json` is never publicly served.

## Before going live
- Set `ADMIN_PASSWORD` (and Cloudflare Pages secret of the same name).
- Bind KV namespace `ISK_STORE` for published requirements/settings/submissions on Pages.
- Confirm `window.ISK_WHATSAPP` in `js/data.js`.
- Update `https://iskandarani.com` in `robots.txt`, `sitemap.xml`, and Open Graph tags in `index.html` if the live domain differs.
