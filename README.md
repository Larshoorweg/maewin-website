# Maewin and Family Trekking website

The website for maewintrekking.com, deployed on Vercel as a static site with one serverless function.

## What is in here

- `index.html`, `tours/`, `about/`, `destinations/`, `faq/`, `blog/`, `contact/`, `privacy-policy/`, `terms-and-conditions/`: one prerendered page per address. Generated, do not edit by hand.
- `app.js`, `site.css`: generated app and styles. Do not edit by hand.
- `src/Maewin Trekking.dc.html`: the source, exported from the Claude Design project. All design and copy changes are made there.
- `tools/build.py`: turns the source into the pages above (`python3 tools/build.py`, needs Python Playwright with Chromium).
- `api/contact.js`: the enquiry form, sent through SendGrid.
- `scripts/update-google-rating.mjs` and `.github/workflows/google-rating.yml`: daily update of `google-rating.json` from Google Places.
- `vercel.json`: redirects, caching, and a "do not index" header on `*.vercel.app` test addresses.

## Settings that are not in the repo

Vercel environment variables: `SENDGRID_API_KEY`, `CONTACT_FROM` (optional: `CONTACT_FROM_NAME`, `CONTACT_TO`).
GitHub Actions secret: `GOOGLE_PLACES_API_KEY`.

## Booking

Tours and booking live on https://maewin-and-family-trekking.jaithaitravel.com (Jai Thai Travel). This site links there.
