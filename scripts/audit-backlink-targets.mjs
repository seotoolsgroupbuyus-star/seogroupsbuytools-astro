#!/usr/bin/env node
// Read-only backlink target audit. Does not alter redirects or disavow links.
// Usage: node scripts/audit-backlink-targets.mjs /path/to/backlinks.csv
import fs from 'node:fs';

const input = process.argv[2];
if (!input || !fs.existsSync(input)) {
  console.error('Usage: node scripts/audit-backlink-targets.mjs <backlink-export.csv>');
  process.exit(2);
}
const base = 'https://seogroupsbuytools.com';
const knownRoutes = new Set(JSON.parse(fs.readFileSync('migration/url-map.json', 'utf8'))
  .filter(r => r.route !== '/404/').map(r => r.route));
const redirectLines = fs.readFileSync('public/_redirects', 'utf8').split(/\r?\n/);
const redirects = new Map();
for (const line of redirectLines) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  const [from, to, status] = line.trim().split(/\s+/);
  if (status === '301' || status === '308') redirects.set(from, to);
}
function parseCsv(s) {
  const out = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"') {
      if (quoted && s[i+1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (c === ',' && !quoted) { row.push(cell); cell = ''; }
    else if ((c === '\n' || c === '\r') && !quoted) {
      if (c === '\r' && s[i+1] === '\n') i++;
      row.push(cell); if (row.some(v => v.trim())) out.push(row);
      row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); out.push(row); }
  return out;
}
const rows = parseCsv(fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, ''));
const header = (rows.shift() || []).map(s => s.trim().toLowerCase());
const targetColumns = ['target url', 'target', 'link url', 'linked page', 'destination url', 'target page', 'target_url'];
const sourceColumns = ['referring page url', 'source url', 'source', 'referring page', 'referring url', 'source_url'];
const getColumn = names => header.findIndex(h => names.includes(h));
const targetColumn = getColumn(targetColumns);
const sourceColumn = getColumn(sourceColumns);
if (targetColumn < 0) {
  console.error('No target URL column found. Accepted names: ' + targetColumns.join(', '));
  process.exit(2);
}
const output = [];
for (const row of rows) {
  const raw = (row[targetColumn] || '').trim();
  if (!raw) continue;
  let status = '', path = '', redirectTo = '';
  try {
    const url = new URL(raw);
    if (url.hostname !== 'seogroupsbuytools.com' && url.hostname !== 'www.seogroupsbuytools.com') {
      status = 'other-domain';
    } else {
      path = url.pathname.replace(/\/{2,}/g, '/');
      const canonical = path === '/' ? '/' : path.replace(/\/$/, '') + '/';
      if (knownRoutes.has(canonical)) status = 'mapped-route';
      else if (redirects.has(path) || redirects.has(canonical)) {
        status = 'redirect-configured-verify-live';
        redirectTo = redirects.get(path) || redirects.get(canonical);
      } else status = 'unmapped-check-live-404';
    }
  } catch { status = 'invalid-url'; }
  output.push({source: sourceColumn < 0 ? '' : row[sourceColumn] || '',
    target: raw, path, status, redirectTo});
}
const esc = s => '"' + String(s).replace(/"/g, '""') + '"';
console.log(['source','target','path','status','redirectTo'].join(','));
for (const row of output) console.log(Object.values(row).map(esc).join(','));
console.error('Checked ' + output.length + ' backlink rows. Unmapped URLs are candidates, not confirmed HTTP 404s.');
