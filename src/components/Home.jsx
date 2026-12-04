import { useMemo, useRef } from 'react';
import { TEMPLATES, COLLECTIONS } from '../data/templates.js';
import { Card } from './Preview.jsx';

export default function Home({ pool, onAi, onAdd, onRemove, work, onWork, onOpen, openCol, toTab, favs, toggleFav, onSave, inst, onHint }) {
  const file = useRef(), want = Math.min(pool.length, 6);
  const picks = useMemo(() => [...TEMPLATES].sort((a, b) => Math.abs(a.n - want) - Math.abs(b.n - want)).filter((_, i) => i % 4 === 0).slice(0, 6), [want]);
  const surprise = () => onOpen(picks[Math.random() * picks.length | 0]);
  return (
    <div className="gal">
      <header>
        <h1>SnapStyle Studio<small>Your Photo. Your Style. Your Story. · v4</small></h1>
        {inst.canInstall && <button onClick={inst.install}>Install app</button>}
        {inst.showIosHint && <button onClick={onHint}>Install app</button>}
      </header>
      <div className="steps"><span className={pool.length ? 'done' : 'now'}><i>{pool.length ? '✓' : 1}</i>Add photos</span><span className={pool.length ? 'now' : ''}><i>2</i>Pick a design</span><span><i>3</i>Download</span></div>
      <input ref={file} type="file" multiple accept="image/jpeg,image/png,image/webp" hidden onChange={e => { onAdd([...e.target.files]); e.target.value = ''; }} />
      {pool.length === 0
        ? <section className="hero"><h2>Make your photo look amazing in one tap</h2><p>Add 1 or more photos. Every design will be made with your photos automatically.</p><button className="p big" onClick={() => file.current.click()}>＋ Add your photos</button></section>
        : <section className="panelc">
            <div className="pstrip">{pool.map((im, i) => <div className="pw" key={im.pid}><img src={im.src} alt="" /><button className="x" aria-label="Remove photo" onClick={() => onRemove(i)}>×</button></div>)}</div>
            <div className="row"><button onClick={() => file.current.click()}>＋ Add more</button><button className="p" onClick={surprise}>✨ Surprise me</button><button onClick={() => onAi(picks[0])}>🤖 AI edit</button></div>
          </section>}
      {work[0] && <section className="cont" onClick={() => onWork(work[0])}><img src={work[0].thumb} alt="" /><div><b>Continue editing</b><p>{work[0].name}</p></div><span>›</span></section>}
      <h3 className="sh">Collections</h3>
      <div className="hrow">{COLLECTIONS.map(c => <button key={c.id} className="mini" onClick={() => openCol(c.id)}><b>{c.emoji}</b>{c.name}<small>{c.items.length}</small></button>)}</div>
      <h3 className="sh">{pool.length ? `Picks for ${want} photo${want > 1 ? 's' : ''}` : 'Popular designs'}</h3>
      <div className="grid">{picks.map(t => <Card key={t.id} t={t} pool={pool} fav={favs.includes(t.id)} onFav={toggleFav} onOpen={onOpen} onSave={onSave} />)}</div>
      <div className="row c"><button onClick={() => toTab('templates')}>Browse all {TEMPLATES.length} designs</button><button onClick={() => toTab('effects')}>Try effects ✨</button></div>
    </div>);
}
