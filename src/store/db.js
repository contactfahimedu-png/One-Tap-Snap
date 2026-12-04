// Local storage of projects and photos (IndexedDB). Works with no login.
const open = () => new Promise((res, rej) => { const r = indexedDB.open('snapstyle2', 1); r.onupgradeneeded = () => { r.result.createObjectStore('projects', { keyPath: 'id' }); r.result.createObjectStore('photos', { keyPath: 'id' }); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = async (store, mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error); }); };
const known = new Set();
export const putPhoto = async (id, blob) => { if (known.has(id)) return; await tx('photos', 'readwrite', s => s.put({ id, blob })); known.add(id); };
export const getPhoto = id => tx('photos', 'readonly', s => s.get(id));
export const putProject = p => tx('projects', 'readwrite', s => s.put(p));
export const getProjects = () => tx('projects', 'readonly', s => s.getAll()).then(a => (a || []).sort((x, y) => y.updated - x.updated)).catch(() => []);
export const delProject = id => tx('projects', 'readwrite', s => s.delete(id));
export const clearAll = async () => { known.clear(); await tx('projects', 'readwrite', s => s.clear()); await tx('photos', 'readwrite', s => s.clear()); };
