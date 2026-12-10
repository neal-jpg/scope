# Scope launch page

Launch page and live browser demo hosted at https://neal-jpg.github.io/scope/ with GitHub Pages. Only `website/` is deployed. Illustrations and the editable demo use fictional sample data.

The theme button switches between light and dark, remembers the visitor’s choice, and follows their system preference until they choose. The demo shares that theme preference.

## Live demo

`demo/` is a prebuilt static bundle of Scope’s real React interface. `demo-src/` contains its entry point, fictional seed workspace, and toolbar. Projects, people, tasks, notes, sample meetings, timers, and the Graph use the app’s browser storage implementation. All app storage is scoped under `scope-public-demo-v1:`; reset clears only those keys. AI processing, audio recording, and service connection controls are replaced with Mac-only notices in the demo build. Source maps are not published and no native app data or credentials are included.

Rebuild from a Scope desktop app checkout with its dependencies installed:

```sh
node website/scripts/build-demo.mjs
```

Commit the regenerated `website/demo/` alongside demo source changes. GitHub Pages deploys the checked-in bundle, so publishing the site does not require the native app source or a Rust toolchain. `demo-src/` and build scripts are excluded from the deployed artifact.

Preview from the repository root:

```sh
python3 -m http.server 8341 --directory website --bind 127.0.0.1
```

Publishing a GitHub Release or editing the site on `main` runs `.github/workflows/deploy-website.yml`. The deploy script fetches the latest full release and selects an Apple silicon Mac ZIP or DMG. It writes local `release.json` metadata during deployment, so download buttons do not depend on visitors' GitHub API quotas. The build fails when the latest release has no supported Mac artifact.

Use an asset name that includes `macOS-arm64`, `aarch64`, or `universal`, such as `Scope-macOS-arm64.zip`. Keep requirements and notarization copy current in `index.html` when distribution support changes. The initial release requires macOS 15+ on Apple silicon and is not Apple-notarized.

Local checks:

```sh
node --check website/app.js
node --check website/theme.js
node --test website/scripts/demo-storage.test.mjs
python3 website/scripts/prepare-site.py
```
