import { useEffect, useRef, useState } from 'react';
import { render } from '../editor/render.js';

export const modelOf = (t, pool) => ({ W: 1080, H: 1920, t, pool, assign: null, adj: [], text: t.text, font: t.font, color: t.color, size: t.size, tx: t.tx, ty: t.ty, fx: t.fx, fxs: t.fxs || [], amt: t.amt ?? .6, sel: -1 });

export async function quickSave(t, pool) {
  await document.fonts.load(`500 40px "${t.font}"`).catch(() => {});
  const o = document.createElement('canvas'); render(o, modelOf(t, pool), 1);
  const b = await new Promise(r => o.toBlob(r, 'image/png')); if (!b) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `snapstyle-${t.id}.png`; a.click();
}

// Canvas that draws itself only when scrolled into view (lazy previews).
export function Preview({ t, pool, w = 240, onClick }) {
  const ref = useRef(), [vis, setVis] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); io.disconnect(); } }, { rootMargin: '300px' }); io.observe(ref.current); return () => io.disconnect(); }, []);
  useEffect(() => { if (!vis) return; let ok = true; document.fonts.load(`500 40px "${t.font}"`).catch(() => {}).then(() => ok && render(ref.current, modelOf(t, pool), w / 1080)); return () => { ok = false; }; }, [vis, pool, t, w]);
  return <canvas ref={ref} width={w} height={Math.round(w * 16 / 9)} onClick={onClick} aria-label={t.name} />;
}

export function Card({ t, pool, fav, onFav, onOpen, onSave }) {
  return (
    <div className="th">
      <Preview t={t} pool={pool} onClick={() => onOpen(t)} />
      {onFav && <button className="fv" aria-label="Save template" onClick={() => onFav(t.id)}>{fav ? '★' : '☆'}</button>}
      {onSave && <button className="dl" aria-label="Download this design" onClick={() => onSave(t)}>⬇</button>}
      <small>{t.name}{t.tags?.length ? ` · ${t.n} photo${t.n > 1 ? 's' : ''}` : ''}</small>
    </div>);
}
