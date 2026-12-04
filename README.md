# SnapStyle Studio

**Your Photo. Your Style. Your Story.** Free photo-story designer. Runs in the browser, installable on phones (PWA). No ads, no watermark.

## Sections (bottom bar)
- **Home**: add photos, continue last edit, collections, picks for your photo count
- **Templates**: 10 collections (Aesthetic, Polaroid, Film & Booth, Collage, Scrapbook, Dark & Moody, Pastel, Vintage, Romantic, Minimal), 408 designs; filter by 1 / 2 / 3+ photos
- **Effects**: 10 one-tap looks (Dreamy, Film 90s, VHS, Golden Hour, Noir, Lovestruck, Winter…). In the editor you can mix 11 effects (grain, light leak, glow, bokeh, hearts, snow…) and set their strength
- **My Work**: every edit is saved automatically on the phone; open it later and continue
- **More**: Google sign-in (optional) with sign-in diagnostics, install, privacy, clear data

## Editor
Tap a frame to swap/zoom its photo, drag to reposition, drag the caption, change font/colour, filter, size (Story, Post, Square), then Save as PNG/JPG up to 4K. The phone's Back button goes editor → collection → previous screen.

## Gemini AI photo editing (new)
Open any design → bottom bar **🤖 AI**. Pick the frame's photo, tap an idea (Aesthetic, Modern, Cinematic, Retro & Film, Art styles, Background & light, Season & mood) or write your own prompt, tap **Edit with Gemini**, then **Use in frame**. The edited photo is added next to the original, so you can always go back. Hold the button to compare with the original.

Two ways to connect (the app picks automatically; a saved own key wins):
1. **Google account (Firebase AI Logic)**: after Google sign-in the AI tab works with no key. The usage is billed to *your* Firebase project, not to each user's Gemini subscription. Needs the setup below (Blaze plan, AI Logic, App Check).
2. **Own Gemini key**: paste a key from Google AI Studio in the AI tab (kept only on that device). Fastest way to try it.

Image models (`gemini-nano-banana-2.1` by default, change with `VITE_GEMINI_IMAGE_MODEL`) are **not in the free tier**: the key's project / the Firebase project must have billing. Set a budget alert and spend cap in Google Cloud. The photo being edited is sent to Google when you tap Edit; the app asks once before the first use.

## Run locally
```bash
npm install
npm run dev
npm run build
```

## Deploy on GitHub Pages
Settings → Pages → Source: **GitHub Actions**. Push to `main`; `.github/workflows/deploy.yml` builds and publishes.

## Optional: Google sign-in and cloud backup (free Firebase plan)
If sign-in does nothing, open **More → Google account**: it lists the Firebase values that are still empty, the exact domain to authorize, and the exact error.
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

6. GitHub values can be under **Variables** or **Secrets**; after adding them re-run the workflow (they are baked into the build).

### Extra steps for Gemini through the Google account
1. Firebase console → **Build → AI Logic → Get started** → choose **Gemini Developer API**. Image models need the **Blaze** plan (pay-as-you-go): add billing, then set a budget alert + spend cap.
2. Firebase AI Logic requires **App Check** (enforced since 2 Nov 2026): Firebase console → **App Check** → register the web app with **reCAPTCHA Enterprise** (or v3), put the site key into `VITE_RECAPTCHA_SITE_KEY` (add `VITE_RECAPTCHA_PROVIDER=v3` for v3), add `<username>.github.io` to the reCAPTCHA key's domains.
3. In AI Logic settings, restrict requests to signed-in users if offered, and keep `VITE_AI_DAILY_LIMIT` low.

Cloud copies keep photos at up to 1400 px to fit the free Firestore limits; the original full-size photos stay on the device that imported them.

## Add content
New look: `src/data/styles.js`. New layout: `src/data/layouts.js`. New effect: `src/editor/render.js` (`effects`) and `src/data/effects.js`.
