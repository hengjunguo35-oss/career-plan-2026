import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let html = readFileSync(resolve(root, 'index.html'), 'utf8');
let css = readFileSync(resolve(root, 'assets/app.css'), 'utf8');
let js = readFileSync(resolve(root, 'assets/app.js'), 'utf8');

const imgDir = resolve(root, 'assets/images');
const mime = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
const imageMap = {};
for (const name of readdirSync(imgDir)) {
  const ext = name.slice(name.lastIndexOf('.')).toLowerCase();
  if (!mime[ext]) continue;
  const data = readFileSync(resolve(imgDir, name)).toString('base64');
  const dataUri = `data:${mime[ext]};base64,${data}`;
  imageMap[name] = dataUri;
  const token = `assets/images/${name}`;
  js = js.split(token).join(dataUri);
  html = html.split(token).join(dataUri);
}
// Section slides choose one of six images at runtime via an interpolated path.
js = js
  .split('assets/images/${image}')
  .join('${window.__IMG_MAP__[image]}');

html = html.replace(
  '<link rel="stylesheet" href="assets/app.css">',
  () => `<style>\n${css}\n</style>`
);
html = html.replace(
  '  <script src="assets/app.js"></script>',
  () => `  <script>window.__IMG_MAP__ = ${JSON.stringify(imageMap)};</script>\n  <script>\n${js.replace(/<\/script/gi, '<\\/script')}\n  </script>`
);
html = html.replace('<title>', '<!-- Standalone single-file edition. Source project is next to this file. -->\n  <title>');

const out = resolve(root, '职业生涯规划_2026_3D交互单文件.html');
writeFileSync(out, html, 'utf8');
console.log(`single-file edition → ${out} (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB)`);
