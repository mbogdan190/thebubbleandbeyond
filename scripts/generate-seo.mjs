import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const siteUrl = (process.env.SITE_URL || process.env.URL || process.env.CF_PAGES_URL || '').replace(/\/$/, '');

if (!siteUrl) {
  console.log('SEO sitemap skipped: set SITE_URL to the production domain when deploying.');
  process.exit(0);
}

const locations = JSON.parse(await readFile(resolve(import.meta.dirname, '../dist/location-details.json'), 'utf8'));
const locationRoutes = locations.map(({ slug }) => `locations/${slug}`).sort();
const routes = ['', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'about', 'contact', 'outside-the-bubble', ...locationRoutes];
// GitHub Pages serves a directory index for each shareable app route.
const dist = resolve(import.meta.dirname, '../dist');
for (const route of routes.filter(Boolean)) {
  const folder = resolve(dist, route);
  await mkdir(folder, { recursive: true });
  await copyFile(resolve(dist, 'index.html'), resolve(folder, 'index.html'));
}

const urls = routes.map((route) => `  <url><loc>${siteUrl}/${route ? route + '/' : ''}</loc><changefreq>weekly</changefreq></url>`).join('\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

await writeFile(resolve(import.meta.dirname, '../dist/sitemap.xml'), sitemap);
await writeFile(resolve(import.meta.dirname, '../dist/robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
console.log(`Generated sitemap for ${siteUrl}.`);
