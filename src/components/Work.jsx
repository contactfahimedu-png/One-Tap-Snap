export default function Work({ work, onOpen, onDelete, sync }) {
  return (<div className="gal"><header><h1>My Work<small>Saved automatically on this phone{sync ? ' · ' + sync : ''}</small></h1></header>
    {!work.length && <p className="note">Nothing yet. Your edits are saved here automatically, so you can continue anytime.</p>}
    <div className="grid">{work.map(p => (<div className="th" key={p.id}><img className="wi" src={p.thumb} alt={p.name} onClick={() => onOpen(p)} /><button className="fv" aria-label="Delete" onClick={() => onDelete(p.id)}>🗑</button><small>{p.name} · {new Date(p.updated).toLocaleDateString()}</small></div>))}</div></div>);
}
