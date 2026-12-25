# Dir Sahulat — دیر سہولت

Ultra-simple, offline-first PWA for Lower & Upper Dir (Timergara, Balambat,
Chakdara, Dir Khas). Zero login. Six huge tiles: Aaj Office, Kaagaz/Audio,
Doctor, Rasta/Net, Form Draft, Emergency. Pashto | Urdu | EN toggle,
traffic-light status + words, big "▶ Suno (واورئ)" audio buttons.

## Run locally
```bash
npm install
npm run dev      # develop
npm run build    # production build -> dist/
npm run preview  # test the built PWA (install + offline)
```

## Deploy to GitHub Pages (free)
1. Create a GitHub repo (e.g. `dir-sahulat`) and push this folder to `main`.
2. Repo → Settings → Pages → Source: **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` builds and deploys on every push.
   Live URL: `https://<your-username>.github.io/dir-sahulat/`
   (the workflow sets the correct Vite `base` automatically).
Alternative: `npm run deploy` (gh-pages branch).

## Firebase Firestore (live crowd reports) — optional
Without keys the app runs fully on seeded local data (`src/data/seed.js`).
To go live:
1. Firebase Console → create project → add a **Web app** → copy the config.
2. Create **Firestore Database** (production mode), paste `firestore.rules`.
3. Local: copy `.env.example` to `.env.local` and fill the 6 `VITE_FIREBASE_*` values.
   GitHub: add the same 6 names as repo **Secrets** (Settings → Secrets → Actions).
4. Create collections:
   - `places`: `{ name, area, category, currentStatus, lastUpdated, confirmCount }`
     (use the seed ids, e.g. `nadra-timergara`)
   - `statusReports`: written by the app `{ placeId, status, note, networkStatus, createdAt, isVerified }`
   - `doctors`: `{ name, specialty, hospital, days, timing, todayStatus, updatedAt }`

## Pashto audio
Drop MP3s into `public/audio/` — see `public/audio/README.md` for exact filenames.
They are precached by the service worker for offline playback.

## Offline / data
- Service worker (vite-plugin-pwa/Workbox): app shell, icons, audio, fonts.
- IndexedDB (Dexie): checklist ticks, form drafts, last-known statuses.
- Status updates: 15-minute per-place device cooldown; WhatsApp share fallback everywhere.

## ⚠️ Before public launch
Seed statuses, doctor roster, stores, fares and fees in `src/data/seed.js` are
**sample/approximate**. Replace with verified local data (DHQ roster, real
medical-store hours, confirmed fares/fees) and keep the "confirm before travel"
note. Emergency numbers used are national: Rescue 1122, Police 15, Edhi 115.

Live: https://sohail995320.github.io/dir-sahulat/

<!-- Sahulat -->
