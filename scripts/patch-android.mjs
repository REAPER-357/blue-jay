// Small fixes applied to the generated android/ project. Safe to run again and again.
import fs from 'node:fs';
const cfg = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8'));
const f = 'android/app/src/main/res/values/strings.xml';
if (!fs.existsSync(f)) { console.log('patch-android: no android project yet, nothing to patch'); process.exit(0); }
const before = fs.readFileSync(f, 'utf8');
const after = before
  .replace(/(<string name="app_name">)[^<]*(<\/string>)/, `$1${cfg.appName}$2`)
  .replace(/(<string name="title_activity_main">)[^<]*(<\/string>)/, `$1${cfg.appName}$2`);
if (after !== before) { fs.writeFileSync(f, after); console.log('patch-android: app name set to "' + cfg.appName + '"'); }
else console.log('patch-android: already up to date');
