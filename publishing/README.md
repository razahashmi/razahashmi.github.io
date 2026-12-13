# Publishing Raza Hashmi's website

GitHub Pages serves the static site in `master:/docs`. The older Jekyll files in the repository root and the local design previews are separate from the release.

## Edit

- Edit the shared HTML in `publishing/layout.html` and the page metadata and redirects in `publishing/build.cjs`.
- The site uses the CSS, illustrations and browser scripts in `docs/assets/` directly. Edit the introduction in `home.js`, project descriptions in `work.js` and `stories.js`, and notes and case headlines in `notebook.js`.
- Keep only public writing in `publishing/posts/`. To add an article, register its filename and excerpt opening in `publishing/build_essays.py`, then add its ID to a section in `docs/assets/reader.js`. Preserve existing permalinks. Experiment entries also need a calculation in `replications.js`.
- The generated HTML pages, `docs/assets/essays.js`, RSS feed and sitemap are overwritten on build. Standalone reports in `docs/files/` are maintained separately. When retiring a page, remove its generated document or replace it with a redirect.
- For CV changes, edit `publishing/cv.html` and run `python -B publishing/build_cv.py` before building the site. Check the one-page PDF in `docs/files/`. The site build updates the CV links with a digest of the PDF to refresh cached downloads.

## Build and check

Use Node.js 22+, Python 3.10+ with markdown-it-py, PyYAML, beautifulsoup4, Playwright and a Chromium browser. From the repository root run

```powershell
node publishing/build.cjs
python -B publishing/check.py --require-browser
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Preview at [localhost](http://127.0.0.1:8000/). Review the changes in `docs/` and `publishing/` together before committing. Everything in the public repository is readable, including sources outside the Pages directory.
