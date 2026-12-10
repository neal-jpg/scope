#!/usr/bin/env python3
"""Assemble the static site and resolve the latest Apple silicon Mac release."""
import json
import os
from pathlib import Path
import re
import shutil
import urllib.request
import hashlib

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "website"
OUTPUT = ROOT / "_site"
REPOSITORY = "neal-jpg/scope"


def mac_asset(assets):
    candidates = []
    for asset in assets:
        name = asset["name"].lower()
        if not name.endswith((".zip", ".dmg")):
            continue
        if not re.search(r"(arm64|aarch64|universal)", name):
            continue
        if not re.search(r"(macos|mac-os|darwin|aarch64|universal)", name):
            continue
        candidates.append(asset)
    return sorted(candidates, key=lambda a: (not a["name"].endswith(".dmg"), a["name"]))[0] if candidates else None


def prepare():
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    if not (SITE / "demo" / "index.html").exists():
        raise RuntimeError("The live demo is missing. Run node website/scripts/build-demo.mjs before publishing.")
    shutil.copytree(SITE, OUTPUT, ignore=shutil.ignore_patterns("scripts", "demo-src", "README.md", "__pycache__"))
    if os.environ.get("GITHUB_ACTIONS") == "true":
        headers = {"Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "Scope-Pages"}
        if os.environ.get("GH_TOKEN"):
            headers["Authorization"] = "Bearer " + os.environ["GH_TOKEN"]
        request = urllib.request.Request(f"https://api.github.com/repos/{REPOSITORY}/releases/latest", headers=headers)
        with urllib.request.urlopen(request, timeout=30) as response:
            release = json.load(response)
        asset = mac_asset(release.get("assets", []))
        if not asset:
            raise RuntimeError("Latest release has no Apple silicon Mac ZIP or DMG. Refusing to publish a stale download.")
        tag = release["tag_name"]
        if not re.fullmatch(r"[A-Za-z0-9._-]+", tag) or Path(asset["name"]).name != asset["name"]:
            raise RuntimeError("Invalid release asset path")
        relative = Path("downloads") / tag / asset["name"]
        destination = OUTPUT / relative
        destination.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(asset["browser_download_url"], timeout=120) as response, destination.open("wb") as target:
            shutil.copyfileobj(response, target)
        digest = hashlib.sha256(destination.read_bytes()).hexdigest()
        if destination.stat().st_size != asset["size"] or asset.get("digest") not in (None, "sha256:" + digest):
            raise RuntimeError("Downloaded app failed size or SHA-256 verification")
        version, _, build = tag.removeprefix("v").partition("-build.")
        metadata = {"version": version, "build": build, "downloadUrl": relative.as_posix(), "size": asset["size"], "sha256": digest, "architecture": "arm64", "minimumMacOS": "15.0"}
        (OUTPUT / "release.json").write_text(json.dumps(metadata, indent=2) + "\n")
        print(f"Download: {asset['name']} ({asset['size']} bytes)")
    (OUTPUT / ".nojekyll").touch()
    print(f"Site ready: {OUTPUT}")


if __name__ == "__main__":
    prepare()
