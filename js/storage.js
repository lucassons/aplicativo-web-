/* Forja — armazenamento dos projetos (IndexedDB, com reserva em localStorage)
   e das mídias enviadas (vídeos), guardadas à parte para o projeto continuar leve. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  let dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res) => {
      try {
        const req = indexedDB.open('forja', 2);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('sites')) db.createObjectStore('sites', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('media')) db.createObjectStore('media');
        };
        req.onsuccess = () => res(req.result);
        req.onerror = () => res(null);
        req.onblocked = () => res(null);
      } catch (e) {
        res(null);
      }
    });
    return dbp;
  }
  function tx(db, store, mode, fn) {
    return new Promise((res, rej) => {
      const t = db.transaction(store, mode);
      const st = t.objectStore(store);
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
      if (db) return tx(db, 'sites', 'readonly', (st) => st.get(id));
      return lsAll()[id];
    },
    async put(site) {
      site.updatedAt = Date.now();
      const copy = JSON.parse(JSON.stringify(site));
      const db = await open();
      if (db) {
        try {
          return await tx(db, 'sites', 'readwrite', (st) => st.put(copy));
        } catch (e) {
          // o IndexedDB recusou (memória cheia ou bloqueado): tenta o localStorage; se também não der, o erro sobe para o editor avisar
          const all2 = lsAll();
          all2[site.id] = copy;
          if (!u.store.set('sites', all2)) throw e;
          return;
        }
      }
      const all = lsAll();
      all[site.id] = copy;
      if (!u.store.set('sites', all)) {
        u.toast('Espaço do navegador cheio — baixe um backup (Minhas criações → Backup) para não perder.', 'warn', 6000);
        throw new Error('sem espaço para salvar');
      }
    },
    async del(id) {
      const db = await open();
      if (db) return tx(db, 'sites', 'readwrite', (st) => st.delete(id));
      const all = lsAll();
      delete all[id];
      u.store.set('sites', all);
    },
  };

  /* ---------- mídias (vídeos enviados) ----------
     No site, um vídeo enviado aparece como "media:<id>". Na pré-visualização vira um
     link blob: rápido; no site baixado, o vídeo vai embutido no próprio arquivo. */
  const mem = {}; // reserva em memória quando o navegador não tem IndexedDB
  const urls = {};
  const types = {};
  F.media = {
    isRef: (v) => typeof v === 'string' && v.startsWith('media:'),
    idOf: (v) => String(v).slice(6),
    async put(blob) {
      const id = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const db = await open();
      if (db) await tx(db, 'media', 'readwrite', (st) => st.put(blob, id));
      else {
        mem[id] = blob;
        if (!F.media._warned) {
          F.media._warned = true;
          u.toast('Este navegador não guarda fotos e vídeos depois de fechar. Baixe o site antes de sair.', 'warn', 6000);
        }
      }
      urls[id] = URL.createObjectURL(blob);
      types[id] = blob.type || 'video/mp4';
      return id;
    },
    // guarda uma mídia com um id já conhecido (restaurar backup)
    async putAs(id, blob) {
      const db = await open();
      if (db) await tx(db, 'media', 'readwrite', (st) => st.put(blob, id));
      else mem[id] = blob;
      urls[id] = URL.createObjectURL(blob);
      types[id] = blob.type || 'video/mp4';
      return id;
    },
    async get(id) {
      if (mem[id]) return mem[id];
      const db = await open();
      if (!db) return null;
      return tx(db, 'media', 'readonly', (st) => st.get(id));
    },
    url: (id) => urls[id] || '',
    urls: () => urls,
    // todas as referências "media:" usadas num site
    refs(site) {
      const out = new Set();
      const walk = (v) => {
        if (typeof v === 'string') {
          if (v.startsWith('media:')) out.add(v.slice(6));
        } else if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === 'object') Object.values(v).forEach(walk);
      };
      walk(site.sections);
      walk(site.backdrop || {});
      return Array.from(out);
    },
    // garante links blob: para a pré-visualização
    async preload(site) {
      for (const id of this.refs(site)) {
        if (urls[id]) continue;
        const b = await this.get(id);
        if (b) {
          urls[id] = URL.createObjectURL(b);
          types[id] = b.type || 'video/mp4';
        }
      }
      return urls;
    },
    // base64 de cada mídia, para embutir no site baixado ou no projeto .json
    async pack(site) {
      const out = {};
      for (const id of this.refs(site)) {
        const b = await this.get(id);
        if (!b) continue;
        const b64 = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(String(r.result).split(',')[1] || '');
          r.onerror = () => rej(r.error);
          r.readAsDataURL(b);
        });
        out[id] = { type: b.type || 'video/mp4', b64 };
      }
      return out;
    },
    async unpack(packed) {
      for (const id of Object.keys(packed || {})) {
        const { type, b64 } = packed[id];
        const bin = atob(b64);
        const u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        const blob = new Blob([u8], { type });
        const db = await open();
        if (db) await tx(db, 'media', 'readwrite', (st) => st.put(blob, id));
        else mem[id] = blob;
        urls[id] = URL.createObjectURL(blob);
        types[id] = type;
      }
    },
  };
})();
