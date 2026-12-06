// npm run android:sync  = build CSS + copy www into the Android project + patch it. Run it after every change.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
run(process.execPath, ['scripts/build-css.mjs']);
for (const f of ['www/index.html', 'www/app.js', 'www/core.js', 'www/sync.js']) if (!fs.existsSync(f)) throw new Error('Missing ' + f);
if (!fs.existsSync('android')) throw new Error('No android folder yet. Run: npm run android:add');
run('npx', ['cap', 'sync', 'android']);
run(process.execPath, ['scripts/patch-android.mjs']);
