import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("prepare_site", Path(__file__).with_name("prepare-site.py"))
site = importlib.util.module_from_spec(spec)
spec.loader.exec_module(site)


class InstallerSelection(unittest.TestCase):
    def test_requires_installer_even_when_zip_exists(self):
        self.assertIsNone(site.mac_asset([{"name": "Scope-macOS-arm64.zip"}]))

    def test_selects_apple_silicon_dmg(self):
        dmg = {"name": "Scope-macOS-arm64.dmg"}
        self.assertEqual(site.mac_asset([
            {"name": "Scope-macOS-arm64.zip"},
            {"name": "Scope-macOS-x64.dmg"},
            {"name": "Scope-arm64.exe"}, dmg,
        ]), dmg)

    def test_accepts_tauri_architecture_name(self):
        dmg = {"name": "Scope_0.1.0_aarch64.dmg"}
        self.assertEqual(site.mac_asset([dmg]), dmg)


if __name__ == "__main__":
    unittest.main()
