"""Verify a distributable contains only app files, never a local workspace."""
from pathlib import Path
import sys
import zipfile

EXPECTED = {
    "Contents/Info.plist",
    "Contents/MacOS/scope",
    "Contents/MacOS/scope-transcribe-worker",
    "Contents/MacOS/scope-speakers-worker",
    "Contents/Resources/icon.icns",
    "Contents/_CodeSignature/CodeResources",
}
LICENSES = Path(__file__).resolve().parents[2] / "src-tauri" / "licenses"
EXPECTED.update("Contents/Resources/licenses/" + p.name for p in LICENSES.iterdir() if p.is_file())

def check(path):
    path = Path(path)
    if path.is_dir():
        actual = {p.relative_to(path).as_posix() for p in path.rglob("*") if p.is_file()}
    else:
        with zipfile.ZipFile(path) as archive:
            actual = {name.removeprefix("Scope.app/") for name in archive.namelist()
                      if not name.endswith("/") and not name.startswith("__MACOSX/")}
            for license_file in LICENSES.iterdir():
                if license_file.is_file() and archive.read("Scope.app/Contents/Resources/licenses/" + license_file.name) != license_file.read_bytes():
                    raise SystemExit("License contents do not match the source: " + license_file.name)
    if actual != EXPECTED:
        raise SystemExit(f"Bundle requires review. Unexpected: {sorted(actual - EXPECTED)}; missing: {sorted(EXPECTED - actual)}")
    print("PASS: only the expected application files; no workspace database or attachments.")

if __name__ == "__main__":
    check(sys.argv[1])
