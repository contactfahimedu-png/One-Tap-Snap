import { useEffect, useRef, useState } from 'react';
import { AI_CATEGORIES } from '../data/aiPrompts.js';
import { aiMode, editPhoto, explainAi, getKey, setKey, remaining, MODEL, DAILY_LIMIT } from '../store/ai.js';

const CONSENT = 'ss-ai-ok';
const agreed = () => { try { return localStorage.getItem(CONSENT) === '1'; } catch { return false; } };

// Gemini photo editing tab: pick an idea (or write your own), edit the photo of the selected frame, then use the result in that frame.
export default function AiPanel({ m, pool, user, cloudOn, onSignIn, onUse }) {
  const [cat, setCat] = useState(AI_CATEGORIES[0].id), [prompt, setPrompt] = useState(''), [pick, setPick] = useState(null);
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [results, setResults] = useState([]), [sel, setSel] = useState(0);
  const [agree, setAgree] = useState(agreed), [keyIn, setKeyIn] = useState(''), [, redraw] = useState(0), [orig, setOrig] = useState(false);
  const urls = useRef([]);
  useEffect(() => () => urls.current.forEach(URL.revokeObjectURL), []);

  const mode = aiMode(user), n = Math.max(1, pool.length);
  const idx = Math.min(pick ?? (m.assign?.[m.sel] ?? m.sel % n), pool.length - 1), im = pool[idx];
  const group = AI_CATEGORIES.find(c => c.id === cat), res = results[sel];

  const run = async () => {
    if (!im) return; if (!prompt.trim()) { setErr('Tap an idea above or write what you want first.'); return; }
    setBusy(true); setErr('');
    try {
      const blob = await editPhoto(im, prompt.trim(), mode, user?.uid), url = URL.createObjectURL(blob); urls.current.push(url);
      setResults(a => [{ url, blob, from: idx, prompt: prompt.trim() }, ...a]); setSel(0); setOrig(false); redraw(x => x + 1);
    } catch (e) { setErr(explainAi(e)); }
    setBusy(false);
  };
  const consent = () => { try { localStorage.setItem(CONSENT, '1'); } catch { /* storage unavailable */ } setAgree(true); };
  const saveKey = () => { setKey(keyIn); setKeyIn(''); setErr(''); redraw(x => x + 1); };
  const download = () => { const a = document.createElement('a'); a.href = res.url; a.download = 'snapstyle-ai.png'; a.click(); };
  const use = () => { onUse(res.blob); setPick(null); };

  if (!pool.length) return <p className="note">Add a photo first (🖼 Photos tab), then come back to edit it with Gemini AI.</p>;
  return (<>
    <div className="aihead"><b>🤖 Gemini AI</b><small>{mode === 'key' ? 'using your own key' : mode === 'account' ? `signed in${user?.email ? ' · ' + user.email : ''} · ${remaining(user.uid)}/${DAILY_LIMIT} left today` : 'not connected'}</small></div>

    {!mode && <div className="aibox">
      {cloudOn
        ? <><p>Sign in with your Google account to use Gemini inside SnapStyle.</p><button className="p" onClick={onSignIn}>Sign in with Google</button></>
        : <p>Google sign-in is not set up in this copy of the app yet (see README). You can still use Gemini with your own key:</p>}
    </div>}

    {mode && !agree && <div className="aibox"><p>Privacy: the photo you edit is sent to Google’s Gemini service to create the result. Nothing is sent until you tap Edit.</p><button className="p" onClick={consent}>OK, I understand</button></div>}

    {mode && agree && <>
      <label>Photo to edit (frame {m.sel + 1})</label>
      <div className="strip">{pool.map((p, i) => <img key={p.pid} src={p.src} alt="" className={i === idx ? 'sel' : ''} onClick={() => setPick(i)} />)}</div>
      <label>Ideas</label>
      <div className="chips">{AI_CATEGORIES.map(c => <button key={c.id} className={c.id === cat ? 'on' : ''} onClick={() => setCat(c.id)}>{c.emoji} {c.name}</button>)}</div>
      <div className="chips wrapc">{group.prompts.map(([l, t]) => <button key={l} className={t === prompt ? 'on' : ''} onClick={() => setPrompt(t)}>{l}</button>)}</div>
      <label>Your prompt (English works best — you can edit or combine ideas)</label>
      <textarea rows={3} value={prompt} placeholder="e.g. Make it look like a soft pastel aesthetic photo" onChange={e => setPrompt(e.target.value)} />
      <div className="row"><button className="p" disabled={busy} onClick={run}>{busy ? 'Editing… (10–40 s)' : results.length ? '✨ Edit again' : '✨ Edit with Gemini'}</button></div>
      {err && <p className="aierr">{err}</p>}

      {res && <>
        <div className="aires"><img src={orig ? pool[res.from]?.src : res.url} alt="AI result" />
          <button className="aitog" onPointerDown={() => setOrig(true)} onPointerUp={() => setOrig(false)} onPointerLeave={() => setOrig(false)} onPointerCancel={() => setOrig(false)}>Hold to see original</button></div>
        {results.length > 1 && <div className="strip">{results.map((r, i) => <img key={r.url} src={r.url} alt="" className={i === sel ? 'sel' : ''} onClick={() => setSel(i)} />)}</div>}
        <div className="row"><button className="p" onClick={use}>Use in frame {m.sel + 1}</button><button onClick={download}>Download</button></div>
        <p className="note">The edited photo is added to your photos, so the original stays available. AI results can look different from the original — check faces and details.</p>
      </>}
    </>}

    <details className="aikey" open={!mode}>
      <summary>Use my own Gemini key{getKey() ? ' (saved)' : ''}</summary>
      <p className="note">Create a key in Google AI Studio, paste it here. It is saved only on this device and sent only to Google. Image editing models need billing on the key’s project. Model: {MODEL}</p>
      {getKey() && <div className="row"><button onClick={() => { setKey(''); redraw(x => x + 1); }}>Remove saved key</button></div>}
      {!getKey() && <div className="row"><input type="password" autoComplete="off" placeholder="Paste Gemini API key" value={keyIn} onChange={e => setKeyIn(e.target.value)} style={{ flex: 1, minWidth: 0 }} /><button className="p" disabled={!keyIn.trim()} onClick={saveKey}>Save</button></div>}
    </details>
  </>);
}
