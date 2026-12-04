import { STYLES } from './styles.js';
import { LAYOUTS } from './layouts.js';
// Layout-major order so neighbours in the gallery look different.
export const TEMPLATES = LAYOUTS.flatMap(l => STYLES.map(st => ({
  id: `${st.id}-${l.id}`, name: `${st.name} ${l.name}`, style: st, layout: l,
  n: l.slots(1080, 1920).length, tags: [...new Set([...st.tags, ...l.tags])], text: st.caption, font: st.font,
  color: l.light ? '#ffffff' : st.text, size: l.light ? 84 : st.size, tx: l.tp[0], ty: l.tp[1], fx: st.fx,
})));
export const CHIPS = ['All', '★ Saved', 'Aesthetic', 'Dark', 'Polaroid', 'Film', 'Collage', 'Scrapbook', 'Pastel', 'Vintage', 'Romantic', 'Minimal'];
export const FONTS = ['Caveat', 'Dancing Script', 'Cormorant Garamond', 'Playfair Display', 'Inter', 'Oswald', 'Bebas Neue', 'Special Elite'];
export const COLLECTIONS = [
  { id: 'aesthetic', name: 'Aesthetic', emoji: '🌿', tag: 'Aesthetic' }, { id: 'polaroid', name: 'Polaroid', emoji: '📷', tag: 'Polaroid' },
  { id: 'film', name: 'Film & Booth', emoji: '🎞', tag: 'Film' }, { id: 'collage', name: 'Collage', emoji: '🧩', tag: 'Collage' },
  { id: 'scrapbook', name: 'Scrapbook', emoji: '📎', tag: 'Scrapbook' }, { id: 'dark', name: 'Dark & Moody', emoji: '🌙', tag: 'Dark' },
  { id: 'pastel', name: 'Pastel', emoji: '🍑', tag: 'Pastel' }, { id: 'vintage', name: 'Vintage', emoji: '📻', tag: 'Vintage' },
  { id: 'romantic', name: 'Romantic', emoji: '💗', tag: 'Romantic' }, { id: 'minimal', name: 'Minimal', emoji: '◻️', tag: 'Minimal' },
].map(c => ({ ...c, items: TEMPLATES.filter(t => t.tags.includes(c.tag)) }));
