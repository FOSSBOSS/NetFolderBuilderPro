// Review fix #2 — deleting the last free polygon must return to a clean
// empty canvas.  Bug: _syncToFolding bailed out on an empty polygon list and
// left the stale synthetic polyhedron / faceCoords2D behind, so the 3D viewer
// kept a ghost face and the stats still read F:1.
'use strict';
const { check, checkTrue, finish, makeLayoutManager, addSquareRow } = require('./helpers/load-app.js');

const key = (k, extra = {}) => ({ key: k, preventDefault() { this.prevented = true; }, prevented: false, target: null, ...extra });

// Helper: place N hinged squares and run the real "3D refresh" path.
function buildNet(n) {
    const lm = makeLayoutManager();
    addSquareRow(lm, n);
    lm._freeNetDirty = true;
    lm.app.update3DViewer();
    return lm;
}

// ── setup sanity ──
{
    const lm = buildNet(2);
    check('setup: 2-square net has a Free-Built polyhedron', lm.app.polyhedron && lm.app.polyhedron.name, 'Free-Built Net');
    check('setup: stats show F:2', lm.app.statF.textContent, '2');
}

// ── delete down to one, then to none via the real Delete-key handler ──
{
    const lm = buildNet(2);
    lm.selectedPolygonId = lm.freePolygons[1].id;
    lm.handleKeyDown(key('Delete'));
    check('delete #1: one polygon left', lm.freePolygons.length, 1);
    check('delete #1: its hinge is gone', lm.freeConnections.length, 0);
    check('delete #1: polyhedron has 1 face', lm.app.polyhedron.faces.length, 1);
    check('delete #1: stats F:1', lm.app.statF.textContent, '1');

    lm.selectedPolygonId = lm.freePolygons[0].id;
    const ev = key('Backspace');
    lm.handleKeyDown(ev);
    check('delete last: no polygons', lm.freePolygons.length, 0);
    check('delete last: key event consumed', ev.prevented, true);
    check('delete last: polyhedron cleared (no ghost for 3D viewer)', lm.app.polyhedron, null);
    check('delete last: faceCoords2D cleared', lm.faceCoords2D.length, 0);
    check('delete last: connections cleared', lm.connections.length, 0);
    check('delete last: components cleared', lm.connectedComponents.length, 0);
    check('delete last: baseEdges cleared', lm.baseEdges.length, 0);
    check('delete last: stat name reset', lm.app.statName.textContent, '-');
    check('delete last: stats V/E/F all 0',
        [lm.app.statV.textContent, lm.app.statE.textContent, lm.app.statF.textContent], ['0', '0', '0']);
    check('delete last: subset badge hidden', lm.app.statSubset.classList.has('hidden'), true);
    check('delete last: selection cleared', lm.selectedPolygonId, null);
}

// ── deleting a middle polygon keeps the rest consistent ──
{
    const lm = buildNet(3);
    lm.selectedPolygonId = lm.freePolygons[1].id;
    lm.handleKeyDown(key('Delete'));
    check('delete middle: 2 polygons remain', lm.freePolygons.length, 2);
    check('delete middle: both hinges removed', lm.freeConnections.length, 0);
    check('delete middle: polyhedron faces = 2', lm.app.polyhedron.faces.length, 2);
    check('delete middle: faceCoords2D = 2', lm.faceCoords2D.length, 2);
}

// ── after emptying, building again works from a clean slate ──
{
    const lm = buildNet(1);
    lm.selectedPolygonId = lm.freePolygons[0].id;
    lm.handleKeyDown(key('Delete'));
    check('rebuild: canvas empty after delete', lm.app.polyhedron, null);
    addSquareRow(lm, 2);
    lm._freeNetDirty = true;
    lm.app.update3DViewer();
    check('rebuild: new net syncs', lm.app.polyhedron.faces.length, 2);
    check('rebuild: stats F:2', lm.app.statF.textContent, '2');
}

// ── direct _syncToFolding contract ──
{
    const lm = makeLayoutManager();
    lm.app.polyhedron = { name: 'Free-Built Net', vertices: [], faces: [[0, 1, 2]], faceColors: ['red'] };
    lm.faceCoords2D = [[{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }]];
    lm._syncToFolding();
    check('_syncToFolding: stale free net is cleared when no polygons', lm.app.polyhedron, null);
    check('_syncToFolding: stale faceCoords2D cleared', lm.faceCoords2D, []);
}

// ── regression: a loaded LIBRARY solid must never be wiped by this path ──
{
    const lm = makeLayoutManager();
    lm.app.polyhedron = { name: 'Cube', vertices: [[0, 0, 0]], faces: [[0, 0, 0, 0]] };
    lm.faceCoords2D = [[{ x: 0, y: 0 }]];
    lm._syncToFolding();
    check('regression: library solid survives _syncToFolding', lm.app.polyhedron && lm.app.polyhedron.name, 'Cube');
    check('regression: library layout untouched', lm.faceCoords2D.length, 1);
}

// ── regression: Delete with nothing selected does nothing / is not swallowed ──
{
    const lm = buildNet(2);
    lm.selectedPolygonId = null;
    const ev = key('Delete');
    lm.handleKeyDown(ev);
    check('regression: Delete with no selection keeps polygons', lm.freePolygons.length, 2);
    check('regression: Delete with no selection not swallowed', ev.prevented, false);
}

finish();
