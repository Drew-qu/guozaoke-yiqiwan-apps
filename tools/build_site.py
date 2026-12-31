"""Build the standalone static site without changing the platform packages."""

import argparse
import re
from pathlib import Path
from shutil import copyfile


ROOT = Path(__file__).resolve().parents[1]
EXTRA = {
    "canglan": ("gfx.js", "logic.js", "vendor/three.module.min.js", "vendor/LICENSE-three.txt"),
    "mossmere-town": ("village.js",),
    "firework-art": ("river.js",),
    "stillwater-tank": ("reef.js",),
    "tank": ("levels.js",),
    "zhexian": ("levels.json",),
}


def replace_once(text, pattern, replacement, path):
    result, count = re.subn(pattern, replacement, text)
    if count != 1:
        raise ValueError(f"{path}: expected one match for {pattern!r}, found {count}")
    return result


def build_app(source, dest):
    dest.mkdir()
    cover, = source.glob("image.jp*g")
    for name in ("style.css", cover.name, *EXTRA.get(source.name, ())):
        (dest / name).parent.mkdir(exist_ok=True)
        copyfile(source / name, dest / name)

    html = (source / "index.html").read_text(encoding="utf-8")
    js = (source / "app.js").read_text(encoding="utf-8")
    html = html.replace("</head>", '  <link rel="icon" href="/favicon.svg">\n</head>')
    # Without the platform script each app uses its own localStorage fallback.
    html = replace_once(html, r' *<script (?:defer )?src="/sdk/v1/yiqiwan\.js[^"]*"></script>\n',
                        "", source)
    if 'id="btnHome"' in html:
        # Keep each game's save-before-leaving handler, including async saves.
        js = replace_once(js, r"if \((?:hasSdk && )?sdk\.ui && sdk\.ui\.goHome\) sdk\.ui\.goHome\(\);"
                              r"(?:\s*else els\.btnHelp\.click\(\);)?",
                          "window.location.assign('/');", source)
    else:
        html = replace_once(html, r"<h1>([^<]+)",
                            r'<h1><a href="/" title="返回一起玩" aria-label="返回一起玩" '
                            r'style="color:inherit;text-decoration:none">‹ \1</a>', source)
    if source.name == "tank":
        html = replace_once(html, r'<button [^>]*id="btnOnline"[^>]*>[^<]*</button>', "", source)
    (dest / "index.html").write_text(html, encoding="utf-8")
    (dest / "app.js").write_text(js, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="A new directory for this release")
    output = parser.parse_args().output
    output.mkdir(parents=True, exist_ok=False)
    for name in ("index.html", "hall.css", "hall.js", "favicon.svg"):
        copyfile(ROOT / "site" / name, output / name)
    for manifest in sorted((ROOT / "apps").glob("*/manifest.json")):
        build_app(manifest.parent, output / manifest.parent.name)


if __name__ == "__main__":
    main()
