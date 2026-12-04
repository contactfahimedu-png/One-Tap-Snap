// Google sign-in + cloud backup (Firebase, free Spark plan). Active only when VITE_FIREBASE_* values are set.
const E = import.meta.env;
const projectId = E.VITE_FIREBASE_PROJECT_ID;
const cfg = {
  apiKey: E.VITE_FIREBASE_API_KEY,
  // Without authDomain the Google pop-up cannot open, so fall back to the standard Firebase domain.
  authDomain: E.VITE_FIREBASE_AUTH_DOMAIN || (projectId ? `${projectId}.firebaseapp.com` : undefined),
  projectId, appId: E.VITE_FIREBASE_APP_ID,
};
// Names of the settings that are still empty (shown in More → Google account, so you can see what is wrong).
export const missingConfig = [['VITE_FIREBASE_API_KEY', cfg.apiKey], ['VITE_FIREBASE_PROJECT_ID', projectId], ['VITE_FIREBASE_APP_ID', cfg.appId]].filter(([, v]) => !v).map(([k]) => k);
export const cloudOn = missingConfig.length === 0;
export const authDomain = cfg.authDomain;
export const appCheckOn = !!E.VITE_RECAPTCHA_SITE_KEY;

let f, loading;
// App Check is required by Firebase AI Logic (Gemini) since 2 Nov 2026. It only starts when a reCAPTCHA site key is set.
async function initAppCheck(app) {
  const key = E.VITE_RECAPTCHA_SITE_KEY; if (!key) return;
  const ac = await import('firebase/app-check');
  if (E.DEV) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  const provider = E.VITE_RECAPTCHA_PROVIDER === 'v3' ? new ac.ReCaptchaV3Provider(key) : new ac.ReCaptchaEnterpriseProvider(key);
  ac.initializeAppCheck(app, { provider, isTokenAutoRefreshEnabled: true });
}
export function sdk() {
  if (!cloudOn) return Promise.reject(Object.assign(new Error('Firebase is not configured'), { code: 'cloud/not-configured' }));
  return loading || (loading = (async () => {
    const [{ initializeApp }, au, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
    const app = initializeApp(cfg); await initAppCheck(app);
    f = { app, au, fs, auth: au.getAuth(app), db: fs.getFirestore(app) }; return f;
  })().catch(e => { loading = null; throw e; }));
}
// Load the SDK as soon as the app opens, so the Google pop-up can open straight from the tap (browsers block pop-ups that are opened late).
export const preload = () => { if (cloudOn) sdk().catch(() => {}); };
export const firebaseApp = async () => (await sdk()).app;

export function explainAuth(e) {
  const host = location.hostname, c = e?.code || '';
  const m = {
    'auth/unauthorized-domain': `This site (${host}) is not allowed yet. Firebase console → Authentication → Settings → Authorized domains → Add domain: ${host}`,
    'auth/operation-not-allowed': 'Google sign-in is switched off. Firebase console → Authentication → Sign-in method → Google → Enable.',
    'auth/configuration-not-found': 'Authentication is not set up. Firebase console → Build → Authentication → Get started.',
    'auth/invalid-api-key': 'The Firebase API key is wrong. Check VITE_FIREBASE_API_KEY.',
    'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'The Firebase API key is wrong. Check VITE_FIREBASE_API_KEY.',
    'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site and tap Sign in again.',
    'auth/network-request-failed': 'No internet connection, or a blocker stopped Google. Check your connection and try again.',
    'auth/web-storage-unsupported': 'This browser blocks storage (private mode?). Open the app in a normal browser tab.',
    'auth/internal-error': 'Firebase could not start sign-in. Check that the 4 Firebase values are correct and Google sign-in is enabled.',
    'auth/auth-domain-config-required': 'authDomain is missing. Set VITE_FIREBASE_AUTH_DOMAIN to <project-id>.firebaseapp.com.',
    'cloud/not-configured': `Firebase values are missing: ${missingConfig.join(', ')}.`,
  }[c];
  return m || 'Sign-in failed: ' + (c || e?.message || 'unknown error');
}

const provider = au => { const p = new au.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
export const watchUser = async (cb, onErr) => {
  const { au, auth } = await sdk();
  au.getRedirectResult(auth).catch(e => onErr && onErr(e)); // finishes a sign-in that used the redirect fallback
  return au.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, name: u.displayName, email: u.email } : null));
};
// Keep everything before the pop-up call free of "await": the browser only opens it from a direct tap.
export async function signIn() {
  const { au, auth } = f || await sdk();
  try { await au.signInWithPopup(auth, provider(au)); }
  catch (e) {
    if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return;
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') { await au.signInWithRedirect(auth, provider(au)); return; }
    throw e;
  }
}
export const signOut = async () => { const { au, auth } = await sdk(); await au.signOut(auth); };
const small = (blob, max = 1400) => new Promise(res => { const i = new Image(); i.onload = () => { const s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .8)); }; i.src = URL.createObjectURL(blob); });
export async function push(uid, proj, photos) {
  const { fs, db } = await sdk(), key = 'ss-up-' + uid; let up = []; try { up = JSON.parse(localStorage.getItem(key) || '[]'); } catch { /* ignore */ }
  for (const p of photos) { if (up.includes(p.pid)) continue; await fs.setDoc(fs.doc(db, 'users', uid, 'photos', p.pid), { data: await small(p.blob) }); up.push(p.pid); }
  localStorage.setItem(key, JSON.stringify(up));
  await fs.setDoc(fs.doc(db, 'users', uid, 'projects', proj.id), { updated: proj.updated, name: proj.name, thumb: proj.thumb, pids: proj.pids, m: JSON.stringify(proj.m) });
}
export async function pull(uid, local, { putPhoto, getPhoto, putProject }) {
  const { fs, db } = await sdk(), snap = await fs.getDocs(fs.collection(db, 'users', uid, 'projects')); let n = 0;
  for (const d of snap.docs) {
    const r = d.data(), mine = local.find(p => p.id === d.id); if (mine && mine.updated >= r.updated) continue;
    for (const id of r.pids) { if (await getPhoto(id)) continue; const ph = await fs.getDoc(fs.doc(db, 'users', uid, 'photos', id)); if (ph.exists()) await putPhoto(id, await (await fetch(ph.data().data)).blob()); }
    await putProject({ id: d.id, updated: r.updated, name: r.name, thumb: r.thumb, pids: r.pids, m: JSON.parse(r.m) }); n++;
  }
  return n;
}
export async function removeRemote(uid, id) { const { fs, db } = await sdk(); await fs.deleteDoc(fs.doc(db, 'users', uid, 'projects', id)); }
