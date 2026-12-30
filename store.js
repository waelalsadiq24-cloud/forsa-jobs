import { firebaseConfig } from './firebase-config.js';
export const DEMO = !firebaseConfig.apiKey;
const CHUNK = 700000;
export const MAX_CV = 3 * 1024 * 1024;

const readB64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
const split = s => { const a = []; for (let i = 0; i < s.length; i += CHUNK) a.push(s.slice(i, i + CHUNK)); return a; };
const newest = a => a.sort((x, y) => y.created - x.created);

function demo() {
  const get = k => { try { return JSON.parse(localStorage.getItem('mj_' + k)) || []; } catch { return []; } };
  const set = (k, v) => localStorage.setItem('mj_' + k, JSON.stringify(v));
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  return {
    async jobs(all) { return newest(get('jobs').filter(j => all || j.active)); },
    async saveJob(j) { const a = get('jobs'); const i = a.findIndex(x => x.id === j.id); if (i < 0) a.push({ ...j, id: id(), created: Date.now() }); else a[i] = { ...a[i], ...j }; set('jobs', a); },
    async deleteJob(i) { set('jobs', get('jobs').filter(j => j.id !== i)); },
    async apply(data, file) { const a = get('apps'); a.push({ ...data, id: id(), created: Date.now(), cv: split(await readB64(file)) }); set('apps', a); },
    async apps() { return newest(get('apps')); },
    async cv(a) { return a.cv.join(''); },
    async deleteApp(a) { set('apps', get('apps').filter(x => x.id !== a.id)); },
    onAuth(cb) { cb(true); }, async login() {}, async logout() {}
  };
}

async function live() {
  const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const [{ initializeApp }, F, A] = await Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-firestore.js'), import(base + 'firebase-auth.js')]);
  const app = initializeApp(firebaseConfig), db = F.getFirestore(app), auth = A.getAuth(app);
  const rows = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
  return {
    async jobs(all) { const c = F.collection(db, 'jobs'); return newest(rows(await F.getDocs(all ? c : F.query(c, F.where('active', '==', true))))); },
    async saveJob({ id, ...j }) { if (id) await F.updateDoc(F.doc(db, 'jobs', id), j); else await F.addDoc(F.collection(db, 'jobs'), { ...j, created: Date.now() }); },
    async deleteJob(id) { await F.deleteDoc(F.doc(db, 'jobs', id)); },
    async apply(data, file) {
      const parts = split(await readB64(file)), ref = F.doc(F.collection(db, 'applications')), b = F.writeBatch(db);
      b.set(ref, { ...data, chunks: parts.length, created: Date.now() });
      parts.forEach((d, i) => b.set(F.doc(ref, 'chunks', String(i)), { data: d }));
      await b.commit();
    },
    async apps() { return newest(rows(await F.getDocs(F.collection(db, 'applications')))); },
    async cv(a) { let s = ''; for (let i = 0; i < a.chunks; i++) s += (await F.getDoc(F.doc(db, 'applications', a.id, 'chunks', String(i)))).data().data; return s; },
    async deleteApp(a) { const b = F.writeBatch(db); for (let i = 0; i < a.chunks; i++) b.delete(F.doc(db, 'applications', a.id, 'chunks', String(i))); b.delete(F.doc(db, 'applications', a.id)); await b.commit(); },
    onAuth(cb) { A.onAuthStateChanged(auth, async u => { if (!u) return cb(false); const ok = await F.getDoc(F.doc(db, 'admins', u.uid)).then(d => d.exists()).catch(() => false); if (!ok) { alert('هذا الحساب مو حساب مدير'); await A.signOut(auth); return; } cb(true); }); },
    async login(e, p) { await A.signInWithEmailAndPassword(auth, e, p); },
    async logout() { await A.signOut(auth); }
  };
}
export const getStore = () => DEMO ? Promise.resolve(demo()) : live();
