import { useMemo, useState } from 'react';
import { COLLECTIONS } from '../data/templates.js';
import { Card, Preview } from './Preview.jsx';

function Folders({ pool, openCol }) {
  return (<div className="gal"><header><h1>Templates<small>Pick a collection</small></h1></header>
    <div className="folders">{COLLECTIONS.map(c => (
      <div key={c.id} className="fold" onClick={() => openCol(c.id)}><Preview t={c.items[0]} pool={pool} w={200} /><div><b>{c.emoji} {c.name}</b><small>{c.items.length} designs</small></div></div>))}</div></div>);
}

function Collection({ col, pool, onOpen, favs, toggleFav, onSave }) {
  const [f, setF] = useState('All'), want = Math.min(pool.length, 6);
  const list = useMemo(() => col.items.filter(t => f === 'All' || (f === '★ Saved' ? favs.includes(t.id) : f === '3+ photos' ? t.n >= 3 : t.n === +f[0]))
    .sort((a, b) => pool.length ? Math.abs(a.n - want) - Math.abs(b.n - want) : 0), [col, f, favs, pool.length, want]);
  return (<div className="gal"><header><button onClick={() => history.back()}>← Back</button><h1>{col.emoji} {col.name}<small>{col.items.length} designs</small></h1></header>
    <div className="chips">{['All', '1 photo', '2 photos', '3+ photos', '★ Saved'].map(c => <button key={c} className={c === f ? 'on' : ''} onClick={() => setF(c)}>{c}</button>)}</div>
    <p className="note">Tap a design to edit · tap ⬇ to download instantly</p>
    <div className="grid">{list.map(t => <Card key={t.id} t={t} pool={pool} fav={favs.includes(t.id)} onFav={toggleFav} onOpen={onOpen} onSave={onSave} />)}</div>
    {!list.length && <p className="note">No designs here.</p>}</div>);
}

export default function Templates({ colId, ...p }) {
  const col = COLLECTIONS.find(c => c.id === colId);
  return col ? <Collection col={col} {...p} /> : <Folders {...p} />;
}
