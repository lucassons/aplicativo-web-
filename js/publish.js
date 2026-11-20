/* Forja — publicar o site na internet.
   - Link de DEMONSTRAÇÃO (o "domínio falso"): para mandar ao cliente antes de fechar.
     Tem a faixa "Demonstração" com o seu WhatsApp e não aparece no Google.
   - Site OFICIAL (o "domínio real"): sem faixa, pronto para o Google.
     Personalizado → domínio próprio do cliente (ex.: navalhadeouro.com.br).
     Outros níveis → nome.seudominio.site (com um domínio base seu), ou o endereço grátis do serviço.
   - Onde: GitHub Pages (automático, grátis, sem créditos), Netlify (automático) ou .zip para
     qualquer hospedagem (Netlify Drop, Cloudflare Pages, Hostinger/cPanel…). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = u.esc;
  const I = (n) => F.icon(n, 'class="ic"');
  const E = () => F.editor;

  const cfg = () => Object.assign({ host: 'github', ghToken: '', nfToken: '', baseDomain: '', agency: '', agencyWa: '' }, u.store.get('pub', {}) || {});
  const saveCfg = (c) => u.store.set('pub', c);
  const rand = () => Math.random().toString(36).slice(2, 6);
  const cleanDomain = (v) => String(v || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');
  const validDomain = (v) => /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(v);

  /* ---------- utilidades: base64 e .zip ---------- */
  function bytes(str) {
    return typeof str === 'string' ? new TextEncoder().encode(str) : str;
  }
  function b64(data) {
    const b = bytes(data);
    let s = '';
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
  }
  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(b) {
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  // .zip simples (sem compressão), aceito por todas as hospedagens
  function zip(files) {
    const parts = [];
    const central = [];
    let off = 0;
    const now = new Date();
    const dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
    const dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;
    for (const f of files) {
      const name = new TextEncoder().encode(f.name);
      const data = bytes(f.data);
      const crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true);
      h.setUint16(4, 20, true);
      h.setUint16(6, 0x0800, true);
      h.setUint16(8, 0, true);
      h.setUint16(10, dt, true);
      h.setUint16(12, dd, true);
      h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true);
      h.setUint32(22, data.length, true);
      h.setUint16(26, name.length, true);
      h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true);
      c.setUint16(4, 20, true);
      c.setUint16(6, 20, true);
      c.setUint16(8, 0x0800, true);
      c.setUint16(10, 0, true);
      c.setUint16(12, dt, true);
      c.setUint16(14, dd, true);
      c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true);
      c.setUint32(24, data.length, true);
      c.setUint16(28, name.length, true);
      c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    }
    const csize = central.reduce((a, p) => a + p.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true);
    e.setUint16(8, files.length, true);
    e.setUint16(10, files.length, true);
    e.setUint32(12, csize, true);
    e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
  }

  /* ---------- arquivos do site ---------- */
  const EXT = { 'application/x-forja-seq': 'fsq', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' };
  async function siteFiles(site, o) {
    // fotos e vídeos enviados viram arquivos à parte: o site abre bem mais rápido
    const files = [];
    const map = {};
    const types = {};
    for (const id of F.media.refs(site)) {
      const blob = await F.media.get(id);
      if (!blob) continue;
      const path = `media/${id}.${EXT[blob.type] || (/^video/.test(blob.type) ? 'mp4' : 'jpg')}`;
      map[id] = path;
      types[id] = blob.type || '';
      files.push({ name: path, data: new Uint8Array(await blob.arrayBuffer()) });
    }
    // imagem que aparece quando o link é mandado no WhatsApp/Facebook
    const hero = site.sections.find((s) => s.type === 'hero');
    const cands = [hero && hero.data.image].concat((site.backdrop && site.backdrop.images) || []).filter(Boolean);
    let ogImage = '';
    for (const v of cands) {
      if (/^https?:/.test(v)) { ogImage = v; break; }
      const id = String(v).replace(/^media:/, '');
      if (map[id] && /^image/.test(types[id]) && o.url) { ogImage = o.url + map[id]; break; }
    }
    const app = site.meta.app !== false;
    const html = F.render(site, { edit: false, mediaFiles: map, url: o.url || '', ogImage, pwa: app, demo: o.demo ? { agency: o.agency, wa: o.agencyWa } : null });
    for (let i = files.length - 1; i >= 0; i--) if (!html.includes(files[i].name)) files.splice(i, 1);
    files.unshift({ name: 'index.html', data: html });
    if (o.demo) files.push({ name: 'robots.txt', data: 'User-agent: *\nDisallow: /\n' });
    else {
      files.push({ name: 'robots.txt', data: `User-agent: *\nAllow: /\n${o.url ? `Sitemap: ${o.url}sitemap.xml\n` : ''}` });
      if (o.url) files.push({ name: 'sitemap.xml', data: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(o.url)}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n` });
    }
    if (app) (await appFiles(site)).forEach((f) => files.push(f));
    if (o.domain && o.host === 'github') files.push({ name: 'CNAME', data: o.domain + '\n' });
    if (o.host === 'github') files.push({ name: '.nojekyll', data: 'forja\n' });
    return files;
  }

  /* ---------- aplicativo do site (PWA): ícones, manifesto e funcionamento sem internet ---------- */
  async function appIcon(site, size, maskable) {
    const c = site.theme.colors;
    const bg = c.primary || c.text || '#111111';
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const x = cv.getContext('2d');
    x.fillStyle = bg;
    if (maskable) x.fillRect(0, 0, size, size);
    else {
      const r = size * 0.22;
      x.beginPath();
      x.moveTo(r, 0);
      x.arcTo(size, 0, size, size, r);
      x.arcTo(size, size, 0, size, r);
      x.arcTo(0, size, 0, 0, r);
      x.arcTo(0, 0, size, 0, r);
      x.closePath();
      x.fill();
    }
    x.fillStyle = u.onColor(bg);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = `${Math.round(size * (maskable ? 0.42 : 0.56))}px Georgia, 'Times New Roman', serif`;
    x.fillText(String(site.meta.name || 'S').trim().charAt(0).toUpperCase() || 'S', size / 2, size * 0.53);
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    return new Uint8Array(await blob.arrayBuffer());
  }
  async function appFiles(site) {
    const m = site.meta;
    const c = site.theme.colors;
    const hero = site.sections.find((s) => s.type === 'hero');
    const manifest = {
      name: m.appName || m.name,
      short_name: (function (n) { return String(n).length > 14 ? String(n).split(/\s+/).slice(0, 2).join(' ').slice(0, 14) : n; })(m.appName || m.name),
      description: String((hero && hero.data.subtitle) || m.description || '').slice(0, 140),
      lang: m.lang || 'pt-BR',
      start_url: './',
      scope: './',
      display: 'standalone',
      background_color: c.bg,
      theme_color: c.bg,
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    };
    const sw = `/* ${m.name}: aplicativo do site (feito com a Forja). Abre rápido e funciona sem internet. */
const V = 'site-${Date.now().toString(36)}';
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png'])).catch(() => {}).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; }).catch(() => caches.match(r).then((x) => x || (r.mode === 'navigate' ? caches.match('index.html') : undefined))));
});
`;
    return [
      { name: 'manifest.webmanifest', data: JSON.stringify(manifest, null, 2) },
      { name: 'sw.js', data: sw },
      { name: 'icon-192.png', data: await appIcon(site, 192) },
      { name: 'icon-512.png', data: await appIcon(site, 512) },
      { name: 'icon-maskable-512.png', data: await appIcon(site, 512, true) },
    ];
  }

  /* ---------- GitHub Pages ---------- */
  function ghApi(token) {
    return async function (path, opt = {}) {
      const r = await fetch('https://api.github.com' + path, {
        method: opt.method || 'GET',
        headers: Object.assign({ Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, opt.body ? { 'Content-Type': 'application/json' } : {}),
        body: opt.body ? JSON.stringify(opt.body) : undefined,
      });
      const txt = await r.text();
      let j = null;
      try {
        j = txt ? JSON.parse(txt) : null;
      } catch (e) {}
      if (!r.ok && !(opt.allow || []).includes(r.status)) {
        const msg = r.status === 401 ? 'Token do GitHub inválido ou vencido.' : r.status === 403 || r.status === 404 ? 'O token do GitHub não tem permissão (marque “repo” ao criar o token).' : r.status === 422 ? 'O GitHub recusou: ' + ((j && (j.message + (j.errors ? ' — ' + JSON.stringify(j.errors) : ''))) || 'dados inválidos') : 'GitHub respondeu ' + r.status + (j && j.message ? ': ' + j.message : '');
        const e = new Error(msg);
        e.status = r.status;
        throw e;
      }
      return { status: r.status, j };
    };
  }
  async function ghUser(token) {
    return (await ghApi(token)('/user')).j;
  }
  async function publishGitHub(site, o, log) {
    const gh = ghApi(o.ghToken);
    log('Entrando no GitHub…');
    const me = (await gh('/user')).j;
    const login = me.login;
    const prev = (site.publish || {})[o.kind] || {};
    let repo = prev.host === 'github' && prev.repo ? prev.repo : o.name;
    let info = (await gh(`/repos/${login}/${repo}`, { allow: [404] })).j;
    if (info && info.id && prev.repo !== repo) {
      // já existe um repositório com esse nome (de outro site): usa um nome livre
      for (let i = 2; i < 30; i++) {
        const cand = `${o.name}-${i}`;
        const x = (await gh(`/repos/${login}/${cand}`, { allow: [404] })).j;
        if (!x || !x.id) {
          repo = cand;
          info = null;
          break;
        }
      }
    }
    if (!info || !info.id) {
      log('Criando o repositório ' + repo + '…');
      info = (await gh('/user/repos', { method: 'POST', body: { name: repo, description: `Site ${site.meta.name} — feito com Forja`, auto_init: true, has_issues: false, has_projects: false, has_wiki: false } })).j;
    }
    const branch = info.default_branch || 'main';
    let head = null;
    for (let i = 0; i < 8 && !head; i++) {
      const r = await gh(`/repos/${login}/${repo}/git/ref/heads/${branch}`, { allow: [404, 409] });
      if (r.status === 200) head = r.j.object.sha;
      else await new Promise((res) => setTimeout(res, 1200));
    }
    if (!head) throw new Error('O repositório foi criado, mas o GitHub ainda não liberou. Tente “Publicar” de novo em 1 minuto.');
    const url = o.domain ? `https://${o.domain}/` : login.toLowerCase() + '.github.io' === repo.toLowerCase() ? `https://${repo.toLowerCase()}/` : `https://${login.toLowerCase()}.github.io/${repo}/`;
    log('Preparando os arquivos…');
    const files = await siteFiles(site, Object.assign({}, o, { url, host: 'github' }));
    const tree = [];
    for (const f of files) {
      log('Enviando ' + f.name + '…');
      const blob = (await gh(`/repos/${login}/${repo}/git/blobs`, { method: 'POST', body: { content: b64(f.data), encoding: 'base64' } })).j;
      tree.push({ path: f.name, mode: '100644', type: 'blob', sha: blob.sha });
    }
    const t = (await gh(`/repos/${login}/${repo}/git/trees`, { method: 'POST', body: { tree } })).j;
    const c = (await gh(`/repos/${login}/${repo}/git/commits`, { method: 'POST', body: { message: (o.kind === 'demo' ? 'Demonstração' : 'Site oficial') + ' — Forja', tree: t.sha, parents: [head] } })).j;
    await gh(`/repos/${login}/${repo}/git/refs/heads/${branch}`, { method: 'PATCH', body: { sha: c.sha, force: true } });
    log('Ligando o GitHub Pages…');
    const pg = await gh(`/repos/${login}/${repo}/pages`, { allow: [404] });
    if (pg.status === 404) await gh(`/repos/${login}/${repo}/pages`, { method: 'POST', body: { source: { branch, path: '/' } }, allow: [409] });
    if (o.domain) await gh(`/repos/${login}/${repo}/pages`, { method: 'PUT', body: { cname: o.domain, source: { branch, path: '/' } }, allow: [400, 422] });
    // cadeado (HTTPS) sempre ligado; num domínio novo o GitHub libera depois que o DNS aponta
    await gh(`/repos/${login}/${repo}/pages`, { method: 'PUT', body: { https_enforced: true }, allow: [400, 404, 409, 422] });
    return { url, host: 'github', repo, login, domain: o.domain || '', at: Date.now(), wait: true };
  }

  /* ---------- Netlify ---------- */
  function nfApi(token) {
    return async function (path, opt = {}) {
      const r = await fetch('https://api.netlify.com/api/v1' + path, {
        method: opt.method || 'GET',
        headers: Object.assign({ Authorization: 'Bearer ' + token }, opt.type ? { 'Content-Type': opt.type } : opt.body && !(opt.body instanceof Blob) ? { 'Content-Type': 'application/json' } : {}),
        body: opt.body ? (opt.body instanceof Blob ? opt.body : JSON.stringify(opt.body)) : undefined,
      });
      const txt = await r.text();
      let j = null;
      try {
        j = txt ? JSON.parse(txt) : null;
      } catch (e) {}
      if (!r.ok && !(opt.allow || []).includes(r.status)) {
        const e = new Error(r.status === 401 ? 'Token da Netlify inválido.' : 'Netlify respondeu ' + r.status + (j && (j.message || j.error) ? ': ' + (j.message || j.error) : ''));
        e.status = r.status;
        throw e;
      }
      return { status: r.status, j };
    };
  }
  async function publishNetlify(site, o, log) {
    const nf = nfApi(o.nfToken);
    const prev = (site.publish || {})[o.kind] || {};
    let s = null;
    if (prev.host === 'netlify' && prev.siteId) s = (await nf('/sites/' + prev.siteId, { allow: [404] })).j;
    if (!s || !s.id) {
      log('Criando o site na Netlify…');
      for (let i = 0; i < 6 && (!s || !s.id); i++) {
        const name = i ? `${o.name}-${rand()}` : o.name;
        const r = await nf('/sites', { method: 'POST', body: { name }, allow: [422] });
        if (r.status !== 422) s = r.j;
      }
    }
    if (o.domain && s.custom_domain !== o.domain) {
      log('Ligando o domínio ' + o.domain + '…');
      s = (await nf('/sites/' + s.id, { method: 'PATCH', body: { custom_domain: o.domain } })).j;
    }
    const url = o.domain ? `https://${o.domain}/` : (s.ssl_url || s.url || '').replace(/\/?$/, '/');
    log('Enviando os arquivos…');
    const files = await siteFiles(site, Object.assign({}, o, { url, host: 'netlify' }));
    await nf(`/sites/${s.id}/deploys`, { method: 'POST', body: zip(files), type: 'application/zip' });
    return { url, host: 'netlify', siteId: s.id, siteName: s.name, domain: o.domain || '', at: Date.now() };
  }

  /* ---------- diálogo ---------- */
  const st = { kind: 'demo', host: 'github', manual: 'drop', busy: false };
  function slugOf(site) {
    return (site.publish && site.publish.slug) || u.slug(site.meta.name).slice(0, 40) || 'meu-site';
  }
  // endereço que o site vai ter
  function plan(site) {
    const c = cfg();
    const name = u.slug($('#pb-name').value || slugOf(site)).slice(0, 50) || 'meu-site';
    const pers = site.meta.level === 'personalizado';
    const prev = (site.publish || {})[st.kind] || {};
    let domain = '';
    if (st.kind === 'live') {
      if (pers) domain = cleanDomain($('#pb-domain').value);
      else if (c.baseDomain) domain = name + '.' + cleanDomain(c.baseDomain);
    }
    const demoName = prev.repo || prev.siteName || `demo-${name}-${(site.publish && site.publish.demoTag) || st.demoTag}`;
    const repoName = st.kind === 'demo' ? demoName : name;
    let url = '';
    if (domain) url = `https://${domain}/`;
    else if (st.host === 'github') url = `https://SEU-USUARIO.github.io/${repoName}/`;
    else if (st.host === 'netlify') url = `https://${repoName}.netlify.app/`;
    else url = '(o endereço que o serviço escolhido der)';
    return { name: repoName, slug: name, domain, url, pers, c };
  }
  function dialog() {
    let d = $('#dlg-pub');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'dlg-pub';
    d.className = 'dlg dlg-wide';
    document.body.appendChild(d);
    d.addEventListener('click', onClick);
    d.addEventListener('input', onInput);
    d.addEventListener('change', onInput);
    return d;
  }
  function hostCard(id, icon, name, tag, desc) {
    return `<label class="pb-card${st.host === id ? ' on' : ''}"><input type="radio" name="pb-host" value="${id}"${st.host === id ? ' checked' : ''}><span class="pb-ic">${I(icon)}</span><span><b>${name}${tag ? `<em>${tag}</em>` : ''}</b><small>${desc}</small></span></label>`;
  }
  const MANUAL = {
    drop: ['Netlify Drop', 'Abra <b>app.netlify.com/drop</b>, entre na conta grátis e arraste o arquivo <b>.zip</b>. Em segundos aparece o link.', 'https://app.netlify.com/drop'],
    cloudflare: ['Cloudflare Pages', 'Em <b>dash.cloudflare.com</b>: Workers e Pages → Criar → Pages → <b>Enviar ativos</b> → arraste o <b>.zip</b>. Grátis e sem limite de visitas.', 'https://dash.cloudflare.com/?to=/:account/pages/new/upload'],
    cpanel: ['Hostinger, HostGator, Locaweb (cPanel)', 'No painel da hospedagem: <b>Gerenciador de arquivos → public_html</b> → enviar o <b>.zip</b> → <b>Extrair</b>. O domínio da hospedagem já aponta para lá.', ''],
    other: ['Qualquer outro lugar', 'O site inteiro está no <b>index.html</b> do .zip (imagens e vídeos dentro). Envie para qualquer hospedagem de sites estáticos.', ''],
  };
  function render() {
    const site = E().site;
    const d = dialog();
    const c = cfg();
    st.host = st.host || c.host;
    const pub = site.publish || {};
    const pers = site.meta.level === 'personalizado';
    const auto = (k) => pub[k] && ['github', 'netlify'].includes(pub[k].host);
    const done = (k, label) => (pub[k] && pub[k].url ? `<div class="pb-done"><span>${label}</span><a href="${esc(pub[k].url)}" target="_blank" rel="noopener">${esc(pub[k].url)}</a><button type="button" class="btn-s" data-copyurl="${esc(pub[k].url)}">${I('copy')}Copiar</button>${auto(k) ? `<button type="button" class="btn-s primary" data-update="${k}">${I('upload')}Atualizar agora</button>` : ''}</div>` : '');
    d.innerHTML = `<div class="dlg-in">
<header><h2>${I('rocket')}Publicar site</h2><button class="ib" data-close title="Fechar">${I('x')}</button></header>
${done('demo', 'Demonstração:') + done('live', 'Site oficial:')}${pub.live && pub.live.url ? `<details class="pb-again"><summary>${I('share')}Divulgar o site oficial</summary>${shareBlock(pub.live.url, site)}</details>` : ''}
<section><h3>1. Que link você quer?</h3>
<div class="pb-kinds">
<label class="pb-card${st.kind === 'demo' ? ' on' : ''}"><input type="radio" name="pb-kind" value="demo"${st.kind === 'demo' ? ' checked' : ''}><span class="pb-ic">${I('eye')}</span><span><b>Link de demonstração</b><small>O “domínio falso”: para mandar ao cliente antes de fechar (ex.: quem você achou no Google Maps). Tem uma faixa “Demonstração” com o seu WhatsApp e não aparece no Google.</small></span></label>
<label class="pb-card${st.kind === 'live' ? ' on' : ''}"><input type="radio" name="pb-kind" value="live"${st.kind === 'live' ? ' checked' : ''}><span class="pb-ic">${I('globe')}</span><span><b>Site oficial</b><small>O “domínio real”: depois que o cliente aprovar. Sem faixa, com tudo pronto para aparecer no Google.</small></span></label>
</div></section>
<section><h3>2. Endereço</h3>
<label class="fld">Nome do site no link<input id="pb-name" class="inp" value="${esc(slugOf(site))}" autocomplete="off"></label>
${st.kind === 'live' && pers ? `<label class="fld">Domínio próprio do cliente (site Personalizado)<input id="pb-domain" class="inp" placeholder="ex.: ${esc(u.slug(site.meta.name).replace(/-/g, ''))}.com.br" value="${esc((pub.live && pub.live.domain) || '')}" autocomplete="off"></label><p class="hint">Compre o domínio em <b>registro.br</b> (.com.br, cerca de R$ 40 por ano) ou em outro registrador. Depois de publicar, o Forja mostra o que colocar no DNS. Vazio = usa o endereço grátis.</p>` : ''}
${st.kind === 'live' && !pers ? (c.baseDomain ? `<p class="hint">Sites Básico, Intermediário e Avançado usam o seu domínio base: <b>nome.${esc(cleanDomain(c.baseDomain))}</b>.</p>` : `<p class="hint">Para o endereço terminar em <b>.site</b> (ex.: navalha.seusites.site), coloque um domínio base em “Configurar publicação”, lá embaixo. Sem ele, usa o endereço grátis do serviço.</p>`) : ''}
<div class="pb-url">${I('link')}<span id="pb-url"></span></div></section>
<section><h3>3. Onde publicar</h3>
<div class="pb-hosts">
${hostCard('github', 'code', 'GitHub Pages', 'Recomendado', 'Automático, grátis e sem limite de créditos. Precisa de um token do GitHub (uma vez só).')}
${hostCard('netlify', 'zap', 'Netlify', '', 'Automático. O plano grátis da Netlify tem um limite mensal de créditos.')}
${hostCard('zip', 'download', 'Baixar .zip e enviar você mesmo', '', 'Netlify Drop, Cloudflare Pages, Hostinger, HostGator, Locaweb ou qualquer hospedagem.')}
</div>
${st.host === 'zip' ? `<label class="fld" style="margin-top:12px">Vou enviar para<select id="pb-manual" class="inp">${Object.entries(MANUAL).map(([k, v]) => `<option value="${k}"${st.manual === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label><p class="hint" id="pb-manual-tx">${MANUAL[st.manual][1]}</p>` : ''}
${st.host === 'github' && !c.ghToken ? `<p class="hint warn">${I('key')}Falta o token do GitHub: abra “Configurar publicação” abaixo.</p>` : ''}
${st.host === 'netlify' && !c.nfToken ? `<p class="hint warn">${I('key')}Falta o token da Netlify: abra “Configurar publicação” abaixo.</p>` : ''}
${window.FORJA_ARTIFACT && st.host !== 'zip' ? `<p class="hint warn">${I('globe')}Dentro do link do Claude a internet fica bloqueada. Para publicar automático, use o <b>forja.html</b> no Chrome. Aqui dá para baixar o .zip.</p>` : ''}
</section>
<div class="row-btns"><button type="button" class="btn-gen" id="pb-go">${I(st.host === 'zip' ? 'download' : 'rocket')}${st.host === 'zip' ? 'Baixar .zip' : st.kind === 'demo' ? 'Publicar demonstração' : 'Publicar site oficial'}</button></div>
<div class="pb-log" id="pb-log" hidden></div>
<div id="pb-res"></div>
<details class="pb-cfg"${(st.host === 'github' && !c.ghToken) || (st.host === 'netlify' && !c.nfToken) ? ' open' : ''}><summary>${I('sliders')}Configurar publicação <small>tokens, domínio .site, sua marca</small></summary>
<div class="pb-cfg-in">
<label class="fld">Token do GitHub<input id="pb-gh" class="inp" type="password" value="${esc(c.ghToken)}" placeholder="ghp_…" autocomplete="off"></label>
<p class="hint">Crie em <a href="https://github.com/settings/tokens/new?scopes=repo&description=Forja%20publicar" target="_blank" rel="noopener"><b>github.com/settings/tokens/new</b></a> (conta grátis): deixe marcado <b>repo</b>, escolha a validade, toque em <b>Generate token</b> e cole aqui. Cada site vira um repositório seu, e o link é <b>seu-usuario.github.io/nome-do-site</b>.</p>
<label class="fld">Token da Netlify (opcional)<input id="pb-nf" class="inp" type="password" value="${esc(c.nfToken)}" placeholder="nfp_…" autocomplete="off"></label>
<p class="hint">Em <a href="https://app.netlify.com/user/applications#personal-access-tokens" target="_blank" rel="noopener"><b>app.netlify.com → User settings → Applications</b></a> → New access token.</p>
<label class="fld">Domínio base para os sites normais (opcional)<input id="pb-base" class="inp" value="${esc(c.baseDomain)}" placeholder="ex.: seusites.site" autocomplete="off"></label>
<p class="hint">Compre <b>um</b> domínio terminado em <b>.site</b> uma vez só (costuma ser barato no primeiro ano). Depois disso, todo site Básico, Intermediário e Avançado ganha um endereço grátis nele: <b>navalha.seusites.site</b>, <b>pizzaria-bella.seusites.site</b>… No DNS do domínio, crie uma vez um registro <b>CNAME</b> com nome <b>*</b> apontando para <b>seu-usuario.github.io</b> (GitHub) ou siga a Netlify DNS.</p>
<label class="fld">Seu nome ou da sua agência (aparece na demonstração)<input id="pb-agency" class="inp" value="${esc(c.agency)}" placeholder="ex.: Lucas Sites" autocomplete="off"></label>
<label class="fld">Seu WhatsApp (botão “Quero este site” da demonstração)<input id="pb-awa" class="inp" value="${esc(c.agencyWa)}" placeholder="(11) 99999-9999" autocomplete="off"></label>
<div class="row2"><button type="button" class="btn-s" id="pb-test">${I('zap')}Testar tokens</button><button type="button" class="btn-s primary" id="pb-save">${I('check')}Salvar</button></div><p class="test-out" id="pb-out"></p>
</div></details>
</div>`;
    updUrl();
  }
  function updUrl() {
    const el = $('#pb-url');
    if (!el) return;
    const p = plan(E().site);
    el.textContent = p.url;
  }
  function readCfg() {
    const c = cfg();
    c.ghToken = $('#pb-gh').value.trim();
    c.nfToken = $('#pb-nf').value.trim();
    c.baseDomain = cleanDomain($('#pb-base').value);
    c.agency = $('#pb-agency').value.trim();
    c.agencyWa = $('#pb-awa').value.trim();
    c.host = st.host;
    return c;
  }
  function onInput(e) {
    const t = e.target;
    if (t.name === 'pb-kind') {
      st.kind = t.value;
      return render();
    }
    if (t.name === 'pb-host') {
      st.host = t.value;
      saveCfg(Object.assign(cfg(), { host: st.host }));
      return render();
    }
    if (t.id === 'pb-manual') {
      st.manual = t.value;
      $('#pb-manual-tx').innerHTML = MANUAL[st.manual][1];
      return;
    }
    if (['pb-name', 'pb-domain'].includes(t.id)) updUrl();
  }
  function log(t) {
    const el = $('#pb-log');
    el.hidden = false;
    el.innerHTML += `<div>${esc(t)}</div>`;
    el.scrollTop = el.scrollHeight;
  }
  async function onClick(e) {
    const d = dialog();
    if (e.target.closest('[data-close]') || e.target === d) return d.close();
    const cp = e.target.closest('[data-copyurl]');
    if (cp) return copy(cp.dataset.copyurl);
    const ct = e.target.closest('[data-copytxt]');
    if (ct) {
      const ta = ct.closest('.pb-share').querySelector('textarea');
      try {
        await navigator.clipboard.writeText(ta.value);
        u.toast('Texto copiado ✓ Cole na legenda.', 'ok', 3000);
      } catch (er) {
        ta.select();
        u.toast('Segure no texto → Selecionar tudo → Copiar.', 'warn', 4500);
      }
      return;
    }
    const ns = e.target.closest('[data-nshare]');
    if (ns) return navigator.share({ title: ns.dataset.ntitle, url: ns.dataset.nshare }).catch(() => {});
    if (e.target.closest('#pb-save')) {
      saveCfg(readCfg());
      $('#pb-out').textContent = 'Salvo ✓';
      $('#pb-out').className = 'test-out ok';
      return render();
    }
    if (e.target.closest('#pb-test')) return testTokens();
    const up = e.target.closest('[data-update]');
    if (up) {
      d.close();
      return update(up.dataset.update);
    }
    if (e.target.closest('#pb-go')) return go();
    if (e.target.closest('[data-sharewa]')) return window.open(e.target.closest('[data-sharewa]').dataset.sharewa, '_blank');
  }
  async function copy(t) {
    try {
      await navigator.clipboard.writeText(t);
      u.toast('Link copiado ✓');
    } catch (e) {
      u.toast('Segure no link para copiar.', 'warn');
    }
  }
  async function testTokens() {
    const c = readCfg();
    const out = $('#pb-out');
    const res = [];
    out.textContent = 'Testando…';
    out.className = 'test-out';
    if (c.ghToken)
      try {
        const me = await ghUser(c.ghToken);
        res.push('GitHub ✓ (' + me.login + ')');
      } catch (e) {
        res.push('GitHub ✗ ' + (e.status ? e.message : 'sem conexão' + (window.FORJA_ARTIFACT ? ' (o link do Claude bloqueia a internet)' : '')));
      }
    if (c.nfToken)
      try {
        await nfApi(c.nfToken)('/user');
        res.push('Netlify ✓');
      } catch (e) {
        res.push('Netlify ✗ ' + (e.status ? e.message : 'sem conexão'));
      }
    out.textContent = res.join(' · ') || 'Cole um token primeiro.';
    out.className = 'test-out ' + (res.length && !res.join('').includes('✗') ? 'ok' : 'err');
  }
  async function go() {
    if (st.busy) return;
    const site = E().site;
    const c = cfg();
    const p = plan(site);
    if (p.domain && !validDomain(p.domain)) return u.toast('Esse domínio não parece válido (ex.: navalhadeouro.com.br).', 'warn', 5000);
    const o = { kind: st.kind, demo: st.kind === 'demo', name: p.name, domain: p.domain, agency: c.agency, agencyWa: c.agencyWa, ghToken: c.ghToken, nfToken: c.nfToken };
    E().change(() => {
      site.publish = Object.assign({}, site.publish, { slug: p.slug });
      if (st.kind === 'demo' && !site.publish.demoTag) site.publish.demoTag = st.demoTag;
    }, '', false);
    const res = $('#pb-res');
    res.innerHTML = '';
    $('#pb-log').innerHTML = '';
    if (st.host === 'zip') {
      const files = await siteFiles(site, Object.assign({}, o, { url: p.domain ? `https://${p.domain}/` : '', host: 'zip' }));
      const name = (st.kind === 'demo' ? 'demo-' : '') + p.slug + '.zip';
      if ((await u.saveFile(name, zip(files), 'application/zip')) === 'saved') {
        res.innerHTML = `<div class="pb-ok"><b>${I('check')}.zip baixado: ${esc(name)}</b><p class="hint">${MANUAL[st.manual][1]}</p>${MANUAL[st.manual][2] ? `<a class="btn-s" href="${MANUAL[st.manual][2]}" target="_blank" rel="noopener">${I('external')}Abrir ${esc(MANUAL[st.manual][0])}</a>` : ''}<p class="hint">Quando tiver o link, cole em <b>Dados → Endereço do site</b> para o botão de compartilhar e o Google usarem ele.</p></div>`;
      }
      return;
    }
    if (st.host === 'github' && !c.ghToken) return u.toast('Coloque o token do GitHub em “Configurar publicação”.', 'warn', 5000);
    if (st.host === 'netlify' && !c.nfToken) return u.toast('Coloque o token da Netlify em “Configurar publicação”.', 'warn', 5000);
    st.busy = true;
    const btn = $('#pb-go');
    btn.disabled = true;
    try {
      const r = st.host === 'github' ? await publishGitHub(site, o, log) : await publishNetlify(site, o, log);
      E().change(() => {
        site.publish = Object.assign({}, site.publish, { [st.kind]: r });
        if (st.kind === 'live') site.meta.url = r.url;
      }, '', true);
      log('Pronto ✓');
      result(r);
    } catch (err) {
      log('Erro: ' + (err.status ? err.message : 'sem conexão com o serviço.' + (window.FORJA_ARTIFACT ? ' O link do Claude bloqueia a internet: use o forja.html no Chrome.' : ' Confira a internet e tente de novo.')));
    } finally {
      st.busy = false;
      btn.disabled = false;
    }
  }
  function result(r) {
    const site = E().site;
    const res = $('#pb-res');
    const demo = st.kind === 'demo';
    const msg = demo ? `Olá! Tudo bem? Fiz uma prévia do novo site da ${site.meta.name}, sem compromisso. Dá uma olhada: ${r.url}` : `O site da ${site.meta.name} está no ar: ${r.url}`;
    let qr = '';
    try {
      const g = F.qrcode(0, 'M');
      g.addData(r.url);
      g.make();
      qr = g.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    } catch (e) {}
    const host = r.host === 'github' ? `${r.login.toLowerCase()}.github.io` : `${r.siteName}.netlify.app`;
    const apex = r.domain && r.domain.split('.').length <= (/\.(com|net|org|gov|edu)\.[a-z]{2}$/.test(r.domain) ? 3 : 2);
    const dns = r.domain
      ? `<div class="pb-dns"><b>${I('globe')}Último passo: apontar o domínio</b><p class="hint">No painel onde o domínio foi comprado (ex.: registro.br → DNS), crie:</p><table>${
          apex
            ? (r.host === 'github' ? ['185.199.108.153', '185.199.109.153', '185.199.110.153', '185.199.111.153'].map((ip) => `<tr><td>A</td><td>@</td><td>${ip}</td></tr>`).join('') : '<tr><td>A</td><td>@</td><td>75.2.60.5</td></tr>') + `<tr><td>CNAME</td><td>www</td><td>${esc(host)}</td></tr>`
            : `<tr><td>CNAME</td><td>${esc(r.domain.split('.')[0])}</td><td>${esc(host)}</td></tr>`
        }</table><p class="hint">Pode levar de alguns minutos a algumas horas para funcionar. Enquanto isso, o endereço grátis já abre: <b>https://${esc(r.host === 'github' ? host + '/' + r.repo : host)}/</b></p></div>`
      : '';
    const google = demo ? '' : `<div class="pb-dns"><b>${I('search')}Aparecer no Google (e no Bing)</b><p class="hint">O site já sai com título, descrição, dados do negócio e mapa do site. Para o Google achar mais rápido: abra o <a href="https://search.google.com/search-console" target="_blank" rel="noopener"><strong>Google Search Console</strong></a> → Adicionar propriedade → cole o link → em “Sitemaps” envie <strong>sitemap.xml</strong>. Coloque o link também no <a href="https://business.google.com/" target="_blank" rel="noopener"><strong>Perfil da Empresa no Google</strong></a> do cliente (campo “Site”: aparece no Google Maps). No Bing: <a href="https://www.bing.com/webmasters" target="_blank" rel="noopener"><strong>Bing Webmaster</strong></a> (dá para importar do Google).</p></div>`;
    const shield = `<div class="pb-dns"><b>${I('shield')}Proteção ligada</b><p class="hint">Cadeado HTTPS · bloqueio de códigos de fora (CSP) · não pode ser colocado dentro de outro site · links seguros · campo-armadilha e limite de envios contra robôs nos formulários · senha do banco de dados fora do site${(E().site.protect || {}).images !== false ? ' · fotos protegidas contra “salvar imagem”' : ''}.${r.domain ? ' Num domínio novo, o cadeado liga sozinho quando o DNS estiver apontado.' : ''}</p></div>`;
    res.innerHTML = `<div class="pb-ok"><b>${I('check')}${demo ? 'Demonstração publicada!' : 'Site publicado!'}</b>${r.wait ? '<p class="hint">O GitHub leva de 1 a 2 minutos para deixar o link no ar na primeira vez.</p>' : ''}${E().site && E().site.meta.app !== false ? '<p class="hint"><b>Também é um aplicativo:</b> quem abrir o link no celular vê “Instalar app” (Android) ou “Adicionar à Tela de Início” (iPhone). O ícone fica na tela e abre em tela cheia.</p>' : ''}
<div class="pb-link"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a></div>
<div class="row-btns"><button type="button" class="btn-s" data-copyurl="${esc(r.url)}">${I('copy')}Copiar link</button><button type="button" class="btn-s primary" data-sharewa="${esc('https://wa.me/?text=' + encodeURIComponent(msg))}">${I('whatsapp')}${demo ? 'Mandar para o cliente' : 'Compartilhar no WhatsApp'}</button><a class="btn-s" href="${esc(r.url)}" target="_blank" rel="noopener">${I('external')}Abrir</a></div>
${qr ? `<div class="pb-qr">${qr}</div>` : ''}${demo ? '' : shareBlock(r.url, site, false)}${dns}${google}${shield}</div>`;
  }
  // divulgar o link em todo lugar que aceita: redes sociais, mensagens, e-mail, Google e Bing
  function shareBlock(url, site, withGoogle) {
    const m = site.meta;
    const tag = (s) => '#' + u.norm(s || '').replace(/[^a-z0-9]+/g, '');
    const tags = [tag(m.nicheLabel), m.city ? tag(m.city) : ''].filter((x) => x.length > 2).join(' ');
    const hero = site.sections.find((s) => s.type === 'hero');
    const line = String((hero && hero.data.subtitle) || m.description || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 150);
    const txt = [m.name + (m.city ? ' · ' + m.city : ''), line, url, tags].filter(Boolean).join('\n');
    const T = encodeURIComponent((m.name + (line ? ' — ' + line : '')).slice(0, 220));
    const U = encodeURIComponent(url);
    const nets = [
      ['whatsapp', 'WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(txt)],
      ['share', 'X (Twitter)', `https://twitter.com/intent/tweet?text=${T}&url=${U}`],
      ['share', 'Facebook', `https://www.facebook.com/sharer/sharer.php?u=${U}`],
      ['share', 'LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${U}`],
      ['share', 'Telegram', `https://t.me/share/url?url=${U}&text=${T}`],
      ['share', 'Threads', `https://www.threads.net/intent/post?text=${encodeURIComponent(txt)}`],
      ['share', 'Pinterest', `https://pinterest.com/pin/create/button/?url=${U}&description=${T}`],
      ['share', 'Reddit', `https://www.reddit.com/submit?url=${U}&title=${T}`],
      ['mail', 'E-mail', `mailto:?subject=${encodeURIComponent(m.name)}&body=${encodeURIComponent(txt)}`],
    ];
    return `<div class="pb-dns pb-share"><b>${I('share')}Divulgar em todo lugar</b><div class="pb-nets">${nets.map(([ic, n, href]) => `<a class="btn-s" href="${esc(href)}" target="_blank" rel="noopener" data-net="${esc(n)}">${I(ic)}${esc(n)}</a>`).join('')}${navigator.share ? `<button type="button" class="btn-s" data-nshare="${esc(url)}" data-ntitle="${esc(m.name)}">${I('share')}Mais apps</button>` : ''}</div>
<label class="fld">Texto pronto para postar <small>(Instagram, TikTok, Kwai e Stories não aceitam link direto: copie o texto, cole na legenda e coloque o link na bio)</small><textarea class="code" rows="4" readonly>${esc(txt)}</textarea></label><div class="row-btns"><button type="button" class="btn-s primary" data-copytxt>${I('copy')}Copiar texto</button></div>
${withGoogle === false ? '' : `<p class="hint"><strong>Google:</strong> <a href="https://search.google.com/search-console" target="_blank" rel="noopener">Search Console</a> (adicione o link e envie <strong>sitemap.xml</strong>) · <a href="https://business.google.com/" target="_blank" rel="noopener">Perfil da Empresa no Google</a> (coloque o link no campo “Site” — aparece no Google Maps) · <strong>Bing:</strong> <a href="https://www.bing.com/webmasters" target="_blank" rel="noopener">Bing Webmaster</a>.</p>`}</div>`;
  }
  function open() {
    if (!E().site) return;
    st.host = cfg().host || 'github';
    st.demoTag = (E().site.publish && E().site.publish.demoTag) || rand();
    if (window.FORJA_ARTIFACT) st.host = 'zip';
    st.kind = E().site.publish && E().site.publish.demo && !E().site.publish.live ? 'live' : st.kind || 'demo';
    render();
    dialog().showModal();
  }

  // "Atualizar site": manda a versão nova para o mesmo endereço, num clique
  async function update(kind) {
    const site = E().site;
    const prev = ((site && site.publish) || {})[kind];
    const c = cfg();
    if (!prev || !['github', 'netlify'].includes(prev.host) || (prev.host === 'github' && !c.ghToken) || (prev.host === 'netlify' && !c.nfToken)) return open();
    const o = { kind, demo: kind === 'demo', name: prev.repo || prev.siteName, domain: prev.domain || '', agency: c.agency, agencyWa: c.agencyWa, ghToken: c.ghToken, nfToken: c.nfToken };
    u.toast('Atualizando o site no ar…', 'ok', 3000);
    try {
      const r = prev.host === 'github' ? await publishGitHub(site, o, () => {}) : await publishNetlify(site, o, () => {});
      E().change(() => (site.publish = Object.assign({}, site.publish, { [kind]: r })), '', false);
      u.toast(`Site atualizado ✓ ${r.wait ? 'Em 1 ou 2 minutos a versão nova aparece em ' : 'Já está em '}${r.url}`, 'ok', 7000);
    } catch (err) {
      u.toast('Não consegui atualizar: ' + (err.status ? err.message : 'sem conexão' + (window.FORJA_ARTIFACT ? ' (o link do Claude bloqueia a internet; use o forja.html)' : '')), 'err', 7000);
    }
  }
  // o botão do estúdio vira "Atualizar site" quando o site já está no ar
  function refreshBtn() {
    const site = E() && E().site;
    const live = site && site.publish && (site.publish.live || site.publish.demo);
    const b = document.getElementById('btn-publish');
    if (b) b.querySelector('span:last-child').textContent = live ? 'Atualizar site' : 'Publicar';
    const q = document.querySelector('[data-quick-act=publish]');
    if (q) q.lastChild.textContent = live ? 'Atualizar site' : 'Pronto? Publicar';
  }

  // ---------- o próprio Forja com ícone no celular (GitHub Pages) ----------
  const APP_SW = `/* Forja instalado: funciona sem internet e se atualiza sozinho */
const V = 'forja-app-v1';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(V).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});
`;
  const APP_MANIFEST = JSON.stringify({ name: 'Forja — Gerador de Sites', short_name: 'Forja', description: 'Crie sites de qualquer nicho, do básico ao nível agência, e edite tudo.', lang: 'pt-BR', start_url: './', scope: './', display: 'standalone', background_color: '#0a0b0f', theme_color: '#0a0b0f', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }, null, 2);
  const dataBytes = (d) => {
    const bin = atob(String(d).split(',')[1] || '');
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  };
  function appHtml(src) {
    if (!/<head>/i.test(src) || !/FORJA_SINGLE/.test(src) || /window\.FORJA_SINGLE=true;window\.FORJA_ARTIFACT=true/.test(src)) throw new Error('esse arquivo não é o forja.html (escolha o arquivo do app que você baixou)');
    let h = src.replace(/<head>/i, '<head>\n<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">');
    const i = h.lastIndexOf('</body>');
    return h.slice(0, i) + `<script>if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(function(){});</script>\n` + h.slice(i);
  }
  async function publishApp(src, token, log) {
    const gh = ghApi(token);
    log('Entrando no GitHub…');
    const login = (await gh('/user')).j.login;
    const repo = 'forja-app';
    let info = (await gh(`/repos/${login}/${repo}`, { allow: [404] })).j;
    if (!info || !info.id) {
      log('Criando o repositório forja-app…');
      info = (await gh('/user/repos', { method: 'POST', body: { name: repo, description: 'Forja — gerador de sites (app instalável)', auto_init: true, has_issues: false, has_projects: false, has_wiki: false } })).j;
    }
    const branch = info.default_branch || 'main';
    let head = null;
    for (let i = 0; i < 8 && !head; i++) {
      const r = await gh(`/repos/${login}/${repo}/git/ref/heads/${branch}`, { allow: [404, 409] });
      if (r.status === 200) head = r.j.object.sha;
      else await new Promise((res) => setTimeout(res, 1200));
    }
    if (!head) throw new Error('o GitHub ainda não liberou o repositório. Tente de novo em 1 minuto.');
    const icons = window.FORJA_ICONS || {};
    const files = [
      { name: 'index.html', data: appHtml(src) },
      { name: 'manifest.webmanifest', data: APP_MANIFEST },
      { name: 'sw.js', data: APP_SW },
      { name: '.nojekyll', data: 'forja\n' },
    ];
    if (icons.i192) files.push({ name: 'icon-192.png', data: dataBytes(icons.i192) });
    if (icons.i512) files.push({ name: 'icon-512.png', data: dataBytes(icons.i512) });
    const tree = [];
    for (const f of files) {
      log('Enviando ' + f.name + '…');
      const blob = (await gh(`/repos/${login}/${repo}/git/blobs`, { method: 'POST', body: { content: b64(f.data), encoding: 'base64' } })).j;
      tree.push({ path: f.name, mode: '100644', type: 'blob', sha: blob.sha });
    }
    const t = (await gh(`/repos/${login}/${repo}/git/trees`, { method: 'POST', body: { tree } })).j;
    const c = (await gh(`/repos/${login}/${repo}/git/commits`, { method: 'POST', body: { message: 'Forja (app instalável)', tree: t.sha, parents: [head] } })).j;
    await gh(`/repos/${login}/${repo}/git/refs/heads/${branch}`, { method: 'PATCH', body: { sha: c.sha, force: true } });
    log('Ligando o GitHub Pages…');
    const pg = await gh(`/repos/${login}/${repo}/pages`, { allow: [404] });
    if (pg.status === 404) await gh(`/repos/${login}/${repo}/pages`, { method: 'POST', body: { source: { branch, path: '/' } }, allow: [409] });
    await gh(`/repos/${login}/${repo}/pages`, { method: 'PUT', body: { https_enforced: true }, allow: [400, 404, 409, 422] });
    return { url: `https://${login.toLowerCase()}.github.io/${repo}/` };
  }
  function bindApp() {
    const inp = document.getElementById('app-gh-file');
    if (!inp || inp._bound) return;
    inp._bound = true;
    const tok = document.getElementById('app-gh-token');
    if (tok && !tok.value) tok.value = cfg().ghToken || '';
    inp.addEventListener('change', async () => {
      const f = inp.files && inp.files[0];
      inp.value = '';
      if (!f) return;
      const token = tok.value.trim();
      const out = document.getElementById('app-gh-out');
      const lg = document.getElementById('app-gh-log');
      lg.hidden = false;
      lg.innerHTML = '';
      out.innerHTML = '';
      const log = (t) => (lg.innerHTML += `<div>${esc(t)}</div>`);
      if (!token) return log('Cole o token do GitHub primeiro.');
      saveCfg(Object.assign(cfg(), { ghToken: token }));
      try {
        const r = await publishApp(await f.text(), token, log);
        log('Pronto ✓');
        out.innerHTML = `<div class="pb-ok"><b>${I('check')}O Forja está no seu GitHub!</b><div class="pb-link"><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a></div><p class="hint">1. Espere 1 a 2 minutos (na primeira vez). 2. Abra esse endereço no <b>Chrome</b>. 3. Toque em <b>Instalar</b> (ou menu ⋮ → <b>Instalar app</b>). Pronto: ícone do Forja na tela do celular.<br>Quando eu mandar um forja.html novo, é só fazer isto de novo para atualizar.</p></div>`;
      } catch (err) {
        log('Erro: ' + (err.status ? err.message : err.message || 'sem conexão.') + (window.FORJA_ARTIFACT ? ' (no link do Claude a internet é bloqueada: use o forja.html no Chrome)' : ''));
      }
    });
  }
  // sem GitHub: .zip do app para arrastar no Netlify Drop
  function bindZip() {
    const inp = document.getElementById('app-zip-file');
    if (!inp || inp._bound) return;
    inp._bound = true;
    inp.addEventListener('change', async () => {
      const f = inp.files && inp.files[0];
      inp.value = '';
      if (!f) return;
      try {
        const icons = window.FORJA_ICONS || {};
        const files = [{ name: 'index.html', data: appHtml(await f.text()) }, { name: 'manifest.webmanifest', data: APP_MANIFEST }, { name: 'sw.js', data: APP_SW }];
        if (icons.i192) files.push({ name: 'icon-192.png', data: dataBytes(icons.i192) });
        if (icons.i512) files.push({ name: 'icon-512.png', data: dataBytes(icons.i512) });
        if ((await u.saveFile('forja-app.zip', zip(files), 'application/zip')) === 'saved') u.toast('forja-app.zip baixado ✓ Arraste no app.netlify.com/drop.', 'ok', 6000);
      } catch (err) {
        u.toast('Não consegui: ' + err.message, 'err', 6000);
      }
    });
  }
  document.addEventListener('click', (e) => e.target.closest && e.target.closest('[data-open=app]') && setTimeout(() => (bindApp(), bindZip()), 50));
  if (document.readyState !== 'loading') bindApp();
  else document.addEventListener('DOMContentLoaded', bindApp);

  F.publish = { publishApp, appHtml, open, update, refreshBtn, zip, b64, crc32, siteFiles, cfg, publishGitHub, publishNetlify, result, shareBlock };
})();
