"""Read-only GitHub Pages release check. Run python -B publishing/check.py [--static]."""
import argparse
import ast
import html
import os
from pathlib import Path
import re
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree as ET

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
BASE = "https://razahashmi.github.io"
MAIN = {"/", "/writing/", "/research/", "/about/", "/map/", "/work/"}
errors = set()


def check(condition, message):
    if not condition:
        errors.add(message)


def expected_content():
    # Parse the release manifest without running its generator.
    publishing = ROOT / "publishing"
    source = ast.parse((publishing / "build_essays.py").read_text(encoding="utf-8-sig"))
    posts = next(ast.literal_eval(n.value) for n in source.body if isinstance(n, ast.Assign)
                 and getattr(n.targets[0], "id", "") == "POSTS")
    public = {item if isinstance(item, str) else item[0] for item in posts.values()}
    routes = set()
    for name in public:
        text = (publishing / "posts" / name).read_text(encoding="utf-8-sig")
        match = re.search(r"(?m)^permalink:\s*(\S+)", text)
        if not match:
            raise SystemExit(f"Missing permalink in publishing/posts/{name}")
        routes.add(match[1].strip("\"'"))
    check(len(public) == len(routes) == len(posts), "Duplicate essay path or permalink")
    # Source-only material may exist alongside the release on a developer machine.
    private = os.environ.get("PRIVATE_RESEARCH_NAMES", "").split("|")
    for folder in ("_posts", "_drafts", "_prototype/drafts"):
        for path in (ROOT / folder).glob("*.md"):
            if path.name in public:
                continue
            text = path.read_text(encoding="utf-8-sig")
            title = re.search(r"(?m)^title:\s*(.+)", text)
            if title:
                private.append(title[1].strip("\"'"))
    return routes, [s.casefold() for s in private if s.strip()]


def static_checks():
    posts, private = expected_content()
    # Case-sensitive comparison catches mismatches even on Windows.
    paths = {"/" + p.relative_to(DOCS).as_posix(): p for p in DOCS.rglob("*") if p.is_file()}
    routes = {p.removesuffix("index.html"): f for p, f in paths.items() if p.endswith(".html")}
    pages = MAIN | posts | {p for p in routes if p.startswith(("/notes/", "/project/"))}
    targets, redirects, links = set(), {}, set()

    def local(base, value):
        url = urlsplit(urljoin(BASE + base, value.strip()))
        if url.hostname != urlsplit(BASE).hostname:
            return None
        target = unquote(url.path) or "/"
        links.add(target)
        check(target in routes or target in paths or target + "/" in routes or target + ".html" in paths,
              f"{base} links to missing {target[:150]}")
        return target

    for url, file in paths.items():
        check(not file.is_symlink(), f"Symlink in release: {url}")
        check(not re.search(r"/(?:_prototype|_drafts|drafts|\.git|publishing)(?:/|$)", url), f"Source path in release: {url}")
        if file.suffix.lower() not in {".html", ".css", ".xml", ".js", ".json", ".svg", ".txt", ".md"}:
            continue
        text = file.read_text(encoding="utf-8-sig")
        folded = html.unescape(text).casefold()
        check(not any(marker in folded for marker in private), f"Excluded research or draft text in {url}")
        check(not re.search(r"""["']draft["']\s*:\s*true\b""", text), f"Draft data in {url}")
        if file.suffix == ".css":
            for value in re.findall(r"""url\(\s*['"]?([^'")]+)""", text):
                if not value.startswith(("#", "data:")):
                    local(url, value)
        if file.suffix != ".html":
            continue
        page = url.removesuffix("index.html")
        doc = BeautifulSoup(text, "html.parser")
        refresh = doc.find("meta", attrs={"http-equiv":re.compile("^refresh$", re.I)})
        if refresh:
            dest = re.search(r"(?i)url\s*=\s*(.+)", refresh.get("content", ""))
            check(dest, f"Missing redirect destination: {page}")
            if dest:
                redirects[page] = local(page, dest[1].strip("\"'"))
        for tag in doc.select("[href], [src], [poster], [srcset]"):
            for key in ("href", "src", "poster"):
                value = tag.get(key)
                if value is not None and not value.startswith(("data:", "mailto:", "tel:")):
                    check(value.strip(), f"Blank {key} in {page}")
                    local(page, value)
            if tag.has_attr("srcset") and "data:" not in tag["srcset"]:
                for option in tag["srcset"].split(","):
                    if option.strip():
                        local(page, option.split()[0])
        if page.startswith("/posts/") and not refresh:
            check(page in posts, "Article outside release manifest")
        if page in pages and not refresh:
            canonical = doc.select_one('link[rel="canonical"]')
            check(canonical and canonical.get("href") == BASE + page, f"Wrong canonical: {page}")
            check(doc.title and doc.title.get_text(strip=True), f"Empty title: {page}")
            check(doc.select_one('meta[name="description"][content]'), f"Missing description: {page}")
            check(doc.main and doc.main.get_text(strip=True), f"No static content: {page}")
            check(not re.search(r"\b(?:undefined|NaN|Invalid Date)\b|\[object Object\]", doc.get_text()), f"Invalid interpolation: {page}")
            check(not doc.select_one(".rd-draft,.rd-drafts"), f"Visible draft: {page}")

    for page in redirects:
        seen, dest = set(), page
        while dest in redirects and dest not in seen:
            seen.add(dest)
            dest = redirects[dest]
        check(dest not in seen, f"Redirect loop: {page}")
    for page in (MAIN | posts):
        check(page in routes and page not in redirects, f"Missing public document: {page}")
    for prefix in ("/project/", "/notes/"):
        check(any(p.startswith(prefix) and p not in redirects for p in pages), f"No documents under {prefix}")

    for name in ("sitemap.xml", "feed.xml"):
        try:
            tree = ET.parse(DOCS / name).getroot()
        except (ET.ParseError, OSError) as exc:
            errors.add(f"{name}: {exc}")
            continue
        for e in tree.iter():
            e.tag = e.tag.split("}")[-1]  # Atom and sitemap namespaces
        if name == "sitemap.xml":
            urls = [e.text for e in tree.findall("./url/loc")]
        else:
            items = tree.findall("./channel/item") + tree.findall("./entry")
            urls = []
            for item in items:
                check(item.findtext("title"), "Untitled feed item")
                urls.append(next((x.get("href") or x.text for x in item.findall("link")
                                  if x.get("rel","alternate") == "alternate"), None))
        check(urls, f"No entries: {name}")
        targets.clear()
        for value in urls:
            if not value or not value.startswith(BASE + "/"):
                errors.add(f"{name}: missing or off-site entry URL")
                continue
            dest = local("/" + name, value)
            check(dest not in targets, f"{name}: duplicate {dest}")
            check(dest not in redirects, f"{name}: redirects to another page: {dest}")
            targets.add(dest)
        if name == "sitemap.xml":
            for page in pages - targets - redirects.keys():
                check(False, f"Missing sitemap entry: {page}")
        else:
            check(targets & posts, "Feed contains no public essays")
        print(f"{name}: {len(targets)} URLs")
    print(f"Static: {len(routes)} HTML documents, {len(redirects)} redirects, {len(links)} local targets")
    return pages - redirects.keys()


class LocalFiles(SimpleHTTPRequestHandler):
    def send_head(self):
        # SimpleHTTPRequestHandler ignores byte ranges. Support the open-ended
        # requests Chromium uses to seek in the walkthrough on GitHub Pages.
        start = re.fullmatch(r"bytes=(\d+)-", self.headers.get("Range", ""))
        path = Path(self.translate_path(self.path))
        if not start or path.suffix != ".mp4" or not path.is_file():
            return super().send_head()
        offset = int(start[1])
        length = path.stat().st_size
        if offset >= length:
            self.send_error(416)
            return None
        self.send_response(206)
        self.send_header("Content-Type", "video/mp4")
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {offset}-{length-1}/{length}")
        self.send_header("Content-Length", str(length-offset))
        self.end_headers()
        stream = path.open("rb")
        stream.seek(offset)
        return stream

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except ConnectionError:
            # Navigation can cancel a pending image transfer.
            pass

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DOCS), **kwargs)

    def log_message(self, *args):
        pass

    def list_directory(self, path):
        self.send_error(404)


def smoke(pages, required):
    try:
        from playwright.sync_api import sync_playwright, Error
    except ImportError:
        check(not required, "Playwright unavailable")
        print("Browser skipped: Playwright unavailable")
        return
    with sync_playwright() as playwright:
        browser = None
        for channel in (None, "chrome", "msedge"):
            try:
                browser = playwright.chromium.launch(headless=True, channel=channel, args=["--disable-background-networking"])
                break
            except Error:
                continue
        if browser is None:
            check(not required, "No local Chromium browser could launch")
            print("Browser skipped: could not launch local Chromium")
            return
        with ThreadingHTTPServer(("127.0.0.1", 0), LocalFiles) as server:
            base = f"http://127.0.0.1:{server.server_port}"
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                for width, height in ((1280, 900), (375, 812)):
                    context = browser.new_context(viewport={"width":width, "height":height},
                                                  reduced_motion="reduce", service_workers="block")
                    context.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
                    page = context.new_page()
                    page.set_default_timeout(3500)
                    page.on("pageerror", lambda e: errors.add(f"{width} {page.url}: {str(e)[:160]}"))
                    page.on("response", lambda r: check(r.status < 400, f"Local HTTP {r.status}: {r.url}"))
                    for route in sorted(pages):
                        try:
                            page.goto(base + route, wait_until="load")
                            page.locator("main").wait_for()
                            page.evaluate("document.fonts.ready.then(() => true)")
                            check(page.evaluate("document.documentElement.scrollWidth <= innerWidth + 2"),
                                  f"Horizontal overflow at {width}: {route}")
                            if route in {"/", "/map/"}:
                                buttons = page.locator(".map-stage button.mark.project")
                                check(buttons.count() == 7 if route == "/" else buttons.count() >= 7, f"Missing map projects: {route}")
                                buttons.first.click()
                                page.locator(".story-slot .open-study").wait_for()
                                page.locator(".story-slot [data-home]").click()
                            if route == "/":
                                page.locator('[data-experiment="employee"]').click()
                                page.locator('button[data-choice="gate"][value="1"]').click()
                                page.get_by_text("9 / 9", exact=True).first.wait_for()
                            if route == "/research/":
                                page.locator('a[href$="/objectrecognitionBackgroundICLR.pdf"]').wait_for()
                                page.locator('button[data-layer="context"]').click()
                                page.locator('button[data-layer="context"][aria-pressed="true"]').wait_for()
                            if route == "/project/shape/":
                                check(page.locator(".career li").count() == 4, "Missing SHAPE roles")
                                page.locator(".career li:last-child").get_by_text("Jul 2023 – Aug 2025").wait_for()
                            if route in {"/project/adaptive/", "/project/harness/", "/project/employee/"}:
                                if route != "/project/employee/":
                                    page.locator(".finding h2").wait_for()
                                page.locator('a[href="#contribute"]').click()
                                page.locator('#contribute a[href^="mailto:"]').wait_for()
                            if route == "/project/archeode/":
                                page.locator('a[href="#walkthrough"]').click()
                                page.wait_for_function("() => document.querySelector('video').readyState >= 2")
                                page.locator('button[data-seek="30"]').click()
                                page.wait_for_function("""() => {
                                    const v = document.querySelector('video');
                                    return v.currentTime >= 30 && !v.paused && !v.seeking && v.readyState >= 2;
                                }""")
                                page.locator("#checkout-story summary").click()
                                page.locator("#checkout-story p").first.wait_for()
                            if route == "/notes/five-minutes/":
                                page.locator('button[data-choice="cutoff"][value="1"]').click()
                                page.locator('button[data-choice="cutoff"][aria-pressed="true"][value="1"]').wait_for()
                            if route == "/posts/2026/09/harness-ultra/":
                                chart = page.locator('[data-rd-figure="policies"]')
                                for i, expected in enumerate([
                                    ["57 / 72", "22 / 72", "28 / 72", "32 / 72", "34 / 72", "38 / 72", "38 / 72", "46 / 72"],
                                    ["34 / 36", "11 / 36", "14 / 36", "16 / 36", "18 / 36", "20 / 36", "20 / 36", "25 / 36"],
                                    ["0 / 72"] * 8,
                                ]):
                                    chart.locator(f'[data-rd-choice="{i}"]').click()
                                    check(chart.locator(".policy-rows b").all_text_contents() == expected,
                                          f"Unexpected policy totals for metric {i}")
                                page.locator('[data-rd-figure="harness"] [data-rd-choice="1"]').click()
                                page.locator('.rd-chain[data-phase="1"]').wait_for()
                                page.locator('.check[data-check="harness"] > summary').click()
                                page.locator('.check [data-run="1"]').click()
                                page.get_by_text("6 of 16 completed safely", exact=True).wait_for()
                            if route == "/posts/2026/11/adaptive-censor/":
                                page.locator(".rd-figure .exhibit").wait_for()
                                page.get_by_text("17.557 s", exact=True).wait_for()
                                page.get_by_text("off in the public preview", exact=True).wait_for()
                            if route == "/writing/":
                                lead = page.locator(".rd-lead")
                                original = lead.get_attribute("href")
                                page.locator('button[data-step="1"]').click()
                                current = lead.get_attribute("href")
                                check(current != original, "Featured experiment did not advance")
                                check(page.locator(f'.rd-row a[href="{current}"]').count() == 0,
                                      "Featured experiment repeated in the reading list")
                                page.locator(f'.rd-row a[href="{original}"]').wait_for()
                                page.locator('button[data-step="-1"]').click()
                                check(lead.get_attribute("href") == original, "Previous experiment did not return")
                                page.locator('input[type="search"]').fill("zzzznotfound")
                                check(lead.is_hidden(), "Featured experiment still shown during a search")
                                page.locator(".rd-empty").wait_for()
                        except Error as exc:
                            errors.add(f"{width} {route}: {str(exc)[:250]}")
                    context.close()
                    print(f"Browser: {len(pages)} pages at {width} x {height}")
            finally:
                browser.close()
                server.shutdown()
                thread.join()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--static", action="store_true", help="Skip browser tests")
    group.add_argument("--require-browser", action="store_true", help="Fail if Playwright or Chromium is unavailable")
    args = parser.parse_args()
    if not (DOCS / "index.html").is_file():
        parser.error("Generate docs/index.html before checking this release.")
    pages = static_checks()
    if not args.static:
        smoke(pages, args.require_browser)
    if errors:
        for message in sorted(errors):
            print("FAIL:", message)
        raise SystemExit(1)
    print("Release checks passed.")
