import importlib.util
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

spec = importlib.util.spec_from_file_location("prepare_site", Path(__file__).with_name("prepare-site.py"))
site = importlib.util.module_from_spec(spec)
spec.loader.exec_module(site)


class BetaPublication(unittest.TestCase):
    def test_deployment_keeps_demo_but_excludes_old_release_artifacts(self):
        original_site, original_output = site.SITE, site.OUTPUT
        with TemporaryDirectory() as directory:
            root = Path(directory)
            site.SITE, site.OUTPUT = root / "website", root / "published"
            try:
                for name in ["index.html", "demo/index.html", "demo/assets/app.js", "release.json",
                             "downloads/old/Scope.dmg", "Scope.zip", "scripts/build.py", "demo-src/main.tsx"]:
                    path = site.SITE / name
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_text("sample")
                site.prepare()
                self.assertTrue((site.OUTPUT / "index.html").exists())
                self.assertTrue((site.OUTPUT / "demo/assets/app.js").exists())
                for excluded in ["release.json", "downloads", "Scope.zip", "scripts", "demo-src"]:
                    self.assertFalse((site.OUTPUT / excluded).exists(), excluded)
            finally:
                site.SITE, site.OUTPUT = original_site, original_output


if __name__ == "__main__":
    unittest.main()
