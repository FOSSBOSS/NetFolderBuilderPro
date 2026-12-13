
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread

# pip install playwright
# playwright install chromium

ROOT = Path(__file__).resolve().parent

if not (ROOT / "index.html").exists():
    ROOT = ROOT.parent

OUTPUT = ROOT / "STLs"

SIZE_MM = 50
OVERWRITE = False

OUTPUT.mkdir(exist_ok=True)

handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
server = ThreadingHTTPServer(("127.0.0.1", 0), handler)

Thread(target=server.serve_forever, daemon=True).start()

url = f"http://127.0.0.1:{server.server_port}/"

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        page.goto(url)

        page.wait_for_function("""
            typeof window.AppState?.loadSolid === 'function' &&
            typeof window.SolidExporters?.stl === 'function'
        """)

        solids = page.evaluate("""() =>
            Object.entries(PolyRegistry)
                .filter(([key, solid]) =>
                    solid.name && solid.vertices && solid.faces
                )
                .map(([key, solid]) => ({
                    key: key,
                    name: solid.name
                }))
        """)

        total = len(solids)
        exported = 0
        skipped = 0
        failures = []

        for i, solid in enumerate(solids, 1):
            name = solid["name"]
            filename = f"{name}_{SIZE_MM}mm.stl"
            destination = OUTPUT / filename

            if destination.exists() and not OVERWRITE:
                print(f"[{i}/{total}] SKIP: {name}")
                skipped += 1
                continue

            try:
                result = page.evaluate("""
                    ([key, size]) => {
                        const app = window.AppState;
                        const exporter = window.SolidExporters;

                        app.isPlaying = false;
                        app.loadSolid(key);
                        app.updateFold(100);

                        const raw = exporter.collect(app);
                        const model = exporter.build(raw, size);

                        return {
                            stl: exporter.stl(model),
                            vertices: model.points.length,
                            triangles: model.faces.length,
                            volume: model.volume
                        };
                    }
                """, [solid["key"], SIZE_MM])

                destination.write_text(
                    result["stl"], encoding="utf-8"
                )

                print(
                    f"[{i}/{total}] OK: {name} | "
                    f"{result['triangles']} triangles | "
                    f"{result['volume']:.1f} mm³"
                )

                exported += 1

            except Exception as exc:
                print(f"[{i}/{total}] FAIL: {name}: {exc}")
                failures.append(name)

        browser.close()

        print("\nExport complete")
        print(f"Exported: {exported}")
        print(f"Skipped:  {skipped}")
        print(f"Failed:   {len(failures)}")
        print(f"Location: {OUTPUT}")

        if failures:
            print("\nFailed solids:")
            for name in failures:
                print(f"  - {name}")

finally:
    server.shutdown()
    server.server_close()

