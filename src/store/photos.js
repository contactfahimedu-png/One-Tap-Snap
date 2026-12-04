const rid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
export const fromBlob = (blob, pid) => new Promise(res => { const i = new Image(); i.onload = () => { i.pid = pid; i.blob = blob; res(i); }; i.onerror = () => res(null); i.src = URL.createObjectURL(blob); });
// Photos are shrunk to 2400px max so phones do not run out of memory.
export async function importPhoto(file) {
  const first = await fromBlob(file, rid()); if (!first) return null;
  const s = Math.min(1, 2400 / Math.max(first.width, first.height)); if (s >= 1) return first;
  const c = document.createElement('canvas'); c.width = Math.round(first.width * s); c.height = Math.round(first.height * s);
  c.getContext('2d').drawImage(first, 0, 0, c.width, c.height);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); return b ? fromBlob(b, first.pid) : first;
}
