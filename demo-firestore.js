/* Demo mode: a small in-browser stand-in for the Firebase modules the app imports
   (firebase-app, firebase-firestore, firebase-auth). Documents are kept in localStorage, so price data
   works without a Firebase project and never leaves the browser. Used only when no Firebase project is
   configured in config.js. Implements just the calls index.html makes. */

const STORE_KEY = 'rfq:demo:firestore:v1';
const DELETE = { __rfqDeleteField: true };
const watchers = new Set();

const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
function readAll() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (_) { return {}; } }
function writeAll(all) { try { localStorage.setItem(STORE_KEY, JSON.stringify(all)); } catch (_) { /* storage full or blocked */ } }
const isPlain = (v) => v && typeof v === 'object' && !Array.isArray(v);

function applyMerge(target, patch) {
  Object.keys(patch).forEach((k) => {
    const v = patch[k];
    if (v && v.__rfqDeleteField) delete target[k];
    else if (isPlain(v) && isPlain(target[k])) applyMerge(target[k], v);
    else if (isPlain(v)) { target[k] = {}; applyMerge(target[k], v); }
    else target[k] = clone(v);
  });
  return target;
}
function stripDeletes(obj) {
  const out = {};
  Object.keys(obj).forEach((k) => {
    const v = obj[k];
    if (v && v.__rfqDeleteField) return;
    out[k] = isPlain(v) ? stripDeletes(v) : clone(v);
  });
  return out;
}

function docSnap(path, data) {
  const id = path.split('/').pop();
  return { id, ref: { type: 'doc', path, id }, exists: () => data !== undefined, data: () => clone(data) };
}
function colSnap(colPath, all, prev) {
  const docs = Object.keys(all).filter((p) => p.startsWith(colPath + '/') && !p.slice(colPath.length + 1).includes('/'))
    .sort().map((p) => docSnap(p, all[p]));
  return {
    docs, size: docs.length, empty: docs.length === 0,
    forEach: (fn) => docs.forEach(fn),
    docChanges() {
      const seen = new Set();
      const out = [];
      docs.forEach((d) => {
        seen.add(d.ref.path);
        if (!(d.ref.path in prev)) out.push({ type: 'added', doc: d });
        else if (JSON.stringify(prev[d.ref.path]) !== JSON.stringify(d.data())) out.push({ type: 'modified', doc: d });
      });
      Object.keys(prev).forEach((p) => { if (!seen.has(p)) out.push({ type: 'removed', doc: docSnap(p, prev[p]) }); });
      return out;
    },
  };
}
function notify() { setTimeout(() => watchers.forEach((w) => w()), 0); }

export function initializeApp() { return { demo: true }; }
export function getFirestore() { return { demo: true }; }
export function getAuth() { return { demo: true }; }
export function signInAnonymously() { return Promise.resolve({ user: { uid: 'demo-anonymous' } }); }
export function deleteField() { return DELETE; }
export function collection(_db, ...parts) { return { type: 'col', path: parts.join('/') }; }
export function doc(_db, ...parts) { const path = parts.join('/'); return { type: 'doc', path, id: parts[parts.length - 1] }; }

export async function getDoc(ref) { return docSnap(ref.path, readAll()[ref.path]); }
export async function getDocs(ref) { return colSnap(ref.path, readAll(), {}); }
export async function setDoc(ref, data, opts) {
  const all = readAll();
  all[ref.path] = opts && opts.merge ? applyMerge(all[ref.path] || {}, data) : stripDeletes(data);
  writeAll(all); notify();
}
export async function updateDoc(ref, data) {
  const all = readAll();
  if (!(ref.path in all)) throw new Error('No document to update: ' + ref.path);
  const cur = all[ref.path];
  Object.keys(data).forEach((k) => {
    const v = data[k];
    const parts = k.split('.'); let t = cur;
    for (let i = 0; i < parts.length - 1; i++) { if (!isPlain(t[parts[i]])) t[parts[i]] = {}; t = t[parts[i]]; }
    const last = parts[parts.length - 1];
    if (v && v.__rfqDeleteField) delete t[last]; else t[last] = clone(v);
  });
  writeAll(all); notify();
}
export async function deleteDoc(ref) { const all = readAll(); delete all[ref.path]; writeAll(all); notify(); }

export function onSnapshot(ref, cb, errCb) {
  let prev = ref.type === 'col' ? null : undefined;
  let first = true;
  const fire = () => {
    try {
      const all = readAll();
      if (ref.type === 'col') {
        const snap = colSnap(ref.path, all, prev || {});
        const next = {}; snap.docs.forEach((d) => { next[d.ref.path] = d.data(); });
        const changed = first || JSON.stringify(next) !== JSON.stringify(prev || {});
        if (!changed) return;
        cb(snap); prev = next;
      } else {
        const cur = all[ref.path];
        if (!first && JSON.stringify(cur) === JSON.stringify(prev)) return;
        prev = clone(cur); cb(docSnap(ref.path, cur));
      }
      first = false;
    } catch (e) { if (errCb) errCb(e); }
  };
  watchers.add(fire);
  setTimeout(fire, 0);
  return () => watchers.delete(fire);
}

// Changes made in another tab.
window.addEventListener('storage', (e) => { if (e.key === STORE_KEY) notify(); });
