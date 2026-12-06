// Every icon the app uses must be defined inline in index.html (no icon files).
const fs = require('fs'); const assert = require('assert');
const html = fs.readFileSync(__dirname + '/../www/index.html', 'utf8'), js = fs.readFileSync(__dirname + '/../www/app.js', 'utf8');
const used = new Set(); (html + js).replace(/\bic-([a-z0-9-]+)/g, (m, n) => { if (n !== 'spin' && !/^rot$/.test(n)) used.add(n); });
const defined = new Set([...html.matchAll(/\.ic-([a-z0-9-]+)\{--m:url\("data:image\/svg\+xml,/g)].map(m => m[1]));
const missing = [...used].filter(n => !defined.has(n));
assert.deepStrictEqual(missing, [], 'icons used but not defined: ' + missing.join(', '));
assert.ok(!/assets\/icons/.test(html), 'icon file reference left');
assert.ok(!/https?:\/\/(cdn|cdnjs|fonts)/.test(html), 'CDN reference left');
console.log(defined.size + ' inline icons, all defined; no CDN');
