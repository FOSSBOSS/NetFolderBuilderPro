// Review fix #1 — Random Proper Coloring on free-built nets.
// Bug: after any canvas mouse-move the synthetic polyhedron has identity
// vertex indices, so index-based adjacency made EVERY face adjacent to every
// other (over-constrained colours; >8 faces => improper colouring).
'use strict';
const { check, checkTrue, finish, makeLayoutManager, addSquareRow } = require('./helpers/load-app.js');

const setIndexSyncedFreeNet = (lm) => {
    // Exactly what handleMouseMove → _syncFreeToLibrary leaves behind.
    lm._syncFreeToLibrary();
};

// ── 1. Adjacency of a hinged chain must be a chain, not a complete graph ──
{
    const lm = makeLayoutManager();
    addSquareRow(lm, 4);                      // 0-1-2-3
    setIndexSyncedFreeNet(lm);
    const adj = lm._buildFaceAdjacency().map(s => [...s].sort());
    check('chain of 4 squares: adjacency is a path', adj, [[1], [0, 2], [1, 3], [2]]);
}

// ── 2. Geometrically coincident (unhinged) edges also count as adjacent ──
{
    const lm = makeLayoutManager();
    addSquareRow(lm, 2);                      // hinged pair
    lm.freePolygons.push(new window.Polygon(lm.nextPolygonId++, 4, { x: 0, y: 180 }, 0));
    setIndexSyncedFreeNet(lm);                // square #2 sits under square #0, NOT hinged
    const adj = lm._buildFaceAdjacency().map(s => [...s].sort());
    check('unhinged but edge-touching squares are adjacent', adj, [[1, 2], [0], [0]]);
}

// ── 3. Disjoint faces are not adjacent to each other ──
{
    const lm = makeLayoutManager();
    addSquareRow(lm, 1, 0);
    addSquareRow(lm, 1, 1000);
    setIndexSyncedFreeNet(lm);
    check('far-apart squares: no adjacency', lm._buildFaceAdjacency().map(s => [...s]), [[], []]);
}

// ── 4. Proper colouring on a 4×3 grid, both before and after a mouse-move sync ──
{
    const lm = makeLayoutManager();
    for (let r = 0; r < 3; r++) addSquareRow(lm, 4, r * 180);   // hinged along rows only
    for (const mode of ['after mouse-move sync', 'after 3D rebuild']) {
        if (mode === 'after mouse-move sync') setIndexSyncedFreeNet(lm);
        else { lm._freeNetDirty = true; lm._syncToFolding(); }
        let improper = 0;
        for (let t = 0; t < 200; t++) {
            lm.applyRandomProperColoring();
            const col = lm.app.polyhedron.faceColors;
            // ground truth: grid neighbours (rows hinged, columns edge-touching)
            for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
                const i = r * 4 + c;
                if (c < 3 && col[i] === col[i + 1]) improper++;
                if (r < 2 && col[i] === col[i + 4]) improper++;
            }
        }
        check(`4×3 grid colouring proper over 200 runs (${mode})`, improper, 0);
        // Pre-fix every face was "adjacent" to every other → 12 all-different colours every time.
        lm.applyRandomProperColoring();
        checkTrue(`grid is NOT forced to 12 distinct colours (${mode})`,
            new Set(lm.app.polyhedron.faceColors).size < 12,
            'colouring is over-constrained: ' + new Set(lm.app.polyhedron.faceColors).size);
    }
}

// ── 5. Free polygon colours are mirrored so 2D and 3D agree ──
{
    const lm = makeLayoutManager();
    addSquareRow(lm, 3);
    setIndexSyncedFreeNet(lm);
    lm.applyRandomProperColoring();
    check('free polygon colours mirror faceColors',
        lm.freePolygons.map(p => p.color), lm.app.polyhedron.faceColors);
}

// ── 6. Palette exhaustion mints extra colours instead of repeating ──
{
    const lm = makeLayoutManager();
    addSquareRow(lm, 12);
    setIndexSyncedFreeNet(lm);
    lm._buildFaceAdjacency = () => {           // complete graph K12 (needs 12 colours; palette has 8)
        const n = 12;
        return Array.from({ length: n }, (_, i) => new Set([...Array(n).keys()].filter(j => j !== i)));
    };
    lm.applyRandomProperColoring();
    const cols = lm.app.polyhedron.faceColors;
    check('K12: all 12 faces get distinct colours', new Set(cols).size, 12);
    checkTrue('K12: extra colours are valid hex', cols.every(c => /^#[0-9a-f]{6}$/i.test(c)), JSON.stringify(cols));
}

// ── 7. Regression: library solids still get a proper index-based colouring ──
{
    const keys = Object.keys(window.PolyRegistry);
    let bad = [];
    for (const key of keys) {
        const lm = makeLayoutManager();
        const raw = window.PolyRegistry[key];
        const faces = JSON.parse(JSON.stringify(raw.faces));
        const vertices = JSON.parse(JSON.stringify(raw.vertices));
        window.GeometryEngine.validateAndCorrectWindings(vertices, faces);
        lm.app.polyhedron = { name: raw.name, vertices, faces };
        lm.applyRandomProperColoring();
        const col = lm.app.polyhedron.faceColors;
        const owner = new Map();
        faces.forEach((f, fi) => f.forEach((u, i) => {
            const v = f[(i + 1) % f.length];
            const k = Math.min(u, v) + '_' + Math.max(u, v);
            if (owner.has(k) && col[owner.get(k)] === col[fi]) bad.push(key);
            owner.set(k, fi);
        }));
    }
    check(`all ${keys.length} library solids coloured properly`, [...new Set(bad)], []);
}

finish();
