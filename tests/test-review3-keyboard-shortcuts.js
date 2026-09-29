// Review fix #3 — the global R/L handler must not hijack browser shortcuts.
// Bug: preventDefault() ran for ANY 'r'/'l' keydown, so Cmd/Ctrl+R (reload),
// Cmd/Ctrl+L (address bar) and typing in inputs were swallowed; it also kept
// rotating the last-hovered face after the pointer had left the canvas.
'use strict';
const { check, checkTrue, finish, makeLayoutManager, addSquareRow } = require('./helpers/load-app.js');

const ev = (k, extra = {}) => ({ key: k, target: { tagName: 'BODY' }, prevented: false, preventDefault() { this.prevented = true; }, ...extra });

function netWithSelection() {
    const lm = makeLayoutManager();
    addSquareRow(lm, 2);
    lm._freeNetDirty = true;
    lm.app.update3DViewer();
    lm.selectedPolygonId = lm.freePolygons[0].id;
    return lm;
}
const angle = lm => lm.freePolygons[0].rotationAngle;

// ── modifier chords are left to the browser ──
for (const mod of ['metaKey', 'ctrlKey', 'altKey']) {
    for (const k of ['r', 'R', 'l', 'L']) {
        const lm = netWithSelection();
        const before = angle(lm);
        const e = ev(k, { [mod]: true });
        lm.handleKeyDown(e);
        check(`${mod}+${k}: not prevented`, e.prevented, false);
        check(`${mod}+${k}: nothing rotated`, angle(lm), before);
    }
}

// ── text-entry targets are left alone ──
for (const t of [
    { tagName: 'INPUT', type: 'text' }, { tagName: 'INPUT', type: 'search' }, { tagName: 'INPUT' },
    { tagName: 'TEXTAREA' }, { tagName: 'DIV', isContentEditable: true }
]) {
    const lm = netWithSelection();
    const before = angle(lm);
    const e = ev('r', { target: t });
    lm.handleKeyDown(e);
    check(`typing in ${t.tagName}${t.type ? '[' + t.type + ']' : ''}${t.isContentEditable ? '[editable]' : ''}: not prevented`, e.prevented, false);
    check(`typing in ${t.tagName}: nothing rotated`, angle(lm), before);
}
{   // Backspace inside a text field must not delete the selected polygon
    const lm = netWithSelection();
    const e = ev('Backspace', { key: 'Backspace', target: { tagName: 'INPUT', type: 'text' } });
    lm.handleKeyDown(e);
    check('Backspace in text input: polygon kept', lm.freePolygons.length, 2);
    check('Backspace in text input: not prevented', e.prevented, false);
}

// ── plain R / L still rotate and are consumed ──
{
    const lm = netWithSelection();
    const before = angle(lm);
    const e = ev('r');
    lm.handleKeyDown(e);
    checkTrue('plain R rotates selected region', Math.abs(((angle(lm) - before) + 2 * Math.PI) % (2 * Math.PI) - 0.087) < 1e-9, String(angle(lm)));
    check('plain R is consumed', e.prevented, true);
    const e2 = ev('L');
    lm.handleKeyDown(e2);
    checkTrue('plain L rotates back', Math.abs(angle(lm) - before) < 1e-9 || Math.abs(angle(lm) - before - 2 * Math.PI) < 1e-9, String(angle(lm)));
    check('plain L is consumed', e2.prevented, true);
}

// ── non-text controls (select / range / colour / checkbox) do not block R/L ──
for (const t of [{ tagName: 'SELECT' }, { tagName: 'INPUT', type: 'range' }, { tagName: 'INPUT', type: 'color' }, { tagName: 'INPUT', type: 'checkbox' }]) {
    const lm = netWithSelection();
    const before = angle(lm);
    const e = ev('r', { target: t });
    lm.handleKeyDown(e);
    check(`R with focus on ${t.tagName}${t.type ? '[' + t.type + ']' : ''}: still rotates`, angle(lm) !== before, true);
    check(`R with focus on ${t.tagName}: consumed (stops select type-ahead)`, e.prevented, true);
}

// ── R/L with nothing to act on is NOT swallowed ──
{
    const lm = makeLayoutManager();          // empty canvas, no selection, no hover
    const e = ev('r');
    lm.handleKeyDown(e);
    check('R with no target: not prevented', e.prevented, false);
    const e2 = ev('l');
    lm.handleKeyDown(e2);
    check('L with no target: not prevented', e2.prevented, false);
}

// ── stale hover: pointer leaving the canvas forgets the hovered face ──
{
    const lm = makeLayoutManager();
    lm.faceCoords2D = [[{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 10 }]];
    lm.connectedComponents = [[0]];
    lm.hoveredFaceIdx = 0;
    lm.hoveredJunction = { id: 'x' };
    const e = ev('r');
    lm.handleKeyDown(e);
    check('hovering: R rotates hovered library region', e.prevented, true);
    if (typeof lm.handleMouseLeave === 'function') lm.handleMouseLeave();
    check('mouseleave: hoveredFaceIdx cleared', lm.hoveredFaceIdx, null);
    check('mouseleave: hoveredJunction cleared', lm.hoveredJunction, null);
    const e2 = ev('r');
    lm.handleKeyDown(e2);
    check('after mouseleave: R no longer swallowed / acting', e2.prevented, false);
}

// ── pure predicate ──
checkTrue('shouldIgnoreKeyEvent exists', typeof LayoutManager.shouldIgnoreKeyEvent === 'function');
if (typeof LayoutManager.shouldIgnoreKeyEvent === 'function') {
    check('shouldIgnoreKeyEvent: plain body', LayoutManager.shouldIgnoreKeyEvent({ key: 'r', target: { tagName: 'BODY' } }), false);
    check('shouldIgnoreKeyEvent: no target', LayoutManager.shouldIgnoreKeyEvent({ key: 'r' }), false);
    check('shouldIgnoreKeyEvent: meta', LayoutManager.shouldIgnoreKeyEvent({ key: 'r', metaKey: true }), true);
}

finish();
