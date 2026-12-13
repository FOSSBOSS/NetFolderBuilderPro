/* NetFolderBuilderPro: fully folded convex solid exporters.
 * Load after js/App.js. No extra dependencies beyond existing Three.js.
 */
(() => {
    'use strict';
    const sub = (a,b) => a.map((x,i) => x-b[i]);
    const dot = (a,b) => a.reduce((s,x,i) => s+x*b[i],0);
    const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
    const length = a => Math.hypot(...a);
    const bounds = pts => [0,1,2].map(i => [Math.min(...pts.map(p=>p[i])), Math.max(...pts.map(p=>p[i]))]);
    const fail = message => { throw new Error(message); };

    function collect(app) {
        const renderer = app.foldingRenderer;
        if (!app.polyhedron || !renderer?.pivotGroup) fail('Select or build a solid first.');
        const original = app.foldPercentage;
        const raw = [];
        try {
            app.updateFold(100);
            renderer.pivotGroup.updateMatrixWorld(true);
            // Face meshes only: exclude grid, wireframe and other helpers.
            for (const mesh of Object.values(renderer.faceMeshes)) {
                // Match each triangle to its original editor face (not its render material).
                const faceIdx = mesh.userData.faceIdx;
                const faceColor = app.polyhedron.faceColors?.[faceIdx] || app.renderParams.colorFace;
                const g = mesh.geometry, p = g.attributes.position;
                const vertices = Array.from({length:p.count}, (_,i) => {
                    const v = new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i));
                    v.applyMatrix4(mesh.matrixWorld);
                    return [v.x,v.y,v.z];
                });
                const idx = g.index;
                const n = idx ? idx.count : p.count;
                for (let i=0;i<n;i+=3) {
                    const tri = [0,1,2].map(j => vertices[idx ? idx.getX(i+j) : i+j]);
                    tri.color = faceColor;  // preserve through welding and scaling
                    raw.push(tri);
                }
            }
        } finally {
            app.updateFold(original);
            renderer.pivotGroup.updateMatrixWorld(true);
        }
        return raw;
    }

    function build(raw, size=50) {
        if (!Number.isFinite(size) || size<0.1 || size>10000) fail('Enter a size between 0.1 and 10000 mm.');
        if (!raw.length) fail('No faces to export.');
        const all = raw.flat();
        if (all.some(p => p.length!==3 || p.some(x=>!Number.isFinite(x)))) fail('Invalid vertex coordinates.');
        const b = bounds(all), span = Math.max(...b.map(([lo,hi])=>hi-lo));
        if (!(span>0)) fail('The mesh has zero size.');
        // Normalize first so welding tolerance does not depend on model size.
        const origin = b.map(([lo,hi])=>(lo+hi)/2);
        const eps = 1e-5;
        const points = [], counts = [];
        function weld(p) {
            const q = p.map((x,i)=>(x-origin[i])/span);
            const i = points.findIndex(v=>length(sub(v,q))<=eps);
            if (i<0) { points.push(q); counts.push(1); return points.length-1; }
            const n = ++counts[i];
            points[i] = points[i].map((x,j)=>x+(q[j]-x)/n);
            return i;
        }
        const faces = raw.map(tri=>tri.map(weld));
        if (points.length<4) fail('Not enough vertices for a solid.');
        const center = [0,1,2].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length);
        const edges = new Map(), unique = new Set();
        const neighbors = faces.map(()=>[]);
        let volume = 0;
        for (let i=0;i<faces.length;i++) {
            const f = faces[i];
            if (new Set(f).size!==3) fail('Degenerate triangle after welding.');
            const key = [...f].sort((a,b)=>a-b).join(',');
            if (unique.has(key)) fail('Duplicate or overlapping triangles.');
            unique.add(key);
            const [a,b,c] = f.map(j=>points[j]);
            let n = cross(sub(b,a),sub(c,a));
            const area = length(n);
            if (area<=eps*eps) fail('Degenerate triangle.');
            n=n.map(x=>x/area);
            const side=dot(n,sub(a,center));
            if (Math.abs(side)<=eps) fail('Flat or ambiguous solid.');
            // Convex solids: orient each triangle away from the interior.
            if (side<0) { [f[1],f[2]]=[f[2],f[1]]; n=n.map(x=>-x); }
            if (points.some(p=>dot(n,sub(p,a))>4*eps)) {
                fail('Folded mesh is non-convex or has intersecting/misaligned faces.');
            }
            const [u,v,w]=f.map(j=>sub(points[j],center));
            volume+=dot(u,cross(v,w))/6;
            for (let k=0;k<3;k++) {
                const x=f[k], y=f[(k+1)%3];
                const e=x<y?`${x},${y}`:`${y},${x}`;
                if (!edges.has(e)) edges.set(e,[]);
                edges.get(e).push({i,dir:x<y?1:-1});
            }
        }
        const bad=[...edges.values()].filter(e=>e.length!==2 || e[0].dir===e[1].dir);
        if (bad.length) fail(`Solid is not closed/manifold (${bad.length} invalid edges). Check missing faces and seams.`);
        for (const [a,b] of edges.values()) { neighbors[a.i].push(b.i); neighbors[b.i].push(a.i); }
        const seen=new Set([0]), queue=[0];
        while(queue.length) for(const j of neighbors[queue.pop()]) if(!seen.has(j)){seen.add(j);queue.push(j);}
        if (seen.size!==faces.length || points.length-edges.size+faces.length!==2 || volume<=eps**3) {
            fail('Expected one closed convex solid with positive volume.');
        }
        const bb=bounds(points), scale=size/Math.max(...bb.map(([lo,hi])=>hi-lo));
        const offset=[(bb[0][0]+bb[0][1])/2,(bb[1][0]+bb[1][1])/2,bb[2][0]];
        return {points:points.map(p=>p.map((x,i)=>(x-offset[i])*scale)),faces,
                colors:raw.map(tri=>tri.color || '#6366f1'),
                size, volume:volume*scale**3};
    }

    const fmt = x => Number(x.toFixed(8)).toString();
    function scad(model) {
        const pts = model.points.map(p=>`  [${p.map(fmt).join(', ')}]`).join(',\n');
        // These triangles have the outward winding used by STL. Their SCAD
        // winding is reversed in the per-triangle tetrahedron below.
        const faces = model.faces.map(([a,b,c])=>`  [${a}, ${b}, ${c}]`).join(',\n');
        const colors = model.faces.map((_,i)=>{
            const c = model.colors?.[i] || '#6366f1';
            if (!/^(#[0-9a-f]{3}([0-9a-f]{3})?|[a-z]+)$/i.test(c)) {
                fail(`Unsupported face color: ${c}`);
            }
            return `  "${c}"`;
        }).join(',\n');
        // For a validated convex solid, the mean of vertices is inside the body.
        const inside = [0,1,2].map(j=>model.points.reduce((v,p)=>v+p[j],0)/model.points.length);
        // Each triangle becomes a closed tetrahedral part with its own color.
        // Together they tile the original solid without altering the exterior.
        return `// NetFolderBuilderPro - fully folded, face-colored convex solid\n// Units: mm. Colors are visible in F5 Preview; F6/STL discard colors.\nsize_mm = ${fmt(model.size)};\nvertices = [\n${pts}\n];\ntriangles = [\n${faces}\n];\ntriangle_colors = [\n${colors}\n];\ninside = [${inside.map(fmt).join(', ')}];\n\nscale([1,1,1] * (size_mm / ${fmt(model.size)}))\nfor (i=[0:len(triangles)-1]) {\n  t = triangles[i];\n  color(triangle_colors[i])\n    polyhedron(\n      points=[vertices[t[0]], vertices[t[1]], vertices[t[2]], inside],\n      faces=[[0,2,1],[0,1,3],[1,2,3],[2,0,3]],\n      convexity=10\n    );\n}\n`;
    }
    function stl(model) {
        const lines=['solid NetFolderBuilderPro'];
        for (const f of model.faces) {
            const [a,b,c]=f.map(i=>model.points[i]);
            const n=cross(sub(b,a),sub(c,a)), l=length(n);
            lines.push(`  facet normal ${n.map(x=>fmt(x/l)).join(' ')}`, '    outer loop');
            for (const p of [a,b,c]) lines.push(`      vertex ${p.map(fmt).join(' ')}`);
            lines.push('    endloop','  endfacet');
        }
        lines.push('endsolid NetFolderBuilderPro','');
        return lines.join('\n');
    }
    function download(data,name) {
        const url=URL.createObjectURL(new Blob([data],{type:'text/plain'}));
        const a=document.createElement('a');
        a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    function install() {
        const obj=document.getElementById('btn-export-obj');
        if (!obj || document.getElementById('solid-export-size')) return;
        const panel=document.createElement('div');
        panel.className='flex flex-col gap-2 border-t border-slate-800 pt-3 mt-1';
        panel.innerHTML=`<label class="flex items-center justify-between gap-2 text-xs text-slate-400" for="solid-export-size">Longest dimension (mm)<input id="solid-export-size" type="number" min="0.1" max="10000" step="any" value="50" class="w-20 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-slate-100"></label><p class="text-[10px] text-slate-400">Solid exports always use 100% fold.</p><p id="solid-export-status" role="status" class="text-[11px] hidden"></p>`;
        const status=panel.querySelector('#solid-export-status');
        for (const [ext,label] of [['scad','Export OpenSCAD Solid'],['stl','Export STL Solid']]) {
            const btn=document.createElement('button');
            btn.type='button'; btn.id=`btn-export-${ext}`; btn.className=obj.className; btn.textContent=label;
            btn.addEventListener('click',()=>{
                status.classList.remove('hidden','text-emerald-400','text-rose-400');
                try {
                    const app=window.AppState;
                    const size=panel.querySelector('input').valueAsNumber;
                    const model=build(collect(app),size);
                    const name=(app.polyhedron.name||'solid').replace(/[^a-z0-9_-]+/gi,'_');
                    download(ext==='scad'?scad(model):stl(model),`${name}_${size}mm.${ext}`);
                    status.classList.add('text-emerald-400');
                    status.textContent=`Exported ${model.points.length} vertices, ${model.faces.length} triangles.`;
                } catch(e) {
                    status.classList.add('text-rose-400'); status.textContent=e.message;
                }
            });
            panel.insertBefore(btn,status);
        }
        obj.after(panel);
    }
    // Pure geometry helpers exposed for tests, without requiring a browser.
    const api={build,scad,stl,collect};
    if(typeof module!=='undefined' && module.exports) module.exports=api;
    if(typeof window!=='undefined') window.SolidExporters=api;
    if(typeof document!=='undefined') {
        if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',install);
        else install();
    }
})();
