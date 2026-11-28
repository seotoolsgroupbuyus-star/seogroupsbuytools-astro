// Edit visible prose while keeping markup, URLs and embedded data intact.
export function polishCopy(html) {
  const bodyStart = html.search(/<body\b/i);
  if (bodyStart < 0) return html;
  const head = html.slice(0, bodyStart);
  const body = html.slice(bodyStart);
  return head + body.replace(
    /<!--[\s\S]*?-->|<(script|style|pre|code)\b[^>]*>[\s\S]*?<\/\1\s*>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/gi,
    (part) => part.startsWith('<') ? part : part
      .replace(/&mdash;|&#8212;|&#x2014;/gi, '—')
      .replace(/\b([\w\d]+)—([\w\d]+)\b/g, '$1: $2')
      .replace(/(^|[.!?]\s+)—\s*/g, '$1')
      .replace(/\s+—\s+(such as\b[^—]+?)\s+—\s+/gi, ' ($1) ')
      .replace(/\s+—\s+—\s*/g, ' ')
      .replace(/\s*—\s*/g, ': ')
      .replace(/,(\s*,)+/g, ',')
      .replace(/,(?=\s*[.!?])/g, '')
      .replace(/\s+([,.;!?])/g, '$1')
  );
}
