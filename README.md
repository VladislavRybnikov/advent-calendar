# Dear you · Твій грудень

Mobile Ukrainian advent calendar in bordo, ivory and gold. Next.js static export, React, Three.js and the MIT-licensed [TraceAR engine](https://github.com/CagKebabi/TraceAR). No backend, account, API key or uploaded camera frames.

## Run

```sh
npm install
npm run dev
```

Open http://localhost:3000. Use HTTPS (for example a Vercel preview) for camera testing on a phone. Desktop localhost also works. The calendar has 18 gifts, **7–24 December 2026**.

## Daily opening animations

Each date has its own cinematic canvas composition and Ukrainian message: silk, a heart constellation, camellia, pearls, aurora, butterfly, golden rain, rose, moon, infinity, snow, an arch, heartbeat, comet, fan, fireflies, prism and a final circle of light.

The experience is personalized for Diana (Діана / Діано). The animation appears on the first foreground calendar visit on that local date, including returning to the app after midnight. A separate localStorage key records each day's greeting; this does not open a gift. Skipping and the continue button are always available. Reduced-motion mode shows a still composition. When persistent storage is blocked, the welcome is once per tab session.

To test every animation, enable “Спробувати магію · тестовий режим”, choose a date, and tap “Переглянути привітання”. Replays do not change the automatic once-per-day record or gift progress. Text and motifs live in `lib/daily-intros.ts`; the 18 compositions live in `lib/intro-art.ts`.

## Box AR — no D or printed marker required

1. Select an unlocked day and point the camera at the box.
2. A lightweight edge/quad detector proposes a box face after a few stable frames. This is a geometric surface detector, not a semantic AI box classifier; other rectangular surfaces can match. **Tap the box in the camera** or use the capture button if automatic detection misses it.
3. TraceAR compiles the captured surface in its small Rust/WASM engine. There is no TensorFlow/shader compilation stage. Each scan compiles the surface currently in view. Old captures are deliberately not reused: fast compilation is preferable to silently tracking a different box. “Обрати коробочку ще раз” captures a different surface.
4. A worker tracks the image at a 640-pixel processing cap. TraceAR's Three.js adapter predicts its pose at render time; the app validates the rendered plane against the actual tracked homography and recovers a pose if the SDK pose is absent or misaligned. On December 7, the face-brush set has broad rose-gold/pink paint strokes, powder particles and a surface footprint ring. Other gifts use a bouquet, bubbles, energy rings or gold sparkles. These effects are children of that anchor, so they follow the box's perspective and disappear on tracking loss.
5. Ukrainian hints invite her to guess. Gift names, product illustrations and exact answers are not shown. After she opens the physical gift, “Я відкрила подарунок” saves the day and changes its diamond from grey to white.

The camera-free preview illustrates effects without claiming to track a physical object. Preview does not save gift progress.

### Performance and tracking limits

The actual WASM compile/detect pipeline is exercised in tests on a textured package fixture, with compilation timing printed by `npm test`. This measures local engine work, not phone camera startup, browser rendering or end-to-end mobile latency. Real-device tests remain necessary.

Track a detailed flat face of the box: wrapping texture, a ribbon or a label helps. Completely plain surfaces, blur, reflections and showing another face can lose tracking. This is image-target AR, not room-scale WebXR or full 3D box reconstruction. TraceAR requires WebAssembly SIMD and a current browser; the upstream project targets Safari 16.4+ and Android Chrome.

The app reuses one camera stream, preloads the renderer while scanning, caps processing resolution, validates actual rendering, and reports initialization/acquisition failures with a retry instead of an indefinite spinner. SDK, WASM and worker assets are served locally. Camera frames remain on-device; compiled image features are held only for the current camera session.

The SDK is pinned to 0.2.1 because its API is still early. See `public/ar/README.md` for source attribution and the documented camera-stream adaptation. The previous MindAR/OCR/D flow has been removed.

## Gift planning

See [GIFT_LIST.md](GIFT_LIST.md) for confirmed gifts and the dates still to fill. Update `lib/gifts.ts` when confirming each gift; the Markdown checklist is for planning and is not shown in the app.

## Personalize / deploy

Edit `lib/gifts.ts`: schedule constants, gift types and `giftHints`. Keep visible hints free of exact product names. Static JavaScript data is inspectable; the date gate is a romantic reveal mechanism, not a security boundary. Progress is stored locally with no cross-device synchronization.

Import the repo into Vercel using the Next.js preset. No environment variables are needed. `npm run build` prepares the local AR assets and exports `out/`.

```sh
npm test
npm run typecheck
npm run build
```

The camera and WebGL canvas are placed in separate explicit compositor layers to avoid a mobile video layer covering the effect. Tracking is reported to the UI only after a validated pose produces WebGL draw calls. This improves the checks over detector-only events; an end-to-end camera test on the actual phone is still required.
