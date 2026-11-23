/* Forja — trava de pagamento do link real.
   O link "travado" não leva NADA do site: só esta página com o Pix. Sem arquivos, fotos, vídeos ou código do site
   no ar, não há o que copiar. Quando o pagamento cai, o dono toca em "Cliente pagou — liberar" no Forja e o site de
   verdade é publicado no mesmo endereço; esta página percebe sozinha e abre o site. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const esc = u.esc;
  const MARK = 'forja-trava-v1';
  const KIND = { site: 'site', app: 'aplicativo', sys: 'sistema', db: 'banco de dados' };
  const HEX = /^#[0-9a-f]{6}$/i;

  const waNumber = (v) => {
    const d = String(v || '').replace(/\D/g, '');
    if (/^\d{10,11}$/.test(d)) return '55' + d;
    return /^55\d{10,11}$/.test(d) ? d : '';
  };
  const kindOf = (site) => KIND[(F.parts && F.parts.kindOfSite ? F.parts.kindOfSite(site) : 'site')] || 'site';
  // código curto do pedido: aparece no "copia e cola" e na mensagem do cliente (identifica quem pagou)
  const newTxid = () => 'FJ' + Array.from({ length: 6 }, () => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 32)]).join('');

  /* a página: { price, pix:{type,key,name,city}, txid, wa, agency } */
  function page(site, o) {
    const m = site.meta || {};
    const C = (site.theme && site.theme.colors) || {};
    const col = (k, d) => (HEX.test(C[k]) ? C[k] : d);
    const bg = col('bg', '#0b0c10'), surface = col('surface', '#15171d'), text = col('text', '#f4f4f5'), muted = col('muted', '#a1a1aa'), primary = col('primary', '#e11d48'), accent = col('accent', primary), border = col('border', '#2a2d36');
    const onP = u.luminance(primary) > 0.5 ? '#0a0a0a' : '#ffffff';
    const kind = kindOf(site);
    const name = String(m.name || 'Seu projeto');
    const price = Number(o.price) > 0 ? Number(o.price) : 0;
    const code = F.pix.payload({ key: o.pix.key, name: o.pix.name, city: o.pix.city, amount: price, txid: o.txid, msg: '' });
    const qr = F.pix.qrSvg(code);
    const wa = waNumber(o.wa);
    const msg = `Olá! Já fiz o Pix do ${kind} ${name} (pedido ${o.txid}${price ? ', ' + F.pix.brl(price) : ''}). Segue o comprovante:`;
    const waHref = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(msg)}` : '';
    const who = F.pix.clean(o.pix.name, 25);
    const css = `*{box-sizing:border-box;margin:0}html{-webkit-text-size-adjust:100%}body{min-height:100vh;min-height:100dvh;background:${bg};color:${text};font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;display:grid;place-items:center;padding:20px 16px;background-image:radial-gradient(900px 500px at 50% -10%,${primary}33,transparent 70%)}
.card{width:100%;max-width:440px;background:${surface};border:1px solid ${border};border-radius:22px;padding:26px 22px;display:grid;gap:16px;text-align:center;box-shadow:0 20px 60px #0006}
.ic{width:60px;height:60px;border-radius:50%;margin:0 auto;display:grid;place-items:center;background:${primary}22;color:${primary}}
.ic svg{width:28px;height:28px}
.eb{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:${muted};font-weight:600}
h1{font-size:24px;line-height:1.2;font-weight:800}
.sub{color:${muted};font-size:15px}
.price{background:${bg};border:1px solid ${border};border-radius:16px;padding:12px}
.price small{display:block;color:${muted};font-size:13px}
.price b{font-size:34px;line-height:1.2;font-weight:800;color:${accent}}
ol{list-style:none;padding:0;display:grid;gap:8px;text-align:left;counter-reset:s}
ol li{counter-increment:s;display:flex;gap:10px;align-items:flex-start;font-size:14.5px;color:${muted}}
ol li::before{content:counter(s);flex:none;width:24px;height:24px;border-radius:50%;background:${primary};color:${onP};font-weight:700;font-size:13px;display:grid;place-items:center;margin-top:1px}
ol b{color:${text}}
.qr{background:#fff;border-radius:16px;padding:10px;width:230px;max-width:100%;margin:0 auto}
.qr svg{display:block;width:100%;height:auto}
textarea{width:100%;background:${bg};color:${text};border:1px solid ${border};border-radius:12px;padding:10px 12px;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;resize:none;word-break:break-all}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border-radius:14px;border:0;font:700 16px system-ui,sans-serif;cursor:pointer;text-decoration:none;padding:12px 16px;width:100%}
.pri{background:${primary};color:${onP}}
.wa{background:#25d366;color:#06240f}
.ghost{background:transparent;color:${muted};border:1px solid ${border};min-height:44px;font-weight:600;font-size:14px}
.to{font-size:13px;color:${muted}}.to b{color:${text}}
.st{font-size:13px;color:${muted};min-height:20px}
.gap{display:grid;gap:10px}`;
    const lock = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
    const js = `(function(){var MK='${MARK}';var $=function(i){return document.getElementById(i)};var cp=$('cp'),ta=$('pix');
function ok(){cp.textContent='Código copiado ✓';setTimeout(function(){cp.textContent='Copiar código Pix'},2600)}
function fb(){ta.focus();ta.select();try{document.execCommand('copy')&&ok()}catch(e){}}
cp.onclick=function(){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(ta.value).then(ok,fb)}else fb()};
ta.onclick=function(){ta.select()};
var base=location.href.split('#')[0].split('?')[0];
function released(){var k='ft',t=0;try{t=+sessionStorage.getItem(k)||0;if(Date.now()-t<30000)return;sessionStorage.setItem(k,String(Date.now()))}catch(e){}
fetch(base,{cache:'reload'}).catch(function(){}).then(function(){location.replace(base)})}
function chk(manual){if(!/^https?:/.test(location.protocol))return;
fetch(base+'?r='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.text():''}).then(function(t){
if(t&&t.indexOf(MK)<0){$('st').textContent='Liberado! Abrindo…';released()}
else if(manual){$('st').textContent='Ainda não foi liberado. Assim que o pagamento for confirmado, esta página abre sozinha.'}}).catch(function(){})}
$('ck').onclick=function(){$('st').textContent='Verificando…';chk(1)};
setInterval(chk,20000);chk();
document.addEventListener('visibilitychange',function(){if(!document.hidden)chk()});
})();`;
    return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="${MARK}" content="1"><meta name="theme-color" content="${bg}"><title>${esc(name)} — liberar acesso</title>
<style>${css}</style></head><body><main class="card">
<div class="ic">${lock}</div>
<div><p class="eb">${esc(name)}</p><h1>Seu ${esc(kind)} está pronto</h1></div>
<p class="sub">Falta só o pagamento para liberar o acesso.${price ? '' : ' O valor foi combinado com o atendimento.'}</p>
${price ? `<div class="price"><small>Pagamento único via Pix</small><b>${esc(F.pix.brl(price))}</b></div>` : ''}
<ol><li><span>Abra o app do seu banco e escolha <b>Pix</b>.</span></li><li><span>Leia o <b>QR Code</b> ou use o <b>Pix copia e cola</b>.</span></li><li><span>Depois de pagar, ${waHref ? 'toque em <b>Já paguei</b> e mande o comprovante.' : 'mande o comprovante para quem lhe passou este link.'}</span></li></ol>
<div class="qr" role="img" aria-label="QR Code do Pix">${qr}</div>
<div class="gap"><textarea id="pix" rows="4" readonly>${esc(code)}</textarea><button class="btn pri" id="cp" type="button">Copiar código Pix</button></div>
<p class="to">Quem recebe: <b>${esc(who || 'Recebedor')}</b> · chave Pix ${esc(F.pix.mask(o.pix.type, o.pix.key))} · pedido <b>${esc(o.txid)}</b></p>
${waHref ? `<a class="btn wa" href="${esc(waHref)}" target="_blank" rel="noopener">Já paguei — enviar comprovante</a>` : ''}
<div class="gap"><p class="st" id="st" aria-live="polite">Assim que o pagamento for confirmado, esta página abre sozinha.</p><button class="btn ghost" id="ck" type="button">Já me liberaram? Verificar agora</button></div>
${o.agency ? `<p class="to">Atendimento: <b>${esc(o.agency)}</b></p>` : ''}
</main><script>${js}</script></body></html>
`;
  }

  /* demonstração encerrada: troca a prévia pública (que tem o site inteiro) por uma página simples */
  function closedPage(site, o) {
    const C = (site.theme && site.theme.colors) || {};
    const col = (k, d) => (HEX.test(C[k]) ? C[k] : d);
    const bg = col('bg', '#0b0c10'), surface = col('surface', '#15171d'), text = col('text', '#f4f4f5'), muted = col('muted', '#a1a1aa'), primary = col('primary', '#e11d48'), border = col('border', '#2a2d36');
    const onP = u.luminance(primary) > 0.5 ? '#0a0a0a' : '#ffffff';
    const wa = waNumber(o.wa);
    const href = wa ? `https://wa.me/${wa}?text=${encodeURIComponent('Olá! Vi que a demonstração do ' + kindOf(site) + ' ' + (site.meta.name || '') + ' foi encerrada. Pode me ajudar?')}` : '';
    return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="${bg}"><title>Demonstração encerrada</title>
<style>*{box-sizing:border-box;margin:0}body{min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:20px;background:${bg};color:${text};font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}.c{max-width:420px;width:100%;background:${surface};border:1px solid ${border};border-radius:22px;padding:28px 22px;text-align:center;display:grid;gap:14px}h1{font-size:24px}p{color:${muted}}a{display:flex;align-items:center;justify-content:center;min-height:50px;border-radius:14px;background:${primary};color:${onP};font-weight:700;text-decoration:none;padding:12px 16px}</style></head>
<body><main class="c"><h1>Demonstração encerrada</h1><p>Esta prévia saiu do ar.${o.agency ? ' Para ver o site oficial ou falar sobre ele, chame ' + esc(o.agency) + '.' : ''}</p>${href ? `<a href="${esc(href)}" target="_blank" rel="noopener">Falar no WhatsApp</a>` : ''}</main></body></html>
`;
  }
  const closedFiles = (site, o) => [
    { name: 'index.html', data: closedPage(site, o) },
    { name: 'robots.txt', data: 'User-agent: *\nDisallow: /\n' },
  ];

  /* arquivos que vão para o ar enquanto está travado: só a página e o robots */
  function files(site, o) {
    return [
      { name: 'index.html', data: page(site, o) },
      { name: 'robots.txt', data: 'User-agent: *\nDisallow: /\n' },
    ];
  }

  F.lock = { page, files, closedPage, closedFiles, newTxid, waNumber, MARK, kindOf };
})();
