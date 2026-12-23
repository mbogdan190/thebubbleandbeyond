import bundledCSV from '../public/deals.csv?raw';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const BUNDLED_DEALS = bundledCSV.trim().includes('\n') ? parseCSV(bundledCSV) : [];

export function parseCSV(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"' && quoted && text[i + 1] === '"') { field += '"'; i += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(field.trim()); field = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; field = '';
    } else field += char;
  }
  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2) throw new Error('The CSV needs a header and at least one deal.');

  const headers = rows[0].map((item) => item.toLowerCase().replace(/[^a-z]/g, ''));
  const required = ['day', 'type', 'location', 'deal', 'time'];
  const missing = required.filter((name) => !headers.includes(name));
  if (missing.length) throw new Error(`Missing columns: ${missing.join(', ')}`);

  const parsed = rows.slice(1).map((values) => Object.fromEntries(headers.map((key, index) => [key, values[index] || ''])));
  const valid = parsed.filter((item) => DAYS.some((day) => day.toLowerCase() === item.day.toLowerCase()));
  if (!valid.length) throw new Error('No rows use a valid day of the week.');
  return valid.map((item) => ({
    ...item,
    day: DAYS.find((day) => day.toLowerCase() === item.day.toLowerCase()),
    type: item.type.toLowerCase().includes('happy')
      ? 'happy hour'
      : item.type.toLowerCase().includes('event')
        ? 'event'
        : 'special',
  }));
}
