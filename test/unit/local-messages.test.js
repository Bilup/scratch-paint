/* eslint-env jest, node */
const fs = require('fs');
const path = require('path');

const localMessages = require('../../src/lib/local-messages').default;

const zhCn = localMessages['zh-cn'];

// Collect every `id: '...'` declared in a defineMessages call under src/ so that a renamed or
// deleted message id cannot leave a dead entry behind in the zh-cn patch.
const collectMessageIds = () => {
    const ids = new Set();
    const walk = dir => {
        for (const entry of fs.readdirSync(dir)) {
            const full = path.join(dir, entry);
            if (fs.statSync(full).isDirectory()) {
                walk(full);
            } else if (/\.jsx?$/.test(entry)) {
                const code = fs.readFileSync(full, 'utf8');
                const re = /id:\s*'([^']+)'/g;
                let match;
                while ((match = re.exec(code))) ids.add(match[1]);
            }
        }
    };
    walk(path.resolve(__dirname, '../../src'));
    return ids;
};

// The paint editor is a library, so the app supplies the translations. scratch-l10n ships them as
// an ES module that this jest version cannot transform, hence the plain text scan: it is only used
// as the "already translated upstream" oracle below.
const readUpstreamZhCn = () => {
    const file = path.resolve(__dirname, '../../node_modules/scratch-l10n/locales/paint-editor-msgs.js');
    if (!fs.existsSync(file)) return {};
    const code = fs.readFileSync(file, 'utf8');
    const start = code.indexOf('"zh-cn"');
    if (start === -1) return {};
    const ids = {};
    const re = /^\s+"([^"]+)":/gm;
    let match;
    re.lastIndex = start;
    while ((match = re.exec(code))) ids[match[1]] = true;
    return ids;
};

describe('local messages', () => {
    const messageIds = collectMessageIds();

    test('declares a zh-cn table', () => {
        expect(zhCn).toBeDefined();
        expect(Object.keys(zhCn).length).toBeGreaterThan(0);
    });

    test('every entry points at a message id that still exists', () => {
        const orphans = Object.keys(zhCn).filter(id => !messageIds.has(id));
        expect(orphans).toEqual([]);
    });

    test('every entry has a non-empty translation', () => {
        const empty = Object.keys(zhCn).filter(id => typeof zhCn[id] !== 'string' || !zhCn[id].trim());
        expect(empty).toEqual([]);
    });

    test('every message in src/ has a zh-cn translation', () => {
        const upstream = readUpstreamZhCn();
        const untranslated = [...messageIds].filter(id => !upstream[id] && !zhCn[id]);
        expect(untranslated).toEqual([]);
    });
});
