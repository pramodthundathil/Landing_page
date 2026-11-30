# Profit — Landing page

Static, dependency-free marketing site. Malayalam by default, with English, Hindi and Tamil switching.

## Files
- `index.html` — page (Malayalam content is in the HTML for SEO)
- `css/style.css` — mobile-first styles (charcoal + gold theme from the app)
- `js/i18n.js` — English / Hindi / Tamil translations (+ Malayalam non-DOM strings)
- `js/main.js` — language switcher, live dashboard/QR mockups, scroll reveals, demo form
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, `assets/`

## Before going live
1. **Demo form:** posts to the Profit Django app at `CONTACT.endpoint` in `js/main.js`
   (default `https://profit.byteboot.in/website/demo-request/`). Each request is saved as a
   **website enquiry** (super admin console → Sales → Website enquiries), not a lead. From there an
   admin calls/WhatsApps the visitor and clicks **Convert to lead**, which creates the Gym CRM lead and
   sends it to ByteBoot Day. Requires the backend deployed with migration `gym_crm/0004_website_enquiry`.
   Optional: set `CONTACT.whatsapp` to also open a WhatsApp chat after a successful request.
2. **Domain:** all canonical / hreflang / OG / sitemap URLs use `https://profit.byteboot.in/`. Find-and-replace if the site is hosted elsewhere.

## Languages
- URL: `?lang=en`, `?lang=hi`, `?lang=ta` (no param = Malayalam). Choice is remembered in localStorage.
- To edit text: Malayalam → edit `index.html`; others → edit `js/i18n.js` (same keys as the `data-i18n*` attributes).

## Preview locally
```bash
cd Landing_page && python3 -m http.server 8000   # open http://localhost:8000
```
