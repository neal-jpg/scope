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

Publishing a release or editing the site on `main` runs `.github/workflows/deploy-website.yml`. The deploy script fetches the latest full release, selects an Apple silicon Mac ZIP or DMG, verifies its size and available SHA-256 digest, and includes the file in the website's own `downloads/` directory. Visitors download directly from this site. No repository or release-page links appear on the launch page. Generated `release.json` records the exact build, size, and checksum. The build fails when the latest release has no supported Mac artifact.

The native download starts with an empty workspace on a fresh installation. Workspace databases are created separately in the operating system’s application-data folder. Updates preserve an existing user's workspace. The browser demo alone seeds fictional data. Before publishing an app archive, run `python3 website/scripts/check-clean-bundle.py /absolute/path/to/Scope-macOS-arm64.zip`. This checks an exact list of allowed bundle files and fails if anything else, including a workspace database or attachment, is present.

Use an asset name that includes `macOS-arm64`, `aarch64`, or `universal`, such as `Scope-macOS-arm64.zip`. Keep requirements and notarization copy current in `index.html` when distribution support changes. The initial release requires macOS 15+ on Apple silicon and is not Apple-notarized.

Local checks:

```sh
node --check website/app.js
node --check website/theme.js
node --test website/scripts/demo-storage.test.mjs
python3 website/scripts/prepare-site.py
```
