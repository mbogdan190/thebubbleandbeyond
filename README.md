# The Bubble and Beyond

A React Native Web guide to daily specials and happy hours. The current day opens automatically; swipe, use the side arrows, or open the menu to move through the week.

The five fictional venues cover all seven days. Replace their files in content/locations with real listings for The Villages, Florida. Set VITE_DEMO_DATA=false in .env.local or the hosting environment and rebuild to remove the demo notice and enable map searches.

## Run locally

```bash
npm install
npm run dev
```

Build the static site with `npm run build`. The output is written to `dist/` and can be hosted by any static-site provider.

## Updating the deals

The Markdown files in `content/locations/` are the editable source of truth. Each location has its own file containing location details and a deals table. Edit those files, then run:

```bash
npm run generate:csv
```

This validates every location file and generates `public/deals.csv`. Production builds run the generator automatically. Copy `content/locations/_template.md` when adding a new venue.

Deal types can be `special`, `happy hour`, or `event`. Use events for standing weekly activities such as trivia, not one-off events.

Google Maps, Facebook, Instagram, and Website URLs are optional. Fill in **Facebook URL** or **Instagram URL** with a full profile URL. Each supplied link appears on the daily listing and venue page. Leave both blank to hide social links.

## SEO and production domain

Set `SITE_URL` to the final public origin when building for production. This generates an absolute sitemap and adds it to `robots.txt`:

```bash
SITE_URL=https://www.example.com npm run build
```

Cloudflare Pages also provides `CF_PAGES_URL` automatically. `SITE_URL` should still be set to the custom domain when one is used so canonical sitemap URLs point to the preferred address. The app exposes crawlable routes for every weekday plus `/about`, `/contact`, and one `/locations/...` route generated for every location Markdown file.

