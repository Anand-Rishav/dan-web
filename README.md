# DAN Services

The marketing site uses the Next.js App Router. The homepage starts in
`src/app/page.tsx`. Its alpine scroll sequence lives in `src/components/Hero.tsx`
and `src/components/hero.css`. The optional WebGL cloud layer is in
`src/components/ClientHero.tsx`.

## Local preview

Use Node.js 24, the version in `.nvmrc`. The Supabase client needs a native
WebSocket, which Node.js 20 lacks by default. With nvm installed, run

```sh
nvm install
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For a production preview, stop
the development server and run `npm run build && npm start`.

## Verification

```sh
npm run lint
npm run test:leads
npm audit
```

The lead tests run the actual brand and creator handlers with disposable
credentials. They intercept database inserts, confirmation emails and Slack
calls. They do not require a server or an environment file.

With a local preview running, run the browser checks in a second terminal.
Install the Playwright browsers once if needed.

```sh
npx playwright install firefox chromium
SCREENSHOT_DIR=/tmp/dan-firefox npm run test:e2e
npm run test:motion
npm run test:sound
```

All browser commands accept `BASE_URL`. The Firefox suite mocks both lead
forms. The Chromium test measures animation callbacks during a ten-second
round trip through the hero, then checks offscreen suspension and reduced
motion. It uses a 390 × 844 touch viewport by default. The mobile WebGL
cloud layer is paced separately at approximately 30 fps.

Sound starts off. The header toggle enables a locally generated Web Audio
soundscape for the current visit. The sound test uses Chromium and Firefox to
check audio output, forward and reverse cues, dialog silence and muting.

### Android device check

For a connected Android device with USB debugging authorized and Chrome open,
run these commands with the preview on port 3000. The script opens and closes
a test tab in Chrome.

```sh
adb reverse tcp:3000 tcp:3000
adb forward tcp:9222 localabstract:chrome_devtools_remote
CDP_URL=http://127.0.0.1:9222 npm run test:motion
adb forward --remove tcp:9222
adb reverse --remove tcp:3000
```

Animation callback intervals show browser scheduling. Use a device performance
trace to investigate compositor or display frame drops.
