/* Forja — backup e restauração de todas as criações (sites, apps, sistemas, bancos), com as fotos e os vídeos enviados.
   O arquivo é um .zip comum (sem compressão): forja-backup.json + media/. Também lê o .zip recompactado por outro programa. As chaves de IA e os tokens do GitHub/Netlify NÃO entram. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const td = new TextDecoder();

  async function exportAll() {
    const sites = await F.db.all();
    if (!sites.length) return { empty: true };
    const ids = new Set();
    sites.forEach((s) => F.media.refs(s).forEach((id) => ids.add(id)));
    const files = [];
    const media = {};
    for (const id of ids) {
      const blob = await F.media.get(id);
      if (!blob) continue;
      media[id] = { type: blob.type || '', size: blob.size };
      files.push({ name: 'media/' + id, data: new Uint8Array(await blob.arrayBuffer()) });
    }
    const pub = Object.assign({}, u.store.get('pub', {}) || {});
    delete pub.ghToken;
    delete pub.nfToken;
    const meta = { app: 'forja', v: 1, at: Date.now(), sites, media, dbList: u.store.get('dbList', []) || [], fbDefault: u.store.get('fbDefault', null), pub };
    files.unshift({ name: 'forja-backup.json', data: JSON.stringify(meta) });
    const hj = new Date(); // data do aparelho (no Brasil, depois das 21h o UTC já é o dia seguinte)
    const name = 'forja-backup-' + hj.getFullYear() + '-' + String(hj.getMonth() + 1).padStart(2, '0') + '-' + String(hj.getDate()).padStart(2, '0') + '.zip';
    const blob = F.publish.zip(files);
    const r = await u.saveFile(name, blob, 'application/zip');
    if (r === 'saved') u.store.set('lastBackup', Date.now());
    return { saved: r === 'saved', sites: sites.length, media: Object.keys(media).length, bytes: blob.size, name };
  }

  // lê o .zip: o que o Forja grava (sem compressão) e também o .zip recompactado por outro programa
  // (compressão “deflate”, a de todo celular/computador) e com uma pasta por fora
  const inflate = async (data) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  async function readZip(file) {
    const buf = new Uint8Array(await file.arrayBuffer());
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    let e = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('Esse arquivo não é um backup do Forja (.zip).');
    const n = dv.getUint16(e + 10, true);
    let p = dv.getUint32(e + 16, true);
    const out = {};
    for (let i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('O backup está corrompido.');
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const size = dv.getUint32(p + 24, true);
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
      const off = dv.getUint32(p + 42, true);
      const name = td.decode(buf.subarray(p + 46, p + 46 + nl));
      const comp = method === 8 && typeof DecompressionStream === 'function';
      if (method !== 0 && !comp) throw new Error('Este .zip foi recompactado de um jeito que este navegador não lê. Use o arquivo original do backup do Forja.');
      const lnl = dv.getUint16(off + 26, true), lxl = dv.getUint16(off + 28, true);
      const start = off + 30 + lnl + lxl;
      p += 46 + nl + xl + cl;
      if (name.endsWith('/') || name.startsWith('__MACOSX/')) continue; // pastas e lixo do Mac
      out[name] = method === 0 ? buf.subarray(start, start + size) : await inflate(buf.subarray(start, start + csize));
    }
    // backup dentro de uma pasta (descompactou e compactou de novo): tira a pasta da frente dos nomes
    if (!out['forja-backup.json']) {
      const k = Object.keys(out).find((x) => /(^|\/)forja-backup\.json$/.test(x));
      if (k) {
        const pre = k.slice(0, k.length - 'forja-backup.json'.length);
        const fixed = {};
        Object.keys(out).forEach((x) => { if (x.startsWith(pre)) fixed[x.slice(pre.length)] = out[x]; });
        return fixed;
      }
    }
    return out;
  }

  async function importFile(file) {
    const z = await readZip(file);
    if (!z['forja-backup.json']) throw new Error('Esse .zip não tem o backup do Forja (falta forja-backup.json).');
    let meta;
    try {
      meta = JSON.parse(td.decode(z['forja-backup.json']));
    } catch (e) {
      throw new Error('O backup está corrompido (não consegui ler a lista de criações).');
    }
    if (!meta || meta.app !== 'forja' || !Array.isArray(meta.sites)) throw new Error('Esse arquivo não é um backup do Forja.');
    // fotos e vídeos primeiro (as criações apontam para eles)
    let nm = 0;
    for (const [id, info] of Object.entries(meta.media || {})) {
      const bytes = z['media/' + id];
      if (!bytes) continue;
      await F.media.putAs(id, new Blob([bytes], { type: info.type || 'application/octet-stream' }));
      nm++;
    }
    let novos = 0, atualizados = 0, iguais = 0;
    for (const s of meta.sites) {
      if (!s || !s.id || !s.sections) continue;
      const cur = await F.db.get(s.id);
      if (!cur) {
        await F.db.put(Object.assign({}, s, { updatedAt: s.updatedAt }));
        novos++;
      } else if ((s.updatedAt || 0) > (cur.updatedAt || 0)) {
        await F.db.put(s);
        atualizados++;
      } else iguais++;
    }
    // bancos de dados salvos que ainda não existem aqui
    const L = F.sysui.dbs();
    (meta.dbList || []).forEach((x) => {
      if (x && x.url && x.key && !L.some((y) => y.url === x.url)) L.push({ id: x.id || 'db' + Date.now().toString(36), name: x.name || 'Banco ' + (L.length + 1), url: x.url, key: x.key, admin: x.admin || '', def: false });
    });
    F.sysui.dbsSave(L);
    if (meta.fbDefault && meta.fbDefault.p && F.fb && F.fb.valid(meta.fbDefault.p, meta.fbDefault.k) && !u.store.get('fbDefault', null)) u.store.set('fbDefault', { p: meta.fbDefault.p, k: meta.fbDefault.k });
    return { novos, atualizados, iguais, midias: nm, total: meta.sites.length, data: meta.at };
  }

  // há quanto tempo foi o último backup (para lembrar)
  function dias() {
    const t = u.store.get('lastBackup', 0);
    return t ? Math.floor((Date.now() - t) / 864e5) : null;
  }

  F.backup = { exportAll, importFile, readZip, dias };
})();
