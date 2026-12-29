# AARTI Financial Services — Website

Static multi-page website (HTML, CSS, JavaScript). No framework and no server needed; it runs on GitHub Pages.

## Pages

| File | Page |
|---|---|
| `index.html` | Home: 3D hero, life stages, cost of waiting, services, tools, protection score, myths, founder, FAQ |
| `mutual-funds.html` | How mutual funds work, SIP / step-up / lumpsum / STP / SWP, fund types, riskometer, costs, FAQ |
| `insurance.html` | Health, term, life & ULIPs, life cover estimate, claim support, FAQ |
| `calculators.html` | SIP, step-up SIP, lumpsum, goal, retirement, emergency fund, term cover (open a tab with `#sip`, `#goal`, `#retire`…) |
| `learn.html` | Myth vs fact cards and searchable glossary |
| `about.html` | Founder Kush Thakkar, mission, vision, values, registrations |
| `contact.html` | Booking form (opens WhatsApp pre-filled), office, map |
| `grievance.html`, `privacy.html`, `disclaimer.html` | Compliance pages |
| `404.html` | Not-found page (GitHub Pages uses it automatically) |

## How to edit

Every page shares one header and footer, so **don't edit the root `.html` files directly**. Instead:

1. Edit page content in `_build/pages/<page>.html`, or the shared parts in `_build/partials/` (`head.html`, `header.html`, `footer.html`).
2. Page titles, descriptions and the site address are in `_build/build.py`.
3. Run `python3 _build/build.py` from this folder. It rewrites all pages plus `sitemap.xml` and `robots.txt`.

Styles are in `style.css`; shared behaviour in `script.js`; calculators in `calculators.js`; the booking form in `contact.js`; the 3D hero in `orb.js` (loads Three.js from jsDelivr only on the home page).

## Before going live

Replace every placeholder in square brackets (search the `_build` folder, then rebuild):

- `ARN-[XXXXXX]`: AMFI ARN number
- `[IRDAI licence / agency code, insurer names]`
- `[email address]`
- `[Office hours]` (contact page)

If you connect your own domain, change `BASE` in `_build/build.py` and the links in `llms.txt`, then rebuild.

## Publish on GitHub Pages

1. Make the repository public (Settings → General → Danger Zone → Change visibility).
2. Settings → Pages → Source: **Deploy from a branch** → `main` / `(root)` → Save.
3. The site appears at `https://krish-coder-2006.github.io/aarti-financial-services/`.
4. Submit `sitemap.xml` in Google Search Console.
