import { uiIcon } from './home-ui-icons.js';
// Approved homepage-only task picker. Uses editable task text and the
// existing CMS catalog for tool identity, current image and clean product URL.
// Plan inclusion is intentionally not inferred from catalog heuristics.
import fs from 'node:fs';
import path from 'node:path';

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const norm = (str) => String(str || '').toLowerCase().replace(/[^a-z0-9]/g,'');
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
    const taskIcon = uiIcon(item.icon,25);
    return `<tr class="sgbt-picker__row" style="--picker-index:${index}">
      <th scope="row"><div class="sgbt-picker__task"><span class="sgbt-picker__task-icon sgbt-picker__task-icon--${tones[index%tones.length]}" aria-hidden="true">${taskIcon}</span><span class="sgbt-picker__task-copy"><strong>${escapeHtml(item.task)}</strong><small>${escapeHtml(item.description)}</small></span></div></th>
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
