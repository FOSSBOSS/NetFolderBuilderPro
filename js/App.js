// js/App.js

class AppState {
    constructor() {
        this.currentKey = null;
        this.polyhedron = null;
        this.foldPercentage = 100.0;
        this.isPlaying = false;
        this.animationDirection = 1; 

        this.renderParams = {
            wireframe3D: true,
            jointVertices: true,
            faceLabels: true,
            activeSAT: true,
            colorFace: '#6366f1',
            colorSnap: '#ec4899'
        };

        this.initDOMReferences();
        this.populatePolyLibrary();
        
        // Initialize managers
        this.layoutManager = new LayoutManager('canvas-2d', this);
        this.foldingRenderer = new FoldingRenderer('canvas-3d', this);

        this.bindGlobalListeners();
        // Canvas starts empty — user picks a solid or builds from palette
        this.updateFold(100.0);
        this.layoutManager.draw();
        this.startApplicationLoop();
    }

    initDOMReferences() {
        this.shapeSelector = document.getElementById('shape-selector');
        this.foldSlider = document.getElementById('fold-slider');
        this.foldPctLabel = document.getElementById('fold-pct');
        this.btnPlay = document.getElementById('btn-play');
        this.btnReset = document.getElementById('btn-reset');

        this.statName = document.getElementById('stat-name');
        this.statSubset = document.getElementById('stat-subset');
        this.statV = document.getElementById('stat-v');
        this.statE = document.getElementById('stat-e');
        this.statF = document.getElementById('stat-f');
        this.overlapIndicator = document.getElementById('overlap-indicator');

        this.chkWireframe = document.getElementById('chk-wireframe');
        this.chkVertices = document.getElementById('chk-vertices');
        this.chkLabels = document.getElementById('chk-labels');
        this.chkCollision = document.getElementById('chk-collision');
        this.colorFace = document.getElementById('color-face');
        this.colorSnap = document.getElementById('color-snap');

        this.btnExportSvg = document.getElementById('btn-export-svg');
        this.btnExportObj = document.getElementById('btn-export-obj');
        this.btnRandomColor = document.getElementById('btn-random-color');
    }

    populatePolyLibrary() {
        this.shapeSelector.innerHTML = '';

        // Blank default option
        const defaultOpt = document.createElement('option');
        defaultOpt.value = '';
        defaultOpt.textContent = '— Select a solid —';
        defaultOpt.disabled = true;
        defaultOpt.selected = true;
        this.shapeSelector.appendChild(defaultOpt);

        if (PolyCategories && Array.isArray(PolyCategories)) {
            PolyCategories.forEach(cat => {
                const optGroup = document.createElement('optgroup');
                optGroup.label = cat.label;
                cat.solids.forEach(solid => {
                    if (PolyRegistry[solid.key]) {
                        const opt = document.createElement('option');
                        opt.value = solid.key;
                        opt.textContent = solid.display || PolyRegistry[solid.key].name || solid.key;
                        if (solid.key === this.currentKey) {
                            opt.selected = true;
                        }
                        optGroup.appendChild(opt);
                    }
                });
                if (optGroup.children.length > 0) {
                    this.shapeSelector.appendChild(optGroup);
                }
            });
        }

        // Fallback catch-all if for some reason selector is empty
        if (this.shapeSelector.children.length === 0) {
            const fallbackGroup = document.createElement('optgroup');
            fallbackGroup.label = "All Polyhedra";
            Object.keys(PolyRegistry).forEach(key => {
                if (PolyRegistry[key].name) {
                    const opt = document.createElement('option');
                    opt.value = key;
                    opt.textContent = PolyRegistry[key].name;
                    if (key === this.currentKey) {
                        opt.selected = true;
                    }
                    fallbackGroup.appendChild(opt);
                }
            });
            this.shapeSelector.appendChild(fallbackGroup);
        }
    }

    bindGlobalListeners() {
        this.shapeSelector.addEventListener('change', (e) => this.loadSolid(e.target.value));

        this.foldSlider.addEventListener('input', (e) => {
            this.isPlaying = false;
            this.btnPlay.innerHTML = `<i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i> Auto Fold`;
            if (window.lucide) window.lucide.createIcons();
            this.updateFold(parseFloat(e.target.value));
        });

        this.btnPlay.addEventListener('click', () => {
            this.isPlaying = !this.isPlaying;
            this.btnPlay.className = this.isPlaying 
                ? "flex-1 py-2.5 bg-amber-600 hover:bg-amber-500 transition-colors text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-lg"
                : "flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 transition-colors text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-lg";
            this.btnPlay.innerHTML = this.isPlaying 
                ? `<i data-lucide="pause" class="w-3.5 h-3.5 fill-current"></i> Pause`
                : `<i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i> Auto Fold`;
            if (window.lucide) window.lucide.createIcons();
        });

        this.btnReset.addEventListener('click', () => {
            this.isPlaying = false;
            this.animationDirection = 1;
            this.btnPlay.innerHTML = `<i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i> Auto Fold`;
            if (window.lucide) window.lucide.createIcons();
            this.updateFold(0.0);
        });

        const bindCheckbox = (el, key) => {
            el.addEventListener('change', (e) => {
                this.renderParams[key] = e.target.checked;
                this.layoutManager.draw();
                this.update3DViewer();
            });
        };
        bindCheckbox(this.chkWireframe, 'wireframe3D');
        bindCheckbox(this.chkVertices, 'jointVertices');
        bindCheckbox(this.chkLabels, 'faceLabels');
        bindCheckbox(this.chkCollision, 'activeSAT');

        this.colorFace.addEventListener('input', (e) => {
            this.applySolidFaceColor(e.target.value);
        });
        document.getElementById('btn-solid-color').addEventListener('click', () => {
            this.applySolidFaceColor(this.colorFace.value);
        });
        this.colorSnap.addEventListener('input', (e) => {
            this.renderParams.colorSnap = e.target.value;
            this.layoutManager.draw();
            this.update3DViewer();
        });

        this.btnExportSvg.addEventListener('click', () => this.triggerSvgExport());
        this.btnExportObj.addEventListener('click', () => this.triggerObjExport());

        this.btnRandomColor.addEventListener('click', () => {
            this.layoutManager.applyRandomProperColoring();
        });
    }

    loadSolid(key) {
        if (!PolyRegistry[key]) return;
        this.currentKey = key;

        // Switching to library mode — wipe any free-build state so stale
        // polygons can't render over the net or clobber the solid on the
        // next mouse-move via _syncFreeToLibrary (mode-mixing bug).
        this.layoutManager.clearFreeBuild();

        const rawData = PolyRegistry[key];
        this.polyhedron = {
            name: rawData.name,
            vertices: JSON.parse(JSON.stringify(rawData.vertices)),
            faces: JSON.parse(JSON.stringify(rawData.faces))
        };

        GeometryEngine.validateAndCorrectWindings(this.polyhedron.vertices, this.polyhedron.faces);

        const edgeTracker = new Set();
        this.polyhedron.faces.forEach(face => {
            for (let i = 0; i < face.length; i++) {
                const p1 = face[i];
                const p2 = face[(i + 1) % face.length];
                edgeTracker.add(Math.min(p1, p2) + "_" + Math.max(p1, p2));
            }
        });

        this.statName.textContent = this.polyhedron.name;
        this.statSubset.classList.add('hidden');
        this.statV.textContent = this.polyhedron.vertices.length;
        this.statE.textContent = edgeTracker.size;
        this.statF.textContent = this.polyhedron.faces.length;

        // Loading a complete library member — clear any incomplete-fold annotation
        this.layoutManager._matchedSolidName = null;
        this.layoutManager._matchedSolidTotal = null;
        this.layoutManager._matchedSolidNet = null;
        this.layoutManager._updateIncompleteBanner();

        this.layoutManager.initializeLayout(this.polyhedron);
        this.update3DViewer();
        this.updateFold(100.0);
    }

    updateFold(val) {
        this.foldPercentage = Math.min(Math.max(val, 0.0), 100.0);
        this.foldSlider.value = this.foldPercentage.toFixed(1);
        this.foldPctLabel.textContent = `${this.foldPercentage.toFixed(1)}%`;
        
        if (this.foldingRenderer) {
            this.foldingRenderer.updateFoldingState();
        }
    }

    update3DViewer() {
        if (this.foldingRenderer) {
            this.layoutManager._syncToFolding();
            this.foldingRenderer.rebuildFoldingMesh();
        }
    }

    setOverlapState(isOverlapping) {
        if (isOverlapping) {
            this.overlapIndicator.className = "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 shadow-sm transition-all duration-300";
            this.overlapIndicator.innerHTML = `<span class="w-2 h-2 rounded-full bg-rose-400 animate-pulse"></span><span class="tracking-wider uppercase">OVERLAP WARNING</span>`;
        } else {
            this.overlapIndicator.className = "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm transition-all duration-300";
            this.overlapIndicator.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400"></span><span class="tracking-wider uppercase">NET VALID</span>`;
        }
    }

    startApplicationLoop() {
        const tick = () => {
            if (this.isPlaying) {
                let currentFold = this.foldPercentage + (0.5 * this.animationDirection);
                if (currentFold >= 100.0) {
                    currentFold = 100.0;
                    this.animationDirection = -1;
                } else if (currentFold <= 0.0) {
                    currentFold = 0.0;
                    this.animationDirection = 1;
                }
                this.updateFold(currentFold);
            }
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    applySolidFaceColor(color) {
        this.renderParams.colorFace = color;
        if (this.polyhedron) delete this.polyhedron.faceColors;
        const layout = this.layoutManager;
        if (layout.freePolygons.length) {
            layout.freePolygons.forEach(p => p.setColor(color));
            layout._freeNetDirty = true;
        }
        this.update3DViewer();
        layout.draw();
    }

    triggerSvgExport() {
        const poly = this.polyhedron;
        const layout = this.layoutManager;
        const coords = layout.faceCoords2D;
        if (!poly || !coords || !coords.length) return;
        const all = coords.flatMap(face => face || []);
        if (!all.length || all.some(p => !Number.isFinite(p.x) || !Number.isFinite(p.y))) return;
        const minX = Math.min(...all.map(p => p.x));
        const minY = Math.min(...all.map(p => p.y));
        const maxX = Math.max(...all.map(p => p.x));
        const maxY = Math.max(...all.map(p => p.y));
        const padding = 30;
        const w = maxX - minX + 2 * padding;
        const h = maxY - minY + 2 * padding;
        const mono = document.getElementById('chk-svg-monochrome').checked;
        const dotted = document.getElementById('svg-fold-style').value === 'dot';
        const seam = mono ? '#000000' : this.renderParams.colorSnap;
        const dash = dotted ? '0.5 4' : '5 4';
        const cap = dotted ? 'round' : 'butt';
        const x = p => (p.x - minX + padding).toFixed(2);
        const y = p => (p.y - minY + padding).toFixed(2);
        const line = (a,b) => `<line x1="${x(a)}" y1="${y(a)}" x2="${x(b)}" y2="${y(b)}"/>`;
        const escapeAttr = s => String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        const hinges = new Set();
        const foldLines = [];
        // Mark both face-local edges of each active hinge. Emit it only once.
        for (const c of layout.connections) {
            const a = coords[c.parent], b = coords[c.child];
            const i = c.parentEdgeIdx, j = c.childEdgeIdx;
            if (!a || !b || !Number.isInteger(i) || !Number.isInteger(j) ||
                i < 0 || j < 0 || i >= a.length || j >= b.length) continue;
            const ka = `${c.parent}:${i}`, kb = `${c.child}:${j}`;
            if (hinges.has(ka) || hinges.has(kb)) continue;
            hinges.add(ka); hinges.add(kb);
            foldLines.push(line(a[i], a[(i + 1) % a.length]));
        }
        const fills = [], cuts = [];
        coords.forEach((face, fi) => {
            if (!face || face.length < 3) return;
            if (!mono) {
                const color = (poly.faceColors && poly.faceColors[fi]) || this.renderParams.colorFace;
                const pts = face.map(p => `${x(p)},${y(p)}`).join(' ');
                fills.push(`<polygon points="${pts}" fill="${escapeAttr(color)}" fill-opacity="0.2" stroke="none"/>`);
            }
            face.forEach((p, i) => {
                if (!hinges.has(`${fi}:${i}`)) cuts.push(line(p, face[(i+1) % face.length]));
            });
        });
        // No background rectangle. Cut and fold strokes are independent.
        const svg = [
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`,
            '<g id="faces">', ...fills, '</g>',
            '<g id="cut-lines" fill="none" stroke="#000000" stroke-width="1.5" stroke-linecap="round">', ...cuts, '</g>',
            `<g id="fold-lines" fill="none" stroke="${escapeAttr(seam)}" stroke-width="1.5" stroke-dasharray="${dash}" stroke-linecap="${cap}">`,
            ...foldLines, '</g>', '</svg>'
        ].join('\n');
        const blob = new Blob([svg], {type:'image/svg+xml'});
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${poly.name}_net_pattern.svg`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    triggerObjExport() {
        if (!this.foldingRenderer || !this.foldingRenderer.pivotGroup) return;

        let obj = `# Wavefront OBJ\n# Shape: ${this.polyhedron.name}\n# Fold: ${this.foldPercentage}%\n\n`;
        const verticesWorld = [];
        const facesData = [];

        this.foldingRenderer.pivotGroup.traverse(child => {
            if (child.isMesh) {
                const geom = child.geometry;
                const pos = geom.attributes.position;
                child.updateMatrixWorld(true);

                const localOffset = verticesWorld.length + 1;
                for (let i = 0; i < pos.count; i++) {
                    const localV = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
                    localV.applyMatrix4(child.matrixWorld);
                    verticesWorld.push(localV);
                    obj += `v ${localV.x.toFixed(6)} ${localV.y.toFixed(6)} ${localV.z.toFixed(6)}\n`;
                }

                const index = geom.index;
                if (index) {
                    for (let i = 0; i < index.count; i += 3) {
                        const i1 = index.array[i] + localOffset;
                        const i2 = index.array[i + 1] + localOffset;
                        const i3 = index.array[i + 2] + localOffset;
                        facesData.push(`f ${i1} ${i2} ${i3}`);
                    }
                } else {
                    for (let i = 0; i < pos.count; i += 3) {
                        facesData.push(`f ${i + localOffset} ${i + 1 + localOffset} ${i + 2 + localOffset}`);
                    }
                }
            }
        });

        obj += "\n" + facesData.join("\n") + "\n";

        const blob = new Blob([obj], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${this.polyhedron.name}_folded_mesh.obj`;
        link.click();
        URL.revokeObjectURL(url);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.AppState = new AppState();
});
