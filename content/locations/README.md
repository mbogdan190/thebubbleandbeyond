# Location Files

Each venue has one Markdown file in this directory. Edit a venue's file to change its deals, or copy `_template.md` to add a venue. Google Maps, Facebook, Instagram, and Website URLs are optional. Fill in **Facebook URL** or **Instagram URL** with a full profile URL. Each supplied link appears on the daily listing and venue page. Leave both blank to hide social links.

Keep the headings and table columns unchanged so `npm run generate:csv` can read them. Each table row becomes one row in `public/deals.csv`.

Valid days are Monday through Sunday. Valid types are `activity`, `special`, `happy hour`, and `event`.
