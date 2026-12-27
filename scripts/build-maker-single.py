#!/usr/bin/env python3
"""Build the all-in-one Page Maker (single self-contained HTML).

The regular Maker lives in cloudflare-pages/ as maker.html + assets/
(style.css, app.js, maker.js). This script bundles those three asset
files INTO the HTML so the result is a single self-contained file --
one HTML inside one folder that can be opened straight from disk or
dropped onto any static host (Netlify Drop, a GitHub Pages repo,
Cloudflare Pages Direct Upload, ...). No build step and no external
files are needed by the output: CSS and JS are inlined verbatim.

The identical bundle is written to three locations so GitHub Pages
finds index.html at the site root in EVERY publishing mode:

  * maker-single-file/index.html -- the folder you can open/drop anywhere
  * index.html (repo root)       -- Pages "Deploy from a branch" -> / (root)
  * docs/index.html              -- Pages "Deploy from a branch" -> /docs

(The GitHub Actions workflow additionally assembles _site with the
maker at root + generated pages under /generated/. CI fails if the
three committed copies drift apart.)

Regenerate after changing cloudflare-pages/maker.html or assets/*:

    python3 scripts/build-maker-single.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "cloudflare-pages"
OUTS = [
    ROOT / "maker-single-file" / "index.html",
    ROOT / "index.html",
    ROOT / "docs" / "index.html",
]


def fail(msg: str) -> None:
    raise SystemExit(f"build-maker-single: {msg}")


def main() -> None:
    html = (SRC / "maker.html").read_text(encoding="utf-8")
    css = (SRC / "assets" / "style.css").read_text(encoding="utf-8").strip()
    app_js = (SRC / "assets" / "app.js").read_text(encoding="utf-8").strip()
    maker_js = (SRC / "assets" / "maker.js").read_text(encoding="utf-8").strip()

    # The bundle is inlined into <style>/<script>, so the matching
    # closing tag inside a source would break the document. Refuse to
    # build instead. (JS strings may freely contain "</style>" -- e.g.
    # the generated pages' own <style> blocks -- and CSS may contain
    # anything except "</style>".)
    if "</style>" in css:
        fail("style.css contains </style>; cannot inline it safely")
    for name, text in (("app.js", app_js), ("maker.js", maker_js)):
        if "</script>" in text:
            fail(f"{name} contains </script>; cannot inline it safely")

    # 1) Inline the stylesheet.
    style_tag = '<link rel="stylesheet" href="assets/style.css">'
    if html.count(style_tag) != 1:
        fail("stylesheet <link> not found exactly once in maker.html")
    html = html.replace(
        style_tag,
        "<style>\n/* === assets/style.css (bundled into this single file) === */\n"
        + css + "\n</style>",
        1,
    )

    # 2) Inline app.js + maker.js into one <script> block.
    script_tags = ('<script src="assets/app.js"></script>\n'
                   '  <script src="assets/maker.js"></script>')
    if html.count(script_tags) != 1:
        fail("script tags not found exactly once in maker.html")
    bundled_js = (
        "<script>\n"
        "/* === assets/app.js (bundled): FA/EN switcher + status button === */\n"
        + app_js
        + "\n\n/* === assets/maker.js (bundled): GitHub / Cloudflare /\n"
          "   Netlify site creation + MystNodes step 2 === */\n"
        + maker_js
        + "\n</script>"
    )
    html = html.replace(script_tags, bundled_js, 1)

    # 3) Standalone tweaks: this single file has no sibling index.html
    #    and no assets/ folder, so drop the links that point at them.
    replacements = [
        ('<a class="brand" href="index.html">🚀 MyST-Railway</a>',
         '<span class="brand">🚀 MyST-Railway</span>'),
        ('      <a class="btn btn-ghost" href="index.html">🏠 '
         '<span data-lang-block="fa">خانه</span>'
         '<span data-lang-block="en" hidden>Home</span></a>\n', ''),
        (' · <a href="index.html">بازگشت به خانه</a>', ''),
        (' · <a href="index.html">Back to home</a>', ''),
        ('<title>صفحه‌ساز | MyST-Railway — Cloudflare + GitHub</title>',
         '<title>صفحه‌ساز تک‌فایل | MyST-Railway — همه‌چیز داخل یک HTML</title>'),
    ]
    for old, new in replacements:
        if old not in html:
            fail(f"expected snippet not found in maker.html: {old[:60]!r}")
        html = html.replace(old, new, 1)

    # 4) Provenance banner right after the doctype.
    banner = (
        "<!--\n"
        "  MyST-Railway Page Maker — ALL-IN-ONE single file.\n"
        "  Everything (CSS + JS) is inside this one HTML: open it directly\n"
        "  in a browser, or drop the maker-single-file/ folder onto Netlify\n"
        "  Drop / Cloudflare Pages / a GitHub Pages repo. No other files\n"
        "  needed. Modes: Netlify (token) · Cloudflare (token) · GitHub\n"
        "  (token, into a repo) + optional MystNodes auto-activation.\n"
        "  Tokens stay in your browser only -- never stored or published.\n"
        "  Generated by scripts/build-maker-single.py from\n"
        "  cloudflare-pages/maker.html + assets/. Edit those, then rebuild.\n"
        "-->"
    )
    html = html.replace("<!DOCTYPE html>", "<!DOCTYPE html>\n" + banner, 1)

    # 5) Sanity: truly standalone -- no asset files, no sibling page links.
    for forbidden in ('src="assets/', 'href="assets/', 'href="index.html"'):
        if forbidden in html:
            fail(f"standalone output still references {forbidden!r}")

    for out in OUTS:
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html, encoding="utf-8")
        print(f"wrote {out.relative_to(ROOT)} ({len(html.encode('utf-8'))} bytes)")


if __name__ == "__main__":
    main()
