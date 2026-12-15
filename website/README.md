# Scope beta launch page

The GitHub Pages site introduces Scope and sends beta signups to the Google Form supplied by the owner. The full app is Mac only. The header, hero, and closing call to action all point directly to the form. The page has no app acquisition links, release metadata, or installation instructions.

`styles.css` follows the Scope design guide's neutral surfaces, restrained accent, system typography, crosshairs, and spacing. `assets/scope-tokens.css` is copied from the generated app tokens when rebuilding the demo. The shared `theme.js` keeps the page, embedded app preview, and full demo in light/dark sync. The page embeds the real demo, with Workspace and Timer Portal views, rather than a second illustrative app design. Mobile defaults to the Portal preview.

## Live demo

`demo/` is a prebuilt bundle of Scope's real React interface. `demo-src/` contains its browser entry, fictional sample data, beta toolbar, and native-feature notices. Storage remains isolated under `scope-public-demo-v1:` and existing demo edits are preserved. Reset affects only this demo. AI processing, recording, and service connections remain Mac app features. No native workspace data or credentials are included.

From the app checkout:

```sh
node website/scripts/build-demo.mjs
python3 -m http.server 8341 --directory website --bind 127.0.0.1
```

The native entry's style order is checked before building. Regenerated demo assets and token copy are committed with their sources. `?showcase=workspace` removes only the demo toolbar for the embedded preview. `?portal=tasks&showcase=portal` uses the actual task Portal, with its normal shared browser storage.

## Deployment

Pushes to `main` and manual workflow dispatches publish the static site. Native releases no longer trigger site updates. `prepare-site.py` excludes release metadata, native archives, old artifact directories, internal build scripts, and demo source from the published artifact. Previously published GitHub releases are separate from this site.

Checks:

```sh
node --check website/app.js
node --check website/theme.js
node --test website/scripts/demo-storage.test.mjs
PYTHONPYCACHEPREFIX=/tmp/scope-python-cache python3 website/scripts/test-prepare-site.py
python3 website/scripts/prepare-site.py
```
