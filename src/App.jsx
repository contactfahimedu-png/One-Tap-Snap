import { useEffect, useRef, useState } from 'react';
import Home from './components/Home.jsx';
import Templates from './components/Templates.jsx';
import Effects from './components/Effects.jsx';
import Work from './components/Work.jsx';
import More from './components/More.jsx';
import Editor from './components/Editor.jsx';
import { quickSave } from './components/Preview.jsx';
import { SIZES } from './editor/render.js';
import { findTemplate } from './data/effects.js';
import { importPhoto, fromBlob } from './store/photos.js';
import { getProjects, delProject, getPhoto, putPhoto, putProject, clearAll } from './store/db.js';
import { cloudOn, missingConfig, authDomain, appCheckOn, preload, explainAuth, watchUser, signIn, signOut, push, pull, removeRemote } from './store/cloud.js';
import { useInstall } from './hooks/useInstall.js';
import { useLocal } from './hooks/useLocal.js';

const OK = /^image\/(jpeg|png|webp)$/;
const TABS = [['home', '🏠', 'Home'], ['templates', '🗂', 'Templates'], ['effects', '✨', 'Effects'], ['work', '🕘', 'My Work'], ['more', '⚙️', 'More']];
const startView = () => (history.state?.tab ? history.state : { tab: 'home' });

export default function App() {
  const [view, setView] = useState(startView), [pool, setPool] = useState([]), [m, setM] = useState(null), [work, setWork] = useState([]);
  const [note, setNote] = useState(''), [hint, setHint] = useState(false), [user, setUser] = useState(null), [sync, setSync] = useState(''), [authErr, setAuthErr] = useState(''), [edTab, setEdTab] = useState('photos');
  const [favs, setFavs] = useLocal('ss-fav', []), inst = useInstall(), poolRef = useRef(pool), timer = useRef();
  poolRef.current = pool;

  // Back button: editor → collection → tab → previous tab. Never exits straight from the editor.
  useEffect(() => {
    history.replaceState(startView(), '');
    const f = e => setView(e.state?.tab ? e.state : { tab: 'home' });
    window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f);
  }, []);
  const go = v => { history.pushState(v, ''); setView(v); };
  const toTab = t => { if (view.tab === t && !view.col && !view.edit) return; go({ tab: t }); };

  useEffect(() => { getProjects().then(setWork); }, []);
  useEffect(() => { if (!cloudOn) return; let un; preload(); watchUser(setUser, e => setAuthErr(explainAuth(e))).then(f => { un = f; }).catch(e => setAuthErr(explainAuth(e))); return () => un && un(); }, []);
  useEffect(() => {
    if (!user) return; let ok = true;
    (async () => {
      setSync('Syncing…');
      try { const n = await pull(user.uid, await getProjects(), { putPhoto, getPhoto, putProject }); if (!ok) return; setWork(await getProjects()); setSync(n ? `Restored ${n} project${n > 1 ? 's' : ''}` : 'Cloud backup is up to date'); }
      catch (e) { setSync('Sync failed: ' + (e.code || e.message)); }
    })();
    return () => { ok = false; };
  }, [user]);

  const onSaved = proj => {
    getProjects().then(setWork);
    if (!user) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => push(user.uid, proj, poolRef.current).then(() => setSync('Saved to cloud ✓')).catch(e => setSync('Cloud save failed: ' + (e.code || e.message))), 3000);
  };

  const slots = p => p.t.layout.slots(...SIZES[p.ratio]).length;
  const addPhotos = async files => {
    const good = files.filter(f => OK.test(f.type));
    setNote(good.length < files.length ? 'Only JPG, PNG and WEBP photos are supported.' : '');
    const imgs = (await Promise.all(good.map(importPhoto))).filter(Boolean); if (!imgs.length) return;
    const old = pool.length; setPool([...pool, ...imgs]);
    if (view.edit) setM(p => p && { ...p, assign: Array.from({ length: slots(p) }, (_, i) => old + i % imgs.length), adj: [] });
  };
  const replacePhoto = async f => {
    if (!f || !OK.test(f.type)) { setNote('Please choose a JPG, PNG or WEBP photo.'); return; }
    const im = await importPhoto(f); if (!im) return; const old = pool.length; setPool([...pool, im]);
    setM(p => { const a = Array.from({ length: slots(p) }, (_, i) => p.assign?.[i] ?? (old ? i % old : old)); a[p.sel] = old; return { ...p, assign: a }; });
  };
  const removePhoto = i => { setPool(p => p.filter((_, j) => j !== i)); setM(null); };

  const open = (t, tab = 'photos') => {
    setEdTab(tab);
    setM({ pid: Math.random().toString(36).slice(2) + Date.now().toString(36), t, ratio: 'story', assign: null, adj: [], text: t.text, font: t.font, color: t.color, size: t.size, tx: t.tx, ty: t.ty, fx: t.fx, fxs: t.fxs || [], amt: t.amt ?? .6, sel: 0 });
    go({ ...view, edit: 1 });
  };
  const openWork = async p => {
    const imgs = (await Promise.all(p.pids.map(async id => { const r = await getPhoto(id); return r ? fromBlob(r.blob, id) : null; }))).filter(Boolean);
    if (!imgs.length) { setNote('The photos for this project are missing.'); return; }
    setEdTab('photos'); setPool(imgs); setM({ ...p.m, t: findTemplate(p.m.tid) }); go({ ...view, edit: 1 });
  };
  const delWork = async id => { await delProject(id); setWork(await getProjects()); if (user) removeRemote(user.uid, id).catch(() => {}); };
  const save = t => pool.length ? quickSave(t, pool) : setNote('Add your photos first, then tap ⬇ on any design.');
  const toggleFav = id => setFavs(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]);
  const clear = async () => { if (!confirm('Remove all saved projects, photos and favorites from this phone?')) return; await clearAll(); setWork([]); setFavs([]); setPool([]); setM(null); setNote('All saved data removed.'); };
  const login = async () => { setAuthErr(''); try { await signIn(); } catch (e) { const t = explainAuth(e); setAuthErr(t); setNote(t); } };

  const editing = view.edit && m;
  const common = { pool, onOpen: open, favs, toggleFav, onSave: save };
  return (<>
    {hint && <div className="hint">On iPhone: tap Share, then “Add to Home Screen”. <button onClick={() => setHint(false)}>OK</button></div>}
    {note && <div className="hint" onClick={() => setNote('')}>{note}</div>}
    {editing
      ? <Editor m={m} setM={setM} pool={pool} addPhotos={addPhotos} replacePhoto={replacePhoto} back={() => history.back()} onSaved={onSaved} user={user} cloudOn={cloudOn} onSignIn={login} initialTab={edTab} />
      : <div className="page">
        {view.tab === 'home' && <Home {...common} onAi={t => open(t, 'ai')} onAdd={addPhotos} onRemove={removePhoto} work={work} onWork={openWork} openCol={id => go({ tab: 'templates', col: id })} toTab={toTab} inst={inst} onHint={() => setHint(true)} />}
        {view.tab === 'templates' && <Templates {...common} colId={view.col} openCol={id => go({ tab: 'templates', col: id })} />}
        {view.tab === 'effects' && <Effects {...common} />}
        {view.tab === 'work' && <Work work={work} onOpen={openWork} onDelete={delWork} sync={sync} />}
        {view.tab === 'more' && <More cloudOn={cloudOn} missing={missingConfig} domain={authDomain} appCheck={appCheckOn} authErr={authErr} user={user} sync={sync} onSignIn={login} onSignOut={() => signOut()} inst={inst} onHint={() => setHint(true)} onClear={clear} />}
        <nav className="nav">{TABS.map(([k, e, l]) => <button key={k} className={view.tab === k ? 'on' : ''} onClick={() => toTab(k)}><b>{e}</b>{l}</button>)}</nav>
      </div>}
  </>);
}
