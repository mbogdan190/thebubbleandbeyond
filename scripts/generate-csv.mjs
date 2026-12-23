import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const locationsDirectory = resolve(root, 'content/locations');
const outputFile = resolve(root, 'public/deals.csv');
const locationsOutputFile = resolve(root, 'public/locations.json');
const locationDetailsOutputFile = resolve(root, 'public/location-details.json');
const validDays = new Set(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);
const validTypes = new Set(['special', 'happy hour', 'event', 'activity']);
const dayOrder = [...validDays];

function valueForLabel(markdown, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return markdown.match(new RegExp(`\\*\\*${escaped}:\\*\\*[ \\t]*(.*)`))?.[1].trim() || '';
}

function csvCell(value) {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function startTimeInMinutes(value) {
  const time = value.trim().toLowerCase();
  if (/^all[ -]?day$/.test(time)) return -1;
  if (/^noon\b/.test(time)) return 12 * 60;
  if (/^midnight\b/.test(time)) return 0;

  const start = time.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (!start) return Number.POSITIVE_INFINITY;

  const hour = Number(start[1]);
  const minute = Number(start[2] || 0);
  const meridiem = start[3] || [...time.matchAll(/(am|pm)/g)].at(-1)?.[1];
  if (!meridiem || hour > 12 || minute > 59) return Number.POSITIVE_INFINITY;
  return (hour % 12) * 60 + minute + (meridiem === 'pm' ? 12 * 60 : 0);
}

function endTimeInMinutes(value) {
  const time = value.trim().toLowerCase();
  if (/^all[ -]?day$/.test(time)) return -1;

  const end = time.match(/(?:–|—|-|\bto\b)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (!end) return Number.POSITIVE_INFINITY;

  const hour = Number(end[1]);
  const minute = Number(end[2] || 0);
  const meridiem = end[3] || [...time.matchAll(/(am|pm)/g)].at(-1)?.[1];
  if (!meridiem || hour > 12 || minute > 59) return Number.POSITIVE_INFINITY;

  let result = (hour % 12) * 60 + minute + (meridiem === 'pm' ? 12 * 60 : 0);
  const start = startTimeInMinutes(value);
  if (Number.isFinite(start) && result <= start) result += 24 * 60;
  return result;
}

const files = (await readdir(locationsDirectory))
  .filter((file) => file.endsWith('.md') && !file.startsWith('_') && file !== 'README.md')
  .sort();

const deals = [];
const locations = [];
const locationDetails = [];
const errors = [];

for (const file of files) {
  const markdown = await readFile(resolve(locationsDirectory, file), 'utf8');
  const location = markdown.match(/^#\s+(.+)$/m)?.[1].trim();
  const mapUrl = valueForLabel(markdown, 'Google Maps URL');
  const facebookUrl = valueForLabel(markdown, 'Facebook URL');
  const instagramUrl = valueForLabel(markdown, 'Instagram URL');
  const websiteUrl = valueForLabel(markdown, 'Website');
  const tableLines = markdown.split('\n').filter((line) => line.trim().startsWith('|'));
  const rows = tableLines.slice(2);

  if (!location) {
    errors.push(`${file}: missing location name heading`);
    continue;
  }
  if (location !== 'Venue to confirm') {
    locations.push(location);
    locationDetails.push({
      name: location,
      slug: file.replace(/\.md$/, ''),
      mapurl: mapUrl,
      facebookurl: facebookUrl,
      instagramurl: instagramUrl,
      websiteurl: websiteUrl,
    });
  }

  for (const [index, line] of rows.entries()) {
    const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 4 || !cells.some(Boolean)) continue;
    const [day, type, deal, time, lastVerified = ''] = cells;
    if (!validDays.has(day)) errors.push(`${file}, deal ${index + 1}: invalid day "${day}"`);
    if (!validTypes.has(type.toLowerCase())) errors.push(`${file}, deal ${index + 1}: invalid type "${type}"`);
    if (!deal) errors.push(`${file}, deal ${index + 1}: deal description is required`);
    if (!time) errors.push(`${file}, deal ${index + 1}: time is required`);
    deals.push({ day, type: type.toLowerCase(), location, deal, time, mapUrl, facebookUrl, instagramUrl, websiteUrl, lastVerified });
  }
}

if (errors.length) {
  console.error(`CSV was not generated:\n- ${errors.join('\n- ')}`);
  process.exitCode = 1;
} else {
  deals.sort((a, b) => {
    const dayDifference = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
    if (dayDifference) return dayDifference;
    const aStart = startTimeInMinutes(a.time);
    const bStart = startTimeInMinutes(b.time);
    const timeDifference = aStart - bStart;
    if (Number.isFinite(timeDifference) && timeDifference) return timeDifference;
    if (Number.isFinite(aStart) !== Number.isFinite(bStart)) {
      return Number.isFinite(aStart) ? -1 : 1;
    }
    const aEnd = endTimeInMinutes(a.time);
    const bEnd = endTimeInMinutes(b.time);
    const endTimeDifference = aEnd - bEnd;
    if (Number.isFinite(endTimeDifference) && endTimeDifference) return endTimeDifference;
    if (Number.isFinite(aEnd) !== Number.isFinite(bEnd)) {
      return Number.isFinite(aEnd) ? -1 : 1;
    }
    return a.location.localeCompare(b.location) || a.deal.localeCompare(b.deal);
  });
  const header = ['day', 'type', 'location', 'deal', 'time', 'map_url', 'facebook_url', 'instagram_url', 'website_url', 'last_verified'];
  const lines = [header.join(','), ...deals.map((item) => [item.day, item.type, item.location, item.deal, item.time, item.mapUrl, item.facebookUrl, item.instagramUrl, item.websiteUrl, item.lastVerified].map(csvCell).join(','))];
  await writeFile(outputFile, `${lines.join('\n')}\n`);
  await writeFile(locationsOutputFile, `${JSON.stringify(locations.sort((a, b) => a.localeCompare(b)), null, 2)}\n`);
  await writeFile(locationDetailsOutputFile, `${JSON.stringify(locationDetails.sort((a, b) => a.name.localeCompare(b.name)), null, 2)}\n`);
  console.log(`Generated ${deals.length} deals from ${files.length} location files.`);
}
