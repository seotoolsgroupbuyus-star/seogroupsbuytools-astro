// Approved homepage-only task picker. Uses editable task text and the
// existing CMS catalog for tool identity, current image and clean product URL.
// Plan inclusion is intentionally not inferred from catalog heuristics.
import fs from 'node:fs';
import path from 'node:path';

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const norm = (str) => String(str || '').toLowerCase().replace(/[^a-z0-9]/g,'');
const icons = {
  link: '<path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  file: '<path d="M7 3h8l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm8 0v5h4M9 12h6M9 16h5"/>',
  chart: '<path d="M4 20h16M6 17v-4h3v4M11 17V9h3v8M16 17V5h3v12"/>',
  megaphone: '<path d="m4 10 12-5v14L4 14h-1v-4h1ZM16 8a4 4 0 0 1 0 8M6 15l2 5h4l-2-4"/>',
  bulb: '<path d="M9 18h6M9 21h6M8.5 15.5a7 7 0 1 1 7 0L15 18H9l-.5-2.5Z"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4M7 13l3-3 2 2 4-5"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4m-3 0h6M8 13h.01M16 13h.01M9 17c2 1 4 1 6 0"/>'
};
const tones = ['blue','green','violet','cyan','amber','orange','teal','purple'];

export function buildHomeToolFinder(catalog) {
  const file = path.resolve(process.cwd(),'content/home-tool-finder.json');
  const data = JSON.parse(fs.readFileSync(file,'utf8'));
  const byName = new Map(catalog.map(tool => [norm(tool.name),tool]));
  const rows = data.rows.map((item,index) => {
    const paths = item.tools.map(name => {
      const tool = byName.get(norm(name));
      if (!tool) throw new Error('Homepage task picker references a missing catalog tool: ' + name);
      const image = tool.image || tool.fallbackImage;
      return `<a class="sgbt-picker__pill" href="${escapeHtml(tool.route)}" title="Explore ${escapeHtml(tool.name)} group buy"><img src="${escapeHtml(image)}" width="25" height="25" alt="" loading="lazy" decoding="async"><span>${escapeHtml(name)}</span></a>`;
    }).join('');
    const svg = icons[item.icon];
    if (!svg) throw new Error('Unknown homepage quick-picker icon: ' + item.icon);
    return `<tr class="sgbt-picker__row" style="--picker-index:${index}">
      <th scope="row"><div class="sgbt-picker__task"><span class="sgbt-picker__task-icon sgbt-picker__task-icon--${tones[index%tones.length]}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svg}</svg></span><span class="sgbt-picker__task-copy"><strong>${escapeHtml(item.task)}</strong><small>${escapeHtml(item.description)}</small></span></div></th>
      <td class="sgbt-picker__recommend"><div class="sgbt-picker__pills">${paths}</div></td>
      <td class="sgbt-picker__plans"><span class="sgbt-picker__access"><span class="sgbt-picker__check" aria-hidden="true">✓</span> Verify access</span><a href="/pricing/" class="sgbt-picker__check-plan" aria-label="Check current plans for ${escapeHtml(item.task)}">Check Plan <span aria-hidden="true">→</span></a></td>
    </tr>`;
  }).join('\n');

  return `<section class="sgbt-picker" id="which-tool-for-which-job" aria-labelledby="sgbt-picker-title">
    <div class="sgbt-picker__wash sgbt-picker__wash--top" aria-hidden="true"></div>
    <div class="sgbt-picker__wash sgbt-picker__wash--bottom" aria-hidden="true"></div>
    <div class="sgbt-picker__inner">
      <div class="sgbt-picker__heading">
        <p class="sgbt-picker__eyebrow"><span aria-hidden="true"></span> TOOL FINDER</p>
        <h2 id="sgbt-picker-title">Which SEO Tool for <em>Which Job?</em></h2>
        <p>${escapeHtml(data.subtitle)}</p>
      </div>
      <div class="sgbt-picker__table-wrap" role="region" aria-label="Recommended tools by task" tabindex="0">
        <table class="sgbt-picker__table">
          <thead><tr><th scope="col"><span aria-hidden="true">◎</span> Your Task</th><th scope="col"><span aria-hidden="true">▱</span> Recommended Tools</th><th scope="col"><span aria-hidden="true">ϟ</span> Explore Plan</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="sgbt-picker__footer">
        <p class="sgbt-picker__note"><span aria-hidden="true">ⓘ</span> ${escapeHtml(data.note)}</p>
        <div class="sgbt-picker__actions"><a href="/tools/" class="sgbt-picker__primary">Browse All Tools <span aria-hidden="true">→</span></a><a href="/pricing/" class="sgbt-picker__secondary">Compare Plans <span aria-hidden="true">→</span></a></div>
      </div>
    </div>
  </section>`;
}
