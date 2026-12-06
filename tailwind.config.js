// Accent = the highlight colour (set in Settings); gray 600-900 follow the Black theme. Their default values live in www/index.html (:root).
const v = n => `rgb(var(--${n}) / <alpha-value>)`;
const accent = {}; [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].forEach(n => { accent[n] = v('ac-' + n); });
module.exports = { darkMode: 'class', content: ['./www/index.html', './www/app.js'], theme: { extend: { colors: { accent, gray: { 600: v('g-600'), 700: v('g-700'), 800: v('g-800'), 900: v('g-900') } } } }, plugins: [] };
