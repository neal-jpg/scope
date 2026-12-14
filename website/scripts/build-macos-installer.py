#!/usr/bin/env python3
"""Package an already signed Scope.app without rebuilding or changing its signature.

Run in an environment with dmgbuild==1.6.5 installed. The native release build
must include the Applications-folder launch check before it is published.
"""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from dmgbuild import build_dmg


def check(bundle):
    subprocess.run([sys.executable, str(Path(__file__).with_name("check-clean-bundle.py")), str(bundle)], check=True)


def verify_image(image, source):
    with TemporaryDirectory(prefix="scope-installer-check-") as directory:
        mount = Path(directory)
        subprocess.run(["/usr/bin/hdiutil", "attach", "-readonly", "-nobrowse", "-mountpoint", str(mount), str(image)], check=True)
        try:
            if not (mount / "Applications").is_symlink() or (mount / "Applications").readlink() != Path("/Applications"):
                raise RuntimeError("Installer is missing the Applications drop target")
            bundled = mount / "Scope.app"
            check(bundled)
            subprocess.run(["/usr/bin/codesign", "--verify", "--deep", "--strict", str(bundled)], check=True)
            for original in source.rglob("*"):
                if original.is_file() and original.read_bytes() != (bundled / original.relative_to(source)).read_bytes():
                    raise RuntimeError(f"Installer changed an app file: {original.relative_to(source)}")
        finally:
            subprocess.run(["/usr/bin/hdiutil", "detach", str(mount)], check=True)


def build(bundle, output):
    bundle = bundle.resolve(strict=True)
    output = output.resolve()
    if bundle.name != "Scope.app" or output.suffix != ".dmg":
        raise ValueError("Expected Scope.app and a .dmg output path")
    if output.exists():
        raise FileExistsError(f"Refusing to replace an existing installer: {output}")
    check(bundle)
    subprocess.run(["/usr/bin/codesign", "--verify", "--deep", "--strict", str(bundle)], check=True)
    executable = bundle / "Contents/MacOS/scope"
    symbols = subprocess.check_output(["/usr/bin/nm", "-gjU", str(executable)], text=True)
    if "_scope_check_installation" not in symbols.splitlines():
        raise RuntimeError("Rebuild Scope with the Applications-folder launch check before packaging")
    executable_sha = hashlib.sha256(executable.read_bytes()).hexdigest()
    output.parent.mkdir(parents=True, exist_ok=True)
    build_dmg(str(output), "Install Scope — drag to Applications", settings={
        "files": [str(bundle)],
        "symlinks": {"Applications": "/Applications"},
        "icon_locations": {"Scope.app": (140, 120), "Applications": (500, 120)},
        "background": "builtin-arrow",
        "window_rect": ((180, 180), (640, 280)),
        "default_view": "icon-view",
        "icon_size": 96,
        "text_size": 13,
        "show_status_bar": False,
        "show_tab_view": False,
        "show_toolbar": False,
        "show_pathbar": False,
        "show_sidebar": False,
        "format": "UDZO",
    })
    if hashlib.sha256(executable.read_bytes()).hexdigest() != executable_sha:
        raise RuntimeError("Packaging changed the source app executable")
    verify_image(output, bundle)
    result = {
        "file": output.name,
        "size": output.stat().st_size,
        "sha256": hashlib.sha256(output.read_bytes()).hexdigest(),
        "nativeExecutableSha256": executable_sha,
        "installation": "Drag Scope.app to Applications, then open the installed copy.",
    }
    output.with_suffix(".json").write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("bundle", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    build(args.bundle, args.output)
