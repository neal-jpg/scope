#!/usr/bin/env python3
"""Assemble the beta signup site and live demo, without public app artifacts."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "website"
OUTPUT = ROOT / "_site"


def prepare():
    if not (SITE / "demo" / "index.html").exists():
        raise RuntimeError("The live demo is missing. Run node website/scripts/build-demo.mjs before publishing.")
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    # Old release metadata/artifacts must never reappear through this deploy.
    shutil.copytree(SITE, OUTPUT, ignore=shutil.ignore_patterns(
        "scripts", "demo-src", "README.md", "__pycache__", "downloads", "release.json", "*.dmg", "*.zip"
    ))
    (OUTPUT / ".nojekyll").touch()
    print(f"Beta site ready: {OUTPUT}")


if __name__ == "__main__":
    prepare()
