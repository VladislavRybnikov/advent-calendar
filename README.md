# Dear you · Твій грудень

A mobile Ukrainian advent calendar in deep bordo, ivory and gold. Built with Next.js, TypeScript, React, MindAR image tracking and Three.js. Static export for Vercel; no backend, accounts, API keys or uploaded camera images.

## Run and test

```sh
npm install
npm run dev
```

Open http://localhost:3000. The calendar runs from **Monday 7 December through 24 December 2026: 18 gifts**. Tap “Спробувати магію · тестовий режим” to test any day. The scanner includes a clearly labeled camera-free preview. Preview never changes real progress.

For camera testing on a phone, use an HTTPS deployment (such as a Vercel preview). A phone accessing a computer's plain HTTP LAN address cannot normally use its camera. Desktop localhost works.

## The experience

1. Select an unlocked day and show the camera the handwritten Latin D on the gift.
2. The scanner accepts imperfect, small or off-centre letters. It examines the guide and the wider visible camera image. If necessary, “Бачу D — закріпити магію тут” manually captures the surface in the guide.
3. The app captures a patch of the actual wrapping around D, compiles it into an image target **on-device**, and uses MindAR to estimate its position and orientation in the camera.
4. Three.js renders objects in that tracked target's coordinate system: a flower bouquet for perfume, bubbles for cosmetics, energy rings for wellness and gold sparkles for bracelets. Effects move and change perspective with the box; they disappear when MindAR loses the target. “Перезакріпити магію” captures a new target.
5. Ukrainian hints invite her to guess. **The camera experience and memories never show gift names, product illustrations or the correct answer.** She opens the physical gift herself, then taps “Я відкрила подарунок”. Only that confirmation saves the day and changes its diamond from grey to white.

A camera-free preview illustrates the effects without claiming to track a physical object.

## Tracking notes

MindAR uses natural features on a **flat surface**; it is not markerless room-scale WebXR or full 3D box reconstruction. Capture the face/top of the box and keep that same face visible. The handwritten D is the initial trigger, while the captured wrapping surface is the real AR target. Some patterned wrapping, ribbon, label details or a few pen dots around D help tracking; an isolated D on completely blank paper can have too few features. The app reports that case and allows a recapture. A distant or blurry D can be accepted by the permissive trigger but still yield insufficient detail for spatial tracking.

Initial target compilation can take several seconds, with visible progress. Targets and frames stay in memory and are discarded on exit. Real-phone testing is necessary for your particular handwriting, wrapping, lighting, Safari/Chrome and camera. Automated fixtures validate several drawn D variants, including a small D, slanted stems and small gaps; they cannot establish real-camera tracking quality.

The supplemental printed-letter OCR worker, WASM and English data are copied from npm dependencies to `public/ocr` before `dev` and `build`. Handwriting shape detection works independently of OCR loading. The MindAR 1.2.5 browser distribution is vendored in `public/ar`, including its MIT license; this avoids the npm package's unused native Node dependencies. AR and OCR have no runtime CDN dependency.

## Personalize

Edit `lib/gifts.ts`:

- `CALENDAR_YEAR`, `START_DAY`, `END_DAY` set the schedule; the ring and day navigation use its actual gift count.
- `gifts` maps dates to gift types. Samples include bracelets on 12 and 24 December; the 24th is the final bracelet.
- `giftHints` contains the mystery text actually shown. Keep these hints free of exact product names.
- Gift titles/messages can hold private planning copy, but are never rendered by the hint UI. All static app data is still inspectable in its JavaScript; this is a romantic reveal mechanism, not a security boundary.

Dates use the phone's local calendar date. Confirmed gifts persist in this browser's localStorage, with no cross-device synchronization. Before 7 December the calendar is locked; after the scheduled year all days stay available.

## Deploy

Import the Git repository into Vercel and select Next.js. No environment variables or server functions are required. `npm run build` automatically prepares OCR assets and exports the site into `out/`.

Google Fonts supplies Manrope and Cormorant Garamond, with system fallbacks. Animations respect reduced-motion preferences.

## Validation

```sh
npm test
npm run typecheck
npm run build
```

Tests cover handwritten/printed D recognition, camera crop geometry, the 7–24 December schedule, deterministic bracelet SVG rendering across floating-point differences, grey/white progress, spoiler-free hints and 3D objects inheriting their parent's tracked transform.
