/* Forja — "scroll film": transforma um vídeo numa sequência de quadros (como os sites premiados).
   No site, os quadros são desenhados conforme a pessoa rola: liso, quadro a quadro, para frente e para trás.
   Formato do arquivo (.fsq): "FSQ1" + tamanho do cabeçalho (4 bytes) + cabeçalho JSON + imagens coladas. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const cache = {}; // id -> [urls dos quadros] (pré-visualização do editor)

  const canWebp = (() => {
    try {
      const c = document.createElement('canvas');
      c.width = c.height = 2;
      return c.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    } catch (e) {
      return false;
    }
  })();

  function pack(frames, w, h, type) {
    const sizes = frames.map((b) => b.length);
    const head = new TextEncoder().encode(JSON.stringify({ v: 1, w, h, n: frames.length, type, sizes }));
    const out = new Uint8Array(8 + head.length + sizes.reduce((a, b) => a + b, 0));
    out.set([70, 83, 81, 49], 0);
    new DataView(out.buffer).setUint32(4, head.length, true);
    out.set(head, 8);
    let off = 8 + head.length;
    frames.forEach((b) => {
      out.set(b, off);
      off += b.length;
    });
    return new Blob([out], { type: 'application/x-forja-seq' });
  }
  function unpack(u8) {
    if (u8[0] !== 70 || u8[1] !== 83 || u8[2] !== 81) return null;
    const len = new DataView(u8.buffer, u8.byteOffset).getUint32(4, true);
    const hd = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + len)));
    let off = 8 + len;
    hd.frames = hd.sizes.map((sz) => {
      const b = new Blob([u8.subarray(off, off + sz)], { type: hd.type });
      off += sz;
      return b;
    });
    return hd;
  }

  // vídeo (media:id, blob: ou URL) -> sequência de quadros guardada como mídia
  async function extract(ref, opts = {}) {
    let blob = null;
    if (/^media:/.test(ref)) blob = await F.media.get(ref.slice(6));
    else blob = await (await fetch(ref)).blob();
    if (!blob) throw new Error('vídeo não encontrado');
    const url = URL.createObjectURL(blob);
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.src = url;
    await new Promise((res, rej) => {
      v.onloadeddata = res;
      v.onerror = () => rej(new Error('o navegador não conseguiu abrir esse vídeo (use MP4 ou WebM)'));
      setTimeout(() => rej(new Error('o vídeo demorou demais para abrir')), 20000);
    });
    const dur = v.duration || 0;
    if (!dur || !v.videoWidth) throw new Error('vídeo vazio');
    const n = Math.max(40, Math.min(opts.max || 110, Math.round(dur * 12)));
    const W = Math.min(opts.width || 1280, v.videoWidth);
    const H = Math.round((W * v.videoHeight) / v.videoWidth);
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d');
    const type = canWebp ? 'image/webp' : 'image/jpeg';
    const frames = [];
    const seek = (t) =>
      new Promise((res) => {
        const done = () => {
          v.removeEventListener('seeked', done);
          res();
        };
        v.addEventListener('seeked', done);
        v.currentTime = t;
        setTimeout(done, 3000);
      });
    for (let i = 0; i < n; i++) {
      await seek(Math.min(dur - 0.04, (i / (n - 1)) * dur));
      ctx.drawImage(v, 0, 0, W, H);
      const b = await new Promise((res) => cv.toBlob(res, type, opts.quality || 0.72));
      frames.push(new Uint8Array(await b.arrayBuffer()));
      if (opts.onProgress) opts.onProgress((i + 1) / n);
    }
    URL.revokeObjectURL(url);
    const poster = new Blob([frames[0]], { type });
    const id = await F.media.put(pack(frames, W, H, type));
    const pid = await F.media.put(poster);
    cache[id] = null;
    await prepare(id);
    return { seq: 'media:' + id, poster: 'media:' + pid, n, w: W, h: H };
  }

  // prepara os quadros para a pré-visualização do editor (links blob: de cada quadro)
  async function prepare(id) {
    if (cache[id]) return cache[id];
    const blob = await F.media.get(id);
    if (!blob) return null;
    const hd = unpack(new Uint8Array(await blob.arrayBuffer()));
    if (!hd) return null;
    cache[id] = hd.frames.map((b) => URL.createObjectURL(b));
    return cache[id];
  }
  // todas as sequências usadas no site
  function refs(site) {
    const out = [];
    site.sections.forEach((s) => s.data && s.data.seq && out.push(String(s.data.seq).replace(/^media:/, '')));
    return out;
  }
  async function prepareSite(site) {
    for (const id of refs(site)) await prepare(id);
    return cache;
  }

  // liga um vídeo a uma seção de scroll (capa "scroll" ou "vídeo controlado pelo scroll")
  async function attach(site, sec, ref, onProgress) {
    const r = await extract(ref, { onProgress });
    sec.data.video = ref;
    sec.data.seq = r.seq;
    if (!sec.data.image || !/^media:/.test(sec.data.image)) sec.data.image = r.poster;
    return r;
  }

  F.seq = { extract, prepare, prepareSite, attach, unpack, pack, cache, refs, canWebp };
})();
