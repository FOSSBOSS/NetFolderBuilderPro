// Shared helpers for the Node unit tests: load the real browser sources
// (no DOM needed) and build lightweight LayoutManager stubs.
//
// Set NFB_JS_DIR to point the tests at a different copy of js/ — used for
// negative-control runs against pre-fix code (see tests/README-tests.md).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const JS_DIR = process.env.NFB_JS_DIR || path.join(__dirname, '..', '..', 'js');

global.window = global;
global.document = global.document || { getElementById: () => null };

function load(file, exportName) {
    const src = fs.readFileSync(path.join(JS_DIR, file), 'utf8');
    const suffix = exportName ? `\n;globalThis.${exportName} = ${exportName};` : '';
    vm.runInThisContext(src + suffix, { filename: file });
}

load('PolyRegistry.js');
load('GeometryEngine.js');
load('PolyDatabase.js');
load('Polygon.js');
load('LayoutManager.js', 'LayoutManager');

// ── Negative-control shim ────────────────────────────────────────────────
// Pre-fix code had the key handler inlined in setupEvents() (no method to
// call).  When running against such a tree (NFB_JS_DIR=<old js>), expose the
// ORIGINAL logic as handleKeyDown so the tests can still execute and FAIL on
// the behaviour rather than crash on a missing method.  Never used on fixed code.
if (typeof LayoutManager.prototype.handleKeyDown !== 'function') {
    LayoutManager.prototype.handleKeyDown = function (e) {
        let targetComponent = this.draggedComponent;
        let targetFreePoly = null;
        if (this.selectedPolygonId !== null) targetFreePoly = this._getFreePolyById(this.selectedPolygonId);
        if (!targetFreePoly && !targetComponent && this.hoveredFaceIdx !== null) {
            targetComponent = this.connectedComponents.find(comp => comp.includes(this.hoveredFaceIdx));
        }
        if (e.key.toLowerCase() === 'r' || e.key.toLowerCase() === 'l') {
            e.preventDefault();
            const angle = e.key.toLowerCase() === 'r' ? 0.087 : -0.087;
            if (targetComponent) {
                this.rotateComponent(targetComponent, angle, this.getComponentCentroid(targetComponent));
            } else if (targetFreePoly) {
                const compIds = this._getFreeComponent(targetFreePoly.id);
                this.rotateFreeComponent(compIds, angle, targetFreePoly.center);
                this._freeNetDirty = true;
                this.app.update3DViewer();
                this.draw();
            }
        }
        if ((e.key === 'Delete' || e.key === 'Backspace') && this.selectedPolygonId !== null) {
            e.preventDefault();
            const pid = this.selectedPolygonId;
            this.freePolygons = this.freePolygons.filter(p => p.id !== pid);
            this.freeConnections = this.freeConnections.filter(c => c.polyA !== pid && c.polyB !== pid);
            this.selectedPolygonId = null;
            this._freeNetDirty = true;
            this.app.update3DViewer();
            this.draw();
        }
    };
}

let failures = 0;
let checks = 0;
function check(label, actual, expected) {
    checks++;
    const ok = JSON.stringify(actual) === JSON.stringify(expected);
    if (!ok) failures++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `  (got ${JSON.stringify(actual)}, want ${JSON.stringify(expected)})`}`);
}
function checkTrue(label, cond, detail = '') {
    checks++;
    if (!cond) failures++;
    console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${cond ? '' : '  ' + detail}`);
}
function finish() {
    console.log(failures === 0 ? `\nALL PASS (${checks} assertions)` : `\n${failures} FAILURE(S) of ${checks}`);
    process.exit(failures === 0 ? 0 : 1);
}

/** Minimal DOM-element stand-in for the stats fields. */
function fakeEl() {
    const cls = new Set();
    let text = '';
    return {
        // like the DOM, textContent always reads back as a string
        get textContent() { return text; },
        set textContent(v) { text = String(v); },
        classList: { add: c => cls.add(c), remove: c => cls.delete(c), has: c => cls.has(c) }
    };
}

/**
 * A LayoutManager built without its constructor (no canvas / DOM), wired to a
 * fake app.  `update3DViewer` mirrors the real one: sync, then "rebuild".
 */
function makeLayoutManager() {
    const lm = Object.create(LayoutManager.prototype);
    lm.canvas = { width: 800, height: 600, style: {} };
    lm.pan = { x: 0, y: 0 };
    lm.zoom = 1;
    lm.draggedComponent = null;
    lm.hoveredJunction = null;
    lm.hoveredFaceIdx = null;
    lm.faceCoords2D = [];
    lm.connections = [];
    lm.connectedComponents = [];
    lm.baseEdges = [];
    lm.pendingSnap = null;
    lm.snapGuides = [];
    lm.freePolygons = [];
    lm.freeConnections = [];
    lm.nextPolygonId = 0;
    lm.selectedPolygonId = null;
    lm._freeNetDirty = false;
    lm._matchedSolidName = null;
    lm._matchedSolidTotal = null;
    lm._matchedSolidNet = null;
    lm.draw = () => {};
    const app = {
        polyhedron: null,
        renderParams: { colorFace: '#6366f1', colorSnap: '#ec4899', activeSAT: true },
        statName: fakeEl(), statV: fakeEl(), statE: fakeEl(), statF: fakeEl(), statSubset: fakeEl(),
        layoutManager: lm,
        rebuilds: 0,
        update3DViewer() { lm._syncToFolding(); this.rebuilds++; },
    };
    lm.app = app;
    return lm;
}

/** Row of `count` touching squares (side 180) hinged left→right. */
function addSquareRow(lm, count, y = 0) {
    const first = lm.freePolygons.length;
    for (let i = 0; i < count; i++) {
        lm.freePolygons.push(new Polygon(lm.nextPolygonId++, 4, { x: i * 180, y }, 0));
    }
    for (let i = 0; i < count - 1; i++) {
        lm.freeConnections.push({
            id: `free-row${y}-${i}`, polyA: lm.freePolygons[first + i].id, polyB: lm.freePolygons[first + i + 1].id,
            edgeA: 1, edgeB: 3
        });
    }
    return first;
}

module.exports = { JS_DIR, check, checkTrue, finish, fakeEl, makeLayoutManager, addSquareRow };
