import { STYLES } from './styles.js';
import { LAYOUTS } from './layouts.js';
import { TEMPLATES } from './templates.js';
export const EFFECTS = [['grain', 'Film grain', '🎞'], ['vignette', 'Vignette', '🌑'], ['leak', 'Light leak', '🌅'], ['dust', 'Dust', '✨'], ['glow', 'Soft glow', '💫'], ['bokeh', 'Bokeh', '🔆'], ['fade', 'Faded', '🌫'], ['vhs', 'VHS', '📼'], ['sparkle', 'Sparkles', '⭐'], ['hearts', 'Hearts', '💗'], ['snow', 'Snow', '❄️']];
export const LOOKS = [
  { id: 'dreamy', name: 'Dreamy', fx: 'Warm', effects: ['glow', 'sparkle', 'fade'], amt: .7 },
  { id: 'film90', name: 'Film 90s', fx: 'Vintage', effects: ['grain', 'leak', 'dust'], amt: .7 },
  { id: 'vhs', name: 'VHS Night', fx: 'Cinematic', effects: ['vhs', 'grain', 'vignette'], amt: .7 },
  { id: 'golden', name: 'Golden Hour', fx: 'Warm', effects: ['leak', 'glow', 'vignette'], amt: .6 },
  { id: 'noir', name: 'Noir', fx: 'Black & white', effects: ['grain', 'vignette', 'dust'], amt: .7 },
  { id: 'love', name: 'Lovestruck', fx: 'Warm', effects: ['hearts', 'glow', 'bokeh'], amt: .6 },
  { id: 'winter', name: 'Winter', fx: 'Cool', effects: ['snow', 'glow', 'fade'], amt: .7 },
  { id: 'night', name: 'Night Lights', fx: 'Moody', effects: ['bokeh', 'sparkle', 'vignette'], amt: .7 },
  { id: 'matte', name: 'Soft Matte', fx: 'Original', effects: ['fade', 'grain'], amt: .6 },
  { id: 'moody', name: 'Dark Moody', fx: 'Moody', effects: ['vignette', 'grain', 'leak'], amt: .8 },
];
const base = STYLES.find(s => s.id === 'charcoal'), bleed = LAYOUTS.find(l => l.id === 'bleed');
export const LOOK_TEMPLATES = LOOKS.map(l => ({ id: 'look-' + l.id, name: l.name, style: base, layout: bleed, tags: [], n: 1, text: '', font: 'Playfair Display', color: '#ffffff', size: 84, tx: .5, ty: .88, fx: l.fx, fxs: l.effects, amt: l.amt }));
export const findTemplate = id => TEMPLATES.find(t => t.id === id) || LOOK_TEMPLATES.find(t => t.id === id) || TEMPLATES[0];
