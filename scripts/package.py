#!/usr/bin/env python3
"""Build a Zid upload ZIP with theme files at the archive root."""
from __future__ import annotations

import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def packaged_bytes(path: Path) -> bytes:
    raw = path.read_bytes()
    if path.suffix not in {".css", ".js"}:
        return raw
    import shutil
    import subprocess
    import tempfile

    tool = shutil.which("esbuild") or shutil.which("npx")
    if not tool:
        return raw
    command = [tool]
    if Path(tool).name == "npx":
        command += ["--yes", "esbuild"]
    command += [str(path), "--minify", "--legal-comments=none"]
    try:
        result = subprocess.run(command, check=True, capture_output=True)
    except (OSError, subprocess.CalledProcessError):
        return raw
    return result.stdout or raw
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
                    archive.writestr(file.relative_to(ROOT).as_posix(), packaged_bytes(file))
    print(dest)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
