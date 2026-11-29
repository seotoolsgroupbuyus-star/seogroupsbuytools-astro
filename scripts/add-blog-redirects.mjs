// Add permanent redirects for CMS blog posts during each deployment build.
// Existing /_redirects rules stay intact and repeated builds remain idempotent.
import fs from 'node:fs';
import path from 'node:path';
const file = 'public/_redirects';
const postsDir = 'content/posts';
const lines = fs.readFileSync(file,'utf8').trimEnd().split(/\r?\n/);
const rules = new Set(lines.filter(x=>x && !x.startsWith('#')).map(x=>x.trim().split(/\s+/)[0]));
let added = 0;
if (fs.existsSync(postsDir)) {
  for (const post of fs.readdirSync(postsDir).filter(x=>x.endsWith('.json'))) {
    const slug = path.basename(post,'.json');
    const source = '/blog/' + slug + '/';
    const dest = '/' + slug + '/';
    for (const old of [source.slice(0,-1),source]) {
      if (!rules.has(old)) { lines.push(old + ' ' + dest + ' 301'); rules.add(old); added++; }
    }
  }
}
if (added) fs.writeFileSync(file,lines.join('\n')+'\n');
console.log('Blog 301 rules ready; added:',added);
