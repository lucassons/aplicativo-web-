// Site publicado: o Google entende o TIPO do negócio (barbearia, dentista, restaurante…) e o endereço com cidade,
// o celular baixa foto do banco no tamanho da tela (srcset) e os textos prontos em inglês/espanhol e o modelo
// para negócios desconhecidos não prometem o que ninguém disse ("o melhor", "qualidade garantida", "14 dias grátis").
const { chromium } = require('playwright');
const path = require('path');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(500);

  const r = await p.evaluate(async () => {
    const ldOf = (html) => { const m = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html); return m ? JSON.parse(m[1]) : null; };
    const pub = async (niche, extra) => {
      const s = await F.gen.generate(Object.assign({ niche, level: 'avancado', name: 'Casa Teste', skipImages: true }, extra || {}));
      return { s, html: F.render(s, { edit: false, noPreloader: true }) };
    };
    const out = {};
    const barb = await pub('Barbearia', { city: 'Campinas', address: 'Rua das Flores, 10 - Centro' });
    out.barb = ldOf(barb.html);
    out.dent = ldOf((await pub('Dentista')).html)['@type'];
    out.pizza = ldOf((await pub('Pizzaria')).html)['@type'];
    out.hotel = ldOf((await pub('Hotel boutique')).html)['@type'];
    out.tat = ldOf((await pub('Estúdio de tatuagem')).html)['@type'];
    out.loja = ldOf((await pub('loja de parafusos')).html)['@type'];
    out.desconhecido = ldOf((await pub('xqzw')).html)['@type'];
    const semEnd = ldOf((await pub('Encanador', { city: 'Natal' })).html);
    out.semEnd = { type: semEnd['@type'], addr: semEnd.address || null, area: semEnd.areaServed || '' };

    // foto do banco com srcset (o celular escolhe a menor que serve)
    const s2 = await F.gen.generate({ niche: 'Restaurante', level: 'avancado', name: 'Casa', skipImages: true });
    const hero = s2.sections.find((x) => x.type === 'hero');
    hero.data.image = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80';
    const h2 = F.render(s2, { edit: false, noPreloader: true });
    const img = (h2.match(/<img[^>]*photo-1517248135467[^>]*>/) || [''])[0];
    out.img = img;
    out.tw = /twitter:card" content="summary_large_image"/.test(h2) && /og:image/.test(h2);
    // foto enviada pela pessoa (não é do banco): sem srcset
    hero.data.image = 'https://exemplo.com/minha-foto.jpg';
    out.own = (F.render(s2, { edit: false, noPreloader: true }).match(/<img[^>]*minha-foto[^>]*>/) || [''])[0];

    // textos prontos sem promessas inventadas, em português, inglês e espanhol
    const txt = {};
    for (const lang of ['pt-BR', 'en', 'es']) for (const niche of ['loja de parafusos', 'Barbearia', 'Energia solar', 'Mercado & empório']) {
      const s = await F.gen.generate({ niche, level: 'personalizado', name: 'Casa', skipImages: true, lang });
      txt[lang + ' ' + niche] = JSON.stringify(s.sections.map((x) => x.data));
    }
    out.txt = txt;
    return out;
  });

  ok(r.barb['@type'] === 'HairSalon', 'barbearia vira "HairSalon" para o Google (era "LocalBusiness" genérico): ' + r.barb['@type']);
  ok(r.barb.address && r.barb.address['@type'] === 'PostalAddress' && r.barb.address.streetAddress === 'Rua das Flores, 10 - Centro' && r.barb.address.addressLocality === 'Campinas' && r.barb.address.addressCountry === 'BR', 'endereço com rua, cidade e país: ' + JSON.stringify(r.barb.address));
  ok(r.dent === 'Dentist' && r.pizza === 'Restaurant' && r.hotel === 'Hotel' && r.tat === 'TattooParlor', `tipos certos: dentista=${r.dent}, pizzaria=${r.pizza}, hotel=${r.hotel}, tatuagem=${r.tat}`);
  ok(r.loja === 'Store' && r.desconhecido === 'LocalBusiness', 'loja vira "Store"; negócio que o Forja não conhece continua "LocalBusiness" (sem chutar): ' + r.loja + ', ' + r.desconhecido);
  ok(r.semEnd.type === 'Plumber' && !r.semEnd.addr && r.semEnd.area === 'Natal', 'sem endereço: não inventa rua, informa só a cidade atendida (' + JSON.stringify(r.semEnd) + ')');
  ok(/srcset="[^"]*w=480[^"]* 480w, [^"]*w=800[^"]* 800w, [^"]*w=1200[^"]* 1200w, [^"]*w=1600[^"]* 1600w"/.test(r.img) && /sizes="100vw"/.test(r.img) && /src="https:\/\/images\.unsplash\.com\/[^"]*w=1600/.test(r.img), 'foto do banco com tamanhos (480/800/1200/1600): o celular baixa a menor que serve');
  ok(r.own && !/srcset/.test(r.own), 'foto que não é do banco fica como está (sem srcset)');
  ok(r.tw, 'com foto de capa: cartão grande ao compartilhar o link (og:image + twitter:card)');

  const PROIBIDO = /O melhor em|Referência em|Qualidade garantida|Equipe experiente|Qualidade superior|retorno garantido|14 dias grátis|The best (?!option)|Your reference|Guaranteed quality|Experienced team|Superior quality|clients' favorite|Lo mejor|Calidad garantizada|Calidad superior|más elegido|Equipo con experiencia/i;
  const ruins = Object.keys(r.txt).filter((k) => PROIBIDO.test(r.txt[k])).map((k) => k + ': ' + r.txt[k].match(PROIBIDO)[0]);
  ok(!ruins.length, 'textos prontos (pt, en, es) sem "o melhor", "qualidade garantida", "14 dias grátis"…' + (ruins.length ? ': ' + ruins.join('; ') : ''));
  ok(!errs.length, 'sem erros no console' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})();
