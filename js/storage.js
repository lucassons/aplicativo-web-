/* Forja — armazenamento dos projetos (IndexedDB, com reserva em localStorage) */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  let dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res) => {
      try {
        const req = indexedDB.open('forja', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('sites', { keyPath: 'id' });
        req.onsuccess = () => res(req.result);
        req.onerror = () => res(null);
        req.onblocked = () => res(null);
      } catch (e) {
        res(null);
      }
    });
    return dbp;
  }
  function tx(db, mode, fn) {
    return new Promise((res, rej) => {
      const t = db.transaction('sites', mode);
      const st = t.objectStore('sites');
      const r = fn(st);
      t.oncomplete = () => res(r && r.result);
      t.onerror = () => rej(t.error);
    });
  }
  const lsAll = () => u.store.get('sites', {}) || {};

  F.db = {
    async all() {
      const db = await open();
      let list = [];
      if (db) {
        list = await new Promise((res) => {
          const out = [];
          const t = db.transaction('sites', 'readonly');
          const c = t.objectStore('sites').openCursor();
          c.onsuccess = () => {
            const cur = c.result;
            if (cur) {
              out.push(cur.value);
              cur.continue();
            } else res(out);
          };
          c.onerror = () => res(out);
        });
      } else list = Object.values(lsAll());
      return list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    },
    async get(id) {
      const db = await open();
      if (db) return tx(db, 'readonly', (st) => st.get(id));
      return lsAll()[id];
    },
    async put(site) {
      site.updatedAt = Date.now();
      const copy = JSON.parse(JSON.stringify(site));
      const db = await open();
      if (db) return tx(db, 'readwrite', (st) => st.put(copy));
      const all = lsAll();
      all[site.id] = copy;
      if (!u.store.set('sites', all)) u.toast('Espaço do navegador cheio — exporte o projeto (.json) para não perder.', 'warn', 5000);
    },
    async del(id) {
      const db = await open();
      if (db) return tx(db, 'readwrite', (st) => st.delete(id));
      const all = lsAll();
      delete all[id];
      u.store.set('sites', all);
    },
  };
})();
