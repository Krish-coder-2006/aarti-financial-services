# AARTI Financial Services — Website

Static website (HTML, CSS, JavaScript). No build step: open `index.html` in a browser to view it.

## Files

- `index.html` — the homepage
- `style.css` — colours, fonts and layout (brand colours are at the top, under `:root`)
- `script.js` — menu, scroll effects, life-stage timeline, cost-of-waiting tool, protection check, myth cards
- `orb.js` — 3D hero (Three.js, loaded from the jsDelivr CDN; falls back to a glow if unavailable)
- `images/` — logo, emblem and founder photo

## Before going live

Replace every placeholder in square brackets in `index.html`:

- `ARN-[XXXXXX]` (appears 3 times) — AMFI ARN number
- `[IRDAI licence / agency code, insurer names]` — insurance licence details
- `[email address]` — business email

## Publish on GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Source** choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
4. The site appears at `https://<username>.github.io/<repository-name>/` within a few minutes.
