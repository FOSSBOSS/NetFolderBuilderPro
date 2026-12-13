/* Responsive workspace navigation. Load before App.js. */
(() => {
    'use strict';
    const editor = document.getElementById('workspace-container');
    const view3d = document.getElementById('canvas-3d');
    const canvas2d = document.getElementById('canvas-2d');
    const main = document.querySelector('main');
    const workspace = editor?.parentElement;
    const viewer = view3d?.parentElement;
    const sidebar = main?.querySelector(':scope > section');
    if (!main || !workspace || !viewer || !canvas2d || !sidebar ||
        viewer.parentElement !== workspace || sidebar === workspace) {
        console.warn('MobileNavigation: workspace layout not recognized');
        return;
    }
    if (document.getElementById('nfb-workspace-tabs')) return;

    const narrow = matchMedia('(max-width: 1023px)');
    const portrait = matchMedia('(max-width: 767px) and (orientation: portrait)');
    // Short landscape phones retain a sidebar, even below 768px.
    const root = document.documentElement;
    main.classList.add('nfb-main');
    sidebar.classList.add('nfb-sidebar');
    workspace.classList.add('nfb-workspace');
    editor.classList.add('nfb-pane');
    viewer.classList.add('nfb-pane');
    viewer.id ||= 'nfb-viewer-pane';
    editor.firstElementChild.classList.add('nfb-original-label');
    viewer.firstElementChild.classList.add('nfb-original-label');

    const css = document.createElement('style');
    css.textContent = `
        #nfb-workspace-tabs { display: none; }
        @media (max-width: 1023px) {
            .nfb-main { flex-direction: row !important; min-width: 0; }
            .nfb-sidebar { width: min(320px, 40vw) !important; min-width: 0; }
            .nfb-workspace { display: grid !important; grid-template-columns: minmax(0,1fr) !important;
                grid-template-rows: auto minmax(0,1fr) !important; min-width: 0; min-height: 0; }
            .nfb-workspace > .nfb-pane { grid-area: 2 / 1; min-width: 0; min-height: 0;
                width: 100%; height: 100%; overflow: hidden; }
            .nfb-workspace > .nfb-pane.nfb-inactive { visibility: hidden; pointer-events: none; }
            .nfb-original-label { display: none !important; }
            #nfb-workspace-tabs { display: flex; align-items: stretch; gap: 4px; padding: 5px 6px 0;
                background: #0f172a; border-bottom: 1px solid #334155; box-sizing: border-box;
                touch-action: pan-y; user-select: none; min-width: 0; z-index: 20; }
            #nfb-workspace-tabs > button { flex: 1 1 0; min-width: 0; min-height: 44px;
                display: flex; align-items: center; justify-content: center; gap: 5px;
                padding: 5px; border: 1px solid #334155; border-bottom: 0;
                border-radius: 9px 9px 0 0; background: #111827; font-size: 12px;
                font-weight: 700; cursor: pointer; line-height: 1.2; }
            #nfb-workspace-tabs > button:first-child { color: #a5b4fc; }
            #nfb-workspace-tabs > button:last-child { color: #d8b4fe; }
            #nfb-workspace-tabs > button[aria-selected=true] { background: #252547; border-color: #6366f1; }
            #nfb-workspace-tabs > button:focus-visible { outline: 2px solid #818cf8; outline-offset: -3px; }
            #nfb-workspace-tabs svg { width: 16px; height: 16px; flex-shrink: 0; }
            #nfb-workspace-tabs > button:active { transform: none; }
            #instructions-panel { max-width: calc(100% - 16px); }
        }
        @media (max-width: 767px) and (orientation: portrait) {
            html.nfb-mobile, html.nfb-mobile body { height: auto !important; width: 100% !important;
                min-height: 100%; overflow: visible !important; }
            html.nfb-mobile body { min-height: 100vh; min-height: 100dvh; }
            html.nfb-mobile .nfb-main { height: auto !important; flex: 1 0 auto !important;
                flex-direction: column !important; overflow: visible !important; }
            html.nfb-mobile .nfb-sidebar { width: 100% !important; height: auto !important;
                overflow: visible !important; flex: 0 0 auto !important; }
            html.nfb-mobile .nfb-workspace { flex: 0 0 auto !important; width: 100%;
                grid-template-rows: minmax(0,1fr) !important;
                height: max(360px, calc(100vh - 76px)) !important;
                height: max(360px, calc(100dvh - 76px)) !important; }
            html.nfb-mobile .nfb-workspace > .nfb-pane { grid-row: 1; }
            html.nfb-mobile #nfb-workspace-tabs { position: sticky; top: 0; flex: 0 0 auto; }
            /* The tab strip and exposed page below the canvas allow vertical scrolling
               without taking away OrbitControls' touch gestures. */
            html.nfb-mobile .nfb-main { padding-bottom: 24px; }
        }
    `;
    document.head.appendChild(css);

    const tabs = document.createElement('div');
    tabs.id = 'nfb-workspace-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Workspace views');
    const buttons = [editor, viewer].map((pane, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.id = `nfb-tab-${index}`;
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-controls', pane.id);
        // Reuse the existing title and icon rather than creating a different visual style.
        const label = pane.firstElementChild.firstElementChild;
        if (label) button.innerHTML = label.innerHTML;
        else button.textContent = index === 0 ? 'Universal 2D Editor' : '3D Folding Viewer';
        tabs.appendChild(button);
        return button;
    });
    let active = 1;
    let suppressClickUntil = 0;
    let touch = null;

    function render() {
        root.classList.toggle('nfb-mobile', portrait.matches);
        if (portrait.matches) {
            if (tabs.parentElement !== main) main.insertBefore(tabs, sidebar);
        } else if (tabs.parentElement !== workspace) {
            workspace.prepend(tabs);
        }
        [editor, viewer].forEach((pane, i) => {
            const hidden = narrow.matches && i !== active;
            pane.classList.toggle('nfb-inactive', hidden);
            pane.inert = hidden;
            if (narrow.matches) {
                pane.setAttribute('role', 'tabpanel');
                pane.setAttribute('aria-labelledby', buttons[i].id);
            } else {
                pane.removeAttribute('role');
                pane.removeAttribute('aria-labelledby');
            }
            buttons[i].setAttribute('aria-selected', String(i === active));
            buttons[i].tabIndex = i === active ? 0 : -1;
        });
    }
    function revealWorkspace() {
        if (!portrait.matches) return;
        const y = window.scrollY + workspace.getBoundingClientRect().top - tabs.offsetHeight;
        window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
    }
    function select(index, scroll = true) {
        if (!narrow.matches) return;
        active = index;
        render();
        if (scroll) revealWorkspace();
    }
    buttons.forEach((button, i) => button.addEventListener('click', () => {
        if (performance.now() >= suppressClickUntil) select(i);
    }));
    tabs.addEventListener('keydown', e => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
        e.preventDefault();
        select(e.key === 'Home' ? 0 : e.key === 'End' ? 1 : 1 - active);
        buttons[active].focus({ preventScroll: true });
    });
    // Only the title strip recognizes navigation swipes. The canvases keep
    // their original drag, orbit, and zoom handlers.
    tabs.addEventListener('touchstart', e => {
        touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    }, { passive: true });
    tabs.addEventListener('touchend', e => {
        if (!touch || !e.changedTouches.length) { touch = null; return; }
        const dx = e.changedTouches[0].clientX - touch.x;
        const dy = e.changedTouches[0].clientY - touch.y;
        touch = null;
        if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
            suppressClickUntil = performance.now() + 500;
            select(dx < 0 ? 1 : 0);
        }
    }, { passive: true });
    tabs.addEventListener('touchcancel', () => { touch = null; }, { passive: true });
    narrow.addEventListener('change', render);
    portrait.addEventListener('change', render);
    render(); // Before App.js initializes: both canvases have real dimensions.

    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => {
        const app = window.AppState;
        if (!app?.layoutManager || !app?.foldingRenderer) return;
        // Keep both canvases sized even when one is behind the other.
        // ResizeObserver also sees container changes not caused by window resize.
        let old = { w: canvas2d.width, h: canvas2d.height };
        let wasNarrow = narrow.matches;
        const observer = new ResizeObserver(() => {
            const rect = canvas2d.parentElement.getBoundingClientRect();
            const w = Math.floor(rect.width), h = Math.floor(rect.height);
            if (w > 0 && h > 0 && (w !== old.w || h !== old.h)) {
                if (narrow.matches || wasNarrow) {
                    // Preserve the world point at the center, including user pan/zoom.
                    app.layoutManager.pan.x += (w - old.w) / 2;
                    app.layoutManager.pan.y += (h - old.h) / 2;
                    app.layoutManager.resize();
                }
                old = { w, h };
            }
            const r = view3d.getBoundingClientRect();
            if ((narrow.matches || wasNarrow) && r.width > 0 && r.height > 0) {
                app.foldingRenderer.resize();
            }
            wasNarrow = narrow.matches;
        });
        observer.observe(canvas2d.parentElement);
        observer.observe(view3d);
        // Choosing a free-build shape should immediately make its editor accessible.
        document.getElementById('palette-buttons')?.addEventListener('click', e => {
            if (e.target.closest('.palette-btn')) select(0);
        }, true);
        // The existing instructions button remains functional from the 3D tab.
        const help = document.querySelector('header button[aria-controls="instructions-panel"]');
        help?.addEventListener('click', () => {
            if (help.getAttribute('aria-expanded') === 'true') select(0);
        });
    }));
})();
