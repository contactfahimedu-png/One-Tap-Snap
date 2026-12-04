// Gemini photo editing ("Nano Banana"). Two ways in, chosen automatically:
//  - "key":     the person's own Gemini API key (from Google AI Studio) kept only on this device.
//  - "account": Firebase AI Logic, available after Google sign-in (billed to the app owner's Firebase project).
import { cloudOn, firebaseApp } from './cloud.js';

const E = import.meta.env;
export const MODEL = E.VITE_GEMINI_IMAGE_MODEL || 'gemini-nano-banana-2.1';
export const DAILY_LIMIT = +E.VITE_AI_DAILY_LIMIT || 20;
const KEY = 'ss-gkey';
const BASE = 'Edit the attached photo as requested. Keep the same people, their faces, identity, expressions, pose and the overall composition unless the request clearly says otherwise. Do not add any text, captions, logos or watermarks. Return only the edited image. Request: ';

const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* storage unavailable */ } };
export const getKey = () => get(KEY);
export const setKey = k => put(KEY, (k || '').trim());
// own key wins (explicit choice and works at once); otherwise a signed-in Google account
export const aiMode = user => (getKey() ? 'key' : user && cloudOn ? 'account' : null);

const day = () => new Date().toISOString().slice(0, 10);
const ck = uid => `ss-ai-${uid}-${day()}`;
export const remaining = uid => Math.max(0, DAILY_LIMIT - (+get(ck(uid)) || 0));
const bump = uid => put(ck(uid), String((+get(ck(uid)) || 0) + 1));

const RATIOS = [['1:1', 1], ['2:3', 2 / 3], ['3:2', 3 / 2], ['3:4', .75], ['4:3', 4 / 3], ['4:5', .8], ['5:4', 1.25], ['9:16', 9 / 16], ['16:9', 16 / 9], ['21:9', 21 / 9]];
export const nearestRatio = r => RATIOS.reduce((a, b) => (Math.abs(b[1] - r) < Math.abs(a[1] - r) ? b : a))[0];
const fail = (code, message) => Object.assign(new Error(message || code), { code });

// Send a reduced copy (max 1536 px) so the request stays small and fast.
function prepare(im) {
  const s = Math.min(1, 1536 / Math.max(im.width, im.height)), c = document.createElement('canvas');
  c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  return { data: c.toDataURL('image/jpeg', .9).split(',')[1], mime: 'image/jpeg', ratio: nearestRatio(im.width / im.height) };
}

async function viaKey(text, p) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getKey() },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text }, { inlineData: { mimeType: p.mime, data: p.data } }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: p.ratio } } }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw fail('http/' + r.status, j.error?.message || r.statusText);
  const part = (j.candidates?.[0]?.content?.parts || []).find(x => x.inlineData || x.inline_data), d = part && (part.inlineData || part.inline_data);
  if (!d) throw fail('ai/no-image', j.promptFeedback?.blockReason || j.candidates?.[0]?.finishReason || '');
  return { b64: d.data, mime: d.mimeType || d.mime_type || 'image/png' };
}

async function viaAccount(text, p) {
  const [app, ai] = await Promise.all([firebaseApp(), import('firebase/ai')]);
  const model = ai.getGenerativeModel(ai.getAI(app, { backend: new ai.GoogleAIBackend() }), {
    model: MODEL, generationConfig: { responseModalities: [ai.ResponseModality.TEXT, ai.ResponseModality.IMAGE], imageConfig: { aspectRatio: p.ratio } },
  });
  const res = await model.generateContent([text, { inlineData: { data: p.data, mimeType: p.mime } }]);
  const parts = res.response.inlineDataParts?.();
  if (!parts?.length) throw fail('ai/no-image', res.response.promptFeedback?.blockReason || res.response.candidates?.[0]?.finishReason || '');
  return { b64: parts[0].inlineData.data, mime: parts[0].inlineData.mimeType || 'image/png' };
}

export async function editPhoto(im, prompt, mode, uid) {
  if (mode !== 'key' && mode !== 'account') throw fail('ai/not-ready');
  if (mode === 'account' && !remaining(uid)) throw fail('ai/daily-limit');
  const p = prepare(im), text = BASE + prompt;
  const out = await (mode === 'key' ? viaKey(text, p) : viaAccount(text, p));
  if (mode === 'account') bump(uid);
  return (await fetch(`data:${out.mime};base64,${out.b64}`)).blob();
}

export function explainAi(e) {
  const c = String(e?.code || ''), msg = String(e?.message || '');
  if (c === 'ai/daily-limit') return `Daily limit reached (${DAILY_LIMIT} AI edits). Try again tomorrow.`;
  if (c === 'ai/no-image') return 'Gemini did not return a picture' + (msg && msg !== c ? ` (${msg})` : '') + '. Try a different or simpler prompt, or another photo.';
  if (c === 'http/429' || /quota|RESOURCE_EXHAUSTED|limit: 0/i.test(msg)) return 'Gemini quota reached, or image editing needs billing on this key/project. Image models are not in the free tier. Check billing in Google AI Studio (or Firebase Blaze plan) and try again.';
  if (c === 'http/400' && /API key/i.test(msg)) return 'Gemini does not accept this API key. Create a new one in Google AI Studio and paste it again.';
  if (c === 'http/403' || /permission|PERMISSION_DENIED/i.test(msg)) return 'Gemini refused the request (permission). Check the API key, that the Gemini API is enabled for its project, and App Check settings if you use the account mode.';
  if (c === 'http/404' || /not found|no longer available/i.test(msg)) return `The model “${MODEL}” was not found. Set VITE_GEMINI_IMAGE_MODEL to a current Nano Banana model name.`;
  if (/app.?check|appCheck/i.test(c + msg)) return 'App Check blocked the request. Add the reCAPTCHA site key (VITE_RECAPTCHA_SITE_KEY) and register this site in Firebase → App Check.';
  if (/api-not-enabled|has not been used|SERVICE_DISABLED/i.test(c + msg)) return 'Firebase AI Logic is not enabled. Firebase console → Build → AI Logic → Get started, and choose the Gemini Developer API.';
  if (/Failed to fetch|NetworkError|network/i.test(msg)) return 'Network problem while reaching Gemini. Check your internet and try again.';
  return 'AI edit failed: ' + (c || msg || 'unknown error') + (c && msg ? ' — ' + msg.slice(0, 160) : '');
}
