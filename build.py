#!/usr/bin/env python3
"""Bundle src/* + embedded assets into one self-contained index.html."""
from pathlib import Path
import base64, time

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"

def b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")

def main():
    t0 = time.time()
    css = (SRC / "style.css").read_text(encoding="utf-8")
    css = css.replace("__FONT_OUTFIT__", b64(ASSETS / "Outfit.woff2"))
    css = css.replace("__FONT_SPACE__", b64(ASSETS / "SpaceGrotesk.woff2"))
    js_files = sorted((SRC / "js").glob("*.js"))
    js = "\n\n".join(p.read_text(encoding="utf-8") for p in js_files)
    markup = (SRC / "markup.html").read_text(encoding="utf-8")
    markup = markup.replace("__COVER__", "data:image/webp;base64," + b64(ASSETS / "cover.webp"))
    markup = markup.replace("__AUDIO__", b64(ASSETS / "track.mp3"))
    shell = (ROOT / "shell.html").read_text(encoding="utf-8")
    html = shell.replace("{{CSS}}", css).replace("{{MARKUP}}", markup).replace("{{JS}}", js)
    out = ROOT / "index.html"
    out.write_text(html, encoding="utf-8", newline="\n")
    print(f"built {out} · {out.stat().st_size/1048576:.2f} MiB · {len(js_files)} JS modules · {time.time()-t0:.2f}s")

if __name__ == "__main__":
    main()
