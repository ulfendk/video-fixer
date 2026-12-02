# Time-lapse PWA

Turn long phone videos (many GB) into a time-lapse of a chosen length — entirely on-device.

**Live:** https://ulfendk.github.io/video-fixer/

- Pick a video from the gallery, enter the output length (e.g. `0:30`), optionally trim, choose fps/resolution/quality.
- The file is read by random access (never loaded fully into memory), only the needed frames are decoded with
  WebCodecs, and the result is encoded as H.264 MP4 ([Mediabunny](https://mediabunny.dev)).
- "Keyframes only" mode decodes just keyframes, which is very fast for large speed-ups.
- Save via the share sheet (iOS: *Save Video*) or download.
- Installable and works offline. Tap **Install** in the app for iPhone and Android steps; Chrome on Android also gets a one-tap install button.

- English and Danish, picked automatically from the browser language; switch in the footer.

Requires Chrome on Android or Safari 17+ on iOS. Audio is dropped.

```sh
npm install
npm run dev      # local dev
npm run build    # production build to dist/
```

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.
