#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');

// Local development keeps the relay under gemini-live-test/, while the
// production image copies that directory's contents directly into /app.
const storeModulePath = fs.existsSync(path.join(__dirname, '..', 'gemini-live-test', 'store.js'))
    ? path.join(__dirname, '..', 'gemini-live-test', 'store.js')
    : path.join(__dirname, '..', 'store.js');
const { createStore } = require(storeModulePath);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_DB_PATH = path.join(__dirname, '..', 'gemini-live-test', '.data', 'daynize.sqlite');

function usage() {
    console.error('Usage: node scripts/grant-subscription.js user1@email.com user2@email.com ... [--days 30] [--db /path/to/daynize.sqlite]');
    console.error('--days N: 지금부터 N일 동안만 이용(기간제). 생략하면 기존처럼 영구 부여.');
    console.error('DB path: --db > DAYNIZE_DB_PATH > DATA_DIR/daynize.sqlite > gemini-live-test/.data/daynize.sqlite');
}

function parseArgs(args) {
    const emails = [];
    let dbPath = null;
    let days = null;
    for (let index = 0; index < args.length; index += 1) {
        const arg = args[index];
        if (arg === '--db') {
            dbPath = args[++index];
            if (!dbPath) throw new Error('--db requires a database path.');
        } else if (arg.startsWith('--db=')) {
            dbPath = arg.slice('--db='.length);
            if (!dbPath) throw new Error('--db requires a database path.');
        } else if (arg === '--days' || arg.startsWith('--days=')) {
            const value = arg === '--days' ? args[++index] : arg.slice('--days='.length);
            if (!/^[1-9]\d*$/.test(String(value || ''))) throw new Error('--days requires a positive whole number of days.');
            days = Number(value);
        } else {
            emails.push(arg);
        }
    }
    return { emails, dbPath, days };
}

function resolveDbPath(explicitPath) {
    const configuredPath = explicitPath || process.env.DAYNIZE_DB_PATH
        || (process.env.DATA_DIR ? path.join(process.env.DATA_DIR, 'daynize.sqlite') : DEFAULT_DB_PATH);
    return path.resolve(configuredPath);
}

function main() {
    const { emails: inputEmails, dbPath: explicitDbPath, days } = parseArgs(process.argv.slice(2));
    if (!inputEmails.length) {
        usage();
        throw new Error('At least one email address is required.');
    }

    const dbPath = resolveDbPath(explicitDbPath);
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const store = createStore({ path: dbPath });
    const results = [];
    try {
        for (const inputEmail of inputEmails) {
            const email = String(inputEmail || '').trim().toLowerCase();
            if (!EMAIL_PATTERN.test(email)) {
                results.push({ email: inputEmail, success: false, reason: 'invalid email format' });
                console.error(`[FAIL] ${inputEmail}: invalid email format`);
                continue;
            }

            try {
                const at = Date.now();
                // --days가 없으면 expires_at = NULL(영구) — 기존 동작 그대로.
                store.grantActiveSubscription({ email, source: 'manual-cli', at, expiresAt: days ? at + days * 24 * 60 * 60 * 1000 : null });
                const entitlement = store.getEntitlement(email);
                const success = store.hasActiveSubscription(email) && entitlement?.status === 'PAID';
                results.push({ email, success, reason: success ? null : 'entitlement verification failed' });
                if (success) {
                    const until = entitlement.expires_at ? new Date(Number(entitlement.expires_at)).toISOString() : 'never (permanent)';
                    console.log(`[SUCCESS] ${email}: hasActiveSubscription=1, status=${entitlement.status}, expires=${until}`);
                } else {
                    console.error(`[FAIL] ${email}: entitlement verification failed`);
                }
            } catch (error) {
                results.push({ email, success: false, reason: error.message });
                console.error(`[FAIL] ${email}: ${error.message}`);
            }
        }

        const succeeded = results.filter(result => result.success).length;
        const failed = results.length - succeeded;
        console.log(`Summary: ${succeeded} succeeded, ${failed} failed`);
        console.log(`Database: ${dbPath}`);
        if (failed) process.exitCode = 1;
    } finally {
        store.close();
    }
}

try {
    main();
} catch (error) {
    console.error(`Subscription grant failed: ${error.message}`);
    process.exitCode = 1;
}
