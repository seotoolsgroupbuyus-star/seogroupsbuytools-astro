// Production-only asset minification. Public source files remain unchanged
// so CSS/JS updates stay readable and CMS/frontend parity can be reviewed.
// Astro uses Vite/esbuild; dependencies are installed by npm or bun before build.
import fs from 'node:fs/promises';
import { transform } from 'esbuild';

const files = [
  ['dist/assets/main.js', 'js'],
  ['dist/assets/tc-hero.js', 'js'],
  ['dist/assets/style.css', 'css'],
];
for (const [file, loader] of files) {
  const source = await fs.readFile(file, 'utf8');
  const { code, warnings } = await transform(source, {
    loader,
    target: 'esnext',
    minify: true,
    legalComments: 'inline',
    charset: 'utf8',
    sourcefile: file,
  });
  if (warnings.length) {
    throw new Error('Minification warnings in ' + file + ': ' + warnings.map(x => x.text).join('; '));
  }
  if (!code.trim() || code.length >= source.length) {
    throw new Error('Asset was not minified: ' + file);
  }
  await fs.writeFile(file, code, 'utf8');
  const saved = ((1 - Buffer.byteLength(code) / Buffer.byteLength(source)) * 100).toFixed(1);
  console.log('Minified ' + file + ': ' + Buffer.byteLength(source) + ' -> ' + Buffer.byteLength(code) + ' bytes (' + saved + '% smaller)');
}
