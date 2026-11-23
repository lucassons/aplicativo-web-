// pedido livre com IA não pode apagar agenda/vídeo/sistemas
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, async (r) => {
    const url = r.request().url();
    if (!/generativelanguage/.test(url)) return r.abort();
    if (/\/models\?/.test(url)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ models: [{ name: 'models/gemini-9-flash', supportedGenerationMethods: ['generateContent'] }] }) });
    // IA devolve ordem reorganizada com pricing no topo, sem booking/video
    const o = { brandName: 'Navalha', order: ['hero', 'pricing', 'about', 'services', 'cta', 'contact'], sections: { hero: { title: 'Corte de rei' } } };
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] }, finishReason: 'STOP' }] }) });
  });
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('forja:settings', JSON.stringify({ ai: { keys: { gemini: 'AIzaSyFAKEFAKEFAKEFAKEFAKEFAKEFAKE12345' } } })); });
  await p.reload();
  await p.waitForTimeout(300);
  const r = await p.evaluate(async () => {
    const site = await F.gen.generate({ niche: 'barbearia', name: 'Navalha', level: 'avancado', systems: ['agenda'], style: 'auto', lang: 'pt-BR' });
    const v = F.gen.videoSection(site);
    v.data.video = 'media/x.mp4';
    site.sections.splice(3, 0, v);
    const before = site.sections.map((s) => s.type).join(',');
    await F.ai.editSite(site, 'coloque os planos logo depois da capa');
    return { before, after: site.sections.map((s) => s.type).join(','), hero: site.sections.find((s) => s.type === 'hero').data, video: (site.sections.find((s) => s.type === 'video') || { data: {} }).data.video };
  });
  console.log('antes :', r.before);
  console.log('depois:', r.after);
  console.log('capa:', r.hero.title, '| subtítulo mantido:', !!r.hero.subtitle, '| botão:', r.hero.cta1, '| vídeo:', r.video);
  console.log(errs.length ? errs : 'no errors');
  const keep = /booking/.test(r.after) && /video/.test(r.after) && r.video === 'media/x.mp4' && r.after.split(',')[1] === 'hero' && r.after.split(',')[2] === 'pricing';
  console.log(keep && !errs.length ? 'Tudo certo.' : 'TEST FAIL: agenda/vídeo sumiram ou a ordem pedida não foi aplicada');
  await b.close();
  process.exit(keep && !errs.length ? 0 : 1);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
