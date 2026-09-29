// Runs every Node unit test (no browser needed) and prints a summary.
//   node tests/run-unit-tests.js
//   NFB_JS_DIR=/path/to/old/js node tests/run-unit-tests.js   # negative control
'use strict';
const { spawnSync } = require('child_process');
const path = require('path');

const files = [
    'test-fix1-scissors.js',
    'test-review1-random-coloring.js',
    'test-review2-delete-last-polygon.js',
    'test-review3-keyboard-shortcuts.js',
    'test-review4-library-snap.js',
];

let failed = 0;
for (const f of files) {
    const r = spawnSync(process.execPath, [path.join(__dirname, f)], { encoding: 'utf8', env: process.env });
    const lines = (r.stdout + r.stderr).trim().split('\n');
    const summary = lines[lines.length - 1];
    const ok = r.status === 0;
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${f.padEnd(40)} ${summary}`);
    if (!ok) lines.filter(l => /^FAIL|Error/.test(l)).slice(0, 5).forEach(l => console.log('        ' + l.slice(0, 160)));
}
console.log(failed === 0 ? '\nALL UNIT TESTS PASS' : `\n${failed} TEST FILE(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
