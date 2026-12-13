"""Print the public CV from its HTML source. Run from any folder with Python and Playwright."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright, Error


HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "docs" / "files" / "RESUME_Raza_Hashmi.pdf"


def build(target):
    with sync_playwright() as playwright:
        for channel in (None, "chrome", "msedge"):
            try:
                browser = playwright.chromium.launch(channel=channel, headless=True)
                break
            except Error:
                continue
        else:
            raise RuntimeError("Install a Chromium browser for Playwright")
        page = browser.new_page()
        page.emulate_media(media="print")
        page.goto((HERE / "cv.html").as_uri())
        page.evaluate("document.fonts.ready.then(() => true)")
        if not page.evaluate("""() => document.querySelector('.mark').naturalWidth > 0 &&
                [...document.fonts].every(f=>f.status !== 'error')"""):
            raise RuntimeError("Missing local fonts or monogram")
        space = page.evaluate("297 - document.querySelector('main').getBoundingClientRect().height * 25.4 / 96")
        print(f"Bottom margin: {space:.1f} mm")
        if space < 8:
            raise ValueError("Shorten the copy before publishing the one-page CV")
        data = page.pdf(prefer_css_page_size=True, print_background=True, tagged=True, outline=True)
        browser.close()
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT)
    build(parser.parse_args().output)
