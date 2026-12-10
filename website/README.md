# Scope launch page

Static launch page hosted at https://neal-jpg.github.io/scope/ with GitHub Pages. The website is independent of the desktop app; only `website/` is deployed. Workspace illustrations use fictional sample data.

Preview from the repository root:

```sh
python3 -m http.server 8341 --directory website --bind 127.0.0.1
```

Publishing a GitHub Release or editing the site on `main` runs `.github/workflows/deploy-website.yml`. The deploy script fetches the latest full release and selects an Apple silicon Mac ZIP or DMG. It writes local `release.json` metadata during deployment, so download buttons do not depend on visitors' GitHub API quotas. The build fails when the latest release has no supported Mac artifact.

Use an asset name that includes `macOS-arm64`, `aarch64`, or `universal`, such as `Scope-macOS-arm64.zip`. Keep requirements and notarization copy current in `index.html` when distribution support changes. The initial release requires macOS 15+ on Apple silicon and is not Apple-notarized.

Local checks:

```sh
node --check website/app.js
python3 website/scripts/prepare-site.py
```
