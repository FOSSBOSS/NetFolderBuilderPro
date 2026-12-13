
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread

# pip install playwright
# playwright install chromium

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "SVGs"

MONOCHROME = True
FOLD_STYLE = "dash"  # "dash" or "dot"
OVERWRITE = False

OUTPUT.mkdir(exist_ok=True)

# Serve the local repository.
handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
server = ThreadingHTTPServer(("127.0.0.1", 0), handler)

Thread(target=server.serve_forever, daemon=True).start()

url = f"http://127.0.0.1:{server.server_port}/"

try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(accept_downloads=True)

        page.goto(url)
        page.wait_for_function(
            "typeof window.AppState?.loadSolid === 'function'"
        )

        # Configure SVG output.
        page.evaluate(
            """([mono, style]) => {
                document.getElementById(
                    'chk-svg-monochrome'
                ).checked = mono;

                document.getElementById(
                    'svg-fold-style'
                ).value = style;

                window.AppState.isPlaying = false;
            }""",
            [MONOCHROME, FOLD_STYLE]
        )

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
        failed = 0

        for i, solid in enumerate(solids, 1):
            name = solid["name"]
            filename = f"{name}_net_pattern.svg"
            destination = OUTPUT / filename

            if destination.exists() and not OVERWRITE:
                print(f"[{i}/{total}] SKIP: {name}")
                skipped += 1
                continue

            try:
                page.evaluate(
                    "(key) => window.AppState.loadSolid(key)",
                    solid["key"]
                )

                with page.expect_download(timeout=15000) as event:
                    page.evaluate(
                        "() => window.AppState.triggerSvgExport()"
                    )

                event.value.save_as(destination)

                print(f"[{i}/{total}] OK: {name}")
                exported += 1

            except Exception as exc:
                print(f"[{i}/{total}] FAIL: {name}: {exc}")
                failed += 1

        browser.close()

        print("\nExport complete")
        print(f"Exported: {exported}")
        print(f"Skipped:  {skipped}")
        print(f"Failed:   {failed}")
        print(f"Location: {OUTPUT}")

finally:
    server.shutdown()
    server.server_close()

