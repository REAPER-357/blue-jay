const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 800 } });
  const errs = []; p.on('pageerror', e => { if (!/tailwind/.test(e.message)) errs.push(e.message); }); await p.route(/^https?:/, r => r.abort());
  // Tailwind is blocked here, so give the page the few rules the compiled CSS would give for these classes.
  const stub = '.bg-accent-600{background-color:rgb(var(--ac-600))}.text-accent-400{color:rgb(var(--ac-400))}body{background-color:rgb(var(--g-900))}.card{background-color:rgb(var(--g-800))}';
  await p.goto('file://' + path.resolve('www/index.html')); await p.addStyleTag({ content: stub }); await p.waitForTimeout(300);
  const r = {}; const root = () => p.evaluate(() => ({ dark: document.documentElement.classList.contains('dark'), theme: document.documentElement.getAttribute('data-theme'), bg: getComputedStyle(document.body).backgroundColor, ac600: getComputedStyle(document.documentElement).getPropertyValue('--ac-600').trim(), meta: document.querySelector('meta[name=theme-color]').content, saved: localStorage.getItem('reaper_theme'), accSaved: localStorage.getItem('reaper_accent') }));
  await p.evaluate(() => setTheme('light')); r.light = await root();
  await p.evaluate(() => setTheme('dark')); r.dark = await root();
  await p.evaluate(() => setTheme('black')); r.black = await root();
  await p.evaluate(() => setAccent('#ff00aa')); r.pink = await root();
  // yellow is too light for white text: the button colour must be darkened enough to read
  const lowContrast = await p.evaluate(() => { const out = {}; ['#ffff00', '#00ffff', '#ffffff', '#000000', '#ff00aa'].forEach(h => { const s = accentScale(h); const c600 = s[600].split(' ').map(Number), c400 = s[400].split(' ').map(Number); out[h] = { on600: +contrastOf(c600, [255, 255, 255]).toFixed(2), t400: +contrastOf(c400, [17, 24, 39]).toFixed(2) }; }); return out; });
  r.contrast = lowContrast;
  r.swatches = await p.locator('#accentSwatches button').count();
  r.activeBtn = await p.evaluate(() => [...document.querySelectorAll('[data-theme-btn]')].filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.themeBtn));
  await p.evaluate(() => setAccent('not-a-colour')); r.badFallsBack = (await root()).ac600;
  // reload keeps the choice
  await p.evaluate(() => { setTheme('black'); setAccent('#2563eb'); }); await p.reload(); await p.waitForTimeout(300); r.afterReload = await root();
  console.log(JSON.stringify(r, null, 1), 'ERRORS', errs); await b.close();
})();
