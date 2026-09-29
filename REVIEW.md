# NetFolderBuilder Pro — Code Review

- **Reviewer:** Claude Sonnet 5.5 (Medium reasoning effort)
- **Date:** 2026-09-29
- **Commit reviewed:** `a6c5e66`
- **Scope:** `js/*.js`, `index.html`, `tests/`, and project docs. The geometry data in `js/PolyRegistry.js` was checked by script, not read line by line.
- **Method:** Static reading of all source files, plus small Node scripts to confirm findings 1 and 5 and the dataset checks. The browser test suite was **not** run. The R/L key handler and delete findings are from code reading only.

## Summary

The structure is sensible: a geometry engine, layout and interaction code, and a Three.js renderer. The seven fixes in `FIXES.md` look correct in the code. The main risks are in free-build mode, where state is copied back and forth between `freePolygons` and `faceCoords2D`, and in a few global input handlers.

## High priority

> **Status:** items 1–4 are fixed and covered by regression tests (see the "Review fixes #1–#4" section of `FIXES.md`). Item 5 is still open.

1. **Random Proper Coloring is wrong for free-built nets** (`LayoutManager.js:948-987`, `1434-1439`).
   - Every mouse-move over the canvas runs `_syncFreeToLibrary`. That replaces the polyhedron with faces whose vertex indices are 0..k-1 and an empty vertex list.
   - The adjacency builder then sees every face sharing edge `0_1`, so all faces count as adjacent to each other. A script confirmed this: 4 faces with no real adjacency came back fully connected.
   - Small nets get over-constrained colouring. Nets of 9 or more faces reach the "no colour available" fallback and can end up with adjacent faces sharing a colour.
   - The geometric matching only runs if no mouse-move happens between the last 3D rebuild and the button click.
   - **Fix:** build adjacency from the free connections and polygon geometry directly, not from the shared polyhedron object.

2. **Deleting the last free polygon leaves a ghost in the 3D view** (`LayoutManager.js:336-345`, `1396`).
   - `_syncToFolding` returns early when `freePolygons.length === 0`, so the stale polyhedron and `faceCoords2D` stay in place.
   - The 3D view still shows the deleted face and the stats still say F:1. Only the Clear Canvas button resets this correctly.

3. **R/L key handler blocks browser shortcuts** (`LayoutManager.js:302-333`).
   - It calls `preventDefault()` on any `r` or `l` keypress, with no modifier or target check. Cmd+R (reload), Cmd+L (address bar) and typing in any input are swallowed.
   - It also acts on the last-hovered face after the mouse has left the canvas.
   - **Fix:** skip the handler when a modifier key is held or the event target is an input, select or textarea.

4. **Library snapping can join faces that are not adjacent** (`LayoutManager.js:645`, `660-672`; `FoldingRenderer.js:173-177`).
   - A snap candidate only needs equal edge length. It never checks that the two edges are the same polyhedron edge.
   - In library mode, unrelated faces can be glued together, and the 3D dihedral is then computed from the normals of two faces that never touch, so the fold is meaningless.
   - **Fix:** in library mode, require the edge's vertex-index pair (`u`, `v`) to match on both faces.

5. **Free-net fold angles are ambiguous for 48 of the 120 solids** (`PolyDatabase.js:375`, `LayoutManager.js:1712-1728`).
   - Dihedral angles are stored per face-type pair (for example "3-3"), and only the first one found is kept.
   - A script found 48 solids where a single pair has several different angles. For example J12 has 3-3 at 109.5° and 39.0°, and J10 has 52.4°, 21.4° and 70.5°.
   - Free-built nets that match those solids inherit the wrong angle on some hinges.
   - The README lists inherited angles as a limitation, but not that they can be wrong even for a correct match.
   - **Fix:** either store dihedrals per hinge from an actual embedding, or warn in the UI when the matched solid is ambiguous.

## Medium priority

- **Overlap check runs on every redraw** (`LayoutManager.js:1193-1207`).
  - It is O(n²) and allocates two shrunk polygons per pair, on every mouse-move. For 92-face solids that is over 4,000 pairs each time.
  - Shrink each polygon once per draw and add a bounding-box pre-check.
  - The overlap indicator also stays stale when the check is turned off or after Clear Canvas.
  - Overlapping free-built faces trigger the warning but are never highlighted.
- **Snap guides are drawn for every equal-length edge pair** (`LayoutManager.js:652`). The guide is pushed before the distance check, so dragging a large net draws a tangle of lines instead of a guide only when a seam is near.
- **Every mouse-move rebuilds the free-net structures** (`LayoutManager.js:453`, `1407-1456`): coordinates, connections, `baseEdges`, components and a new polyhedron object.
- **Colour pickers rebuild the whole 3D mesh on each `input` event** (`App.js:152-161`). Rebuild on `change`, or debounce.
- **Canvas is not HiDPI-aware** (`LayoutManager.js:47-52`). It ignores `devicePixelRatio`, so it looks blurry on Retina displays.
- **Downloads can fail** (`App.js:323`, `371`).
  - `revokeObjectURL` is called immediately after `click()` on an anchor that was never attached to the page. Firefox and Safari can cancel the download.
  - The OBJ export writes unwelded triangle fans with no normals.
  - The SVG export has a dark background with 20%-opacity fills and no physical scale, which is poor for printing.
- **Auto Fold speed depends on the display refresh rate** (`App.js:245`). It adds 0.5% per frame, so a 120 Hz display folds twice as fast. Use the frame timestamp instead.
- **The free-net 3D view is not centred** (`FoldingRenderer.js`, `LayoutManager.js:1519`). Vertices use raw canvas coordinates divided by 100, but the camera looks at the origin. A net placed far from the canvas origin can sit off-screen.

## Low priority and hygiene

- **CDN scripts and dependencies:**
  - None of the CDN scripts have integrity hashes.
  - `lucide@latest` is unpinned.
  - The Tailwind Play CDN is meant for development only.
  - The README says "no dependencies", but the app needs internet on first load.
- **The tests are not portable.**
  - They hardcode `/home/kimi/...puppeteer` and `file:///tmp/nfb/index.html`.
  - There is no `package.json`, no `.gitignore` and no LICENSE. The README credits an MIT dataset, so the license should be included.
- **The README links to a `screenshots/` directory that does not exist.**
- **The repo root has five planning documents:** `task.md`, `walkthrough.md`, `FIXES.md` and two copies of `implementation_plan`. Consider moving them into `docs/`.
- **The README calls all 120 solids "uniform".** Johnson solids are not uniform, so "convex regular-faced polyhedra" is the accurate term.
- **Minor code issues:**
  - `initializeLayout` recomputes `intrinsic2D` for every edge instead of once per face (`LayoutManager.js:170`).
  - Snaps do not check that the child sits on the opposite side of the seam.
  - The scissors id check is `startsWith('free-')` in one place and `startsWith('free')` in another.
  - Mouse events only, so there is no touch or pen support.

## Suggested order

Fix items 1 to 4 first. They are small and each has a clear fix. Then the overlap-check performance and HiDPI work. Item 5 needs a design decision, described in its fix note above.
