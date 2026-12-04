import { useEffect, useMemo, useRef, useState } from 'react';
import { TEMPLATES, CHIPS } from '../data/templates.js';
import { render } from '../editor/render.js';

export const modelOf = (t, pool, o = {}) => ({ W: 1080, H: 1920, t, pool, assign: null, adj: [], text: t.text, font: t.font, color: t.color, size: t.size, tx: t.tx, ty: t.ty, fx: t.fx, sel: -1, ...o });
const VERSION = 'v3';

async function quickSave(t, pool) {
  await document.fonts.load(`500 40px "${t.font}"`).catch(() => {});
  const o = document.createElement('canvas'); render(o, modelOf(t, pool), 1);
  const b = await new Promise(r => o.toBlob(r, 'image/png')); if (!b) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `snapstyle-${t.id}.png`; a.click();
}

function Thumb({ t, pool, fav, onFav, onOpen, onSave }) {
  const ref = useRef(), [vis, setVis] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); io.disconnect(); } }, { rootMargin: '300px' }); io.observe(ref.current); return () => io.disconnect(); }, []);
  useEffect(() => { if (!vis) return; let ok = true; document.fonts.load(`500 40px "${t.font}"`).catch(() => {}).then(() => ok && render(ref.current, modelOf(t, pool), 1 / 4.5)); return () => { ok = false; }; }, [vis, pool, t]);
  return (
    <div className="th">
      <canvas ref={ref} width={240} height={427} onClick={() => onOpen(t)} aria-label={t.name} />
      <button className="fv" aria-label="Save template" onClick={() => onFav(t.id)}>{fav ? '★' : '☆'}</button>
      <button className="dl" aria-label="Download this design" onClick={() => onSave(t)}>⬇</button>
      <small>{t.name} · {t.n} photo{t.n > 1 ? 's' : ''}</small>
    </div>);
}

export default function Gallery({ pool, onAdd, onOpen, favs, toggleFav, inst, onShowHint, onNote }) {
  const [chip, setChip] = useState('All'), file = useRef(), want = Math.min(pool.length, 6);
  const list = useMemo(() => TEMPLATES.filter(t => chip === 'All' || (chip === '★ Saved' ? favs.includes(t.id) : t.tags.includes(chip)))
    .sort((a, b) => pool.length ? Math.abs(a.n - want) - Math.abs(b.n - want) : 0), [chip, favs, pool.length, want]);
  const save = t => pool.length ? quickSave(t, pool) : onNote('Add your photos first, then tap ⬇ on any design.');
  const surprise = () => onOpen(list[Math.random() * Math.min(24, list.length) | 0]);
  return (
    <div className="gal">
      <header>
        <h1>SnapStyle Studio<small>Your Photo. Your Style. Your Story. · {VERSION}</small></h1>
        {inst.canInstall && <button onClick={inst.install}>Install app</button>}
        {inst.showIosHint && <button onClick={onShowHint}>Install app</button>}
      </header>
      <div className="steps"><span className={pool.length ? 'done' : 'now'}><i>{pool.length ? '✓' : 1}</i>Add photos</span><span className={pool.length ? 'now' : ''}><i>2</i>Pick a design</span><span><i>3</i>Download</span></div>
      <input ref={file} type="file" multiple accept="image/jpeg,image/png,image/webp" hidden onChange={e => { onAdd([...e.target.files]); e.target.value = ''; }} />
      {pool.length === 0
        ? <section className="hero"><h2>Make your photo look amazing in one tap</h2><p>Add 1 or more photos. Every design below will be made with your photos automatically.</p><button className="p big" onClick={() => file.current.click()}>＋ Add your photos</button></section>
        : <section className="bar2"><b>✓ {pool.length} photo{pool.length > 1 ? 's' : ''} added</b><button onClick={() => file.current.click()}>Add more</button><button className="p" onClick={surprise}>✨ Surprise me</button></section>}
      <div className="chips">{CHIPS.map(c => <button key={c} className={c === chip ? 'on' : ''} onClick={() => setChip(c)}>{c}</button>)}</div>
      <p className="note">{list.length} designs{pool.length ? ` · best matches for ${want} photo${want > 1 ? 's' : ''} first` : ''} · tap a design to edit, tap ⬇ to download instantly</p>
      <div className="grid">{list.map(t => <Thumb key={t.id} t={t} pool={pool} fav={favs.includes(t.id)} onFav={toggleFav} onOpen={onOpen} onSave={save} />)}</div>
      {!list.length && <p className="note">Nothing saved yet. Tap ☆ on a design.</p>}
    </div>);
}
