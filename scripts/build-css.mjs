// Compiles Tailwind into www/css/app.css (generated, git-ignored). Nothing else in www is touched.
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
fs.mkdirSync('www/css', { recursive: true });
execFileSync(process.execPath, [require.resolve('tailwindcss/lib/cli.js'), '-c', 'tailwind.config.js', '-i', 'input.css', '-o', 'www/css/app.css', '--minify'], { stdio: 'inherit' });
console.log('CSS built: www/css/app.css');
