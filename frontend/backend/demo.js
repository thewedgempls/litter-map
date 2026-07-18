// localStorage backend — no Firebase required.
// db.add() returns the new record so the caller can render it immediately.
var db = (() => {
  const KEY = 'litter_v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
  const save = d => localStorage.setItem(KEY, JSON.stringify(d));
  return {
    getAll: () => load().filter(r => !r.cleanedAt && Date.now() - r.timestamp < CFG.maxAgeMs),
    add: r => { const rec = {...r, cleanedAt: null, id: uid()}; const d = load(); d.push(rec); save(d); return rec; },
    update: (id, p) => { const d = load(), i = d.findIndex(r => r.id === id); if (i >= 0) { Object.assign(d[i], p); save(d); return d[i]; } return null; },
    markCleaned: id => { const d = load(), i = d.findIndex(r => r.id === id); if (i >= 0) { d[i].cleanedAt = Date.now(); save(d); } },
    markCleanedMany: ids => { const s = new Set(ids), d = load(), now = Date.now(); d.forEach(r => { if (s.has(r.id)) r.cleanedAt = now; }); save(d); },
  };
})();

function initBackend() {}
