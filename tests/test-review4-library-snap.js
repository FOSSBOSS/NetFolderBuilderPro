// Review fix #4 — in library mode a seam may only be re-joined along the
// polyhedron edge it was cut from.  Bug: calculateSnaps only compared edge
// LENGTH, so unrelated faces could be glued together (and the 3D viewer then
// computed a dihedral between two faces that never touch).
'use strict';
const { check, checkTrue, finish, makeLayoutManager, addSquareRow } = require('./helpers/load-app.js');

function loadLibrary(key) {
    const lm = makeLayoutManager();
    const raw = window.PolyRegistry[key];
    lm.app.polyhedron = {
        name: raw.name,
        vertices: JSON.parse(JSON.stringify(raw.vertices)),
        faces: JSON.parse(JSON.stringify(raw.faces)),
    };
    window.GeometryEngine.validateAndCorrectWindings(lm.app.polyhedron.vertices, lm.app.polyhedron.faces);
    lm.initializeLayout(lm.app.polyhedron);
    return lm;
}

/** Cut a leaf face off the spanning tree (what the scissors do). */
function cutLeaf(lm) {
    const parents = new Set(lm.connections.map(c => c.parent));
    const conn = lm.connections.find(c => !parents.has(c.child));
    lm.connections = lm.connections.filter(c => c !== conn);
    lm.rebuildComponents();
    return conn;                                      // { parent, child, u, v, ... }
}
const translate = (lm, faces, dx, dy) => faces.forEach(f => lm.faceCoords2D[f].forEach(p => { p.x += dx; p.y += dy; }));
/** Rigidly move `face` so its edge `ce` lies exactly on `tf`'s edge `te` (opposite direction, like a real seam). */
function alignEdgeOnto(lm, face, ce, tf, te) {
    const C = lm.faceCoords2D[face], T = lm.faceCoords2D[tf];
    const c1 = { ...C[ce] }, c2 = { ...C[(ce + 1) % C.length] };
    const p1 = T[te], p2 = T[(te + 1) % T.length];
    const d = Math.atan2(p1.y - p2.y, p1.x - p2.x) - Math.atan2(c2.y - c1.y, c2.x - c1.x);
    const cos = Math.cos(d), sin = Math.sin(d);
    C.forEach(p => {
        const x = p.x - c1.x, y = p.y - c1.y;
        p.x = p2.x + x * cos - y * sin;
        p.y = p2.y + x * sin + y * cos;
    });
}
const sameEdge = (a, b) => a.u === b.u && a.v === b.v || a.u === b.v && a.v === b.u;

// ── pure helper ──
checkTrue('sameVertexPair exists', typeof LayoutManager.sameVertexPair === 'function');
if (typeof LayoutManager.sameVertexPair === 'function') {
    check('sameVertexPair: identical', LayoutManager.sameVertexPair({ u: 1, v: 2 }, { u: 1, v: 2 }), true);
    check('sameVertexPair: reversed', LayoutManager.sameVertexPair({ u: 1, v: 2 }, { u: 2, v: 1 }), true);
    check('sameVertexPair: different edge', LayoutManager.sameVertexPair({ u: 1, v: 2 }, { u: 1, v: 3 }), false);
}

for (const solid of ['cube', 'dodecahedron', 'J92']) {
    // Solid names differ from registry keys only by capitalisation — guard for a missing key.
    if (!window.PolyRegistry[solid]) continue;

    // ── positive control: the cut leaf snaps back onto its TRUE seam ──
    {
        const lm = loadLibrary(solid);
        const cut = cutLeaf(lm);
        // pull the leaf ~10 units away from where it was attached
        translate(lm, [cut.child], 10, 6);
        lm.draggedComponent = lm.connectedComponents.find(c => c.includes(cut.child));
        lm.calculateSnaps();
        checkTrue(`${solid}: leaf dragged near its own seam finds a snap`, !!lm.pendingSnap);
        if (lm.pendingSnap) {
            check(`${solid}: snap parent is the original parent`, lm.pendingSnap.parent, cut.parent);
            check(`${solid}: snap child is the cut leaf`, lm.pendingSnap.child, cut.child);
            check(`${solid}: snap uses the original polyhedron edge`, sameEdge(lm.pendingSnap, cut), true);
        }
    }

    // ── negative: leaf dragged onto ANOTHER face's open edge must not snap there ──
    {
        const lm = loadLibrary(solid);
        const cut = cutLeaf(lm);
        const faces = lm.app.polyhedron.faces;
        // choose an open edge on a static face that is not the leaf's true seam and
        // whose face is NOT adjacent to the leaf in the solid
        const shares = (f, g) => faces[f].filter(v => faces[g].includes(v)).length >= 2;
        const openEdges = lm.baseEdges.filter(e => e.face !== cut.child && !lm.connections.some(c =>
            (c.parent === e.face && c.parentEdgeIdx === e.edgeIdx) || (c.child === e.face && c.childEdgeIdx === e.edgeIdx)));
        const target = openEdges.find(e => !shares(e.face, cut.child) && e.face !== cut.parent);
        if (!target) { console.log(`SKIP  ${solid}: no unrelated open edge`); continue; }
        // find a leaf edge with equal length and slide it exactly onto the target edge
        const leafEdge = lm.baseEdges.find(e => e.face === cut.child && Math.abs(e.len - target.len) <= 0.5);
        if (!leafEdge) { console.log(`SKIP  ${solid}: no equal-length leaf edge`); continue; }
        alignEdgeOnto(lm, cut.child, leafEdge.edgeIdx, target.face, target.edgeIdx);
        lm.draggedComponent = lm.connectedComponents.find(c => c.includes(cut.child));
        lm.calculateSnaps();
        const s = lm.pendingSnap;
        // Pre-fix: snap lands on `target.face` (equal length, distance ≈ 0).
        checkTrue(`${solid}: no snap onto a non-adjacent face's edge`, !s || s.parent !== target.face,
            `snapped leaf ${cut.child} onto face ${s && s.parent}`);
        if (s) {
            const fc = lm.app.polyhedron.faces;
            const common = fc[s.parent].filter(v => fc[s.child].includes(v));
            checkTrue(`${solid}: any snap that remains joins genuinely adjacent faces`, common.length >= 2,
                `faces ${s.parent}/${s.child} share ${common.length} vertices`);
        }
    }

    // ── property: every candidate the drag can ever produce is a real polyhedron edge ──
    {
        const lm = loadLibrary(solid);
        const cut = cutLeaf(lm);
        const faces = lm.app.polyhedron.faces;
        let bad = 0, snaps = 0;
        const rand = (() => { let s = 12345; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; })();
        for (let t = 0; t < 150; t++) {
            translate(lm, [cut.child], (rand() - 0.5) * 400, (rand() - 0.5) * 400);
            lm.draggedComponent = lm.connectedComponents.find(c => c.includes(cut.child));
            lm.calculateSnaps();
            if (lm.pendingSnap) {
                snaps++;
                const s = lm.pendingSnap;
                const common = faces[s.parent].filter(v => faces[s.child].includes(v));
                if (common.length < 2 || !(common.includes(s.u) && common.includes(s.v))) bad++;
            }
        }
        check(`${solid}: 150 random drags — no snap between non-adjacent faces (${snaps} snaps seen)`, bad, 0);
    }
}

// ── guides are also restricted (no more n² spaghetti) ──
{
    const lm = loadLibrary('cube');
    const cut = cutLeaf(lm);
    translate(lm, [cut.child], 8, 8);
    lm.draggedComponent = lm.connectedComponents.find(c => c.includes(cut.child));
    lm.calculateSnaps();
    checkTrue('cube: guide count limited to true-edge pairs (<= 4)', lm.snapGuides.length <= 4, `guides=${lm.snapGuides.length}`);
}

// ── free-build mode is unchanged: any equal-length open edges still snap ──
{
    const lm = makeLayoutManager();
    addSquareRow(lm, 1, 0);
    lm.freePolygons.push(new window.Polygon(lm.nextPolygonId++, 4, { x: 190, y: 5 }, 0));   // near, unhinged
    lm._syncFreeToLibrary();
    lm.draggedComponent = lm.connectedComponents.find(c => c.includes(1));
    lm.calculateSnaps();
    checkTrue('free mode: equal-length edges still snap', !!lm.pendingSnap);
    if (lm.pendingSnap) {
        check('free mode: snap joins the two squares', [lm.pendingSnap.parent, lm.pendingSnap.child].sort(), [0, 1]);
    }
}

finish();
