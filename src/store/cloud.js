// Optional Google sign-in + cloud backup (Firebase, free Spark plan). Active only when VITE_FIREBASE_* values are set.
const E = import.meta.env;
const cfg = { apiKey: E.VITE_FIREBASE_API_KEY, authDomain: E.VITE_FIREBASE_AUTH_DOMAIN, projectId: E.VITE_FIREBASE_PROJECT_ID, appId: E.VITE_FIREBASE_APP_ID };
export const cloudOn = !!(cfg.apiKey && cfg.projectId && cfg.appId);
let f;
async function sdk() {
  if (f) return f;
  const [{ initializeApp }, au, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const app = initializeApp(cfg); f = { au, fs, auth: au.getAuth(app), db: fs.getFirestore(app) }; return f;
}
export const watchUser = async cb => { const { au, auth } = await sdk(); return au.onAuthStateChanged(auth, u => cb(u ? { uid: u.uid, name: u.displayName, email: u.email } : null)); };
export const signIn = async () => { const { au, auth } = await sdk(); await au.signInWithPopup(auth, new au.GoogleAuthProvider()); };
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
