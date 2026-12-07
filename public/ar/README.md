AR runtime: @tracear/sdk 0.2.1, from https://github.com/CagKebabi/TraceAR.
MIT license: TRACEAR-LICENSE. Three.js adapter is imported from @tracear/sdk/three.

scripts/prepare-ar.mjs copies the package's browser JS, tracking worker and
184 KB WASM engine here before dev/build. No runtime CDN or TensorFlow is used.
Generated tracear/ files are ignored by git and reproduced from package-lock.json.

Small documented adaptation to the upstream SDK: start(existingStream) can
reuse our already-running camera stream instead of opening a second camera.
All tracking, target compilation, pose prediction and the Three.js adapter
come from the upstream project. The upstream copyright notice is preserved.

load.js is our same-origin ES-module loader. It avoids bundler rewriting of
worker/WASM URLs in Next.js development and static builds.

References evaluated:
https://github.com/CagKebabi/TraceAR (engine and Three.js integration reused)
https://github.com/amcc/mind-ar-threejs-starter (precompiled target/anchor pattern)
https://github.com/thiefcoder/web-ar-Image-Tracking (static mobile image-tracking app)
https://github.com/AR-js-org/AR.js-Docs (pattern markers require a printed border)

Static-hosting adaptation: extensionless relative ESM imports in the npm build
are normalized to .js, so the browser can resolve them without a bundler.
