import { LOOK_TEMPLATES } from '../data/effects.js';
import { Card } from './Preview.jsx';
export default function Effects({ pool, onOpen, onSave, onAdd }) {
  return (<div className="gal"><header><h1>Effects<small>One-tap looks: filter + film, glow, hearts, snow…</small></h1></header>
    {!pool.length && <p className="note">Add photos on Home to see these looks on your own picture.</p>}
    <div className="grid">{LOOK_TEMPLATES.map(t => <Card key={t.id} t={t} pool={pool} onOpen={onOpen} onSave={onSave} />)}</div>
    <p className="note">After opening a look you can add or remove effects and change their strength in <b>Look</b>.</p></div>);
}
