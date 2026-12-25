// Copies the accounts in the local file into the live site's private store.
//
//   npx netlify-cli login                       once, in your browser
//   node scripts/publish-accounts.mjs <siteId>
//
// Accounts that already exist on the live site are left alone, so this is safe to run again.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import local from '../lib/accounts.js';
import { phoneKey, usernameKey } from '../lib/blobAccounts.mjs';

const siteId = process.argv[2];

if(!/^[0-9a-f-]{36}$/.test(siteId || '')) {
    console.error('Pass the Netlify site id, shown under Project configuration > General.');
    process.exit(1);
}

const folder = mkdtempSync(path.join(tmpdir(), 'chatter-'));
const file = path.join(folder, 'value');

const netlify = (...args) => execFileSync('npx', ['--yes', 'netlify-cli', ...args], {
    env: { ...process.env, NETLIFY_SITE_ID: siteId },
    encoding: 'utf8',
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'inherit'],
});

// The value goes through a private temporary file so it never shows up in the list of running programs.
const save = (key, value) => {
    writeFileSync(file, value, { mode: 0o600 });
    netlify('blobs:set', 'accounts', key, '--input', `"${file}"`, '--force');
};

try {
    const { blobs } = JSON.parse(netlify('blobs:list', 'accounts', '--json'));
    const existing = new Set(blobs.map(({ key }) => key));
    const waiting = local.allAccounts().filter(({ username }) => !existing.has(usernameKey(username)));

    waiting.forEach(({ phoneNumber, ...account }) => {
        if(phoneNumber) save(phoneKey(account.userId), phoneNumber);
        save(usernameKey(account.username), JSON.stringify(account));
        console.log(`Copied ${account.username}`);
    });

    console.log(`${waiting.length} copied, ${existing.size ? 'the rest were' : 'none were'} already there.`);
} catch (error) {
    // Only the first line: it names the command that failed.
    console.error(`${error.message.split('\n')[0]}\nStopped. If you are not signed in, run: npx netlify-cli login`);
    process.exitCode = 1;
} finally {
    rmSync(folder, { recursive: true, force: true });
}
