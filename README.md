# SnapStyle Studio

**Your Photo. Your Style. Your Story.** Free photo-story designer. Runs in the browser, installable on phones (PWA). No ads, no watermark.

## Sections (bottom bar)
- **Home**: add photos, continue last edit, collections, picks for your photo count
- **Templates**: 10 collections (Aesthetic, Polaroid, Film & Booth, Collage, Scrapbook, Dark & Moody, Pastel, Vintage, Romantic, Minimal), 408 designs; filter by 1 / 2 / 3+ photos
- **Effects**: 10 one-tap looks (Dreamy, Film 90s, VHS, Golden Hour, Noir, Lovestruck, Winter…). In the editor you can mix 11 effects (grain, light leak, glow, bokeh, hearts, snow…) and set their strength
- **My Work**: every edit is saved automatically on the phone; open it later and continue
- **More**: Google sign-in (optional), install, privacy, clear data

## Editor
Tap a frame to swap/zoom its photo, drag to reposition, drag the caption, change font/colour, filter, size (Story, Post, Square), then Save as PNG/JPG up to 4K. The phone's Back button goes editor → collection → previous screen.

## Run locally
```bash
npm install
npm run dev
npm run build
```

## Deploy on GitHub Pages
Settings → Pages → Source: **GitHub Actions**. Push to `main`; `.github/workflows/deploy.yml` builds and publishes.

## Optional: Google sign-in and cloud backup (free Firebase plan)
Without this, everything still works and is saved on the phone. To also back up and open work on other devices:
1. https://console.firebase.google.com → **Add project** (no billing needed).
2. **Build → Authentication → Get started → Google → Enable**. In **Settings → Authorized domains** add `<username>.github.io`.
3. **Build → Firestore Database → Create database**. In **Rules** paste and publish:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
4. **Project settings → Your apps → Web app** → copy `apiKey`, `authDomain`, `projectId`, `appId`.
5. Local: copy `.env.example` to `.env` and fill the 4 values. GitHub: repo **Settings → Secrets and variables → Actions → Variables** → add `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, then re-run the workflow.

Cloud copies keep photos at up to 1400 px to fit the free Firestore limits; the original full-size photos stay on the device that imported them.

## Add content
New look: `src/data/styles.js`. New layout: `src/data/layouts.js`. New effect: `src/editor/render.js` (`effects`) and `src/data/effects.js`.
