import { build } from 'esbuild';
import { copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const outfile = resolve(root, 'assets/app.js');

await build({
  entryPoints: [resolve(root, 'src/main.js')],
  bundle: true,
  outfile,
  format: 'iife',
  target: ['chrome100', 'safari15', 'firefox100'],
  minify: false,
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'info',
});

copyFileSync(resolve(root, 'src/style.css'), resolve(root, 'assets/app.css'));
console.log('✓ assets/app.js + assets/app.css 已生成');
