const assert = require('assert');
const WF = require('../www/core.js');
let n = 0;
const t = async (name, fn) => { try { await fn(); n++; console.log('ok  -', name); } catch (e) { console.log('FAIL-', name, '\n   ', e.message); process.exitCode = 1; } };
const bm = (id, name, url) => ({ id, name, url, folder: 'No Folder', tags: [], isIncognito: false, isHidden: true, isFavorite: false, note: 'private note', dateAdded: 1, updatedAt: 1 });
const state = { bookmarks: [bm('a1', 'Secret Site', 'https://secret.example.com/'), bm('a2', 'Café ☕', 'https://cafe.example.org/x')], tombstones: { gone: 5 } };
(async () => {
  await t('encrypt + decrypt round trip, nothing readable in the file', async () => {
    const text = await WF.sealSnapshot(state, 'correct horse battery', true);
    assert.ok(WF.isEncryptedText(text));
    ['Secret Site', 'secret.example.com', 'private note', 'Café', 'bookmarks', 'tombstones'].forEach(w => assert.ok(!text.includes(w), 'leaks: ' + w));
    const back = await WF.openSnapshot(text, 'correct horse battery');
    assert.deepStrictEqual(back.bookmarks.map(b => b.id), ['a1', 'a2']);
    assert.strictEqual(back.bookmarks[0].isHidden, true);
    assert.deepStrictEqual(back.tombstones, { gone: 5 });
  });
  await t('wrong passphrase, missing passphrase and tampering are refused', async () => {
    const text = await WF.sealSnapshot(state, 'right-pass-123');
    await assert.rejects(WF.openSnapshot(text, 'wrong-pass-123'), e => e.code === 'BADPASS');
    await assert.rejects(WF.openSnapshot(text, ''), e => e.code === 'NEEDPASS');
    const j = JSON.parse(text); const ct = Buffer.from(j.ct, 'base64'); ct[3] ^= 1; j.ct = ct.toString('base64');
    await assert.rejects(WF.openSnapshot(JSON.stringify(j), 'right-pass-123'), e => e.code === 'BADPASS');
  });
  await t('every file gets a fresh salt and iv', async () => {
    const a = JSON.parse(await WF.sealSnapshot(state, 'same-pass-123')), b = JSON.parse(await WF.sealSnapshot(state, 'same-pass-123'));
    assert.notStrictEqual(a.salt, b.salt); assert.notStrictEqual(a.iv, b.iv); assert.notStrictEqual(a.ct, b.ct);
  });
  await t('plain files still open, and no passphrase means plain output', async () => {
    const plain = await WF.sealSnapshot(state, '');
    assert.ok(!WF.isEncryptedText(plain)); assert.ok(plain.includes('Secret Site'));
    assert.strictEqual((await WF.openSnapshot(plain, 'ignored')).bookmarks.length, 2);
  });
  await t('unicode passphrase works; absurd iteration count is rejected', async () => {
    const text = await WF.sealSnapshot(state, 'пароль-密码-🔑-ok');
    assert.strictEqual((await WF.openSnapshot(text, 'пароль-密码-🔑-ok')).bookmarks.length, 2);
    const j = JSON.parse(text); j.iter = 4e9;
    await assert.rejects(WF.openSnapshot(JSON.stringify(j), 'x'), e => e.code === 'BADFILE');
  });
  console.log(n + ' crypto tests passed');
})();
