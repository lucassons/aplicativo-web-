/* Forja — renderizador: modelo do site -> documento HTML completo e independente */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const esc = u.esc;
  // dados dentro de <script>: nada pode fechar o bloco nem virar HTML (</script>, <!--, &, separadores de linha)
  const jsonJs = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const fmt = (v) => esc(v).replace(/\n/g, '<br>');

  // ---------- helpers de marcação (com ganchos de edição quando ctx.edit) ----------
  function T(c, path, val, tag = 'span', cls = '', extra = '') {
    const a = c.edit ? ` data-e="${c.sid}|${path}"` : '';
    return `<${tag}${cls ? ` class="${cls}"` : ''}${a}${extra}>${fmt(val)}</${tag}>`;
  }
  // <img> que entende imagens enviadas ("media:<id>")
  // tipo de negócio para o Google (schema.org): restaurante, dentista, barbearia… em vez de "negócio local" genérico
  const SCHEMA_NICHE = {
    'Hotel boutique': 'Hotel', Pousada: 'BedAndBreakfast', 'Resort de esqui': 'Resort', Padaria: 'Bakery', Confeitaria: 'Bakery', 'Cervejaria artesanal': 'Brewery', Vinícola: 'Winery',
    Dentista: 'Dentist', 'Clínica veterinária': 'VeterinaryCare', Fisioterapia: 'Physiotherapy', Ótica: 'Optician', 'Estúdio de tatuagem': 'TattooParlor', Spa: 'DaySpa',
    'Escritório de advocacia': 'LegalService', Contabilidade: 'AccountingService', 'Corretora de seguros': 'InsuranceAgency', 'Investimentos & finanças': 'FinancialService',
    Eletricista: 'Electrician', Encanador: 'Plumber', Climatização: 'HVACBusiness', 'Concessionária & seminovos': 'AutoDealer', 'Estética automotiva': 'AutoWash', Autoescola: 'DrivingSchool',
    Joalheria: 'JewelryStore', 'Tênis & streetwear': 'ShoeStore', 'Fones & eletrônicos': 'ElectronicsStore', 'Mercado & empório': 'GroceryStore', Floricultura: 'Florist', Igreja: 'Church', Escola: 'School',
    'ONG / projeto social': 'NGO', 'Banda / músico': 'MusicGroup',
  };
  const SCHEMA_ARCH = {
    hospitality: 'LodgingBusiness', food: 'Restaurant', cafe: 'CafeOrCoffeeShop', bar: 'BarOrPub', health: 'MedicalClinic', beauty: 'BeautySalon', barber: 'HairSalon', fitness: 'ExerciseGym',
    wellness: 'HealthAndBeautyBusiness', realestate: 'RealEstateAgent', construction: 'GeneralContractor', professional: 'ProfessionalService', tech: 'Organization', product: 'Organization',
    fashion: 'ClothingStore', creative: 'ProfessionalService', education: 'EducationalOrganization', travel: 'TravelAgency', auto: 'AutoRepair', pets: 'PetStore', retail: 'Store',
    homeservices: 'HomeAndConstructionBusiness', gaming: 'EntertainmentBusiness',
  };
  const schemaType = (m) => SCHEMA_NICHE[m.nicheKey] || SCHEMA_NICHE[m.nicheLabel] || SCHEMA_ARCH[m.archetype] || 'LocalBusiness';
  // foto do banco (Unsplash): o celular baixa no tamanho da tela dele, não a de 1600 px
  function srcsetOf(src) {
    const m = /^https:\/\/images\.unsplash\.com\/[^\s"]*[?&]w=(\d+)/.exec(src || '');
    if (!m) return '';
    const max = +m[1];
    return [480, 800, 1200, 1600, 2000].filter((w) => w < max).concat(max).map((w) => src.replace(/([?&])w=\d+/, '$1w=' + w) + ' ' + w + 'w').join(', ');
  }
  function imgTag(c, url, alt, eager) {
    if (!url) return '';
    const r = c.mres ? c.mres(url) : { src: url };
    if (!r.src && !r.attr) return '';
    const ss = r.src ? srcsetOf(r.src) : '';
    return `<img${r.src ? ` src="${esc(r.src)}"` : ''}${ss ? ` srcset="${esc(ss)}" sizes="100vw"` : ''}${r.attr || ''} alt="${esc(alt || '')}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
  }
  function IMG(c, path, url, cls = '', alt = '', eager = false, extra = '') {
    const a = c.edit ? ` data-ei="${c.sid}|${path}"` : '';
    // pessoa sem foto (depoimentos/equipe): mostra as iniciais em vez de um quadro vazio
    if (!url && /^items\.\d+\.image$/.test(path) && alt && /^[^\d]/.test(alt)) {
      const ini = String(alt).trim().split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
      if (ini && c.personIni) return `<div class="media ini ${cls}"${a}${extra}><span>${esc(ini)}</span>${c.edit ? '<span class="ei-badge">Enviar foto</span>' : ''}</div>`;
    }
    const img = imgTag(c, url, alt, eager);
    return `<div class="media ${cls}"${a}${extra}>${img}${c.edit ? '<span class="ei-badge">Trocar imagem</span>' : ''}</div>`;
  }
  // mídia com vídeo opcional: o vídeo cobre a imagem quando existe
  function VID(c, vpath, v, mode) {
    const r = c.mres(v);
    if (!r.src && !r.attr) return '';
    const auto = mode === 'scrub' ? ' preload="auto"' : ' autoplay loop preload="auto"';
    return `<video class="vid" muted playsinline${auto}${r.src ? ` src="${esc(r.src)}"` : ''}${r.attr || ''} aria-hidden="true"></video>`;
  }
  function MEDIA(c, ipath, img, vpath, vid, cls = '', alt = '', eager = false, extra = '', mode = 'loop') {
    const a = c.edit ? ` data-ei="${c.sid}|${ipath}"` : '';
    const v = VID(c, vpath, vid, mode);
    const im = imgTag(c, img, alt, eager);
    const ph = !img && !v ? ' anim' : '';
    const badge = c.edit ? `<span class="ei-badge">${v ? 'Trocar vídeo/imagem' : 'Enviar vídeo ou imagem'}</span>` : '';
    return `<div class="media ${cls}${ph}${v ? ' has-vid' : ''}"${a}${extra}>${im}${v}${badge}</div>`;
  }
  const I = (n, cls = '') => F.icon(n, cls ? `class="${cls}"` : 'class="ic"');
  const split = (c) => (c.fx.splitText ? ' data-split' : '');

  const L = (c, k) => F.i18n.t(c.lang, k);
  function waNum(raw) {
    raw = String(raw || '').trim();
    if (!raw) return '';
    const dig = raw.replace(/\D/g, '');
    return /^\+/.test(raw) || dig.length > 11 ? dig : '55' + dig;
  }
  function waLink(meta, text) {
    const num = waNum(meta.whatsapp);
    if (!num) return '';
    return `https://wa.me/${num}?text=${encodeURIComponent(text || F.i18n.t(meta.lang, 'waHello'))}`;
  }

  // ---------- CSS ----------
  function css(site) {
    const t = site.theme;
    const C = t.colors;
    const dark = u.isDark(C.bg);
    // texto sempre legível (WCAG AA): cinza, destaque e cor principal usados como TEXTO ganham contraste mínimo em cima do fundo, do cartão e de um fundo levemente tingido
    const tints = [C.bg, C.surface, u.mix(C.bg, C.text, 0.1), u.mix(C.surface, C.text, 0.08)];
    const mutedOk = u.ensureContrast(C.muted, tints, 4.7, C.text);
    const accentT = u.ensureContrast(C.accent, tints, 4.6, C.text);
    const primaryT = u.ensureContrast(C.primary, tints, 4.6, C.text);
    const btnR = t.button === 'pill' ? '999px' : t.button === 'soft' ? Math.max(8, t.radius) + 'px' : Math.min(t.radius, 4) + 'px';
    return `
:root{--bdshade:${dark ? 'rgba(0,0,0,.6)' : 'color-mix(in srgb,' + C.bg + ' 80%,transparent)'};--bg:${C.bg};--surface:${C.surface};--text:${C.text};--muted:${mutedOk};--accent-t:${accentT};--primary-t:${primaryT};--primary:${C.primary};--accent:${C.accent};--border:${C.border};--on-primary:${u.onColor(C.primary)};--on-accent:${u.onColor(C.accent)};--r:${Math.min(t.radius, 28)}px;--btn-r:${btnR};--fd:'${t.fonts.display}',Georgia,serif;--fb:'${t.fonts.body}',system-ui,-apple-system,Segoe UI,sans-serif;--fl:'${t.fonts.label || t.fonts.body}',system-ui,sans-serif;--dw:${t.displayWeight};--dcase:${t.displayCase};--dtrack:${t.displayTracking};--ltrack:${t.labelTracking};--ov:${t.overlay};--imgf:${t.imgFilter || 'none'};--glass:${dark ? 'rgba(10,12,18,.42)' : 'rgba(255,255,255,.55)'};--line:${dark ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.1)'};--ease:cubic-bezier(.2,.7,.1,1)}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{background:var(--bg);color:var(--text);font-family:var(--fb);font-size:17px;line-height:1.62;overflow-x:hidden;-webkit-font-smoothing:antialiased;transition:background-color .9s var(--ease),color .6s}
img{display:block;max-width:100%}
a{color:inherit;text-decoration:none}
button,input,textarea,select{font:inherit;color:inherit}
::selection{background:var(--accent);color:var(--on-accent)}
.wrap{width:min(1240px,100% - 48px);margin-inline:auto}
[id]{scroll-margin-top:70px}
.sec{padding:clamp(84px,11vw,168px) 0;position:relative}
.label{font-family:var(--fl);font-size:12px;font-weight:500;letter-spacing:var(--ltrack);text-transform:uppercase;color:var(--muted);display:inline-flex;align-items:center;gap:12px;margin-bottom:22px}
.label::before{content:"";width:28px;height:1px;background:currentColor;opacity:.7}
.h1,.h2,.h3,.disp{font-family:var(--fd);font-weight:var(--dw);text-transform:var(--dcase);letter-spacing:var(--dtrack);line-height:.98}
.h1{font-size:clamp(46px,8.4vw,132px)}
.h2{font-size:clamp(36px,5.4vw,80px);line-height:1.02}
.h3{font-size:clamp(20px,1.8vw,26px);line-height:1.2;letter-spacing:-.01em;text-transform:none}
.lead{font-size:clamp(17px,1.45vw,20px);color:var(--muted);max-width:58ch}
.muted{color:var(--muted)}
.ic{width:22px;height:22px;flex:none}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;padding:16px 28px;border-radius:var(--btn-r);font-size:14px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;border:1px solid transparent;cursor:pointer;transition:transform .5s var(--ease),background .3s,color .3s,border-color .3s,box-shadow .4s;will-change:transform;white-space:nowrap}
.btn .ic{width:18px;height:18px;transition:transform .4s var(--ease)}
.btn:hover .ic{transform:translateX(4px)}
.btn-primary{background:var(--primary);color:var(--on-primary)}
.btn-primary:hover{box-shadow:0 14px 40px -12px var(--primary)}
.btn-ghost{border-color:var(--line);background:transparent}
.btn-ghost:hover{border-color:var(--text)}
.btn-light{background:#fff;color:#0b0b0f}
.btn-outline-light{border-color:rgba(255,255,255,.45);color:#fff}
.btn-outline-light:hover{background:#fff;color:#0b0b0f}
.media{position:relative;overflow:hidden;background:radial-gradient(120% 90% at 18% 12%,color-mix(in srgb,var(--text) 15%,transparent),transparent 62%),radial-gradient(90% 80% at 88% 92%,color-mix(in srgb,var(--text) 7%,transparent),transparent 60%),var(--surface)}
.media img{width:100%;height:100%;object-fit:cover;filter:var(--imgf);transition:opacity .8s}
.media img.fail{opacity:0}
.foot-priv{opacity:1}
.app-tabs{display:none}
body.sh-all .shr-b{display:none}
@media (min-width:761px){body.sh-d .shr-b{display:none}}
@media (max-width:760px){
.app-tabs{position:fixed;left:0;right:0;bottom:0;z-index:9000;display:grid;padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px));background:color-mix(in srgb,var(--surface) 90%,transparent);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-top:1px solid var(--border)}
.app-tabs a,.app-tabs button{display:grid;justify-items:center;gap:3px;padding:4px 2px;color:var(--muted);font:inherit;font-size:10.5px;font-weight:600;text-decoration:none;letter-spacing:.01em;min-width:0;background:none;border:0;cursor:pointer}
.app-tabs a span,.app-tabs button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.app-tabs a svg,.app-tabs button svg{width:21px;height:21px}
.app-tabs a.on{color:var(--text)}
.app-tabs a.on svg{color:var(--primary-t,var(--primary))}
body.has-tabs{padding-bottom:calc(64px + env(safe-area-inset-bottom,0px))}
body.has-tabs .wa,body.has-tabs .shr-b{bottom:calc(78px + env(safe-area-inset-bottom,0px))!important}
body.tabs-wa .wa,body.sh-tile .shr-b{display:none}
body.has-tabs .chatw{transform:translateY(-62px)}
body.has-tabs .app-bar{bottom:calc(76px + env(safe-area-inset-bottom,0px))}
}
.foot-app{display:inline-flex;align-items:center;gap:6px;margin-left:10px;padding:5px 11px;border-radius:999px;border:1px solid var(--border);background:transparent;color:inherit;font:inherit;font-size:13px;cursor:pointer}
.foot-app svg{width:14px;height:14px}
.app-bar{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9500;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:18px;background:var(--surface);color:var(--text);border:1px solid var(--border);box-shadow:0 24px 60px -16px rgba(0,0,0,.55);transform:translateY(140%);transition:transform .5s cubic-bezier(.16,1,.3,1)}
.app-bar.on{transform:none}
.net-off{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));z-index:9600;transform:translate(-50%,-160%);padding:9px 16px;border-radius:999px;background:#1f1f22;color:#fff;font:600 13px/1.3 system-ui,-apple-system,sans-serif;box-shadow:0 12px 30px -10px rgba(0,0,0,.5);transition:transform .4s cubic-bezier(.16,1,.3,1);max-width:calc(100vw - 24px);text-align:center}
.net-off.on{transform:translate(-50%,0)}
.app-tabs button{position:relative}
.tab-b{position:absolute;top:2px;left:calc(50% + 6px);right:auto;min-width:18px;height:18px;font-size:10.5px;line-height:18px;padding:0 5px;border-radius:999px;background:#e5484d;color:#fff;font-style:normal;font-weight:700}
.app-bar .ab-ic{width:44px;height:44px;border-radius:12px;flex:none;background-size:cover;background-position:center}
.app-bar .ab-t{flex:1;min-width:0;font-size:14px;line-height:1.35}
.app-bar .ab-t small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}
.app-bar .ab-go{flex:none;padding:10px 16px;border-radius:999px;border:0;background:var(--primary);color:var(--on-primary,#fff);font:inherit;font-weight:700;font-size:13.5px;cursor:pointer}
.app-bar .ab-x{flex:none;width:32px;height:32px;border-radius:50%;border:0;background:transparent;color:var(--muted);font-size:20px;line-height:1;cursor:pointer}
.choice-sub{max-width:620px;margin-top:14px;color:var(--muted);font-size:clamp(15px,1.4vw,18px);line-height:1.6}
.choice-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:clamp(12px,2vw,20px)}
.choice-card{position:relative;display:grid;gap:12px;align-content:start;min-height:220px;padding:clamp(22px,3vw,34px);border-radius:calc(var(--r) + 6px);border:1px solid var(--border);background:var(--surface);color:var(--text);text-decoration:none;transition:transform .5s cubic-bezier(.16,1,.3,1),border-color .3s,background .3s}
.choice-card:hover{transform:translateY(-6px);border-color:color-mix(in srgb,var(--primary) 60%,var(--border))}
.choice-card .cc-n{font-size:12px;letter-spacing:.2em;color:var(--muted)}
.choice-card h3{font-size:clamp(22px,2.4vw,30px);line-height:1.1}
.choice-card p{color:var(--muted);line-height:1.55}
.choice-card .cc-go{margin-top:auto;display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:14px;color:var(--primary-t,var(--primary))}
.choice-card .cc-go svg{width:16px;height:16px;transition:transform .3s}
.choice-card:hover .cc-go svg{transform:translateX(4px)}
@media (max-width:760px){[data-only="d"]{display:none!important}}
@media (min-width:761px){[data-only="m"]{display:none!important}}
.fx-imgrev .media.rv>img,.fx-imgrev .media.rv>video{transition:clip-path 1.25s cubic-bezier(.77,0,.18,1),scale 1.7s cubic-bezier(.16,1,.3,1)}
.fx-imgrev .media.rv:not(.rv-in)>img,.fx-imgrev .media.rv:not(.rv-in)>video{clip-path:inset(100% 0 0 0);scale:1.22}
.fx-imgrev .media.rv{transition:background-color .6s}
.fx-imgrev .media.rv:not(.rv-in){background:transparent}
.fx-curtain{position:fixed;inset:0;z-index:9990;display:grid;place-items:center;background:var(--text);color:var(--bg);transform:translateY(100%);pointer-events:none;transition:transform .5s cubic-bezier(.77,0,.18,1)}
.fx-curtain.in{transform:translateY(0)}
.fx-curtain.in.out{transform:translateY(-100%)}
.fx-curtain span{font-family:var(--fd);font-size:clamp(28px,6vw,84px);letter-spacing:-.02em;opacity:0;transform:translateY(20px);transition:opacity .4s .25s,transform .6s .2s cubic-bezier(.16,1,.3,1)}
.fx-curtain.in span{opacity:1;transform:none}
.fx-curtain.in.out span{opacity:0;transition-delay:0s}
.media .vid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:var(--imgf)}
.media.anim,.media:has(>img.fail){background-size:180% 180%,160% 160%,100% 100%;animation:aurora 14s ease-in-out infinite alternate}
@keyframes aurora{0%{background-position:0% 0%,100% 100%,0 0}50%{background-position:60% 40%,30% 70%,0 0}100%{background-position:100% 100%,0% 0%,0 0}}
/* PÁGINAS CINEMATOGRÁFICAS: imagens viram "vídeo" ao rolar */
.pages{position:relative}
.pg-pin{position:sticky;top:0;height:100svh;overflow:hidden;color:#fff;isolation:isolate;background:#050505}
.pg-pin.clear{background:transparent}
.pg-layers{position:absolute;inset:0}
.pg-l{position:absolute;inset:0;opacity:0;will-change:opacity,transform,filter;transform-origin:50% 55%}
.pg-l:first-child{opacity:1}
.pg-l img{width:100%;height:100%;object-fit:cover;filter:var(--imgf)}
.pg-l.empty{background:radial-gradient(120% 90% at 18% 12%,color-mix(in srgb,var(--text) 15%,transparent),transparent 62%),radial-gradient(90% 80% at 88% 92%,color-mix(in srgb,var(--text) 7%,transparent),transparent 60%),#0a0a0a;background-size:180% 180%,160% 160%,100% 100%;animation:aurora 14s ease-in-out infinite alternate}
.pg-l.empty.clear{background:transparent;animation:none}
.pg-l img.fail{opacity:0}
.pg-l:has(img.fail){background:radial-gradient(120% 90% at 18% 12%,color-mix(in srgb,var(--text) 15%,transparent),transparent 62%),radial-gradient(90% 80% at 88% 92%,color-mix(in srgb,var(--text) 7%,transparent),transparent 60%),#0a0a0a;background-size:180% 180%,160% 160%,100% 100%;animation:aurora 14s ease-in-out infinite alternate}
.pg-shade{position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,calc(var(--ov) + .25)),rgba(0,0,0,.04) 55%,rgba(0,0,0,calc(var(--ov)*.55)));pointer-events:none}
.dust{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.pg-top{position:absolute;left:0;right:0;top:100px;font-family:var(--fl);font-size:11.5px;letter-spacing:.26em;text-transform:uppercase;color:rgba(255,255,255,.78)}
.pg-txt{position:absolute;inset:0;display:flex;align-items:flex-end;pointer-events:none}
.pg-txt .wrap{position:relative;height:100%}
.pg-t{position:absolute;left:0;bottom:clamp(70px,12vw,150px);max-width:min(780px,100%);opacity:0;transform:translateY(30px);will-change:opacity,transform;pointer-events:auto}
.pg-t:first-child{opacity:1;transform:none}
.pg-n{font-family:var(--fl);font-size:12px;letter-spacing:.3em;color:var(--accent-t,var(--accent))}
.pg-t .h2{font-size:clamp(42px,7vw,112px);margin-top:12px}
.pg-t p{margin-top:16px;font-size:clamp(17px,1.5vw,21px);color:rgba(255,255,255,.84);max-width:46ch}
.pg-dots{position:absolute;right:clamp(14px,3vw,40px);top:50%;transform:translateY(-50%);display:grid;gap:12px;z-index:2}
.pg-dots button{display:flex;align-items:center;justify-content:flex-end;gap:10px;background:none;border:0;color:rgba(255,255,255,.55);cursor:pointer;font-family:var(--fl);font-size:11px;letter-spacing:.12em;text-transform:uppercase;padding:2px 0}
.pg-dots i{display:block;width:20px;height:2px;background:currentColor;transition:width .4s var(--ease),background .3s}
.pg-dots span{opacity:0;transition:opacity .3s;max-width:22ch;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pg-dots button.on{color:#fff}.pg-dots button.on i{width:42px;background:var(--accent)}
.pg-dots button:hover span,.pg-dots button.on span{opacity:1}
.pg-bar{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.16)}
.pg-bar i{position:absolute;inset:0;background:var(--accent);transform:scaleX(0);transform-origin:left}
/* PLANO DE FUNDO FIXO (site inteiro) */
.backdrop{position:fixed;inset:0;z-index:-1;overflow:hidden;background:#050505}
.bd-l{position:absolute;inset:-3%;opacity:0;will-change:opacity,transform}
.bd-l:first-child{opacity:1}
.bd-l img{width:100%;height:100%;object-fit:cover;filter:var(--imgf)}
.backdrop::after{content:"";position:absolute;inset:0;background:var(--bdshade);pointer-events:none}
html:has(body.has-bd){background:var(--bg)}
/* fundo "vídeo forjado": as imagens se movem sozinhas (zoom e deslize lento) e passam uma para outra */
.backdrop video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:var(--imgf)}
.backdrop.video .bd-l{opacity:0;transition:opacity 1.8s ease}
.backdrop.video .bd-l:first-child{opacity:1}
.backdrop.video .bd-l img{animation:kb1 16s ease-in-out infinite alternate;transform-origin:50% 50%}
.backdrop.video .bd-l:nth-child(3n+2) img{animation-name:kb2}
.backdrop.video .bd-l:nth-child(3n+3) img{animation-name:kb3}
@keyframes kb1{from{transform:scale(1.04) translate(0,0)}to{transform:scale(1.22) translate(-2.5%,-1.5%)}}
@keyframes kb2{from{transform:scale(1.2) translate(2%,1.5%)}to{transform:scale(1.04) translate(-1%,0)}}
@keyframes kb3{from{transform:scale(1.06) translate(-2%,1.5%)}to{transform:scale(1.22) translate(2%,-2%)}}
@media (prefers-reduced-motion:reduce){.backdrop.video .bd-l img{animation:none}}
body.has-bd{background:transparent!important}
.has-bd .card,.has-bd .test,.has-bd .plan:not(.hi),.has-bd .form,.has-bd .cat-item,.has-bd .faq details{background:color-mix(in srgb,var(--surface) 72%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.has-bd .faq details{padding:0 16px;border-radius:var(--r);margin-bottom:8px}
.has-bd .hero::before{background:linear-gradient(180deg,rgba(0,0,0,.2),rgba(0,0,0,0) 40%,rgba(0,0,0,.35))}
@media (max-width:600px){.pg-dots span{display:none}.pg-dots{right:10px}}
/* MANIFESTO: palavras acendem ao rolar */
.manifesto{position:relative}
.mf-pin{position:sticky;top:0;min-height:100svh;display:flex;align-items:center}
.mf-text{font-family:var(--fd);font-weight:var(--dw);font-size:clamp(30px,4.6vw,68px);line-height:1.12;letter-spacing:-.02em;max-width:22ch;text-transform:none}
.mf-text .mw{opacity:.14;transition:opacity .25s linear}
.no-fx .mf-text .mw,.mf-static .mw{opacity:1}
/* VÍDEO CONTROLADO PELO SCROLL */
.scrub{position:relative}
.scrub-pin{position:sticky;top:0;height:100svh;overflow:hidden;color:#fff;isolation:isolate}
.vsec-box{position:relative;border-radius:calc(var(--r) + 8px);overflow:hidden;background:#000;aspect-ratio:16/9;box-shadow:0 30px 80px -40px rgba(0,0,0,.6)}
.vsec-v{display:block;width:100%;height:100%;object-fit:contain;background:#000}
.vsec-empty{position:absolute;inset:0;display:grid;place-items:center;align-content:center;gap:10px;color:#bbb;font-size:15px;text-align:center;padding:20px}
.vsec-empty svg{width:42px;height:42px}
.scrub-pin .media{position:absolute;inset:0;z-index:-2}
.scrub-pin .media img{will-change:transform;transform-origin:50% 55%}
.scrub-pin::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,rgba(0,0,0,calc(var(--ov) + .15)),rgba(0,0,0,0) 50%,rgba(0,0,0,calc(var(--ov)*.5)))}
.scrub-caps{position:absolute;inset:0;display:flex;align-items:flex-end}
.scrub-caps .wrap{position:relative;height:100%}
.scrub-cap{position:absolute;left:0;bottom:clamp(70px,11vw,140px);max-width:min(720px,100%);opacity:0;transform:translateY(30px);will-change:opacity,transform}
.scrub-cap:first-child{opacity:1;transform:none}
.scrub-cap .h2{font-size:clamp(42px,7vw,112px)}
.scrub-cap p{margin-top:16px;color:rgba(255,255,255,.84);font-size:clamp(17px,1.5vw,21px);max-width:44ch}
.scrub-top{position:absolute;left:0;right:0;top:100px;display:flex;justify-content:space-between;font-family:var(--fl);font-size:11.5px;letter-spacing:.26em;text-transform:uppercase;color:rgba(255,255,255,.78)}
.scrub-bar{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.18)}
.scrub-bar i{position:absolute;inset:0;background:var(--accent);transform:scaleX(0);transform-origin:left}
.story-pin .media.has-vid img{opacity:0}
.grid{display:grid;gap:24px}
/* revelar ao rolar */
[data-r]{opacity:0;transform:translate3d(0,40px,0);transition:opacity 1.1s var(--ease),transform 1.1s var(--ease);transition-delay:calc(var(--d,0) * 90ms)}
[data-r="fade"]{transform:none}
[data-r="scale"]{transform:scale(.94)}
[data-r].in{opacity:1;transform:none}
.no-fx [data-r]{opacity:1;transform:none}
[data-split] .w{display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em;margin-bottom:-.08em}
[data-split] .wi{display:inline-block;transform:translate3d(0,105%,0);transition:transform 1.1s var(--ease);transition-delay:calc(var(--i) * 55ms)}
[data-split].in .wi,.no-fx [data-split] .wi{transform:none}
/* NAV */
.nav{position:fixed;inset:0 0 auto;z-index:50;transition:background .5s,backdrop-filter .5s,transform .6s var(--ease),color .4s,border-color .5s;border-bottom:1px solid transparent}
.nav-in{display:flex;align-items:center;justify-content:space-between;gap:24px;height:78px}
.brand{font-family:var(--fl);font-weight:600;font-size:15px;letter-spacing:.32em;text-transform:uppercase;display:flex;align-items:center;gap:10px;white-space:nowrap}
.brand small{font-weight:400;letter-spacing:.3em;font-size:10px;opacity:.6}
.links{display:flex;gap:32px;list-style:none}
.links a{font-family:var(--fl);font-size:11.5px;letter-spacing:.22em;text-transform:uppercase;opacity:.82;transition:opacity .3s;position:relative}
.links a::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:1px;background:currentColor;transform:scaleX(0);transform-origin:right;transition:transform .5s var(--ease)}
.links a:hover{opacity:1}.links a:hover::after{transform:scaleX(1);transform-origin:left}
.nav .btn{padding:11px 18px;font-size:11px}
.nav.over{color:#fff}
.nav.over .btn-primary{background:#fff;color:#0b0b0f}
.nav.scrolled{background:color-mix(in srgb,var(--bg) 78%,transparent);backdrop-filter:blur(16px) saturate(1.3);-webkit-backdrop-filter:blur(16px) saturate(1.3);color:var(--text);border-color:var(--line)}
.nav.scrolled .btn-primary{background:var(--primary);color:var(--on-primary)}
.nav.hide{transform:translateY(-100%)}
.burger{display:none;width:44px;height:44px;border:0;background:transparent;cursor:pointer}
.burger span{display:block;width:22px;height:1.5px;background:currentColor;margin:6px auto;transition:transform .4s var(--ease),opacity .3s}
.mnav{position:fixed;inset:0;z-index:49;background:var(--bg);display:flex;flex-direction:column;justify-content:center;padding:100px 28px 40px;gap:8px;transform:translateY(-100%);transition:transform .7s var(--ease);visibility:hidden}
.mnav a{font-family:var(--fd);font-size:clamp(34px,9vw,54px);text-transform:var(--dcase);letter-spacing:var(--dtrack);line-height:1.15}
.menu-open .mnav{transform:none;visibility:visible}
.menu-open .nav{color:var(--text)}
.menu-open .burger span:nth-child(1){transform:translateY(3.75px) rotate(45deg)}
.menu-open .burger span:nth-child(2){transform:translateY(-3.75px) rotate(-45deg)}
/* HERO cinematográfico */
.hero-film{position:relative;height:100svh;min-height:560px;display:block;color:#fff;overflow:hidden;isolation:isolate;background:#050506}
.film-media{position:absolute;inset:0;z-index:-2}
.film-clip{position:absolute;inset:0;opacity:0;transition:opacity 1.4s ease}
.film-clip.on{opacity:1}
.film-clip .media{position:absolute;inset:0;background:#050506}
.film-clip .media img,.film-clip .media .vid{filter:none}
.film-clip.kb .media img{animation:filmkb 9s linear both}
@keyframes filmkb{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.16) translate(-1.5%,-1%)}}
.film-shade{position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.5) 0%,rgba(0,0,0,.12) 26%,rgba(0,0,0,.18) 60%,rgba(0,0,0,.72) 100%),radial-gradient(120% 90% at 50% 45%,transparent 45%,rgba(0,0,0,.45) 100%)}
.film-c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 24px;will-change:transform,opacity}
.film-eyebrow,.film-tag{font-family:var(--fl);font-size:clamp(10px,.95vw,12.5px);letter-spacing:.42em;text-transform:uppercase;opacity:.92;font-weight:500}
.film-brand{font-family:var(--fd);font-weight:var(--film-w,400);font-style:var(--film-i,normal);font-size:clamp(58px,12.5vw,220px);line-height:.92;letter-spacing:-.02em;margin:clamp(14px,2vw,26px) 0;text-shadow:0 6px 40px rgba(0,0,0,.35);text-transform:none}
.film-bottom{position:absolute;left:0;right:0;bottom:clamp(22px,4vh,44px);display:flex;flex-direction:column;align-items:center;gap:16px}
.film-cta{border:1px solid rgba(255,255,255,.7);color:#fff;background:rgba(0,0,0,.12);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);padding:13px 26px;font-size:12px;letter-spacing:.24em}
.film-cta:hover{background:#fff;color:#0b0b0f}
.film-scroll{display:flex;flex-direction:column;align-items:center;gap:8px;font-family:var(--fl);font-size:10px;letter-spacing:.3em;text-transform:uppercase;opacity:.8}
.film-scroll i{width:1px;height:38px;background:linear-gradient(#fff,transparent);animation:filmline 2.2s ease-in-out infinite;transform-origin:top}
@keyframes filmline{0%{transform:scaleY(0);opacity:0}40%{transform:scaleY(1);opacity:1}100%{transform:scaleY(1) translateY(30px);opacity:0}}
.film-dots{position:absolute;right:clamp(16px,3vw,40px);top:50%;transform:translateY(-50%);display:grid;gap:10px;z-index:2}
.film-dots i{width:2px;height:18px;background:rgba(255,255,255,.35);display:block;transition:background .4s,height .4s}
.film-dots i.on{background:#fff;height:30px}
@media(max-width:640px){.film-brand{font-size:clamp(46px,17vw,96px)}.film-eyebrow,.film-tag{letter-spacing:.28em}.film-dots{display:none}}
.sfilm{position:relative;background:#050506}
.sf-pin{position:sticky;top:0;height:100svh;overflow:hidden;isolation:isolate;color:#fff}
.sf-bg{position:absolute;left:-10%;top:-10%;width:120%;height:120%;filter:blur(46px) saturate(1.25) brightness(.75);opacity:0;z-index:-3}
.sf-frame{position:absolute;inset:0;overflow:hidden;z-index:-2;will-change:transform;transform-origin:50% 50%;background:#050506}
.sf-frame>.media,.sf-still{position:absolute;inset:0}
.sf-frame>.media img,.sf-frame>.media .vid,.sf-still img{width:100%;height:100%;object-fit:cover;filter:none}
.sf-still{opacity:0;will-change:opacity,transform}
.sf-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
.sf-frame.drawn>.sf-poster{opacity:0;transition:opacity .5s}
.sf-shade{position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.6) 0%,rgba(0,0,0,.22) 48%,rgba(0,0,0,.05) 70%),linear-gradient(0deg,rgba(0,0,0,.55) 0%,transparent 42%),linear-gradient(180deg,rgba(0,0,0,.35),transparent 22%)}
.sf-caps{position:absolute;inset:0;pointer-events:none}
.sf-cap{position:absolute;left:max(24px,calc((100vw - 1240px)/2));bottom:clamp(86px,15vh,160px);max-width:min(780px,calc(100% - 48px));opacity:0;will-change:opacity,transform,filter;pointer-events:auto}
.sf-cap.first{opacity:1}
.sf-cap .eb{display:block;font-family:var(--fl);font-size:12px;letter-spacing:.3em;text-transform:uppercase;opacity:.85;margin-bottom:20px}
.sf-cap h1,.sf-cap h2{font-family:var(--fd);font-weight:var(--dw);font-size:clamp(48px,8.4vw,136px);line-height:.94;letter-spacing:-.025em;text-transform:var(--dcase);text-shadow:0 8px 40px rgba(0,0,0,.25)}
.sf-cap h2{font-size:clamp(40px,6.6vw,104px)}
.sf-cap p{margin-top:20px;font-size:clamp(16px,1.45vw,21px);max-width:46ch;color:rgba(255,255,255,.88);line-height:1.5}
.sf-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}
.sf-hint{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;font-family:var(--fl);font-size:10px;letter-spacing:.3em;text-transform:uppercase;opacity:.8}
.sf-hint i{width:1px;height:36px;background:linear-gradient(#fff,transparent);animation:filmline 2.2s ease-in-out infinite;transform-origin:top}
.sf-bar{position:absolute;left:0;right:0;bottom:0;height:2px;background:rgba(255,255,255,.14)}
.sf-bar i{position:absolute;inset:0;background:var(--accent);transform:scaleX(0);transform-origin:left}
@media(max-width:640px){.sf-cap{bottom:clamp(70px,12vh,120px)}.sf-cap h1{font-size:clamp(42px,13vw,72px)}.sf-cap h2{font-size:clamp(36px,11vw,60px)}}
@media(prefers-reduced-motion:reduce){.sfilm{height:auto!important}.sf-pin{position:relative}.sf-cap{position:relative;left:auto;bottom:auto;opacity:1!important;padding:24px}.sf-caps{position:relative;padding:90px 0 60px}}
.hero{position:relative;min-height:100svh;display:flex;align-items:flex-end;overflow:hidden;color:#fff;isolation:isolate}
.hero-bg{position:absolute;inset:0;z-index:-2}
.hero-bg .media{position:absolute;inset:-2%;transform-origin:50% 60%}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(0,0,0,calc(var(--ov)*.7)) 0%,rgba(0,0,0,0) 30%,rgba(0,0,0,0) 45%,rgba(0,0,0,calc(var(--ov) + .25)) 100%),linear-gradient(90deg,rgba(0,0,0,calc(var(--ov)*.8)),transparent 65%)}
.hero-c{padding:150px 0 clamp(56px,8vw,110px)}
.hero .label{color:rgba(255,255,255,.78)}
.hero .h1{max-width:13ch;text-shadow:0 2px 40px rgba(0,0,0,.25)}
.hero .lead{color:rgba(255,255,255,.82);margin-top:26px}
.hero-ctas{display:flex;gap:14px;flex-wrap:wrap;margin-top:38px}
.hero-meta{display:flex;justify-content:space-between;align-items:flex-end;gap:30px;margin-top:64px;padding-top:26px;border-top:1px solid rgba(255,255,255,.22);font-family:var(--fl);font-size:11.5px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.75)}
.scroll-hint{display:flex;align-items:center;gap:14px}
.scroll-hint i{display:block;width:1px;height:44px;background:rgba(255,255,255,.3);position:relative;overflow:hidden}
.scroll-hint i::after{content:"";position:absolute;left:0;top:-50%;width:1px;height:50%;background:#fff;animation:drip 2.2s var(--ease) infinite}
@keyframes drip{to{transform:translateY(320%)}}
/* HERO dividido */
.hero-split{color:var(--text);align-items:center;min-height:auto;padding:clamp(130px,14vw,190px) 0 clamp(70px,8vw,120px)}
.hero-split::before{display:none}
.hero-split .label{color:var(--muted)}
.hero-split .lead{color:var(--muted)}
.hero-split .h1{text-shadow:none;font-size:clamp(44px,6.6vw,104px)}
.hs-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(32px,5vw,80px);align-items:center}
.hs-img{aspect-ratio:4/5;border-radius:var(--r);box-shadow:0 40px 80px -40px rgba(0,0,0,.45)}
.hs-badge{position:absolute;left:-28px;bottom:36px;background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:var(--r);padding:18px 22px;display:flex;gap:14px;align-items:center;box-shadow:0 24px 60px -24px rgba(0,0,0,.35)}
.hs-badge b{font-family:var(--fd);font-size:34px;font-weight:var(--dw);line-height:1}
.hs-wrap{position:relative}
.hero-split .btn-ghost{color:var(--text)}
/* HERO centralizado (céu + tipografia gigante) */
.hero-center{color:var(--text);align-items:center;justify-content:center;text-align:center;background:radial-gradient(70% 60% at 50% 30%,color-mix(in srgb,var(--surface) 90%,transparent),transparent 70%),linear-gradient(180deg,color-mix(in srgb,var(--accent) 12%,var(--bg)),var(--bg) 70%)}
.hero-center::before{display:none}
.hc-stage{position:relative;width:100%;padding:130px 0 70px;display:flex;flex-direction:column;align-items:center}
.hc-giant{position:absolute;inset:18% 0 auto;display:flex;flex-direction:column;align-items:center;pointer-events:none;z-index:0}
.hc-giant span{font-family:var(--fd);font-weight:var(--dw);text-transform:uppercase;letter-spacing:-.05em;line-height:.86;font-size:clamp(64px,14vw,230px);white-space:nowrap;color:var(--text);opacity:.92;will-change:transform}
.hc-giant span:nth-child(2){-webkit-text-stroke:1.5px var(--text);color:transparent}
.hc-img{position:relative;z-index:1;width:min(360px,62vw);aspect-ratio:3/4.4;border-radius:200px 200px 24px 24px;box-shadow:0 60px 120px -50px rgba(20,20,60,.55);will-change:transform}
.hc-copy{position:relative;z-index:2;margin-top:44px;display:flex;flex-direction:column;align-items:center;gap:18px}
.hc-copy .h3{font-family:var(--fd);text-transform:none;font-size:clamp(24px,2.6vw,36px);max-width:22ch;line-height:1.1}
.hc-copy .lead{color:var(--muted);text-align:center}
.hero-center .label{color:var(--muted);justify-content:center}
.hero-center .label::before{display:none}
.hero-center .btn-ghost{color:var(--text)}
/* HERO produto (HUD) */
.hero-product{color:var(--text);align-items:center;background:radial-gradient(60% 60% at 70% 50%,color-mix(in srgb,var(--primary) 16%,transparent),transparent 70%),var(--bg)}
.hero-product::before{display:none}
.hp-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center;padding:130px 0 80px}
.hp-orb{position:relative;aspect-ratio:1;width:min(560px,100%);margin-inline:auto}
.hp-orb .media{position:absolute;inset:14%;border-radius:50%;box-shadow:0 0 0 1px var(--line),0 0 120px -10px color-mix(in srgb,var(--primary) 70%,transparent);animation:float 7s ease-in-out infinite}
@keyframes float{50%{transform:translateY(-14px) rotate(-1.5deg)}}
.hud{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;color:var(--primary-t,var(--primary))}
.hud .r1{transform-origin:50% 50%;animation:spin 40s linear infinite}
.hud .r2{transform-origin:50% 50%;animation:spin 26s linear infinite reverse}
@keyframes spin{to{transform:rotate(360deg)}}
.hero-product .label{color:var(--accent-t,var(--accent))}
.hero-product .lead{color:var(--muted)}
.hero-product .h1{font-size:clamp(44px,7vw,112px)}
.hero-product .btn-ghost{color:var(--text)}
.hp-chips{display:flex;gap:10px;flex-wrap:wrap;margin-top:34px}
.chip{font-family:var(--fl);font-size:11px;letter-spacing:.18em;text-transform:uppercase;border:1px solid var(--line);border-radius:999px;padding:8px 14px;color:var(--muted)}
.fibers{position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none}
.hero-split .fibers,.hero-center .fibers,.hero-product .fibers{z-index:0}
.hero-split .hs-grid,.hero-center .hc-stage,.hero-product .hp-grid{position:relative;z-index:1}
/* MARQUEE */
.marquee{overflow:hidden;padding:clamp(28px,4vw,60px) 0;border-block:1px solid var(--line);white-space:nowrap}
.mq-track{display:inline-flex;gap:.5em;font-family:var(--fd);font-weight:var(--dw);text-transform:uppercase;letter-spacing:-.03em;font-size:clamp(56px,11vw,190px);line-height:1;will-change:transform}
.mq-track span{display:inline-flex;align-items:center;gap:.4em}
.mq-track span:nth-child(even){-webkit-text-stroke:1.2px var(--text);color:transparent}
.mq-track svg{width:.4em;height:.4em;color:var(--accent-t,var(--accent));stroke-width:1.2}
/* SOBRE */
.about-grid{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(36px,6vw,110px);align-items:center}
.about-img{aspect-ratio:4/5;border-radius:var(--r)}
.about-img img{height:118%;margin-top:-9%}
.about p.lead{margin-top:28px}
.hl{list-style:none;margin-top:36px;display:grid;gap:14px}
.hl li{display:flex;gap:14px;align-items:center;padding-bottom:14px;border-bottom:1px solid var(--line)}
.hl li .ic{color:var(--accent-t,var(--accent));width:20px;height:20px}
/* SERVIÇOS */
.sec-head{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;margin-bottom:clamp(44px,6vw,80px);flex-wrap:wrap}
.sec-head .lead{max-width:44ch}
.cards{grid-template-columns:repeat(3,1fr)}
.card{position:relative;background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:clamp(26px,3vw,40px);transition:transform .6s var(--ease),border-color .4s,background .4s;transform-style:preserve-3d;min-height:250px;display:flex;flex-direction:column}
.card:hover{border-color:color-mix(in srgb,var(--accent) 60%,var(--border))}
.card .num{font-family:var(--fl);font-size:12px;letter-spacing:.2em;color:var(--muted)}
.card .cic{width:54px;height:54px;border-radius:calc(var(--r)*.6 + 6px);display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent-t,var(--accent));margin:26px 0 auto}
.card .cic .ic{width:26px;height:26px}
.card .h3{margin-top:30px}
.card p{color:var(--muted);margin-top:10px;font-size:15.5px}
/* NÚMEROS */
.stats{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line)}
.stat{padding:clamp(30px,4vw,56px) clamp(10px,2vw,30px) 0;border-right:1px solid var(--line)}
.stat:last-child{border-right:0}
.stat b{display:block;font-family:var(--fd);font-weight:var(--dw);font-size:clamp(46px,6vw,96px);line-height:1;letter-spacing:-.03em}
.stat b em{font-style:normal;color:var(--accent-t,var(--accent))}
.stat>span{display:block;margin-top:14px;color:var(--muted);font-size:15px;max-width:22ch}
/* HISTÓRIA (scroll fixado) */
.story{position:relative}
.story-pin{position:sticky;top:0;height:100svh;overflow:hidden;color:#fff}
.story-pin .media{position:absolute;inset:0;opacity:0;will-change:opacity,transform}
.story-pin .media:first-of-type{opacity:1}
.story-pin::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,calc(var(--ov) + .2)),rgba(0,0,0,.05) 55%,rgba(0,0,0,calc(var(--ov)*.6)));pointer-events:none;z-index:1}
.story-txt{position:absolute;inset:0;z-index:2;display:flex;align-items:flex-end}
.story-txt .wrap{position:relative;height:100%}
.scene-t{position:absolute;left:0;bottom:clamp(60px,10vw,130px);max-width:min(760px,100%);opacity:0;transform:translateY(40px);will-change:opacity,transform}
.scene-t:first-child{opacity:1;transform:none}
.scene-t .h2{font-size:clamp(40px,6.5vw,104px)}
.scene-t p{margin-top:18px;font-size:clamp(17px,1.5vw,21px);color:rgba(255,255,255,.82);max-width:46ch}
.story-prog{position:absolute;right:clamp(20px,4vw,56px);top:50%;transform:translateY(-50%);z-index:3;display:flex;flex-direction:column;gap:12px;font-family:var(--fl);font-size:11px;letter-spacing:.2em}
.story-prog i{display:block;width:2px;height:38px;background:rgba(255,255,255,.25);position:relative;overflow:hidden}
.story-prog i b{position:absolute;inset:0;background:#fff;transform:scaleY(0);transform-origin:top}
.story-count{position:absolute;left:clamp(20px,4vw,56px);top:110px;z-index:3;font-family:var(--fl);font-size:11.5px;letter-spacing:.26em;text-transform:uppercase;color:rgba(255,255,255,.75)}
/* SELETOR interativo */
.selector{position:relative;min-height:100svh;display:flex;align-items:center;overflow:hidden;color:#fff;isolation:isolate}
.sel-bg{position:absolute;inset:0;z-index:-1}
.sel-bg .media{position:absolute;inset:0;opacity:0;transition:opacity 1.1s var(--ease),transform 6s var(--ease);transform:scale(1.08)}
.sel-bg .media.on{opacity:1;transform:scale(1)}
.selector::before{content:"";position:absolute;inset:0;z-index:0;background:linear-gradient(90deg,rgba(0,0,0,.05),rgba(0,0,0,calc(var(--ov)*.9)));pointer-events:none}
.sel-in{position:relative;z-index:1;display:flex;justify-content:flex-end}
.sel-card{width:min(440px,100%);background:rgba(10,12,18,.46);backdrop-filter:blur(22px) saturate(1.4);-webkit-backdrop-filter:blur(22px) saturate(1.4);border:1px solid rgba(255,255,255,.22);border-radius:calc(var(--r) + 6px);padding:clamp(26px,3vw,38px);color:#fff;box-shadow:0 40px 100px -40px rgba(0,0,0,.6)}
.sel-card .h2{font-size:clamp(30px,3.4vw,46px)}
.sel-card .sub{margin-top:10px;color:rgba(255,255,255,.75);font-size:15px}
.sel-ctrl{display:flex;align-items:center;justify-content:space-between;margin:28px 0 6px;padding:18px 0;border-block:1px solid rgba(255,255,255,.2)}
.sel-ctrl small{font-family:var(--fl);font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.sel-val{font-family:var(--fd);font-weight:var(--dw);font-size:clamp(48px,5vw,72px);line-height:1;letter-spacing:-.03em;min-width:3ch;text-align:center}
.sel-btns{display:flex;gap:10px}
.sel-btns button{width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;cursor:pointer;transition:background .3s,transform .3s}
.sel-btns button:hover{background:#fff;color:#000}
.sel-btns button:active{transform:scale(.92)}
.sel-info{min-height:110px}
.sel-info .h3{margin-top:16px}
.sel-info p{color:rgba(255,255,255,.78);margin-top:8px;font-size:15px}
.sel-dots{display:flex;gap:8px;margin:20px 0 24px;flex-wrap:wrap}
.sel-dots button{font-family:var(--fl);font-size:11px;letter-spacing:.14em;text-transform:uppercase;padding:8px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:transparent;color:#fff;cursor:pointer;transition:background .3s,color .3s}
.sel-dots button.on{background:#fff;color:#000}
.sel-opt{display:none}.sel-opt.on{display:block;animation:fadeUp .7s var(--ease)}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}}
/* PRODUTO + HUD */
.product{overflow:hidden}
.pd-stage{position:relative;display:grid;grid-template-columns:1fr minmax(280px,520px) 1fr;gap:30px;align-items:center;margin-top:30px}
.pd-orb{position:relative;aspect-ratio:1}
.pd-orb .media{position:absolute;inset:16%;border-radius:50%;box-shadow:0 0 140px -20px color-mix(in srgb,var(--primary) 80%,transparent)}
.pd-col{display:grid;gap:clamp(40px,7vw,110px)}
.pd-f{position:relative;padding-top:18px;border-top:1px solid var(--line)}
.pd-f::before{content:"";position:absolute;top:-4px;width:7px;height:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 18px var(--accent)}
.pd-col.l .pd-f{text-align:right}.pd-col.l .pd-f::before{right:0}.pd-col.r .pd-f::before{left:0}
.pd-f .h3{font-size:clamp(18px,1.6vw,22px)}
.pd-f p{color:var(--muted);margin-top:8px;font-size:15px}
.product .sec-head{justify-content:center;text-align:center;flex-direction:column;align-items:center}
.product .label::before{display:none}
/* GALERIA */
.gal-grid{display:grid;grid-template-columns:repeat(12,1fr);grid-auto-rows:clamp(140px,16vw,230px);gap:16px}
.gal-item{position:relative;border-radius:var(--r);overflow:hidden}
.gal-item .media{position:absolute;inset:0}
.gal-item .media img{transition:transform 1.2s var(--ease),opacity .8s}
.gal-item:hover .media img{transform:scale(1.06)}
.gal-item figcaption{position:absolute;left:16px;bottom:14px;right:16px;color:#fff;font-size:14px;font-weight:500;text-shadow:0 2px 12px rgba(0,0,0,.5);z-index:2}
.gal-item::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.5),transparent 45%);pointer-events:none}
.gal-item:nth-child(1){grid-column:span 7;grid-row:span 2}.gal-item:nth-child(2){grid-column:span 5}.gal-item:nth-child(3){grid-column:span 5}.gal-item:nth-child(4){grid-column:span 4}.gal-item:nth-child(5){grid-column:span 4}.gal-item:nth-child(6){grid-column:span 4}.gal-item:nth-child(n+7){grid-column:span 4}
.hgal{position:relative}
.hgal-pin{position:sticky;top:0;height:100svh;overflow:hidden;display:flex;flex-direction:column;justify-content:center;gap:clamp(28px,4vw,48px)}
.hgal-track{display:flex;gap:clamp(16px,2vw,28px);padding-left:max(24px,calc((100vw - 1240px)/2));will-change:transform}
.hgal-track .gal-item{flex:none;width:clamp(280px,36vw,560px);aspect-ratio:4/5}
.hgal-track .gal-item:nth-child(even){aspect-ratio:1;align-self:center}
.g3d{overflow:hidden}
.g3d-stage{position:relative;height:clamp(420px,58vw,680px);perspective:1400px;cursor:grab;touch-action:pan-y;user-select:none}
.g3d-stage:active{cursor:grabbing}
.g3d-ring{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;will-change:transform}
.g3d-ring .gal-item{position:absolute;width:clamp(220px,26vw,380px);aspect-ratio:3/4;left:calc(clamp(220px,26vw,380px) / -2);top:calc(clamp(220px,26vw,380px) * -0.666);backface-visibility:hidden;box-shadow:0 30px 80px -30px rgba(0,0,0,.6)}
.g3d-hint{text-align:center;color:var(--muted);font-family:var(--fl);font-size:11.5px;letter-spacing:.24em;text-transform:uppercase;margin-top:18px}
/* CATÁLOGO */
.cat-grid{display:grid;grid-template-columns:1fr 1fr;gap:0 clamp(30px,5vw,80px)}
.cat-item{padding:26px 0;border-bottom:1px solid var(--line)}
.cat-row{display:flex;align-items:baseline;gap:14px}
.cat-row .h3{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cat-row i{flex:1;border-bottom:1px dotted color-mix(in srgb,var(--muted) 70%,transparent);transform:translateY(-6px)}
.cat-row b{font-family:var(--fd);font-weight:var(--dw);font-size:clamp(20px,1.8vw,26px);color:var(--accent-t,var(--accent));white-space:nowrap}
.cat-item p{color:var(--muted);margin-top:6px;font-size:15px}
/* PLANOS */
.plans{grid-template-columns:repeat(3,1fr);align-items:stretch}
.plan{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:clamp(28px,3vw,42px);display:flex;flex-direction:column;position:relative;transition:transform .6s var(--ease)}
.plan.hi{background:var(--primary);color:var(--on-primary);border-color:transparent;transform:translateY(-12px);box-shadow:0 40px 90px -40px var(--primary)}
.plan.hi .muted,.plan.hi li{color:color-mix(in srgb,var(--on-primary) 78%,transparent)}
.plan .badge{position:absolute;top:18px;right:18px;font-family:var(--fl);font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;background:var(--accent);color:var(--on-accent);padding:6px 10px;border-radius:999px}
.plan .price{font-family:var(--fd);font-weight:var(--dw);font-size:clamp(40px,4vw,58px);line-height:1;margin-top:22px;letter-spacing:-.02em}
.plan .price small{font-family:var(--fb);font-size:15px;font-weight:400;opacity:.7;letter-spacing:0;margin-left:4px}
.plan ul{list-style:none;margin:28px 0 32px;display:grid;gap:12px;flex:1}
.plan li{display:flex;gap:10px;align-items:flex-start;color:var(--muted);font-size:15.5px}
.plan li .ic{width:18px;height:18px;color:var(--accent-t,var(--accent));margin-top:3px}
.plan.hi li .ic{color:currentColor}
.plan.hi .btn-primary{background:var(--on-primary);color:var(--primary-t,var(--primary))}
/* ETAPAS */
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;counter-reset:st;position:relative}
.step{position:relative;padding-top:34px}
.step::before{content:"";position:absolute;top:0;left:0;right:-24px;height:1px;background:var(--line)}
.step:last-child::before{right:0}
.step::after{content:"";position:absolute;top:-5px;left:0;width:11px;height:11px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 6px color-mix(in srgb,var(--accent) 18%,transparent)}
.step .n{font-family:var(--fd);font-weight:var(--dw);font-size:clamp(48px,5vw,80px);line-height:1;color:color-mix(in srgb,var(--text) 18%,transparent);letter-spacing:-.04em}
.step .h3{margin-top:14px}
.step p{color:var(--muted);margin-top:8px;font-size:15.5px}
/* DEPOIMENTOS */
.tests{grid-template-columns:repeat(3,1fr)}
.test{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:clamp(26px,3vw,38px);display:flex;flex-direction:column;gap:22px}
.stars{display:flex;gap:4px;color:var(--accent-t,var(--accent))}
.stars svg{width:16px;height:16px;fill:currentColor}
.test blockquote{font-family:var(--fd);font-size:clamp(20px,1.9vw,26px);line-height:1.3;text-transform:none;letter-spacing:-.01em;flex:1}
.who{display:flex;align-items:center;gap:14px}
.who .media{width:48px;height:48px;border-radius:50%;flex:none}
.media.ini{display:grid;place-items:center;background:color-mix(in srgb,var(--text) 10%,var(--surface))!important}
.media.ini>span:first-child{font-family:var(--fd);font-size:clamp(15px,30%,48px);color:var(--text);letter-spacing:.02em}
.who .media.ini>span:first-child{font-size:16px}
.member .media.ini>span:first-child{font-size:clamp(28px,5vw,56px)}
.who b{display:block;font-size:15px}.who span{color:var(--muted);font-size:13.5px}
/* EQUIPE */
.team{grid-template-columns:repeat(4,1fr)}
.member .media{aspect-ratio:3/4;border-radius:var(--r)}
.member .h3{margin-top:16px;font-size:20px}
.member span{color:var(--muted);font-size:14.5px}
/* FAQ */
.empty-note{border:1px dashed var(--line);border-radius:14px;padding:26px;text-align:center;color:var(--muted);font-size:15px;max-width:70ch;margin:0 auto}
.faq-grid{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(30px,6vw,100px);align-items:start}
.faq details{border-bottom:1px solid var(--line)}
.faq summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:26px 0;font-size:clamp(18px,1.6vw,22px);font-weight:500}
.faq summary::-webkit-details-marker{display:none}
.faq summary .pm{width:34px;height:34px;flex:none;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center;transition:transform .5s var(--ease),background .3s}
.faq details[open] summary .pm{transform:rotate(45deg);background:var(--accent);color:var(--on-accent);border-color:transparent}
.faq details p{color:var(--muted);padding:0 50px 26px 0;max-width:62ch}
/* CTA */
.cta{position:relative;overflow:hidden;color:#fff;isolation:isolate;padding:clamp(110px,15vw,220px) 0;text-align:center}
.cta .media{position:absolute;inset:0;z-index:-2}
.cta::before{content:"";position:absolute;inset:0;z-index:-1;background:rgba(0,0,0,calc(var(--ov) + .1))}
.cta .h2{max-width:16ch;margin-inline:auto;font-size:clamp(40px,6.4vw,104px)}
.cta p{color:rgba(255,255,255,.82);margin:22px auto 38px;max-width:52ch;font-size:clamp(17px,1.5vw,20px)}
/* CONTATO */
.ct-grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(36px,6vw,100px)}
.ct-list{list-style:none;margin-top:38px;display:grid;gap:6px}
.ct-list a,.ct-list div{display:flex;align-items:center;gap:16px;padding:18px 0;border-bottom:1px solid var(--line);transition:padding .4s var(--ease)}
.ct-list a:hover{padding-left:10px}
.ct-list .ic{color:var(--accent-t,var(--accent))}
.ct-list small{display:block;font-family:var(--fl);font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.form{background:var(--surface);border:1px solid var(--border);border-radius:calc(var(--r) + 4px);padding:clamp(26px,3.4vw,44px);display:grid;gap:16px;align-content:start}
.form label{display:grid;gap:8px;font-size:13px;color:var(--muted);font-family:var(--fl);letter-spacing:.06em}
.form input,.form textarea,.form select{width:100%;background:transparent;border:1px solid var(--line);border-radius:calc(var(--r)*.5 + 4px);padding:15px 16px;font-size:16px;outline:none;transition:border-color .3s;color:var(--text)}
.form input:focus,.form textarea:focus{border-color:var(--accent)}
.form textarea{min-height:130px;resize:vertical}
.form .btn{width:100%;margin-top:6px}
.form .ok{display:none;color:var(--accent-t,var(--accent));font-size:14px}
.map{margin-top:clamp(40px,6vw,80px);border-radius:var(--r);overflow:hidden;border:1px solid var(--border);height:340px;filter:${dark ? 'invert(.9) hue-rotate(180deg) saturate(.6)' : 'saturate(.8)'}}
.map iframe{width:100%;height:100%;border:0}
/* RODAPÉ */
.foot{padding:clamp(70px,9vw,130px) 0 34px;border-top:1px solid var(--line);overflow:hidden}
.foot-top{display:flex;justify-content:space-between;gap:40px;flex-wrap:wrap}
.foot-top p{max-width:40ch;color:var(--muted)}
.foot-links{display:flex;gap:28px;flex-wrap:wrap;font-family:var(--fl);font-size:12px;letter-spacing:.18em;text-transform:uppercase}
.foot-links a{opacity:.75}.foot-links a:hover{opacity:1}
.wordmark{font-family:var(--fd);font-weight:var(--dw);text-transform:uppercase;letter-spacing:-.05em;font-size:clamp(64px,17vw,300px);line-height:.8;margin:clamp(50px,7vw,100px) 0 30px;white-space:nowrap;background:linear-gradient(180deg,var(--text),color-mix(in srgb,var(--text) 10%,transparent));-webkit-background-clip:text;background-clip:text;color:transparent}
.foot-bot{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;font-size:13px;color:var(--muted);padding-top:24px;border-top:1px solid var(--line)}
.socials{display:flex;gap:10px}
.socials a{width:42px;height:42px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center;transition:background .3s,color .3s}
.socials a:hover{background:var(--text);color:var(--bg)}
.socials .ic{width:18px;height:18px}
/* extras */
.wa{position:fixed;right:22px;bottom:22px;z-index:60;width:60px;height:60px;border-radius:50%;background:#25d366;color:#fff;display:grid;place-items:center;box-shadow:0 14px 34px -10px rgba(37,211,102,.6);transition:transform .4s var(--ease)}
.wa:hover{transform:scale(1.08)}
.wa .ic{width:28px;height:28px}
.wa::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid #25d366;animation:ping 2.4s infinite}
@keyframes ping{to{transform:scale(1.6);opacity:0}}
.pre{position:fixed;inset:0;z-index:100;background:var(--bg);color:var(--text);display:flex;flex-direction:column;justify-content:space-between;padding:clamp(24px,4vw,48px);transition:transform .8s cubic-bezier(.8,0,.2,1)}
.pre.done{transform:translateY(-100%)}
.pre .brand{font-size:13px}
.pre-n{font-family:var(--fd);font-weight:var(--dw);font-size:clamp(80px,16vw,240px);line-height:.8;letter-spacing:-.05em;align-self:flex-end}
.pre-bar{height:1px;background:var(--line);position:relative}
.pre-bar i{position:absolute;inset:0;background:var(--text);transform:scaleX(0);transform-origin:left;transition:transform .2s}
.cur,.cur-r{position:fixed;left:0;top:0;z-index:120;pointer-events:none;border-radius:50%;transform:translate3d(-50%,-50%,0);mix-blend-mode:difference}
.cur{width:8px;height:8px;background:#fff}
.cur-r{width:40px;height:40px;border:1px solid #fff;transition:width .35s var(--ease),height .35s var(--ease),background .35s}
.cur-r.big{width:76px;height:76px;background:rgba(255,255,255,.12)}
.has-cursor,.has-cursor a,.has-cursor button{cursor:none}
.grain{position:fixed;inset:-50%;z-index:90;pointer-events:none;opacity:${dark ? '.07' : '.05'};background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");animation:grain 1.2s steps(6) infinite}
@keyframes grain{0%,100%{transform:translate(0,0)}20%{transform:translate(-3%,2%)}40%{transform:translate(2%,-3%)}60%{transform:translate(-2%,-1%)}80%{transform:translate(3%,3%)}}
.tone-shift{transition:background-color 1s var(--ease)}
/* responsivo */
@media (max-width:1000px){
 .cards,.tests,.plans{grid-template-columns:1fr 1fr}
 .team{grid-template-columns:repeat(2,1fr)}
 .steps{grid-template-columns:1fr 1fr;row-gap:44px}
 .step::before{right:0}
 .pd-stage{grid-template-columns:1fr;gap:24px}
 .pd-orb{order:-1;width:min(460px,90%);margin-inline:auto}
 .pd-col{gap:22px}.pd-col.l .pd-f{text-align:left}.pd-col.l .pd-f::before{left:0;right:auto}
 .plan.hi{transform:none}
}
@media (max-width:860px){
 .links,.nav .btn{display:none}
 .burger{display:block}
 .hs-grid,.about-grid,.faq-grid,.ct-grid,.hp-grid,.cat-grid{grid-template-columns:1fr}
 .hs-badge{left:12px;bottom:12px}
 .stats{grid-template-columns:1fr 1fr}
 .stat:nth-child(2){border-right:0}
 .stat:nth-child(n+3){border-top:1px solid var(--line);margin-top:30px}
 .hero-meta{flex-direction:column;align-items:flex-start;gap:18px}
 .sel-in{justify-content:center}
 .selector{align-items:flex-end;padding:120px 0 40px}
 .gal-grid{grid-template-columns:1fr 1fr;grid-auto-rows:44vw}
 .gal-item:nth-child(n){grid-column:span 1;grid-row:span 1}
 .gal-item:nth-child(1){grid-column:span 2}
 .hp-grid{padding:120px 0 60px;text-align:left}
 .hp-orb{width:min(420px,88%)}
}
@media (max-width:600px){
 body{font-size:16px}
 .wrap{width:calc(100% - 32px)}
 .cards,.tests,.plans,.steps{grid-template-columns:1fr}
 .team{grid-template-columns:1fr 1fr}
 .hero-ctas .btn{width:100%}
 .sec-head{margin-bottom:40px}
 .faq details p{padding-right:0}
 .story-prog{display:none}
 .hgal-pin{position:relative;height:auto;padding:90px 0}
 .hgal{height:auto!important}
 .hgal-track{overflow-x:auto;scroll-snap-type:x mandatory;padding-right:24px;transform:none!important;-webkit-overflow-scrolling:touch}
 .hgal-track .gal-item{width:78vw;scroll-snap-align:center}
 .wa{width:54px;height:54px;right:16px;bottom:16px}
}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important}[data-r],[data-split] .wi,.mf-text .mw{opacity:1!important;transform:none!important}}
${site.customCss || ''}`;
  }

  // ---------- seções ----------
  const R = {};

  R.nav = (s, site, c) => {
    const links = c.navLinks.map((l) => `<li><a href="#${l.id}">${esc(l.label)}</a></li>`).join('');
    const wa = waLink(site.meta);
    const href = c.goal ? '#' + c.goal : wa || '#' + (c.anchor.contact || 'contato');
    return `<header class="nav${c.heroOver ? ' over' : ''}" data-sid="${s.id}"><div class="wrap nav-in">
<a href="#top" class="brand">${T(c, 'brand', s.data.brand || site.meta.name)}</a>
<nav aria-label="${esc(L(c, 'mainNav'))}"><ul class="links">${links}</ul></nav>
<div style="display:flex;align-items:center;gap:8px">${c.login && !c.loginStaff ? `<button type="button" class="nav-acc" data-auth-open aria-label="${esc(F.i18n.t(c.lang, 'auEnter'))}">${I('user')}<span data-auth-lb>${esc(F.i18n.t(c.lang, 'auEnter'))}</span></button>` : ''}<a class="btn btn-primary" href="${esc(href)}"${wa && !c.goal ? ' target="_blank" rel="noopener"' : ''}>${T(c, 'cta', s.data.cta || L(c, 'contact'))}</a>
<button class="burger" aria-label="${esc(L(c, 'openMenu'))}"><span></span><span></span></button></div></div></header>
<div class="mnav">${c.navLinks.map((l) => `<a href="#${l.id}">${esc(l.label)}</a>`).join('')}${c.login && !c.loginStaff ? `<button type="button" class="mnav-acc" data-auth-open><span data-auth-lb>${esc(F.i18n.t(c.lang, 'auEnter'))}</span></button>` : ''}</div>`;
  };

  function heroCtas(s, site, c, light) {
    const wa = waLink(site.meta);
    const h1 = c.goal ? '#' + c.goal : wa || '#' + (c.anchor.contact || 'contato');
    const h2 = '#' + (c.firstAnchor || 'sobre');
    const ic = I('arrow-right');
    return `<div class="hero-ctas" data-r style="--d:4"><a class="btn ${light ? 'btn-light' : 'btn-primary'}" data-mag href="${esc(h1)}"${wa && !c.goal ? ' target="_blank" rel="noopener"' : ''}>${T(c, 'cta1', s.data.cta1)}${ic}</a><a class="btn ${light ? 'btn-outline-light' : 'btn-ghost'}" data-mag href="${h2}">${T(c, 'cta2', s.data.cta2)}</a></div>`;
  }

  function hud() {
    let ticks = '';
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r1 = 47, r2 = i % 6 === 0 ? 44.5 : 45.8;
      ticks += `<line x1="${(50 + Math.cos(a) * r1).toFixed(2)}" y1="${(50 + Math.sin(a) * r1).toFixed(2)}" x2="${(50 + Math.cos(a) * r2).toFixed(2)}" y2="${(50 + Math.sin(a) * r2).toFixed(2)}"/>`;
    }
    return `<svg class="hud" viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true"><g class="r1" stroke-width=".18" opacity=".7">${ticks}</g><g class="r2"><circle cx="50" cy="50" r="41" stroke-width=".25" stroke-dasharray="1 2.2" opacity=".8"/><path d="M50 9a41 41 0 0 1 29 12" stroke-width=".6" opacity="1"/><path d="M21 79a41 41 0 0 1-8-10" stroke-width=".6"/></g><circle cx="50" cy="50" r="37.5" stroke-width=".12" opacity=".5"/><circle cx="50" cy="50" r="49" stroke-width=".1" opacity=".35"/></svg>`;
  }

  R.hero = (s, site, c) => {
    const d = s.data;
    const v = s.variant || 'cinematic';
    const fib = c.fx.particles ? '<canvas class="fibers" aria-hidden="true"></canvas>' : '';
    if (v === 'split') {
      return `<section class="hero hero-split" id="top" data-sid="${s.id}">${fib}<div class="wrap hs-grid">
<div><div class="label" data-r>${T(c, 'eyebrow', d.eyebrow)}</div>${T(c, 'title', d.title, 'h1', 'h1', split(c))}${T(c, 'subtitle', d.subtitle, 'p', 'lead', ' data-r style="--d:2"')}${heroCtas(s, site, c, false)}</div>
<div class="hs-wrap" data-r="scale" style="--d:2">${MEDIA(c, 'image', d.image, 'video', d.video, 'hs-img', site.meta.name, true, c.fx.parallax ? ' data-px=".06"' : '')}<div class="hs-badge">${I('star')}<div><b>${esc(c.badge.value)}</b><div class="muted" style="font-size:13px">${esc(c.badge.label)}</div></div></div></div>
</div></section>`;
    }
    if (v === 'centered') {
      const words = String(d.title).replace(/[.!?]+$/, '').split(/\s+/);
      const mid = Math.ceil(words.length / 2);
      const l1 = words.slice(0, mid).join(' '), l2 = words.slice(mid).join(' ');
      return `<section class="hero hero-center" id="top" data-sid="${s.id}">${fib}<div class="hc-stage">
<div class="hc-giant" aria-hidden="true"><span data-hx="-1">${esc(l1)}</span><span data-hx="1">${esc(l2 || l1)}</span></div>
${MEDIA(c, 'image', d.image, 'video', d.video, 'hc-img', site.meta.name, true, ' data-hzoom')}
<div class="hc-copy wrap"><div class="label" data-r>${T(c, 'eyebrow', d.eyebrow)}</div>${T(c, 'title', d.title, 'h1', 'h3', ' data-r')}${T(c, 'subtitle', d.subtitle, 'p', 'lead', ' data-r style="--d:2"')}${heroCtas(s, site, c, false)}</div>
</div></section>`;
    }
    if (v === 'product') {
      const chips = (c.chips || []).map((x) => `<span class="chip">${esc(x)}</span>`).join('');
      return `<section class="hero hero-product" id="top" data-sid="${s.id}">${fib}<div class="wrap hp-grid">
<div><div class="label" data-r>${T(c, 'eyebrow', d.eyebrow)}</div>${T(c, 'title', d.title, 'h1', 'h1', split(c))}${T(c, 'subtitle', d.subtitle, 'p', 'lead', ' data-r style="--d:2;margin-top:24px"')}${heroCtas(s, site, c, false)}<div class="hp-chips" data-r style="--d:5">${chips}</div></div>
<div class="hp-orb" data-r="scale" style="--d:1">${hud()}${MEDIA(c, 'image', d.image, 'video', d.video, '', site.meta.name, true)}</div>
</div></section>`;
    }
    if (v === 'scroll') {
      const wa = waLink(site.meta);
      const h1 = c.goal ? '#' + c.goal : wa || '#' + (c.anchor.contact || 'contato');
      const first = `<span class="eb">${T(c, 'eyebrow', d.eyebrow)}</span>${T(c, 'title', d.title, 'h1', '')}${T(c, 'subtitle', d.subtitle, 'p')}<div class="sf-ctas"><a class="btn btn-light" data-mag href="${esc(h1)}"${wa && !c.goal ? ' target="_blank" rel="noopener"' : ''}>${T(c, 'cta1', d.cta1)}${I('arrow-right')}</a><a class="btn btn-outline-light" href="#${c.firstAnchor || 'sobre'}">${T(c, 'cta2', d.cta2)}</a></div>`;
      const caps = [{ first: true, html: first }].concat((d.captions || []).map((x, i) => ({ html: `${T(c, `captions.${i}.title`, x.title, 'h2', '')}${x.text ? T(c, `captions.${i}.text`, x.text, 'p') : ''}` })));
      return sfilm(s, site, c, { hero: true, caps, stills: c.stills, hint: T(c, 'hint', d.hint || L(c, 'scrollHint')) });
    }
    if (v === 'film') {
      // vídeos da capa: os da própria capa, senão o vídeo/imagens do plano de fundo, senão a foto
      const bdo = site.backdrop && site.backdrop.on ? site.backdrop : {};
      let clips = (d.videos || []).filter(Boolean).map((x) => ({ v: x }));
      if (d.video && !clips.some((x) => x.v === d.video)) clips.unshift({ v: d.video });
      if (!clips.length && bdo.video) clips.push({ v: bdo.video });
      if (!clips.length && (bdo.images || []).length) clips = bdo.images.filter(Boolean).map((x) => ({ i: x }));
      if (!clips.length) clips = [d.image].concat((d.images || []).filter(Boolean)).filter(Boolean).map((x) => ({ i: x }));
      const media = clips
        .map((cl, i) => {
          const inner = cl.v ? MEDIA(c, 'image', i === 0 ? d.image : '', 'video', cl.v, '', site.meta.name, i === 0) : `<div class="media">${imgTag(c, cl.i, site.meta.name, i === 0)}</div>`;
          return `<div class="film-clip${i === 0 ? ' on' : ''}${cl.v ? '' : ' kb'}" data-clip="${i}">${inner}</div>`;
        })
        .join('');
      const edit = c.edit ? ` data-ei="${c.sid}|image"` : '';
      const dots = clips.length > 1 ? `<div class="film-dots" aria-hidden="true">${clips.map((x, i) => `<i${i === 0 ? ' class="on"' : ''}></i>`).join('')}</div>` : '';
      const wa = waLink(site.meta);
      const h1 = c.goal ? '#' + c.goal : wa || '#' + (c.anchor.contact || 'contato');
      return `<section class="hero hero-film" id="top" data-sid="${s.id}" data-film><div class="film-media"${edit}>${media || '<div class="film-clip on"><div class="media anim"></div></div>'}${c.edit ? '<span class="ei-badge">Trocar vídeo/imagem</span>' : ''}</div><div class="film-shade"></div>${dots}
<div class="film-c" data-hfade><div class="film-eyebrow" data-r="fade">${T(c, 'eyebrow', d.eyebrow)}</div>${T(c, 'brand', d.brand || site.meta.name, 'h1', 'film-brand', ' data-r style="--d:1"')}${T(c, 'title', d.title, 'p', 'film-tag', ' data-r="fade" style="--d:3"')}</div>
<div class="film-bottom" data-hfade><a class="btn film-cta" data-r="fade" style="--d:5" href="${esc(h1)}"${wa && !c.goal ? ' target="_blank" rel="noopener noreferrer"' : ''}>${T(c, 'cta1', d.cta1)}</a><span class="film-scroll">${T(c, 'hint', d.hint || L(c, 'scrollHint'))}<i></i></span></div></section>`;
    }
    // cinematográfico (padrão)
    return `<section class="hero" id="top" data-sid="${s.id}">${c.bd && !d.video ? '' : `<div class="hero-bg">${MEDIA(c, 'image', d.image, 'video', d.video, '', site.meta.name, true, c.fx.heroZoom ? ' data-hzoom' : '')}</div>`}${fib}
<div class="wrap hero-c"><div class="label" data-r>${T(c, 'eyebrow', d.eyebrow)}</div>${T(c, 'title', d.title, 'h1', 'h1', split(c))}${T(c, 'subtitle', d.subtitle, 'p', 'lead', ' data-r style="--d:2"')}${heroCtas(s, site, c, true)}
<div class="hero-meta" data-r="fade" style="--d:6"><span>${esc(site.meta.city || site.meta.nicheLabel)}</span><span class="scroll-hint">${T(c, 'hint', d.hint || 'Role para explorar')}<i></i></span></div></div></section>`;
  };

  R.marquee = (s, site, c) => {
    const words = (s.data.words || []).filter(Boolean);
    const one = words.map((w, i) => `<span>${c.edit ? `<span data-e="${s.id}|words.${i}">${esc(w)}</span>` : esc(w)}${F.icon('sparkles')}</span>`).join('');
    return `<section class="marquee" data-sid="${s.id}" aria-label="${esc(words.join(', '))}"><div class="mq-track" data-mq>${one}${one.replace(/data-e="[^"]*"/g, '')}${one.replace(/data-e="[^"]*"/g, '')}</div></section>`;
  };

  R.about = (s, site, c) => {
    const d = s.data;
    const hl = (d.highlights || []).map((h, i) => `<li data-r style="--d:${i + 3}">${I('check')}${T(c, 'highlights.' + i, h)}</li>`).join('');
    return `<section class="sec about" id="${c.id}" data-sid="${s.id}"><div class="wrap about-grid">
<div data-r="scale">${IMG(c, 'image', d.image, 'about-img', d.title, false, c.fx.parallax ? ' data-pxin=".12"' : '')}</div>
<div><div class="label" data-r>${T(c, 'label', d.label || 'Sobre')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}${T(c, 'text', d.text, 'p', 'lead', ' data-r style="--d:2"')}<ul class="hl">${hl}</ul></div>
</div></section>`;
  };

  R.pages = (s, site, c) => {
    const d = s.data;
    const pages = d.pages || [];
    const n = pages.length || 1;
    let layers = '';
    pages.forEach((pg, i) => {
      const imgs = (pg.images || []).filter(Boolean);
      if (!imgs.length) layers += `<div class="pg-l empty${c.bd ? ' clear' : ''}" data-pg="${i}" data-k="0" data-kn="1"></div>`;
      else imgs.forEach((im, k) => (layers += `<div class="pg-l" data-pg="${i}" data-k="${k}" data-kn="${imgs.length}">${imgTag(c, im, pg.title, i === 0 && k === 0)}</div>`));
    });
    const txt = pages.map((pg, i) => `<div class="pg-t" data-pt="${i}"><span class="pg-n">${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}</span>${T(c, `pages.${i}.title`, pg.title, 'h2', 'h2')}${T(c, `pages.${i}.text`, pg.text, 'p')}</div>`).join('');
    const dots = pages.map((pg, i) => `<button type="button" data-pdot="${i}" aria-label="Ir para a página ${i + 1}"><span>${esc(pg.title)}</span><i></i></button>`).join('');
    const parts = site.backdrop && site.backdrop.particles !== false ? '<canvas class="dust" aria-hidden="true"></canvas>' : '';
    return `<section class="pages" id="${c.id}" data-sid="${s.id}" data-pages style="height:${(n + 0.4) * 100}svh"><div class="pg-pin${c.bd ? ' clear' : ''}"><div class="pg-layers">${layers}</div><div class="pg-shade"></div>${parts}<div class="pg-top wrap"><span>${T(c, 'label', d.label || 'A experiência')}</span></div><div class="pg-txt"><div class="wrap">${txt}</div></div><nav class="pg-dots">${dots}</nav><div class="pg-bar"><i data-pg-bar></i></div></div></section>`;
  };

  R.manifesto = (s, site, c) => {
    const d = s.data;
    return `<section class="manifesto" id="${c.id}" data-sid="${s.id}"${c.fx.reveal && !c.edit ? ' data-manifesto style="height:240svh"' : ''}><div class="mf-pin${c.fx.reveal && !c.edit ? '' : ' mf-static'}"><div class="wrap"><div class="label">${T(c, 'label', d.label || 'Manifesto')}</div>${T(c, 'text', d.text, 'p', 'mf-text', ' data-mtext')}</div></div></section>`;
  };

  // "scroll film": o vídeo anda quadro a quadro conforme a pessoa rola (como nas referências)
  function sfilm(s, site, c, o) {
    const d = s.data;
    const sq = c.seq(d.seq);
    const vid = !sq && d.video ? VID(c, 'video', d.video, 'scrub') : '';
    // sem vídeo de verdade: UMA foto com zoom suave (nada de trocar fotos diferentes fingindo ser vídeo)
    const stills = !sq && !vid ? (o.stills || []).filter(Boolean).slice(0, 1).map((im, i) => `<div class="sf-still"${i === 0 ? ' style="opacity:1"' : ''}>${imgTag(c, im, '', i === 0)}</div>`).join('') : '';
    const poster = d.image && (sq || !stills) ? `<div class="media sf-poster">${imgTag(c, d.image, d.title || site.meta.name, !!o.hero)}</div>` : '';
    const caps = o.caps.map((x) => `<div class="sf-cap${x.first ? ' first' : ''}" data-sfcap>${x.html}</div>`).join('');
    const h = Math.max(3.4, o.caps.length * 1.3 + 1.7);
    const ed = c.edit ? ` data-ei="${c.sid}|image"` : '';
    return `<section class="sfilm${o.hero ? ' sf-hero' : ''}" id="${o.hero ? 'top' : c.id}" data-sid="${s.id}" data-sfilm${sq} style="height:${(h * 100).toFixed(0)}svh"><div class="sf-pin"><canvas class="sf-bg" aria-hidden="true"></canvas><div class="sf-frame"${ed}>${poster}${vid ? `<div class="media">${vid}</div>` : ''}${stills}<canvas class="sf-cv" aria-hidden="true"></canvas>${c.edit ? '<span class="ei-badge">Trocar vídeo/imagem</span>' : ''}</div><div class="sf-shade"></div><div class="sf-caps">${caps}</div>${o.hint ? `<div class="sf-hint">${o.hint}<i></i></div>` : ''}<div class="sf-bar"><i data-sfbar></i></div></div></section>`;
  }

  R.scrub = (s, site, c) => {
    const d = s.data;
    const caps = d.captions || [];
    if (d.seq || site.meta.level === 'personalizado') {
      const list = caps.map((x, i) => ({ first: i === 0, html: `${i === 0 ? `<span class="eb">${T(c, 'label', d.label || '')}</span>` : ''}${T(c, `captions.${i}.title`, x.title, 'h2', '')}${x.text ? T(c, `captions.${i}.text`, x.text, 'p') : ''}` }));
      return sfilm(s, site, c, { caps: list.length ? list : [{ first: true, html: T(c, 'label', d.label || '', 'h2', '') }], stills: [d.image].concat(c.stills) });
    }
    const capsH = caps.map((x, i) => `<div class="scrub-cap" data-cap="${i}">${T(c, `captions.${i}.title`, x.title, 'h2', 'h2')}${T(c, `captions.${i}.text`, x.text, 'p')}</div>`).join('');
    return `<section class="scrub" id="${c.id}" data-sid="${s.id}" data-scrub style="height:${Math.max(3, caps.length + 1) * 100}svh"><div class="scrub-pin">${MEDIA(c, 'image', d.image, 'video', d.video, '', d.label, false, '', 'scrub')}<div class="wrap scrub-top"><span>${T(c, 'label', d.label || 'Do começo ao fim')}</span><span data-scrub-n>00%</span></div><div class="scrub-caps"><div class="wrap">${capsH}</div></div><div class="scrub-bar"><i data-scrub-bar></i></div></div></section>`;
  };

  R.services = (s, site, c) => {
    const d = s.data;
    const cards = (d.items || []).map((it, i) => `<article class="card" data-r style="--d:${i % 3}"${c.fx.tilt ? ' data-tilt' : ''}><span class="num">${String(i + 1).padStart(2, '0')}</span><div class="cic">${I(it.icon || 'sparkles')}</div>${T(c, `items.${i}.title`, it.title, 'h3', 'h3')}${T(c, `items.${i}.text`, it.text, 'p')}</article>`).join('');
    return `<section class="sec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sec-head"><div><div class="label" data-r>${T(c, 'label', d.label || 'Serviços')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}</div>${T(c, 'subtitle', d.subtitle, 'p', 'lead', ' data-r')}</div><div class="grid cards">${cards}</div></div></section>`;
  };

  R.stats = (s, site, c) => {
    if (c.edit && !(s.data.items || []).length) return emptyNote(s, c, 'Números: coloque só números REAIS do negócio (ex.: 12 anos de mercado). Enquanto estiver vazio, esta seção não aparece no site publicado.');
    const items = listOf(s, c).map((it, i) => {
      const v = Number(it.value);
      const dec = String(it.value).includes('.') ? 1 : 0;
      const shown = c.lang === 'en' ? String(it.value) : String(it.value).replace(/^(\d+)\.(\d{1,2})$/, '$1,$2');
      return `<div class="stat" data-r style="--d:${i}"><b><span${c.fx.counters ? ` data-count="${v}" data-dec="${dec}"` : ''}>${esc(shown)}</span><em>${esc(it.suffix || '')}</em></b>${T(c, `items.${i}.label`, it.label)}</div>`;
    }).join('');
    return `<section class="sec" data-sid="${s.id}" style="padding-top:clamp(40px,6vw,90px)"><div class="wrap"><div class="stats">${items}</div></div></section>`;
  };

  R.story = (s, site, c) => {
    const sc = s.data.scenes || [];
    const imgs = sc.map((x, i) => MEDIA(c, `scenes.${i}.image`, x.image, `scenes.${i}.video`, x.video, '', x.title, false, ` data-scene="${i}"`)).join('');
    const txt = sc.map((x, i) => `<div class="scene-t" data-scene-t="${i}">${T(c, `scenes.${i}.title`, x.title, 'h2', 'h2')}${T(c, `scenes.${i}.text`, x.text, 'p')}</div>`).join('');
    const prog = sc.map(() => '<i><b></b></i>').join('');
    return `<section class="story" id="${c.id}" data-sid="${s.id}" data-story${s.variant === 'zoom' ? ' data-zoom' : ''} style="height:${(sc.length + (s.variant === 'zoom' ? 1 : 0.6)) * 100}svh"><div class="story-pin">${imgs}<div class="story-count">${T(c, 'label', s.data.label || 'A experiência')} · <span data-story-n>01</span> / ${String(sc.length).padStart(2, '0')}</div><div class="story-txt"><div class="wrap">${txt}</div></div><div class="story-prog">${prog}</div></div></section>`;
  };

  R.selector = (s, site, c) => {
    const d = s.data;
    const opts = d.options || [];
    const bgs = opts.map((o, i) => IMG(c, `options.${i}.image`, o.image, i === 0 ? 'on' : '', o.title, false, ` data-opt-bg="${i}"`)).join('');
    const info = opts.map((o, i) => `<div class="sel-opt${i === 0 ? ' on' : ''}" data-opt="${i}">${T(c, `options.${i}.title`, o.title, 'h3', 'h3')}${T(c, `options.${i}.text`, o.text, 'p')}</div>`).join('');
    const dots = opts.map((o, i) => `<button type="button" class="${i === 0 ? 'on' : ''}" data-opt-dot="${i}">${esc(o.label)}</button>`).join('');
    const wa = waLink(site.meta, L(c, 'waInterest'));
    return `<section class="selector" id="${c.id}" data-sid="${s.id}" data-selector data-numeric="${d.numeric ? 1 : 0}"><div class="sel-bg">${bgs}</div><div class="wrap sel-in"><div class="sel-card" data-r>
${T(c, 'title', d.title, 'h2', 'h2')}${T(c, 'subtitle', d.subtitle, 'p', 'sub')}
<div class="sel-ctrl"><div><small>${T(c, 'unit', d.unit || L(c, 'option'))}</small><div class="sel-val" data-sel-val>${esc(opts[0] ? opts[0].label : '')}</div></div><div class="sel-btns"><button type="button" data-sel="-1" aria-label="${esc(L(c, 'prev'))}">${I('minus')}</button><button type="button" data-sel="1" aria-label="${esc(L(c, 'next'))}">${I('plus')}</button></div></div>
<div class="sel-info">${info}</div><div class="sel-dots">${dots}</div>
<a class="btn btn-light" style="width:100%" data-sel-cta href="${esc(wa || '#' + (c.anchor.contact || 'contato'))}"${wa ? ' target="_blank" rel="noopener"' : ''}>${esc(L(c, 'wantMore'))} ${I('arrow-up-right')}</a></div></div></section>`;
  };

  R.product = (s, site, c) => {
    const d = s.data;
    const fs = d.features || [];
    const col = (arr, off, cls) => `<div class="pd-col ${cls}">${arr.map((f, i) => `<div class="pd-f" data-r style="--d:${i + 1}">${T(c, `features.${i + off}.title`, f.title, 'h3', 'h3')}${T(c, `features.${i + off}.text`, f.text, 'p')}</div>`).join('')}</div>`;
    const half = Math.ceil(fs.length / 2);
    return `<section class="sec product" id="${c.id}" data-sid="${s.id}" data-tone="1"><div class="wrap"><div class="sec-head"><div class="label" data-r>${T(c, 'label', d.label || 'Destaque')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}${T(c, 'subtitle', d.subtitle, 'p', 'lead', ' data-r style="margin-top:18px"')}</div>
<div class="pd-stage">${col(fs.slice(0, half), 0, 'l')}<div class="pd-orb" data-r="scale" data-spin>${hud()}${IMG(c, 'image', d.image, '', d.title)}</div>${col(fs.slice(half), half, 'r')}</div></div></section>`;
  };

  function galItems(s, c, items) {
    return items.map((it, i) => `<figure class="gal-item" data-r style="--d:${i % 4}">${IMG(c, `items.${i}.image`, it.image, '', it.caption)}${it.caption ? `<figcaption>${T(c, `items.${i}.caption`, it.caption)}</figcaption>` : ''}</figure>`).join('');
  }

  R.gallery = (s, site, c) => {
    const d = s.data;
    const items = d.items || [];
    if (s.variant === 'horizontal') {
      return `<section class="hgal" id="${c.id}" data-sid="${s.id}" data-hgal style="height:${Math.max(220, items.length * 55)}svh"><div class="hgal-pin"><div class="wrap"><div class="label">${T(c, 'label', d.label || 'Galeria')}</div>${T(c, 'title', d.title, 'h2', 'h2')}</div><div class="hgal-track" data-hgal-track tabindex="0" role="region" aria-label="${esc(d.title || 'Galeria')}">${galItems(s, c, items).replace(/ data-r/g, '')}</div></div></section>`;
    }
    return `<section class="sec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sec-head"><div><div class="label" data-r>${T(c, 'label', d.label || 'Galeria')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}</div></div><div class="gal-grid">${galItems(s, c, items)}</div></div></section>`;
  };

  R.gallery3d = (s, site, c) => {
    const d = s.data;
    const items = d.items || [];
    return `<section class="sec g3d" id="${c.id}" data-sid="${s.id}" data-tone="1"><div class="wrap"><div class="sec-head"><div><div class="label" data-r>${T(c, 'label', d.label || 'Galeria')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}</div></div></div>
<div class="g3d-stage" data-g3d><div class="g3d-ring" data-g3d-ring>${galItems(s, c, items).replace(/ data-r style="--d:\d+"/g, '')}</div></div><p class="g3d-hint">${esc(L(c, 'dragRotate'))}</p></section>`;
  };

  R.catalog = (s, site, c) => {
    const d = s.data;
    const items = (d.items || []).map((it, i) => `<div class="cat-item" data-r style="--d:${i % 2}"><div class="cat-row">${T(c, `items.${i}.name`, it.name, 'h3', 'h3')}<i></i>${T(c, `items.${i}.price`, it.price, 'b')}</div>${T(c, `items.${i}.desc`, it.desc, 'p')}</div>`).join('');
    return `<section class="sec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sec-head"><div><div class="label" data-r>${T(c, 'label', d.label || 'Preços')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}</div>${T(c, 'subtitle', d.subtitle, 'p', 'lead', ' data-r')}</div><div class="cat-grid">${items}</div></div></section>`;
  };

  R.pricing = (s, site, c) => {
    const d = s.data;
    const wa = waLink(site.meta, 'Olá! Tenho interesse no plano: ');
    const plans = (d.plans || []).map((p, i) => `<article class="plan${p.highlight ? ' hi' : ''}" data-r style="--d:${i}">${p.highlight ? `<span class="badge">${esc(L(c, 'popular'))}</span>` : ''}${T(c, `plans.${i}.name`, p.name, 'h3', 'h3')}<div class="price">${T(c, `plans.${i}.price`, p.price)}<small>${T(c, `plans.${i}.period`, p.period || '')}</small></div><ul>${(p.features || []).map((f, j) => `<li>${I('check')}${T(c, `plans.${i}.features.${j}`, f)}</li>`).join('')}</ul><a class="btn ${p.highlight ? 'btn-primary' : 'btn-ghost'}" href="${esc(wa ? wa + encodeURIComponent(p.name) : '#' + (c.anchor.contact || 'contato'))}"${wa ? ' target="_blank" rel="noopener"' : ''}>${esc(L(c, 'choose'))} ${I('arrow-right')}</a></article>`).join('');
    return `<section class="sec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sec-head"><div><div class="label" data-r>${T(c, 'label', d.label || 'Planos')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}</div>${T(c, 'subtitle', d.subtitle, 'p', 'lead', ' data-r')}</div><div class="grid plans">${plans}</div></div></section>`;
  };

  // caminhos: cartões que levam cada um para uma parte do site (ex.: nova matrícula, renovação, transferência)
  R.choice = (s, site, c) => {
    const d = s.data;
    const cards = (d.items || [])
      .map((it, i) => {
        const tgt = it.target && site.sections.find((x) => x.id === it.target && !x.hidden);
        const href = tgt && tgt._anchor ? '#' + tgt._anchor : '#' + (c.anchor.contact || 'contato');
        return `<a class="choice-card" data-r style="--d:${i}" href="${esc(href)}"><span class="cc-n">${String(i + 1).padStart(2, '0')}</span>${T(c, `items.${i}.title`, it.title, 'h3', 'h3')}${T(c, `items.${i}.text`, it.text || '', 'p')}<span class="cc-go">${T(c, `items.${i}.button`, it.button || '')}${I('arrow-right')}</span></a>`;
      })
      .join('');
    return `<section class="sec choice" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sec-head"><div><div class="label" data-r>${T(c, 'label', d.label || '')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}${d.subtitle ? T(c, 'subtitle', d.subtitle, 'p', 'choice-sub', ' data-r style="--d:2"') : ''}</div></div><div class="choice-grid">${cards}</div></div></section>`;
  };
  R.process = (s, site, c) => {
    const d = s.data;
    const st = (d.steps || []).map((x, i) => `<div class="step" data-r style="--d:${i}"><div class="n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</div>${T(c, `steps.${i}.title`, x.title, 'h3', 'h3')}${T(c, `steps.${i}.text`, x.text, 'p')}</div>`).join('');
    return `<section class="sec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sec-head"><div><div class="label" data-r>${T(c, 'label', d.label || 'Processo')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}</div></div><div class="steps">${st}</div></div></section>`;
  };

  // aviso (só no editor) de seção que espera conteúdo REAL
  // item deixado em branco no editor não vai para o site publicado
  const MAINK = { testimonials: 'text', faq: 'q', stats: 'label', team: 'name' };
  const realItems = (s) => (s.data.items || []).filter((it) => it && typeof it === 'object' && String(it[MAINK[s.type]] == null ? '' : it[MAINK[s.type]]).trim());
  const listOf = (s, c) => (c.edit ? s.data.items || [] : realItems(s));
  const emptyNote = (s, c, txt) => `<section class="sec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="empty-note">${esc(txt)}</div></div></section>`;

  R.testimonials = (s, site, c) => {
    const d = s.data;
    if (c.edit && !(d.items || []).length) return emptyNote(s, c, 'Depoimentos: coloque aqui o que clientes REAIS falaram (no painel: Adicionar item, com o nome e o texto da pessoa). Enquanto estiver vazio, esta seção não aparece no site publicado.');
    const star = '<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>';
    c = Object.assign({}, c, { personIni: true });
    const it = listOf(s, c).map((t, i) => `<figure class="test" data-r style="--d:${i}"><div class="stars">${star.repeat(5)}</div>${T(c, `items.${i}.text`, '“' + String(t.text).replace(/^[“"]|[”"]$/g, '') + '”', 'blockquote')}<figcaption class="who">${IMG(c, `items.${i}.image`, t.image, '', t.name)}<div>${T(c, `items.${i}.name`, t.name, 'b')}${T(c, `items.${i}.role`, t.role)}</div></figcaption></figure>`).join('');
    return `<section class="sec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sec-head"><div><div class="label" data-r>${T(c, 'label', d.label || 'Depoimentos')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}</div></div><div class="grid tests">${it}</div></div></section>`;
  };

  R.team = (s, site, c) => {
    const d = s.data;
    if (c.edit && !(d.items || []).length) return emptyNote(s, c, 'Equipe: coloque as pessoas REAIS (nome, cargo e foto). Enquanto estiver vazia, esta seção não aparece no site publicado.');
    c = Object.assign({}, c, { personIni: true });
    const it = listOf(s, c).map((m, i) => `<div class="member" data-r style="--d:${i}">${IMG(c, `items.${i}.image`, m.image, '', m.name)}${T(c, `items.${i}.name`, m.name, 'h3', 'h3')}${T(c, `items.${i}.role`, m.role)}</div>`).join('');
    return `<section class="sec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sec-head"><div><div class="label" data-r>${T(c, 'label', d.label || 'Equipe')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}</div></div><div class="grid team">${it}</div></div></section>`;
  };

  R.faq = (s, site, c) => {
    const d = s.data;
    if (c.edit && !(d.items || []).length) return emptyNote(s, c, 'Perguntas frequentes: escreva as perguntas que os clientes REALMENTE fazem e as respostas verdadeiras. Enquanto estiver vazia, esta seção não aparece no site publicado.');
    const it = listOf(s, c).map((x, i) => `<details${i === 0 ? ' open' : ''} data-r style="--d:${i}"><summary>${T(c, `items.${i}.q`, x.q)}<span class="pm">${I('plus')}</span></summary>${T(c, `items.${i}.a`, x.a, 'p')}</details>`).join('');
    return `<section class="sec faq" id="${c.id}" data-sid="${s.id}"><div class="wrap faq-grid"><div><div class="label" data-r>${T(c, 'label', d.label || 'Dúvidas')}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}</div><div>${it}</div></div></section>`;
  };

  // vídeo MP4 com play (ou tocando sozinho, sem som, em repetição)
  R.video = (s, site, c) => {
    const d = s.data;
    const v = c.mres(d.video);
    const po = d.image ? c.mres(d.image) : { src: '' };
    if (!d.video && !c.edit) return '';
    const auto = d.autoplay ? ' autoplay muted loop' : ' controls';
    const player = d.video
      ? `<video class="vsec-v" playsinline preload="metadata"${auto}${v.src ? ` src="${esc(v.src + (!po.src && !/^blob:|#/.test(v.src) ? '#t=0.1' : ''))}"` : ''}${v.attr || ''}${po.src ? ` poster="${esc(po.src)}"` : ''}></video>`
      : `<div class="vsec-empty">${I('play')}<span>Envie um vídeo MP4 na aba Mídia</span></div>`;
    return `<section class="sec vsec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sec-head"><div>${d.label ? `<div class="label" data-r>${T(c, 'label', d.label)}</div>` : ''}${d.title ? T(c, 'title', d.title, 'h2', 'h2', split(c)) : ''}</div>${d.text ? T(c, 'text', d.text, 'p', 'lead', ' data-r') : ''}</div><div class="vsec-box" data-r="scale">${player}</div></div></section>`;
  };

  R.cta = (s, site, c) => {
    const d = s.data;
    const wa = waLink(site.meta);
    return `<section class="cta" data-sid="${s.id}">${MEDIA(c, 'image', d.image, 'video', d.video, '', d.title, false, c.fx.parallax && !d.video ? ' data-pxin=".15"' : '')}<div class="wrap">${T(c, 'title', d.title, 'h2', 'h2', split(c))}${T(c, 'text', d.text, 'p', '', ' data-r style="--d:2"')}<a class="btn btn-light" data-mag data-r style="--d:3" href="${esc(c.goal ? '#' + c.goal : wa || '#' + (c.anchor.contact || 'contato'))}"${wa && !c.goal ? ' target="_blank" rel="noopener"' : ''}>${T(c, 'button', d.button)}${I('arrow-right')}</a></div></section>`;
  };

  R.contact = (s, site, c) => {
    const d = s.data;
    const m = site.meta;
    const wa = waLink(m);
    const row = (href, icon, small, val, ext) => `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''} data-r>${I(icon)}<span><small>${small}</small>${esc(val)}</span></a>`;
    let list = '';
    if (m.whatsapp) list += row(wa, 'whatsapp', 'WhatsApp', m.whatsapp, true);
    if (m.phone) list += row('tel:' + m.phone.replace(/[^\d+]/g, ''), 'phone', L(c, 'phone'), m.phone);
    if (m.email) list += row('mailto:' + m.email, 'mail', L(c, 'email'), m.email);
    if (m.instagram) list += row('https://instagram.com/' + m.instagram, 'instagram', 'Instagram', '@' + m.instagram, true);
    if (m.address) list += row('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(m.address), 'map-pin', L(c, 'address'), m.address, true);
    if (d.hours) list += `<div data-r>${I('clock')}<span><small>${esc(L(c, 'hours'))}</small>${T(c, 'hours', d.hours)}</span></div>`;
    if (!list) list = `<div data-r>${I('message')}<span><small>${esc(L(c, 'contact'))}</small>${esc(L(c, 'fillForm'))}</span></div>`;
    const map = m.address ? `<div class="map" data-r><iframe loading="lazy" title="${esc(L(c, 'map'))}" src="https://www.google.com/maps?q=${encodeURIComponent(m.address)}&output=embed"></iframe></div>` : '';
    return `<section class="sec" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="ct-grid"><div><div class="label" data-r>${T(c, 'label', d.label || L(c, 'contact'))}</div>${T(c, 'title', d.title, 'h2', 'h2', split(c))}${T(c, 'text', d.text, 'p', 'lead', ' data-r style="margin-top:22px"')}<div class="ct-list">${list}</div></div>
<form class="form" data-form data-wa="${esc(wa ? wa.split('?')[0] : '')}" data-mail="${esc(m.email || '')}" data-hello="${esc(L(c, 'formHello'))}" data-ct="${esc(L(c, 'formContact'))}" data-subj="${esc(L(c, 'formSubject'))}" data-r="scale"><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0"><label>${esc(L(c, 'yourName'))}<input name="nome" required maxlength="80" autocomplete="name" placeholder="${esc(L(c, 'namePh'))}"></label><label>${esc(L(c, 'contactField'))}<input name="contato" required maxlength="120" placeholder="${esc(L(c, 'contactPh'))}"></label><label>${esc(L(c, 'message'))}<textarea name="msg" maxlength="1500" placeholder="${esc(L(c, 'messagePh'))}"></textarea></label><button class="btn btn-primary" type="submit">${esc(L(c, 'sendMsg'))} ${I('arrow-right')}</button><p class="ok">${esc(L(c, wa || m.email ? 'thanks' : 'thanksDb'))}</p></form></div>${map}</div></section>`;
  };

  R.footer = (s, site, c) => {
    const m = site.meta;
    const soc = [];
    if (m.instagram) soc.push(`<a href="https://instagram.com/${esc(m.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${I('instagram')}</a>`);
    if (m.whatsapp) soc.push(`<a href="${esc(waLink(m))}" target="_blank" rel="noopener" aria-label="WhatsApp">${I('whatsapp')}</a>`);
    if (m.email) soc.push(`<a href="mailto:${esc(m.email)}" aria-label="E-mail">${I('mail')}</a>`);
    return `<footer class="foot" data-sid="${s.id}"><div class="wrap"><div class="foot-top"><div><a href="#top" class="brand">${esc(m.name)}</a>${T(c, 'text', s.data.text || '', 'p', '', ' style="margin-top:16px"')}</div><div class="foot-links">${c.navLinks.map((l) => `<a href="#${l.id}">${esc(l.label)}</a>`).join('')}</div></div>
<div class="wordmark" aria-hidden="true" style="font-size:min(300px,17vw,calc((min(100vw,1240px) - 48px) / ${Math.max(4, String(m.name).length * 0.74).toFixed(2)}))">${esc(m.name)}</div><div class="foot-bot"><span>© ${new Date().getFullYear()} ${esc(m.name)}. ${esc(L(c, 'rights'))}${c.pwa ? ` <button type="button" class="foot-app" data-install>${I('download')} ${esc(L(c, 'appInstallFull'))}</button>` : ''}${c.login && c.loginStaff ? ` <button type="button" class="foot-app" data-auth-open>${I('lock')} <span data-auth-lb>${esc(F.i18n.t(c.lang, 'teamArea'))}</span></button>` : ''}${site.sections.some((x) => !x.hidden && ['form', 'booking', 'order', 'quote', 'shop', 'calc', 'contact'].includes(x.type)) ? ` <span class="foot-priv">· ${esc(F.i18n.t(c.lang, 'privacyFoot'))}</span>` : ''}</span><div class="socials">${soc.join('')}</div></div></div></footer>`;
  };

  // ---------- documento ----------
  function render(site, opts = {}) {
    const edit = !!opts.edit;
    const fx = Object.assign({}, site.effects);
    if (edit) {
      fx.preloader = false;
      fx.cursor = false;
    }
    if (opts.noPreloader) fx.preloader = false;
    // depoimentos, perguntas, números e equipe sem conteúdo real NÃO vão para o site publicado (no editor aparece um aviso para preencher)
    const emptyReal = (s) => ['testimonials', 'faq', 'stats', 'team'].includes(s.type) && !realItems(s).length;
    const visible = site.sections.filter((s) => !s.hidden && R[s.type] && (edit || !emptyReal(s)));
    // âncoras e links do menu
    const anchor = {};
    const used = {};
    const navLinks = [];
    visible.forEach((s) => {
      if (['nav', 'hero', 'footer', 'marquee', 'stats', 'cta', 'scrub'].includes(s.type)) return;
      let id = u.slug(s.data.nav || F.gen.NAV[s.type] || s.type);
      if (used[id]) id += '-' + ++used[id];
      else used[id] = 1;
      s._anchor = id;
      if (!anchor[s.type]) anchor[s.type] = id;
      if (s.data.nav && navLinks.length < 5 && s.type !== 'contact') navLinks.push({ id, label: s.data.nav, type: s.type });
    });
    const lang = F.i18n.code(site.meta.lang);
    if (anchor.contact) navLinks.push({ id: anchor.contact, label: F.i18n.nav(lang, 'contact') });
    const hero = visible.find((s) => s.type === 'hero');
    const heroOver = hero && (!hero.variant || ['cinematic', 'film', 'scroll'].includes(hero.variant));
    const firstAnchor = (visible.find((s) => s._anchor) || {})._anchor;
    const stats = visible.find((s) => s.type === 'stats') || site.sections.find((s) => s.type === 'stats');
    const st0 = stats && stats.data.items && stats.data.items[0];
    const badge = st0 ? { value: st0.value + (st0.suffix || ''), label: st0.label } : { value: '5★', label: F.i18n.t(lang, 'rating') };
    const svc = site.sections.find((s) => s.type === 'services');
    const chips = svc ? svc.data.items.slice(0, 3).map((x) => x.title) : [];
    // mídias enviadas ("media:<id>"): link blob na prévia, embutidas no site baixado
    const usedMedia = new Set();
    const mres = (v) => {
      if (!v) return { src: '' };
      if (!/^media:/.test(v)) return { src: v };
      const id = v.slice(6);
      if (opts.mediaURLs && opts.mediaURLs[id]) return { src: opts.mediaURLs[id] };
      if (opts.mediaFiles && opts.mediaFiles[id]) return { src: opts.mediaFiles[id] };
      if (opts.exportMedia && opts.exportMedia[id]) {
        usedMedia.add(id);
        return { src: '', attr: ` data-media="${id}"` };
      }
      return { src: '' };
    };
    const seq = (ref) => {
      if (!ref || !/^media:/.test(ref)) return '';
      const id = ref.slice(6);
      if (opts.seqFrames && opts.seqFrames[id]) return ` data-frames="${esc(JSON.stringify(opts.seqFrames[id]))}"`;
      if (opts.mediaFiles && opts.mediaFiles[id]) return ` data-seq-src="${esc(opts.mediaFiles[id])}"`;
      if (opts.exportMedia && opts.exportMedia[id]) {
        usedMedia.add(id);
        return ` data-seq-id="${id}"`;
      }
      return '';
    };
    const bdImgs = site.backdrop && site.backdrop.on ? (site.backdrop.images || []).filter(Boolean) : [];
    const bdVid = site.backdrop && site.backdrop.on && site.backdrop.video ? site.backdrop.video : '';
    const bd = bdImgs.length > 0 || !!bdVid;
    if (bd) fx.colorShift = false;
    // botões principais vão para a pré-matrícula quando o site tem (escolas)
    const goalSec = visible.find((s) => s.type === 'choice') || visible.find((s) => s.type === 'form' && s.variant === 'matricula');
    const goal = goalSec && goalSec._anchor;
    const base = { edit, fx, anchor, navLinks, heroOver, firstAnchor, badge, chips, mres, bd, lang, seq, goal, pwa: !!opts.pwa && !edit, login: !!(site.meta.login && site.db && site.db.url), loginStaff: site.meta.loginMode === 'staff', stills: [] };
    // imagens que viram "vídeo" quando a capa scroll não tem vídeo
    base.stills = [hero && hero.data.image].concat(bdImgs, ...visible.map((s) => [s.data.image].concat(((s.data.pages || [])[0] || {}).images || []))).filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 5);

    const tones = (site.theme.colors.shift || [site.theme.colors.primary, site.theme.colors.accent]).slice();
    let toneI = 0;
    const parts = visible
      .map((s) => {
        const c = Object.assign({}, base, { sid: s.id, id: s._anchor || s.type });
        let html = R[s.type](s, site, c);
        // responsividade: seção só no computador ou só no celular
        if ((s.only === 'd' || s.only === 'm') && s.type !== 'nav') html = html.replace(/^(\s*<[a-z0-9]+)/i, `$1 data-only="${s.only}"`);
        if (fx.colorShift && ['selector', 'product', 'gallery3d', 'story', 'testimonials', 'pricing'].includes(s.type)) {
          const col = u.mix(site.theme.colors.bg, tones[toneI++ % tones.length], s.type === 'testimonials' || s.type === 'pricing' ? 0.05 : 0.09);
          html = html.replace(/^<(section|div)/, `<$1 data-bg="${col}"`);
        }
        return { t: s.type, html };
      });
    // o miolo da página (entre o menu e o rodapé) vai dentro de <main>
    const firstMain = parts.findIndex((x) => x.t !== 'nav');
    let lastMain = parts.length - 1;
    while (lastMain >= 0 && parts[lastMain].t === 'footer') lastMain--;
    const body = parts.map((x, i) => (i === firstMain && firstMain <= lastMain ? '<main id="conteudo">\n' : '') + x.html + (i === lastMain && firstMain <= lastMain ? '\n</main>' : '')).join('\n');

    const m = site.meta;
    const heroS = hero ? hero.data : {};
    const title = `${m.name} — ${m.nicheLabel}${m.city ? F.i18n.t(lang, 'in') + m.city : ''}`;
    const desc = String(heroS.subtitle || m.description || '').slice(0, 160);
    const ld = { '@context': 'https://schema.org', '@type': schemaType(m), name: m.name, description: desc };
    if (m.phone || m.whatsapp) ld.telephone = m.phone || m.whatsapp;
    if (m.email) ld.email = m.email;
    // endereço no formato que o Google entende (rua + cidade + país); sem endereço, a cidade vira a região atendida
    if (m.address || m.city) {
      const pa = { '@type': 'PostalAddress' };
      if (m.address) pa.streetAddress = m.address;
      if (m.city && !String(m.address || '').toLowerCase().includes(String(m.city).toLowerCase())) pa.addressLocality = m.city;
      if ((m.lang || lang) === 'pt-BR') pa.addressCountry = 'BR';
      if (m.address) ld.address = pa;
      if (m.city) ld.areaServed = m.city;
    }
    if (heroS.image && /^https?:/.test(heroS.image)) ld.image = heroS.image;
    const pubUrl = opts.url || m.url || '';
    if (pubUrl) ld.url = pubUrl;
    if (m.instagram) ld.sameAs = ['https://instagram.com/' + m.instagram];
    // sistemas, compartilhar, banco de dados e faixa de demonstração
    const hasSys = visible.some((s) => F.sys.TYPES.includes(s.type));
    const share = site.share !== false && !edit;
    const dbUrl = (site.db && site.db.url) || '';
    // Firebase (terceiro banco): só aceita projeto e chave com cara de verdade
    const fbCfg = site.fb && /^[a-z0-9][a-z0-9-]{3,38}[a-z0-9]$/.test(String(site.fb.p || '')) && /^[A-Za-z0-9_-]{20,90}$/.test(String(site.fb.k || '')) ? { p: site.fb.p, k: site.fb.k } : null;
    const demo = opts.demo || null;
    const SO = socialOf(site);
    // atalho “Compartilhar” na tela inicial do app: o botão flutuante igual some (o atalho usa o mesmo painel)
    const shTile = visible.find((x) => x.type === 'apphome' && (x.data.tiles || []).some((t) => t.to === 'share'));
    const needRt = hasSys || share || !!demo || !!dbUrl || !!fbCfg || visible.some((s) => s.type === 'apphome') || !!SO;
    const info = F.i18n.info(lang);
    const sysCfg = needRt ? { lang, locale: info.locale, cur: info.cur, str: m.appStyle ? Object.assign({}, F.i18n.pack(lang), { shareTitle: F.i18n.t(lang, 'shareTitleApp'), shareMsg: F.i18n.t(lang, 'shareMsgApp') }) : F.i18n.pack(lang), db: dbUrl, site: site.id, name: m.name, wa: waNum(m.whatsapp), mail: m.email || '', addr: m.address || '', url: pubUrl, share, demo: demo ? { agency: demo.agency || '', wa: waNum(demo.wa) } : null, edit } : null;
    if (sysCfg && base.login) sysCfg.auth = authCfg(site, lang);
    if (sysCfg) {
      sysCfg.fb = fbCfg;
      sysCfg.db2 = (dbUrl && site.db.reserva && site.db.reserva.url !== dbUrl && site.db.reserva.url) || '';
      sysCfg.notify = !!(m.notify && dbUrl);
      sysCfg.notices = !!(m.notices && dbUrl);
      sysCfg.noticesTx = NOTICE_TX[lang === 'en' || lang === 'es' ? lang : 'pt-BR'];
    }

    const cfg = { edit, fx, name: m.name, preview: !!opts.preview };
    if (opts.pwa && !edit) cfg.app = { t: F.i18n.t(lang, 'appBar', { name: m.appName || m.name }), go: F.i18n.t(lang, 'appInstall'), ios: F.i18n.t(lang, 'appIos'), other: F.i18n.t(lang, 'appOther'), x: F.i18n.t(lang, 'close'), off: F.i18n.t(lang, 'appOffline') };
    // proteção: só no site de verdade (não na pré-visualização do editor)
    const prod = !edit && !opts.preview;
    const protect = Object.assign({ images: true }, site.protect || {});
    const og = opts.ogImage || (heroS.image && /^https?:/.test(heroS.image) ? heroS.image : '');
    const extras = [
      fx.preloader ? `<div class="pre" aria-hidden="true"><span class="brand">${esc(m.name)}</span><div><div class="pre-n" data-pre-n>0</div><div class="pre-bar"><i data-pre-bar></i></div></div></div>` : '',
      bd ? `<div class="backdrop${site.backdrop.mode === 'scroll' ? '' : ' video'}" data-mode="${site.backdrop.mode === 'scroll' ? 'scroll' : 'video'}" aria-hidden="true">${bdVid ? (() => { const r = mres(bdVid); return `<div class="bd-l bd-v"><video class="vid" autoplay muted loop playsinline preload="auto"${r.src ? ` src="${esc(r.src)}"` : ''}${r.attr || ''}></video></div>`; })() : ''}${bdImgs.map((im, i) => `<div class="bd-l" data-bd="${i}">${imgTag(base, im, '', i === 0 && !bdVid)}</div>`).join('')}${site.backdrop.particles !== false ? '<canvas class="dust"></canvas>' : ''}</div>` : '',
      fx.grain ? '<div class="grain" aria-hidden="true"></div>' : '',
      fx.cursor ? '<div class="cur" aria-hidden="true"></div><div class="cur-r" aria-hidden="true"></div>' : '',
      fx.whatsappFloat && m.whatsapp ? `<a class="wa" href="${esc(waLink(m))}" target="_blank" rel="noopener" aria-label="${esc(F.i18n.t(lang, 'chatWa'))}">${I('whatsapp')}</a>` : '',
    ].join('');

    const fontsUrl = F.styles.fontsUrl(site.theme.fonts);
    return `<!doctype html>
<html lang="${esc(m.lang || lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${esc(info.locale.replace('-', '_'))}">
${og ? `<meta property="og:image" content="${esc(og)}"><meta name="twitter:card" content="summary_large_image">` : ''}
${pubUrl ? `<link rel="canonical" href="${esc(pubUrl)}"><meta property="og:url" content="${esc(pubUrl)}">` : ''}
${demo || opts.noindex ? '<meta name="robots" content="noindex, nofollow">' : ''}
<meta name="theme-color" content="${esc(site.theme.colors.bg)}">
<link rel="icon" href="${favicon(site)}">
${opts.pwa ? `<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${esc(m.name)}">` : ''}
<meta name="generator" content="Forja — gerador de sites">
${prod ? `<meta http-equiv="Content-Security-Policy" content="default-src 'self' https: data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src * data: blob:; media-src * data: blob:; connect-src 'self' data: blob: https://script.google.com https://script.googleusercontent.com https://*.supabase.co https://*.supabase.in https://firestore.googleapis.com; frame-src https://www.google.com https://maps.google.com; object-src 'none'; base-uri 'self'; form-action 'self' mailto:">
<meta name="referrer" content="strict-origin-when-cross-origin">
<script>(function(){if(self===top)return;try{if(top.location.hostname===location.hostname)return}catch(e){}document.documentElement.style.display='none';try{top.location=location.href}catch(e){}})()</script>` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fontsUrl}">
<script>addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'){t.classList.add('fail')}},true)</script>
<script type="application/ld+json">${jsonJs(ld)}</script>
<style>${css(site)}${hasSys || visible.some((s) => s.type === 'apphome') ? F.sys.CSS : ''}${needRt ? F.sysRuntimeCss : ''}${SO ? F.socialRuntimeCss : ''}${edit ? EDIT_CSS : ''}</style>
</head>
<body class="${fx.reveal ? '' : 'no-fx'}${fx.cursor ? ' has-cursor' : ''}${bd ? ' has-bd' : ''}${m.appStyle ? ' has-tabs' : ''}${m.appStyle && !SO && waLink(m) ? ' tabs-wa' : ''}${shTile ? (shTile.only === 'm' ? ' sh-tile' : shTile.only === 'd' ? ' sh-d' : ' sh-all') : ''}">
${extras}
${body}
${m.appStyle ? appTabs(site, base) : ''}
${Array.from(usedMedia).map((id) => `<script type="text/plain" id="media-${id}" data-type="${esc(opts.exportMedia[id].type)}">${opts.exportMedia[id].b64}</script>`).join('\n')}
<script>(${F.runtime.toString()})(${jsonJs(cfg)});</script>
${share && F.QR_SRC ? `<script>${F.QR_SRC}</script>` : ''}
${needRt ? `<script>(${F.sysRuntime.toString()})(${jsonJs(sysCfg)});</script>` : ''}
${SO ? `<script>(${F.socialRuntime.toString()})(${jsonJs({ db: dbUrl, site: site.id, name: m.name, edit, lang, tx: SOCIAL_TX[lang === 'en' || lang === 'es' ? lang : 'pt-BR'], f: SO, cfg: { chatModo: SO.chatModo || 'todos', gruposQuem: SO.gruposQuem || 'admin', postarQuem: SO.postarQuem || 'todos' }, roles: (authCfg(site, lang) || {}).roles })});</script>` : ''}
${edit ? `<script>(${F.editBridge.toString()})();</script>` : ''}
${prod && protect.images ? `<script>document.addEventListener('contextmenu',function(e){var t=e.target;if(t&&t.closest&&t.closest('img,video,.media,.film-media'))e.preventDefault()});document.addEventListener('dragstart',function(e){if(e.target&&(e.target.tagName==='IMG'||e.target.tagName==='VIDEO'))e.preventDefault()})</script>` : ''}
</body>
</html>`.replace(/rel="noopener"/g, 'rel="noopener noreferrer"');
  }

  // textos da área de login (pt, en, es) e nomes dos papéis por tipo de negócio
  const AUTH_TX = {
    'pt-BR': { enter: 'Entrar', myArea: 'Minha área', newAccount: 'Criar conta', create: 'Criar conta', name: 'Nome completo', email: 'E-mail', pass: 'Senha', passHint: 'Mínimo de 6 caracteres.', forgot: 'Esqueceu a senha? Peça uma senha nova para a administração.', forgotWa: 'Olá! Esqueci a senha da minha conta no app.', priv: 'Seus dados ficam protegidos e são usados só para o seu atendimento (LGPD).', close: 'Fechar', hello: 'Olá', loading: 'Carregando…', logout: 'Sair da conta', mine: 'Minhas solicitações', news: 'Comunicados', all: 'Solicitações', users: 'Usuários', post: 'Publicar', mineEmpty: 'Nada ainda. Os pedidos e formulários que você enviar com a conta aberta aparecem aqui, com o andamento.', newsEmpty: 'Nenhum comunicado por enquanto.', allEmpty: 'Nada encontrado.', allStatus: 'Todos os status', search: 'Buscar por nome, telefone…', total: 'no total', status: 'Status', details: 'Ver respostas', internal: 'Equipe', blocked: 'bloqueada', newPass: 'Senha nova', tempPass: 'Senha nova:', block: 'Bloquear', unblock: 'Desbloquear', title: 'Título', text: 'Texto', to: 'Para', toAll: 'Todos', toTeam: 'Só a equipe', publish: 'Publicar comunicado', del: 'Apagar', stNovo: 'Recebida', stAnalise: 'Em análise', stDoc: 'Aguardando documentação', stOk: 'Aprovada', stNo: 'Recusada', stDone: 'Concluída', stCancel: 'Cancelada', errGen: 'Não deu certo. Tente de novo.', adminSum: 'Sou o administrador', adminKey: 'Chave do administrador', adminHint: 'Só o dono do app tem esta chave (está na janela “Banco de dados” do Forja). Os clientes não precisam disto.', err: { admin_chave: 'Este e-mail é do administrador. Abra “Sou o administrador” e escreva a chave do administrador.', senha: 'E-mail ou senha incorretos.', existe: 'Já existe uma conta com esse e-mail. Toque em Entrar.', email: 'Confira o e-mail.', nome: 'Escreva o seu nome.', senha_curta: 'A senha precisa ter pelo menos 6 caracteres.', limite: 'Muitas tentativas. Espere alguns minutos e tente de novo.', rede: 'Sem conexão. Confira a internet e tente de novo.', acao: 'O banco de dados deste app precisa ser atualizado. Avise a administração.', permissao: 'Você não tem permissão para isso.', sessao: 'Sua sessão acabou. Entre de novo.', dados: 'Confira os dados.', offline: 'O login funciona no app publicado.' } },
    en: { enter: 'Sign in', myArea: 'My account', newAccount: 'Create account', create: 'Create account', name: 'Full name', email: 'Email', pass: 'Password', passHint: 'At least 6 characters.', forgot: 'Forgot your password? Ask the team for a new one.', forgotWa: 'Hi! I forgot my app password.', priv: 'Your data is protected and only used to serve you.', close: 'Close', hello: 'Hi', loading: 'Loading…', logout: 'Sign out', mine: 'My requests', news: 'Notices', all: 'Requests', users: 'Users', post: 'Publish', mineEmpty: 'Nothing yet. Requests you send while signed in show up here with their status.', newsEmpty: 'No notices yet.', allEmpty: 'Nothing found.', allStatus: 'All statuses', search: 'Search by name, phone…', total: 'in total', status: 'Status', details: 'See answers', internal: 'Team', blocked: 'blocked', newPass: 'New password', tempPass: 'New password:', block: 'Block', unblock: 'Unblock', title: 'Title', text: 'Text', to: 'To', toAll: 'Everyone', toTeam: 'Team only', publish: 'Publish notice', del: 'Delete', stNovo: 'Received', stAnalise: 'In review', stDoc: 'Waiting for documents', stOk: 'Approved', stNo: 'Declined', stDone: 'Done', stCancel: 'Cancelled', errGen: 'Something went wrong. Try again.', adminSum: 'I am the administrator', adminKey: 'Administrator key', adminHint: 'Only the app owner has this key (it is in the Forja “Database” window). Customers do not need it.', err: { admin_chave: 'This email belongs to the administrator. Open “I am the administrator” and type the administrator key.', senha: 'Wrong email or password.', existe: 'There is already an account with this email. Sign in.', email: 'Check the email.', nome: 'Type your name.', senha_curta: 'The password needs at least 6 characters.', limite: 'Too many attempts. Wait a few minutes.', rede: 'No connection. Try again.', acao: 'This app database needs an update. Tell the team.', permissao: 'You are not allowed to do this.', sessao: 'Your session ended. Sign in again.', dados: 'Check the data.', offline: 'Sign-in works on the published app.' } },
    es: { enter: 'Entrar', myArea: 'Mi cuenta', newAccount: 'Crear cuenta', create: 'Crear cuenta', name: 'Nombre completo', email: 'Correo', pass: 'Contraseña', passHint: 'Mínimo 6 caracteres.', forgot: '¿Olvidaste la contraseña? Pide una nueva a la administración.', forgotWa: '¡Hola! Olvidé la contraseña de la app.', priv: 'Tus datos están protegidos y solo se usan para atenderte.', close: 'Cerrar', hello: 'Hola', loading: 'Cargando…', logout: 'Cerrar sesión', mine: 'Mis solicitudes', news: 'Avisos', all: 'Solicitudes', users: 'Usuarios', post: 'Publicar', mineEmpty: 'Nada aún. Lo que envíes con la sesión abierta aparece aquí con su estado.', newsEmpty: 'Ningún aviso por ahora.', allEmpty: 'Nada encontrado.', allStatus: 'Todos los estados', search: 'Buscar por nombre, teléfono…', total: 'en total', status: 'Estado', details: 'Ver respuestas', internal: 'Equipo', blocked: 'bloqueada', newPass: 'Contraseña nueva', tempPass: 'Contraseña nueva:', block: 'Bloquear', unblock: 'Desbloquear', title: 'Título', text: 'Texto', to: 'Para', toAll: 'Todos', toTeam: 'Solo el equipo', publish: 'Publicar aviso', del: 'Borrar', stNovo: 'Recibida', stAnalise: 'En análisis', stDoc: 'Esperando documentos', stOk: 'Aprobada', stNo: 'Rechazada', stDone: 'Concluida', stCancel: 'Cancelada', errGen: 'No funcionó. Inténtalo de nuevo.', adminSum: 'Soy el administrador', adminKey: 'Clave del administrador', adminHint: 'Solo el dueño de la app tiene esta clave (está en la ventana “Base de datos” del Forja). Los clientes no la necesitan.', err: { admin_chave: 'Este correo es del administrador. Abre “Soy el administrador” y escribe la clave del administrador.', senha: 'Correo o contraseña incorrectos.', existe: 'Ya existe una cuenta con ese correo. Entra.', email: 'Revisa el correo.', nome: 'Escribe tu nombre.', senha_curta: 'La contraseña necesita al menos 6 caracteres.', limite: 'Demasiados intentos. Espera unos minutos.', rede: 'Sin conexión. Inténtalo de nuevo.', acao: 'La base de datos de esta app necesita actualizarse.', permissao: 'No tienes permiso para esto.', sessao: 'Tu sesión terminó. Entra de nuevo.', dados: 'Revisa los datos.', offline: 'El acceso funciona en la app publicada.' } },
  };
  const AUTH_TX2 = {
    'pt-BR': { askAccess: 'Pedir acesso', staffUp: 'Peça o seu acesso. A administração libera e você entra com o mesmo e-mail e senha.', staffIn: 'Área da equipe. Entre com o e-mail e a senha da sua conta.', access: 'Acesso', waiting: 'Seu acesso está aguardando liberação da administração. Assim que for liberado, é só entrar de novo.', cad: 'Cadastros', newRec: 'Novo cadastro', editRec: 'Editar', save: 'Salvar', back: 'Voltar', updated: 'Atualizado', sure: 'Apagar este cadastro?', search2: 'Buscar…', cadEmpty: 'Nenhum cadastro ainda. Toque em “Novo cadastro”.', invite: 'Adicionar pessoa da equipe', role: 'Papel', invited: 'Conta criada. Envie para a pessoa a senha:', toPublic: 'Todo mundo que abre o app', myAreaStaff: 'Área da equipe', pendingRole: 'Aguardando liberação' },
    en: { askAccess: 'Request access', staffUp: 'Request access. The admin approves it and you sign in with the same email and password.', staffIn: 'Team area. Sign in with your email and password.', access: 'Access', waiting: 'Your access is waiting for approval. Once approved, just sign in again.', cad: 'Records', newRec: 'New record', editRec: 'Edit', save: 'Save', back: 'Back', updated: 'Updated', sure: 'Delete this record?', search2: 'Search…', cadEmpty: 'No records yet. Tap “New record”.', invite: 'Add a team member', role: 'Role', invited: 'Account created. Send this password to the person:', toPublic: 'Everyone who opens the app', myAreaStaff: 'Team area', pendingRole: 'Waiting for approval' },
    es: { askAccess: 'Pedir acceso', staffUp: 'Pide tu acceso. La administración lo aprueba y entras con el mismo correo y contraseña.', staffIn: 'Área del equipo. Entra con tu correo y contraseña.', access: 'Acceso', waiting: 'Tu acceso está esperando aprobación. Cuando sea aprobado, entra de nuevo.', cad: 'Registros', newRec: 'Nuevo registro', editRec: 'Editar', save: 'Guardar', back: 'Volver', updated: 'Actualizado', sure: '¿Borrar este registro?', search2: 'Buscar…', cadEmpty: 'Ningún registro aún. Toca “Nuevo registro”.', invite: 'Agregar persona del equipo', role: 'Rol', invited: 'Cuenta creada. Envía esta contraseña a la persona:', toPublic: 'Todos los que abren la app', myAreaStaff: 'Área del equipo', pendingRole: 'Esperando aprobación' },
  };
  const NOTICE_TX = {
    'pt-BR': { title: 'Avisos', fresh: 'Novo', empty: 'Nenhum aviso por enquanto.', demo: 'Os avisos que a administração publicar aparecem aqui, para todo mundo que tem o app.', loginOff: 'A conta e a área da equipe funcionam no app publicado, com o banco de dados ligado.' },
    en: { title: 'Notices', fresh: 'New', empty: 'No notices yet.', demo: 'Notices published by the team show up here for everyone with the app.', loginOff: 'Accounts and the team area work on the published app with the database connected.' },
    es: { title: 'Avisos', fresh: 'Nuevo', empty: 'Ningún aviso por ahora.', demo: 'Los avisos que publique la administración aparecen aquí para todos los que tienen la app.', loginOff: 'La cuenta y el área del equipo funcionan en la app publicada, con la base de datos conectada.' },
  };
  function authCfg(site, lang) {
    const L3 = lang === 'en' || lang === 'es' ? lang : 'pt-BR';
    const edu = site.meta.archetype === 'education';
    const roles = {
      'pt-BR': edu ? { cliente: 'Responsável / aluno', equipe: 'Equipe escolar', admin: 'Direção' } : { cliente: 'Cliente', equipe: 'Equipe', admin: 'Administração' },
      en: { cliente: 'Customer', equipe: 'Team', admin: 'Admin' },
      es: { cliente: 'Cliente', equipe: 'Equipo', admin: 'Administración' },
    }[L3];
    const staff = site.meta.loginMode === 'staff';
    if (site.meta.roleCliente && L3 === 'pt-BR') roles.cliente = site.meta.roleCliente;
    const tx = Object.assign({}, AUTH_TX[L3], AUTH_TX2[L3]);
    if (staff) tx.myArea = tx.myAreaStaff;
    const tables = (site.meta.tables || []).filter((t) => t && t.name && (t.fields || []).length).map((t) => ({ name: String(t.name).slice(0, 60), fields: t.fields.slice(0, 30).map((f) => ({ label: String(f.label || '').slice(0, 60), type: f.type || 'texto', options: f.options || '' })).filter((f) => f.label) }));
    return { tx, roles, staff, tables };
  }

  // barra de navegação de app (celular): Início + seções principais + WhatsApp/Contato
  // o que o app social tem ligado (conversas, grupos, mural…)
  function socialOf(site) {
    const s = site.meta.social;
    if (!s || !(s.chat || s.feed)) return null;
    return Object.assign({ chat: false, groups: false, photos: true, feed: false, likes: true, comments: true, notifs: !!s.feed }, s);
  }
  const SOCIAL_TX = {
    'pt-BR': { you: 'Você', youShort: 'Você', chats: 'Conversas', feed: 'Mural', notifs: 'Notificações', profile: 'Perfil', back: 'Voltar', close: 'Fechar', loading: 'Carregando…', enter: 'Entrar', loginT: 'Entre na sua conta', loginP: 'As conversas, o mural e as notificações são para quem tem conta.', newChat: 'Nova conversa', newGroup: 'Novo grupo', pickPerson: 'Escolha com quem conversar', search: 'Buscar pessoa…', nobody: 'Ninguém encontrado.', noChats: 'Nenhuma conversa ainda', noChatsP: 'Toque em + para conversar com alguém.', groupNew: 'Grupo criado', groupName: 'Nome do grupo', groupPh: 'Ex.: Turma do 5º ano', members: 'Participantes', membersShort: 'participantes', createGroup: 'Criar grupo', groupNameErr: 'Escreva o nome do grupo.', groupMemErr: 'Escolha pelo menos uma pessoa.', leave: 'Sair', leaveQ: 'Sair deste grupo?', photo: 'Foto', msgPh: 'Mensagem', send: 'Enviar', sending: 'enviando…', sayHi: 'Mande a primeira mensagem 👋', noAccess: 'Você não tem acesso a esta conversa.', yesterday: 'Ontem', postPh: 'O que você quer compartilhar?', publish: 'Publicar', postEmpty: 'Escreva algo ou escolha uma foto.', posted: 'Publicado ✓', del: 'Apagar', delQ: 'Apagar esta publicação?', comment: 'Comentar', comments: 'Comentários', cmtPh: 'Escreva um comentário…', noCmts: 'Seja o primeiro a comentar.', more: 'Ver mais', noPosts: 'Nada no mural ainda', noPostsP: 'Publique a primeira novidade.', noPostsP2: 'As novidades aparecem aqui.', noNotifs: 'Nenhuma notificação', noNotifsP: 'Quando curtirem ou comentarem suas publicações, aparece aqui.', likedYou: 'curtiu sua publicação', commentedYou: 'comentou', changePhoto: 'Trocar foto', yourName: 'Seu nome', bio: 'Sobre você', bioPh: 'Uma frase sobre você', save: 'Salvar', saved: 'Salvo ✓', account: 'Minha conta', photoErr: 'Não consegui usar essa foto.', errGen: 'Não deu certo. Tente de novo.', err: { rede: 'Sem conexão. Confira a internet.', limite: 'Muitas mensagens seguidas. Espere um pouco.', permissao: 'Você não tem permissão para isso.', sessao: 'Sua sessão acabou. Entre de novo.', acao: 'O banco de dados deste app precisa ser atualizado (código versão 4).', dados: 'Confira o que foi escrito.' }, demo1: 'Oi! Tudo bem?', demo2: 'Tudo ótimo! Em que posso ajudar?', demo3: 'Queria saber os horários de amanhã.', demo4: 'Bom dia, pessoal!', demoGroup: 'Grupo da equipe', demoPost1: 'Bem-vindos ao nosso app! Aqui saem as novidades, fotos e avisos.', demoPost2: 'Obrigado a todos que participaram esta semana.', demoCmt: 'Que legal!' },
    en: { you: 'You', youShort: 'You', chats: 'Chats', feed: 'Feed', notifs: 'Notifications', profile: 'Profile', back: 'Back', close: 'Close', loading: 'Loading…', enter: 'Sign in', loginT: 'Sign in to your account', loginP: 'Chats, the feed and notifications are for members.', newChat: 'New chat', newGroup: 'New group', pickPerson: 'Choose who to talk to', search: 'Search people…', nobody: 'Nobody found.', noChats: 'No chats yet', noChatsP: 'Tap + to talk to someone.', groupNew: 'Group created', groupName: 'Group name', groupPh: 'E.g.: Class of 2027', members: 'Members', membersShort: 'members', createGroup: 'Create group', groupNameErr: 'Type the group name.', groupMemErr: 'Pick at least one person.', leave: 'Leave', leaveQ: 'Leave this group?', photo: 'Photo', msgPh: 'Message', send: 'Send', sending: 'sending…', sayHi: 'Send the first message 👋', noAccess: 'You do not have access to this chat.', yesterday: 'Yesterday', postPh: 'What do you want to share?', publish: 'Post', postEmpty: 'Write something or pick a photo.', posted: 'Posted ✓', del: 'Delete', delQ: 'Delete this post?', comment: 'Comment', comments: 'Comments', cmtPh: 'Write a comment…', noCmts: 'Be the first to comment.', more: 'See more', noPosts: 'Nothing here yet', noPostsP: 'Post the first update.', noPostsP2: 'Updates show up here.', noNotifs: 'No notifications', noNotifsP: 'Likes and comments on your posts show up here.', likedYou: 'liked your post', commentedYou: 'commented', changePhoto: 'Change photo', yourName: 'Your name', bio: 'About you', bioPh: 'A line about you', save: 'Save', saved: 'Saved ✓', account: 'My account', photoErr: 'Could not use this photo.', errGen: 'Something went wrong. Try again.', err: { rede: 'No connection.', limite: 'Too many messages. Wait a bit.', permissao: 'You are not allowed to do this.', sessao: 'Your session ended. Sign in again.', acao: 'This app database needs an update (code version 4).', dados: 'Check what you typed.' }, demo1: 'Hi! How are you?', demo2: 'Great! How can I help?', demo3: 'What are the hours tomorrow?', demo4: 'Good morning, everyone!', demoGroup: 'Team group', demoPost1: 'Welcome to our app! News, photos and notices show up here.', demoPost2: 'Thanks to everyone who joined this week.', demoCmt: 'Nice!' },
    es: { you: 'Tú', youShort: 'Tú', chats: 'Chats', feed: 'Muro', notifs: 'Notificaciones', profile: 'Perfil', back: 'Volver', close: 'Cerrar', loading: 'Cargando…', enter: 'Entrar', loginT: 'Entra en tu cuenta', loginP: 'Los chats, el muro y las notificaciones son para quien tiene cuenta.', newChat: 'Nuevo chat', newGroup: 'Nuevo grupo', pickPerson: 'Elige con quién hablar', search: 'Buscar persona…', nobody: 'Nadie encontrado.', noChats: 'Ningún chat aún', noChatsP: 'Toca + para hablar con alguien.', groupNew: 'Grupo creado', groupName: 'Nombre del grupo', groupPh: 'Ej.: Clase de 5º', members: 'Participantes', membersShort: 'participantes', createGroup: 'Crear grupo', groupNameErr: 'Escribe el nombre del grupo.', groupMemErr: 'Elige al menos una persona.', leave: 'Salir', leaveQ: '¿Salir de este grupo?', photo: 'Foto', msgPh: 'Mensaje', send: 'Enviar', sending: 'enviando…', sayHi: 'Envía el primer mensaje 👋', noAccess: 'No tienes acceso a este chat.', yesterday: 'Ayer', postPh: '¿Qué quieres compartir?', publish: 'Publicar', postEmpty: 'Escribe algo o elige una foto.', posted: 'Publicado ✓', del: 'Borrar', delQ: '¿Borrar esta publicación?', comment: 'Comentar', comments: 'Comentarios', cmtPh: 'Escribe un comentario…', noCmts: 'Sé el primero en comentar.', more: 'Ver más', noPosts: 'Nada en el muro aún', noPostsP: 'Publica la primera novedad.', noPostsP2: 'Las novedades aparecen aquí.', noNotifs: 'Ninguna notificación', noNotifsP: 'Cuando den me gusta o comenten tus publicaciones, aparece aquí.', likedYou: 'le gustó tu publicación', commentedYou: 'comentó', changePhoto: 'Cambiar foto', yourName: 'Tu nombre', bio: 'Sobre ti', bioPh: 'Una frase sobre ti', save: 'Guardar', saved: 'Guardado ✓', account: 'Mi cuenta', photoErr: 'No pude usar esa foto.', errGen: 'No funcionó. Inténtalo de nuevo.', err: { rede: 'Sin conexión.', limite: 'Demasiados mensajes seguidos. Espera un poco.', permissao: 'No tienes permiso para esto.', sessao: 'Tu sesión terminó. Entra de nuevo.', acao: 'La base de datos de esta app necesita actualizarse (código versión 4).', dados: 'Revisa lo que escribiste.' }, demo1: '¡Hola! ¿Qué tal?', demo2: '¡Muy bien! ¿En qué te ayudo?', demo3: '¿Cuál es el horario de mañana?', demo4: '¡Buenos días a todos!', demoGroup: 'Grupo del equipo', demoPost1: '¡Bienvenidos a nuestra app! Aquí salen las novedades, fotos y avisos.', demoPost2: 'Gracias a todos los que participaron esta semana.', demoCmt: '¡Qué bien!' },
  };
  function appTabs(site, c) {
    const SO = socialOf(site);
    if (SO) {
      const tx = SOCIAL_TX[c.lang === 'en' || c.lang === 'es' ? c.lang : 'pt-BR'];
      const it = [{ href: '#top', icon: 'home', label: L(c, 'home') }];
      if (SO.chat) it.push({ sx: 'chats', icon: 'message', label: tx.chats, badge: 'chats' });
      if (SO.feed) it.push({ sx: 'feed', icon: 'layers', label: tx.feed });
      if (SO.notifs) it.push({ sx: 'notifs', icon: 'bell', label: tx.notifs, badge: 'notifs' });
      else if (site.meta.notices) it.push({ av: true, icon: 'bell', label: F.i18n.t(c.lang, 'notices') });
      it.push({ sx: 'me', icon: 'user', label: tx.profile });
      return `<nav class="app-tabs" aria-label="${esc(L(c, 'mainNav'))} (app)" style="grid-template-columns:repeat(${it.length},1fr)">${it.map((x) => (x.sx ? `<button type="button" data-sx="${x.sx}">${I(x.icon)}<span>${esc(x.label)}</span>${x.badge ? `<i class="sx-bd" data-sx-badge="${x.badge}" hidden></i>` : ''}</button>` : x.av ? `<button type="button" data-av-open>${I(x.icon)}<span>${esc(x.label)}</span><i class="ah-b tab-b" data-av-badge hidden></i></button>` : `<a href="${esc(x.href)}" data-tab-link>${I(x.icon)}<span>${esc(x.label)}</span></a>`)).join('')}</nav>`;
    }
    const ICON = { pages: 'film', story: 'film', about: 'star', manifesto: 'star', services: 'layers', selector: 'sliders', gallery: 'image', gallery3d: 'image', team: 'users', choice: 'edit', form: 'edit', booking: 'calendar', order: 'bag', shop: 'bag', quote: 'edit', calc: 'sliders', catalog: 'book', pricing: 'book', process: 'compass', faq: 'book', testimonials: 'message' };
    const wa = waLink(site.meta);
    const goal = c.goal ? (c.navLinks.find((l) => l.id === c.goal) || { id: c.goal, label: (site.sections.find((s) => s._anchor === c.goal) || { data: {} }).data.nav || '' }) : null;
    let mid = c.navLinks.filter((l) => l.id !== (c.anchor.contact || 'contato') && (!goal || l.id !== goal.id));
    const accTab = c.login && !c.loginStaff;
    const avTab = !!site.meta.notices;
    mid = mid.slice(0, Math.max(0, (goal && goal.label ? 2 : 3) - (accTab ? 1 : 0) - (avTab ? 1 : 0)));
    if (goal && goal.label) mid.push(Object.assign({ type: 'choice' }, goal));
    const items = [{ href: '#top', icon: 'home', label: L(c, 'home') }]
      .concat(mid.map((l) => ({ href: '#' + l.id, icon: ICON[l.type] || 'layers', label: l.label })))
      .concat(avTab ? [{ av: true, icon: 'bell', label: F.i18n.t(c.lang, 'notices') }] : [])
      .concat(accTab ? [{ auth: true, icon: 'user', label: F.i18n.t(c.lang, 'auEnter') }] : [])
      .concat([wa ? { href: wa, icon: 'whatsapp', label: 'WhatsApp', ext: true } : { href: '#' + (c.anchor.contact || 'contato'), icon: 'phone', label: F.i18n.nav(c.lang, 'contact') }]);
    return `<nav class="app-tabs" aria-label="${esc(L(c, 'mainNav'))} (app)" style="grid-template-columns:repeat(${items.length},1fr)">${items.map((it) => (it.av ? `<button type="button" data-av-open>${I(it.icon)}<span>${esc(it.label)}</span><i class="ah-b tab-b" data-av-badge hidden></i></button>` : it.auth ? `<button type="button" data-auth-open>${I(it.icon)}<span data-auth-lb>${esc(it.label)}</span></button>` : `<a href="${esc(it.href)}"${it.ext ? ' target="_blank" rel="noopener"' : ''} data-tab-link>${I(it.icon)}<span>${esc(it.label)}</span></a>`)).join('')}</nav>`;
  }

  // ícone da aba do navegador: a inicial do nome na cor do site (sem arquivo extra)
  function favicon(site) {
    const c = site.theme.colors;
    const bg = c.primary || c.text || '#111';
    const fg = u.onColor(bg);
    const L = String((site.meta && site.meta.name) || 'S').trim().charAt(0).toUpperCase() || 'S';
    const ch = L.replace(/[&<>"']/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[x]));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="${bg}"/><text x="32" y="45" font-family="Georgia,'Times New Roman',serif" font-size="40" text-anchor="middle" fill="${fg}">${ch}</text></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }

  const EDIT_CSS = `
[data-sid]{outline:0 dashed transparent;outline-offset:-3px;transition:outline-color .2s}
[data-sid].e-hover{outline:2px dashed rgba(59,130,246,.85)}
[data-sid].e-sel{outline:2px solid #3b82f6}
[data-e]{cursor:text;border-radius:3px;transition:box-shadow .2s,background .2s}
[data-e]:hover{box-shadow:0 0 0 2px rgba(59,130,246,.55);background:rgba(59,130,246,.08)}
[data-e][contenteditable=true]{box-shadow:0 0 0 2px #3b82f6;background:rgba(59,130,246,.12);outline:none}
[data-ei]{cursor:pointer}
.ei-badge{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(.9);background:#111;color:#fff;font:600 12px/1 system-ui,sans-serif;padding:10px 14px;border-radius:999px;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:5;letter-spacing:.02em;white-space:nowrap}
[data-ei]:hover>.ei-badge{opacity:1;transform:translate(-50%,-50%) scale(1)}
.e-bar{position:fixed;z-index:9999;display:flex;gap:4px;background:#111827;color:#fff;border-radius:10px;padding:5px;font:500 12px/1 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);transform:translateY(-100%);pointer-events:auto}
.e-bar b{padding:7px 9px;font-weight:600;opacity:.85}
.e-bar button{background:transparent;border:0;color:#fff;width:28px;height:26px;border-radius:7px;cursor:pointer;display:grid;place-items:center}
.e-bar button:hover{background:rgba(255,255,255,.16)}
.e-bar svg{width:15px;height:15px}
`;

  F.render = render;
  F.renderCss = css;
  F.waLink = waLink;
  F.waNum = waNum;
  // peças usadas pelos sistemas (js/systems.js) para desenhar as seções deles
  F.rx = { R, T, I, esc, IMG, split, waLink };
})();
