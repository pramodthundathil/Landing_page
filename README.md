# Profit — Landing page

Static, dependency-free marketing site. Malayalam by default, with English, Hindi and Tamil switching.

## Files
- `index.html` — page (Malayalam content is in the HTML for SEO)
- `css/style.css` — mobile-first styles (charcoal + gold theme from the app)
- `js/i18n.js` — English / Hindi / Tamil translations (+ Malayalam non-DOM strings)
- `js/main.js` — language switcher, live dashboard/QR mockups, scroll reveals, demo form
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, `assets/`

## Before going live
1. **Demo form:** set `CONTACT.whatsapp` (e.g. `919876543210`), `CONTACT.email`, or `CONTACT.endpoint` at the top of `js/main.js`.
2. **Domain:** all canonical / hreflang / OG / sitemap URLs use `https://profit.byteboot.in/`. Find-and-replace if the site is hosted elsewhere.

## Languages
- URL: `?lang=en`, `?lang=hi`, `?lang=ta` (no param = Malayalam). Choice is remembered in localStorage.
- To edit text: Malayalam → edit `index.html`; others → edit `js/i18n.js` (same keys as the `data-i18n*` attributes).

## Preview locally
```bash
cd Landing_page && python3 -m http.server 8000   # open http://localhost:8000
```
