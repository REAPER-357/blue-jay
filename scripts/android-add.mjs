// npm run android:add  = first time only: builds CSS, creates android/, patches it.
import { execFileSync } from 'node:child_process';
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
run(process.execPath, ['scripts/build-css.mjs']);
run('npx', ['cap', 'add', 'android']);
run(process.execPath, ['scripts/patch-android.mjs']);
