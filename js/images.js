/* Forja — imagens: banco curado (Unsplash), busca por API (Unsplash/Pexels),
   imagens por IA (Pollinations) e arte gerada como reserva quando nada carrega. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;

  // IDs públicos do Unsplash (licença Unsplash, uso livre). Agrupados por cenário.
  const LIB = {
    hospitality: ['1566073771259-6a8506099945', '1542314831-068cd1dbfeeb', '1520250497591-112f2f40a3f4', '1551882547-ff40c63fe5fa', '1582719478250-c89cae4dc85b', '1571896349842-33c89424de2d', '1590490360182-c33d57733427', '1611892440504-42a792e24d32', '1578683010236-d716f9a3f461'],
    ski: ['1551524559-8af4e6624178', '1519681393784-d120267933ba', '1418985991508-e47386d96a71', '1486078695445-0497c2f58cfe', '1517824806704-9040b037703b', '1506905925346-21bda4d32df4', '1464822759023-fed622ff2c3b', '1454496522488-7a8e488e8606'],
    nature: ['1506905925346-21bda4d32df4', '1501785888041-af3ef285b470', '1464822759023-fed622ff2c3b', '1519681393784-d120267933ba', '1476514525535-07fb3b4ae5f1', '1507525428034-b723cf961d3e', '1500382017468-9049fed747ef'],
    food: ['1517248135467-4c7edcad34c4', '1414235077428-338989a2e8c0', '1504674900247-0877df9cc836', '1555396273-367ea4eb4db5', '1559339352-11d035aa65de', '1540189549336-e6e99c3679fe', '1565299624946-b28f40a0ae38', '1568901346375-23c9450c58cd', '1546069901-ba9599a7e63c', '1476224203421-9ac39bcb3327', '1424847651672-bf20a4b0982b'],
    coffee: ['1495474472287-4d71bcdd2085', '1509042239860-f550ce710b93', '1501339847302-ac426a4a7cbb', '1554118811-1e0d58224f24', '1509440159596-0249088772ff', '1517433670267-08bbd4be890f'],
    drinks: ['1514362545857-3bc16c4c7d1b', '1551024709-8f23befc6f87', '1510812431401-41d2bd2722f3', '1554866585-cd94860890b7', '1506377247377-2a5b3b417ebb'],
    health: ['1519494026892-80bbd2d6fd0d', '1576091160399-112ba8d25d1d', '1579684385127-1ef15d508118', '1631217868264-e5b90bb7e133', '1551076805-e1869033e561', '1588776814546-1ffcf47267a5', '1576091160550-2173dba999ef', '1505751172876-fa1923c5c528'],
    beauty: ['1560066984-138dadb4c035', '1522337360788-8b13dee7a37e', '1562322140-8baeececf3df', '1570172619644-dfd03ed5d881', '1516975080664-ed2fc6a32937', '1596462502278-27bfdc403348'],
    barber: ['1503951914875-452162b0f3f1', '1585747860715-2ba37e788b70', '1621605815971-fbc98d665033', '1599351431202-1e0f0137899a'],
    fitness: ['1534438327276-14e5300c3a48', '1571019613454-1cb2f99b2d8b', '1517836357463-d25dfeac3438', '1540497077202-7c8a3999166f', '1518611012118-696072aa579a', '1583454110551-21f2fa2afe61'],
    yoga: ['1544367567-0f2fcb009e0b', '1506126613408-eca07ce68773', '1518611012118-696072aa579a', '1545205597-3d9d02c29597'],
    realestate: ['1600585154340-be6161a56a0c', '1600596542815-ffad4c1539a9', '1512917774080-9991f1c4c750', '1600607687939-ce8a6c25118c', '1600566753190-17f0baa2a6c3', '1613490493576-7fde63acd811', '1564013799919-ab600027ffc6', '1502672260266-1c1ef2d93688', '1560448204-e02f11c3d0e2'],
    tower: ['1486406146926-c627a92ad1ab', '1480714378408-67cf0d13bc1b', '1477959858617-67f85cf4f1df', '1600607687939-ce8a6c25118c', '1502672260266-1c1ef2d93688', '1600566753190-17f0baa2a6c3'],
    construction: ['1541888946425-d81bb19240f5', '1503387762-592deb58ef4e', '1504307651254-35680f356dfd', '1581094794329-c8112a89af12', '1590644365607-1c5a519a7a37', '1487958449943-2429e8be8625', '1600585154340-be6161a56a0c', '1517581177682-a085bb7ffb15'],
    office: ['1497366216548-37526070297c', '1497215728101-856f4ea42174', '1556761175-5973dc0f32e7', '1521791136064-7986c2920216', '1600880292203-757bb62b4baf', '1486406146926-c627a92ad1ab'],
    law: ['1589829545856-d10d557cf95f', '1505664194779-8beaceb93744', '1497366216548-37526070297c', '1521791136064-7986c2920216'],
    finance: ['1554224155-6726b3ff858f', '1460925895917-afdab827c52f', '1579621970563-ebec7560ff3e', '1556761175-5973dc0f32e7'],
    tech: ['1518770660439-4636190af475', '1550751827-4bd374c3f58b', '1451187580459-43490279c0fa', '1517694712202-14dd9538aa97', '1460925895917-afdab827c52f', '1535223289827-42f1e9919769', '1526374965328-7f61d4dc18c5', '1504384308090-c894fdcc538d'],
    product: ['1523275335684-37898b6baf30', '1542291026-7eec264c27ff', '1505740420928-5e560c06d30e', '1526170375885-4d8ecf77b99f', '1572635196237-14b3f281503f', '1491553895911-0055eca6402d'],
    cosmetics: ['1596462502278-27bfdc403348', '1556228578-8c89e6adf883', '1522337360788-8b13dee7a37e', '1570172619644-dfd03ed5d881'],
    fashion: ['1441986300917-64674bd600d8', '1490481651871-ab68de25d43d', '1483985988355-763728e1935b', '1445205170230-053b83016050', '1469334031218-e382a71b716b', '1515562141207-7a88fb7ce338'],
    creative: ['1492691527719-9d1e07e534b4', '1513364776144-60967b0f800f', '1460661419201-fd4cecdf8a8b'],
    music: ['1511379938547-c1f69419868d', '1470225620780-dba8ba36b745', '1493225457124-a3eb161ffa5f', '1478737270239-2f02b77fc618', '1492684223066-81342ee5ff30'],
    education: ['1522202176988-66273c2fd55f', '1523050854058-8df90110c9f1', '1509062522246-3755977927d7', '1503676260728-1c00da094a0b', '1524178232363-1fb2b075b655', '1427504494785-3a9ca7044f45'],
    events: ['1519741497674-611481863552', '1511795409834-ef04bbd61622', '1492684223066-81342ee5ff30', '1464366400600-7168b8af9bc3', '1530103862676-de8c9debad1d', '1505236858219-8359eb29e329'],
    travel: ['1488646953014-85cb44e25828', '1469854523086-cc02fe5d8800', '1507525428034-b723cf961d3e', '1476514525535-07fb3b4ae5f1', '1530789253388-582c481c54b0', '1436491865332-7a61a109cc05'],
    auto: ['1492144534655-ae79c964c9d7', '1503376780353-7e6692767b70', '1486262715619-67b85e0b08d3', '1494976388531-d1058494cdd8', '1580273916550-e323be2ae537', '1619642751034-765dfdf7c58e'],
    pets: ['1543466835-00a7907e9de1', '1518791841217-8f162f1e1131', '1450778869180-41d0601e046e', '1516734212186-a967f81ad0d7', '1583337130417-3346a1be7dee', '1587300003388-59208cc962cb'],
    community: ['1488521787991-ed7bbaae773c', '1469571486292-0ba58a3f068b', '1529156069898-49953e39b3ac', '1511632765486-a01980e01a18'],
    retail: ['1441986300917-64674bd600d8', '1472851294608-062f824d29cc', '1555529669-e69e7aa0ba9a', '1604719312566-8912e9227c6a'],
    flowers: ['1487070183336-b863922373d4', '1490750967868-88aa4486c946', '1455659817273-f96807779a8a'],
    services: ['1581578731548-c64695cc6952', '1584622650111-993a426fbf0a', '1527515637462-cff94eecc1ac', '1558904541-efa843a96f01', '1621905252507-b35492cc74b4'],
    agro: ['1500937386664-56d1dfef3854', '1625246333195-78d9c38ad449', '1500382017468-9049fed747ef', '1464226184884-fa280b87c399', '1574943320219-553eb213f72d', '1506377247377-2a5b3b417ebb'],
    solar: ['1508514177221-188b1cf16e9d', '1509391366360-2e959784a276', '1497440001374-f26997328c1b', '1466611653911-95081537e5b7'],
    gaming: ['1542751371-adc38448a05e', '1538481199705-c710c4e965fc', '1511512578047-dfb367046420', '1478737270239-2f02b77fc618'],
    // fundo neutro (arquitetura, escritório, cidade): nada de gradiente roxo/rosa
    abstract: ['1486406146926-c627a92ad1ab', '1497366216548-37526070297c', '1477959858617-67f85cf4f1df', '1600607687939-ce8a6c25118c', '1497215728101-856f4ea42174', '1480714378408-67cf0d13bc1b'],
    portraits: ['1438761681033-6461ffad8d80', '1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1534528741775-53994a69daeb', '1506794778202-cad84cf45f1d', '1544005313-94ddf0286df2', '1472099645785-5658abf4ff4e', '1580489944761-15a19d654956', '1531123897727-8f129e1688ce'],
  };

  const unsplash = (id, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

  // arte gerada (SVG) — usada como reserva quando a foto não carrega ou sem internet
  function art(seed, colors, label) {
    const r = u.rng(seed || 'x');
    const c = colors || { bg: '#0b0d12', primary: '#7fb2ff', accent: '#ffb86b' };
    // luz neutra (a cor do texto) + um toque leve do destaque: nunca mancha roxa/marrom
    const bg = c.bg,
      a = u.mix(bg, u.onColor(bg), 0.5),
      b = u.mix(bg, c.accent || c.primary || u.onColor(bg), 0.45);
    const cx1 = Math.round(r() * 100),
      cy1 = Math.round(r() * 100),
      cx2 = Math.round(r() * 100),
      cy2 = Math.round(r() * 100);
    const rot = Math.round(r() * 360);
    const lines = Array.from({ length: 7 }, (_, i) => {
      const y = 20 + i * 11 + r() * 6;
      return `<path d="M-10 ${y} C 30 ${y - 18 * r()}, 70 ${y + 18 * r()}, 110 ${y - 6}" stroke="${i % 2 ? a : b}" stroke-opacity="${0.08 + r() * 0.14}" stroke-width="${0.3 + r() * 0.6}" fill="none"/>`;
    }).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 62" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g1" cx="${cx1}%" cy="${cy1}%" r="70%"><stop offset="0" stop-color="${a}" stop-opacity=".5"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient><radialGradient id="g2" cx="${cx2}%" cy="${cy2}%" r="60%"><stop offset="0" stop-color="${b}" stop-opacity=".35"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient><linearGradient id="g0" gradientTransform="rotate(${rot} .5 .5)"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${u.mix(bg, a, 0.18)}"/></linearGradient></defs><rect width="100" height="62" fill="url(#g0)"/><rect width="100" height="62" fill="url(#g1)"/><rect width="100" height="62" fill="url(#g2)"/>${lines}${label ? `<text x="50" y="33" text-anchor="middle" font-family="Georgia,serif" font-size="4" fill="${u.onColor(bg)}" fill-opacity=".55" letter-spacing=".6">${u.esc(label).slice(0, 40)}</text>` : ''}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const pollinations = (prompt, seed, w = 1600, h = 1000) =>
    `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${w}&height=${h}&nologo=true&seed=${Math.abs(u.hash(String(seed))) % 100000}`;

  // provedor ativo (configurado no app)
  function settings() {
    return u.store.get('settings', {}) || {};
  }

  // pool de imagens curadas para um conjunto de categorias
  // cenários parecidos: o banco de um nicho é pequeno (hotel tem 9 fotos), então ele "empresta" fotos de cenários vizinhos para dois sites do mesmo nicho não ficarem iguais
  const RELATED = {
    hospitality: ['travel', 'nature', 'realestate', 'food'], ski: ['nature', 'hospitality', 'travel'], nature: ['travel', 'ski', 'agro'],
    food: ['coffee', 'drinks', 'events'], coffee: ['food', 'drinks'], drinks: ['food', 'events', 'music'],
    health: ['beauty', 'yoga', 'services'], beauty: ['health', 'fashion', 'yoga'], barber: ['beauty', 'fashion', 'services'],
    fitness: ['yoga', 'health', 'community'], yoga: ['fitness', 'health', 'nature'],
    realestate: ['tower', 'hospitality', 'construction'], tower: ['realestate', 'construction', 'office'], construction: ['realestate', 'tower', 'services'],
    office: ['finance', 'law', 'tech'], law: ['office', 'finance', 'services'], finance: ['office', 'law', 'tech'], tech: ['office', 'gaming', 'product'],
    product: ['tech', 'cosmetics', 'fashion'], cosmetics: ['beauty', 'product', 'fashion'], fashion: ['retail', 'beauty', 'creative'], creative: ['fashion', 'music', 'tech'],
    music: ['events', 'creative', 'drinks'], education: ['community', 'office', 'creative'], events: ['music', 'food', 'hospitality'], travel: ['nature', 'hospitality', 'ski'],
    auto: ['services', 'tech', 'product'], pets: ['community', 'nature', 'services'], community: ['education', 'events', 'services'], retail: ['fashion', 'product', 'services'],
    flowers: ['nature', 'events', 'retail'], services: ['office', 'community', 'construction'], agro: ['nature', 'food', 'community'], solar: ['construction', 'tech', 'nature'], gaming: ['tech', 'creative', 'music'],
  };
  function pool(sets) {
    const ids = [];
    const add = (k) => (LIB[k] || []).forEach((id) => ids.includes(id) || ids.push(id));
    (sets || []).forEach(add);
    // o do próprio nicho vem primeiro; só complementa com cenários vizinhos até ter fotos suficientes
    (sets || []).forEach((k) => ids.length < 34 && (RELATED[k] || []).forEach((r) => ids.length < 34 && add(r)));
    if (ids.length < 6) LIB.abstract.forEach((id) => ids.includes(id) || ids.push(id));
    return ids;
  }
  // memória do que já apareceu nos últimos sites (neste aparelho): a foto repetida vai para o fim da fila
  const recent = () => { try { return u.store.get('photosUsed', []) || []; } catch (e) { return []; } };
  const remember = (list) => { try { u.store.set('photosUsed', recent().filter((x) => !list.includes(x)).concat(list).slice(-120)); } catch (e) { /* sem memória: tudo bem */ } };
  const fresh = (arr) => { const used = recent(); return arr.map((x, i) => [x, i]).sort((a, b) => (used.includes(a[0]) ? 1 : 0) - (used.includes(b[0]) ? 1 : 0) || a[1] - b[1]).map((x) => x[0]); };

  // escolhe N imagens distintas do banco curado
  function curated(sets, n, seed, w) {
    const r = u.rng(seed);
    const ids = fresh(u.shuffle(r, pool(sets)));
    const out = [];
    const used = [];
    for (let i = 0; i < n; i++) { used.push(ids[i % ids.length]); out.push(unsplash(ids[i % ids.length], w)); }
    remember(used);
    return out;
  }

  // busca online por palavra-chave (precisa de chave do usuário)
  // provedor de fotos efetivo: com chave do Pixabay salva, o banco curado vira Pixabay
  function effProvider() {
    const s = settings();
    const p = s.imageProvider || 'curated';
    if (p === 'curated' && (s.pixabayKey || '').trim() && !window.FORJA_ARTIFACT) return 'pixabay';
    return p;
  }
  async function searchOnline(query, n = 12) {
    const s = Object.assign({}, settings(), { imageProvider: effProvider() });
    try {
      if (s.imageProvider === 'unsplash' && s.unsplashKey) {
        const res = await fetch(`https://api.unsplash.com/search/photos?per_page=${Math.min(30, n)}&orientation=landscape&query=${encodeURIComponent(query)}&client_id=${encodeURIComponent(s.unsplashKey)}`);
        if (!res.ok) throw new Error('Unsplash ' + res.status);
        const j = await res.json();
        return (j.results || []).map((p) => p.urls && (p.urls.regular || p.urls.full)).filter(Boolean);
      }
      if (s.imageProvider === 'pixabay' && s.pixabayKey) {
        const res = await fetch(`https://pixabay.com/api/?key=${encodeURIComponent(s.pixabayKey)}&q=${encodeURIComponent(String(query).slice(0, 90))}&image_type=photo&orientation=horizontal&safesearch=true&per_page=${Math.max(3, Math.min(50, n))}`);
        if (!res.ok) throw new Error('Pixabay ' + res.status);
        const j = await res.json();
        return (j.hits || []).map((h) => h.largeImageURL || h.webformatURL).filter(Boolean);
      }
      if (s.imageProvider === 'pexels' && s.pexelsKey) {
        const res = await fetch(`https://api.pexels.com/v1/search?per_page=${n}&orientation=landscape&query=${encodeURIComponent(query)}`, { headers: { Authorization: s.pexelsKey } });
        if (!res.ok) throw new Error('Pexels ' + res.status);
        const j = await res.json();
        return (j.photos || []).map((p) => p.src && (p.src.large2x || p.src.large)).filter(Boolean);
      }
    } catch (e) {
      console.warn('[Forja] busca de imagens falhou:', e.message);
    }
    return [];
  }

  // a busca na internet só funciona fora do link do Claude (lá o navegador bloqueia outros sites)
  const canWeb = () => !window.FORJA_ARTIFACT;
  const pexelsKey = () => (settings().pexelsKey || '').trim();
  const pixabayKey = () => (settings().pixabayKey || '').trim();
  const hasVideoSource = () => canWeb() && !!(pexelsKey() || pixabayKey());
  const isPixabay = (url) => /^https:\/\/([a-z0-9-]+\.)?pixabay\.com\//i.test(String(url || ''));

  // o Pixabay pede que os arquivos sejam baixados (não puxados direto do site deles):
  // o Forja baixa e guarda junto do projeto; se o navegador não deixar, usa o link mesmo
  async function keepLocal(url) {
    if (!isPixabay(url) || !F.media) return url;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      const blob = await res.blob();
      if (!blob.size) throw new Error('vazio');
      return 'media:' + (await F.media.put(blob));
    } catch (e) {
      console.warn('[Forja] não consegui baixar do Pixabay, usando o link:', e.message);
      return url;
    }
  }
  // confere a chave do Pixabay (usado no botão "Testar chave")
  async function testPixabay(key) {
    if (window.FORJA_ARTIFACT) return { ok: false, msg: 'Dentro do link do Claude o Pixabay é bloqueado. Teste no forja.html (Chrome ou computador).' };
    try {
      const res = await fetch(`https://pixabay.com/api/videos/?key=${encodeURIComponent(key)}&q=nature&per_page=3`);
      if (res.status === 400 || res.status === 401 || res.status === 403) return { ok: false, msg: 'Chave inválida. Copie de novo em pixabay.com/api/docs.' };
      if (!res.ok) return { ok: false, msg: 'O Pixabay respondeu com erro ' + res.status + '. Tente mais tarde.' };
      const j = await res.json();
      return { ok: true, msg: `Funcionando ✓ (${j.totalHits || (j.hits || []).length} vídeos encontrados no teste)` };
    } catch (e) {
      return { ok: false, msg: 'Sem conexão com o Pixabay (internet ou bloqueio do navegador).' };
    }
  }
  async function pixabayVideos(query, n, lang) {
    const res = await fetch(`https://pixabay.com/api/videos/?key=${encodeURIComponent(pixabayKey())}&q=${encodeURIComponent(String(query).slice(0, 90))}&per_page=${Math.max(3, Math.min(50, n))}&safesearch=true&video_type=film&min_width=1280${lang ? '&lang=' + encodeURIComponent(lang) : ''}`);
    if (!res.ok) throw new Error('Pixabay ' + res.status);
    const j = await res.json();
    return (j.hits || [])
      .map((h) => {
        const v = h.videos || {};
        const f = [v.medium, v.small, v.large].find((x) => x && x.url);
        if (!f) return null;
        const hd = [v.large, v.medium].find((x) => x && x.url && x.width <= 1920) || f;
        const thumb = f.thumbnail || (h.picture_id ? `https://i.vimeocdn.com/video/${h.picture_id}_640x360.jpg` : '');
        return { url: f.url, hd: hd.url, thumb, w: f.width, h: f.height, dur: h.duration, credit: h.user || '', source: 'Pixabay' };
      })
      .filter(Boolean)
      // deitados e com duração boa primeiro (como os vídeos de capa das referências)
      .sort((a, b) => (b.w >= b.h) - (a.w >= a.h) || (b.dur >= 5 && b.dur <= 40) - (a.dur >= 5 && a.dur <= 40));
  }

  // vídeos reais da internet (Pexels, chave grátis). Escolhe o arquivo mais perto de 1280 px.
  async function searchVideos(query, n = 8, lang) {
    if (!hasVideoSource()) return [];
    if (!pexelsKey()) {
      try {
        return await pixabayVideos(query, n, lang);
      } catch (e) {
        console.warn('[Forja] busca de vídeos (Pixabay) falhou:', e.message);
        return [];
      }
    }
    try {
      const res = await fetch(`https://api.pexels.com/videos/search?per_page=${n}&orientation=landscape&size=medium&query=${encodeURIComponent(query)}${lang === 'pt' ? '&locale=pt-BR' : ''}`, { headers: { Authorization: pexelsKey() } });
      if (!res.ok) throw new Error('Pexels ' + res.status);
      const j = await res.json();
      return (j.videos || [])
        .map((v) => {
          const files = (v.video_files || []).filter((f) => /mp4/.test(f.file_type || '') && f.link && f.width);
          files.sort((a, b) => Math.abs(a.width - 1280) - Math.abs(b.width - 1280));
          const f = files[0];
          return f ? { url: f.link, thumb: v.image || '', w: f.width, h: f.height, dur: v.duration, credit: (v.user && v.user.name) || '' } : null;
        })
        .filter(Boolean);
    } catch (e) {
      console.warn('[Forja] busca de vídeos falhou:', e.message);
      return [];
    }
  }

  /* Resolve imagens para uma lista de "slots" {key, query, sets, w}
     Retorna {key: url}. Prioridade: provedor configurado > banco curado. */
  async function resolve(slots, opts) {
    const s = settings();
    const seed = (opts && opts.seed) || 1;
    const out = {};
    const prov = effProvider();
    if (prov === 'none') {
      slots.forEach((sl) => (out[sl.key] = ''));
      return out;
    }
    if (prov === 'ai') {
      slots.forEach((sl, i) => (out[sl.key] = pollinations(`${sl.query}, ${(opts && opts.tone) || 'cinematic professional photography, soft light, high detail'}`, seed + ':' + sl.key, sl.w || 1600, sl.h || (sl.w && sl.w < 900 ? sl.w : 1000))));
      return out;
    }
    if ((prov === 'unsplash' && s.unsplashKey) || (prov === 'pexels' && s.pexelsKey) || (prov === 'pixabay' && s.pixabayKey)) {
      // agrupa por consulta para economizar requisições
      const byQ = {};
      slots.forEach((sl) => (byQ[sl.query] = byQ[sl.query] || []).push(sl));
      const qs = Object.keys(byQ).slice(0, 8);
      // pede bastante resultado (30) e sorteia por site: dois sites do mesmo nicho pegam fotos diferentes
      const results = await Promise.all(qs.map((q) => searchOnline(q, Math.max(30, byQ[q].length * 4))));
      const r = u.rng(seed);
      qs.forEach((q, qi) => {
        const list = fresh(u.shuffle(r, results[qi]));
        remember(list.slice(0, byQ[q].length));
        byQ[q].forEach((sl, i) => {
          if (list[i]) out[sl.key] = list[i];
        });
      });
    }
    // completa o que faltou com o banco curado
    const missing = slots.filter((sl) => !out[sl.key]);
    if (missing.length) {
      const bySet = {};
      missing.forEach((sl) => {
        const k = (sl.sets || ['abstract']).join(',');
        (bySet[k] = bySet[k] || []).push(sl);
      });
      Object.keys(bySet).forEach((k, gi) => {
        const list = curated(k.split(','), bySet[k].length, seed + gi * 7);
        bySet[k].forEach((sl, i) => (out[sl.key] = sl.w && sl.w < 900 ? list[i].replace('w=1600', 'w=' + sl.w) : list[i]));
      });
    }
    return out;
  }

  F.images = { LIB, unsplash, art, pollinations, curated, resolve, searchOnline, pool, searchVideos, hasVideoSource, canWeb, keepLocal, isPixabay, effProvider, testPixabay };
})();
