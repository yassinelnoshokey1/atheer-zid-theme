#!/usr/bin/env python3
"""Build a Zid upload ZIP with theme files at the archive root."""
from __future__ import annotations

import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INCLUDE = [
    "theme.json",
    "layout.jinja",
    "layout.json",
    "layout.schema.json",
    "header.jinja",
    "header.json",
    "header.schema.json",
    "footer.jinja",
    "footer.json",
    "footer.schema.json",
    "assets",
    "components",
    "locale",
    "presets",
    "sections",
    "templates",
]


def main() -> int:
    version = "theme"
    theme = ROOT / "theme.json"
    if theme.exists():
        import json

        version = json.loads(theme.read_text(encoding="utf-8")).get("version") or version
    dest = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / f"atheer-zid-theme-upload-{version}.zip"
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists():
        dest.unlink()
    with zipfile.ZipFile(dest, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name in INCLUDE:
            path = ROOT / name
            if path.is_file():
                archive.write(path, name)
                continue
            if not path.is_dir():
                print(f"Missing theme path: {name}", file=sys.stderr)
                return 1
            for file in sorted(path.rglob("*")):
                if file.is_file():
                    archive.write(file, file.relative_to(ROOT).as_posix())
    print(dest)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
