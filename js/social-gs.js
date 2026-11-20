/* Forja — parte "social" do código da planilha (Apps Script): perfis, conversas,
   grupos, mural, curtidas, comentários e notificações. Vai junto com o código
   do banco de dados (js/sysui.js → script). Texto puro: não usa crase nem ${}. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  F.socialGs = String.raw`
// ---------- social: perfis, conversas, grupos, mural, curtidas, comentários ----------
function perfis_() { return folha_('Perfis', ['Site', 'Pessoa', 'E-mail', 'Foto', 'Bio', 'Atualizado']); }
function msgs_() { return folha_('Mensagens', ['Quando', 'Site', 'Conversa', 'De', 'Nome', 'Texto', 'Imagem', 'ID']); }
function leituras_() { return folha_('Leituras', ['Site', 'Conversa', 'Pessoa', 'Até']); }
function gruposF_() { return folha_('Grupos', ['Site', 'ID', 'Nome', 'Membros', 'Dono', 'Quando']); }
function mural_() { return folha_('Mural', ['Quando', 'Site', 'ID', 'Autor', 'Nome', 'Texto', 'Imagem']); }
function curtidas_() { return folha_('Curtidas', ['Quando', 'Site', 'Post', 'Pessoa', 'Autor do post', 'ID', 'Nome']); }
function coments_() { return folha_('Comentários', ['Quando', 'Site', 'Post', 'ID', 'Autor', 'Nome', 'Texto', 'Autor do post']); }
function config_() { return folha_('Config', ['Site', 'Configuração', 'Atualizado']); }

function pid_(site, email) {
  return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, site + '|' + email, Utilities.Charset.UTF_8)).slice(0, 12);
}
function novoId_() { return String(Date.now()) + String(Math.floor(Math.random() * 900) + 100); }
function img_(v) {
  v = String(v || '');
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v) && v.length <= 48000 ? v : '';
}
function ultimas_(sh, ncol, n) {
  const last = sh.getLastRow();
  if (last < 2) return [];
  const ini = Math.max(2, last - n + 1);
  return sh.getRange(ini, 1, last - ini + 1, ncol).getDisplayValues();
}
function cache_() { return CacheService.getScriptCache(); }
function cfgDe_(site) {
  const k = 'cf_' + site, v = cache_().get(k);
  if (v) return JSON.parse(v);
  let cfg = {};
  valores_(config_(), 3).forEach(function (r) { if (r[0] === site) { try { cfg = JSON.parse(r[1]); } catch (e) {} } });
  cache_().put(k, JSON.stringify(cfg), 600);
  return cfg;
}
// pessoas do app (contas ativas + perfil), sem e-mail
function pessoas_(site) {
  const k = 'pp_' + site, v = cache_().get(k);
  if (v) return JSON.parse(v);
  const pf = {};
  valores_(perfis_(), 6).forEach(function (r) { if (r[0] === site) pf[r[1]] = { bio: r[4], fv: r[3] ? r[5] + '|' + r[3].length : '' }; });
  const lista = contas_(site).filter(function (x) { return x.ativo; }).map(function (x) {
    const id = pid_(site, x.email);
    return { id: id, nome: x.nome, papel: x.papel, bio: (pf[id] || {}).bio || '', fv: (pf[id] || {}).fv || '' };
  });
  try { cache_().put(k, JSON.stringify(lista), 120); } catch (e) {}
  return lista;
}
function pessoa_(site, id) { return pessoas_(site).filter(function (x) { return x.id === id; })[0] || null; }
function gruposDe_(site) {
  return valores_(gruposF_(), 6).map(function (r, i) {
    let m = [];
    try { m = JSON.parse(r[3] || '[]'); } catch (e) {}
    return { linha: i + 2, site: r[0], id: r[1], nome: r[2], membros: m, dono: r[4] };
  }).filter(function (g) { return g.site === site; });
}
function grupo_(site, id) { return gruposDe_(site).filter(function (g) { return g.id === id; })[0] || null; }
function membro_(site, conv, eu) {
  if (conv.indexOf('d_') === 0) return conv.split('_').indexOf(eu) > 0;
  if (conv.indexOf('g_') === 0) { const g = grupo_(site, conv); return !!g && g.membros.indexOf(eu) >= 0; }
  return false;
}
function podeDm_(u, outro, cfg) {
  if (!outro) return false;
  const time = function (p) { return p === 'admin' || p === 'equipe'; };
  if (cfg.chatModo === 'interno') return equipe_(u) && time(outro.papel);
  if (cfg.chatModo === 'equipe') return equipe_(u) || time(outro.papel);
  return true;
}
function marcas_(site, eu) {
  const m = {};
  valores_(leituras_(), 4).forEach(function (r) { if (r[0] === site && r[2] === eu) m[r[1]] = r[3]; });
  return m;
}
function marcar_(site, conv, eu, ate) {
  const sh = leituras_();
  const rows = valores_(sh, 4);
  for (let i = 0; i < rows.length; i++) {
    if (rows[i][0] === site && rows[i][1] === conv && rows[i][2] === eu) {
      if (String(ate) > String(rows[i][3])) sh.getRange(i + 2, 4).setValue(t_(ate));
      cache_().put('rd_' + site + '_' + conv + '_' + eu, String(ate), 21600);
      return;
    }
  }
  sh.appendRow([t_(site), t_(conv), t_(eu), t_(ate)]);
  cache_().put('rd_' + site + '_' + conv + '_' + eu, String(ate), 21600);
}
function marcaDe_(site, conv, quem) {
  const v = cache_().get('rd_' + site + '_' + conv + '_' + quem);
  if (v != null) return v;
  const m = marcas_(site, quem)[conv] || '';
  cache_().put('rd_' + site + '_' + conv + '_' + quem, String(m), 21600);
  return m;
}
// minhas conversas: última mensagem e quantas não li
function minhas_(site, eu) {
  const gs = gruposDe_(site).filter(function (g) { return g.membros.indexOf(eu) >= 0; });
  const gid = {};
  gs.forEach(function (g) { gid[g.id] = g; });
  const mk = marcas_(site, eu);
  const conv = {};
  ultimas_(msgs_(), 8, 5000).forEach(function (r) {
    if (r[1] !== site) return;
    const c = r[2];
    if (!(c.indexOf('d_') === 0 ? c.split('_').indexOf(eu) > 0 : gid[c])) return;
    const x = conv[c] || (conv[c] = { id: c, n: 0 });
    x.ultima = { de: r[3], nome: r[4], texto: r[5] || (r[6] ? '[foto]' : ''), id: r[7] };
    if (r[3] !== eu && String(r[7]) > String(mk[c] || '')) x.n++;
  });
  gs.forEach(function (g) { if (!conv[g.id]) conv[g.id] = { id: g.id, n: 0 }; });
  return { conv: conv, gid: gid, mk: mk };
}
function naoLidas_(site, eu) {
  const k = 'un_' + site + '_' + eu, v = cache_().get(k);
  if (v != null) return Number(v);
  const c = minhas_(site, eu).conv;
  let n = 0;
  for (const id in c) n += c[id].n;
  cache_().put(k, String(n), 60);
  return n;
}
function notifsDe_(site, eu) {
  const ate = marcaDe_(site, 'notif', eu);
  const lista = [];
  ultimas_(curtidas_(), 7, 5000).forEach(function (r) {
    if (r[1] === site && r[4] === eu && r[3] !== eu) lista.push({ tipo: 'curtida', post: r[2], de: r[3], nome: r[6], id: r[5] });
  });
  ultimas_(coments_(), 8, 5000).forEach(function (r) {
    if (r[1] === site && r[7] === eu && r[4] !== eu) lista.push({ tipo: 'comentario', post: r[2], de: r[4], nome: r[5], texto: String(r[6]).slice(0, 80), id: r[3] });
  });
  lista.sort(function (a, b) { return String(b.id) > String(a.id) ? 1 : -1; });
  return { lista: lista.slice(0, 40), novas: lista.filter(function (x) { return String(x.id) > String(ate || ''); }).length, ate: ate };
}

const SOCIAL_ = {
  eu: function (p, site, u) {
    const id = pid_(site, u.email), pp = pessoa_(site, id) || {};
    let foto = '';
    valores_(perfis_(), 6).forEach(function (r) { if (r[0] === site && r[1] === id) foto = r[3]; });
    return json_({ ok: true, id: id, nome: u.nome, papel: u.papel, bio: pp.bio || '', foto: foto });
  },
  pessoas: function (p, site, u) {
    const cfg = cfgDe_(site), eu = pid_(site, u.email);
    const l = pessoas_(site).filter(function (x) { return x.id !== eu && podeDm_(u, x, cfg); });
    return json_({ ok: true, pessoas: l, cfg: cfg });
  },
  fotos: function (p, site, u) {
    const ids = (Array.isArray(p.ids) ? p.ids : []).slice(0, 80).map(String), out = {};
    valores_(perfis_(), 6).forEach(function (r) { if (r[0] === site && ids.indexOf(r[1]) >= 0 && r[3]) out[r[1]] = r[3]; });
    return json_({ ok: true, fotos: out });
  },
  perfil: function (p, site, u) {
    const id = pid_(site, u.email), sh = perfis_(), rows = valores_(sh, 6);
    const foto = p.foto === '' ? '' : img_(p.foto), bio = String(p.bio == null ? '' : p.bio).slice(0, 300);
    let ln = -1;
    rows.forEach(function (r, i) { if (r[0] === site && r[1] === id) ln = i + 2; });
    if (ln < 0) sh.appendRow([t_(site), t_(id), t_(u.email), p.foto != null ? foto : '', t_(bio), new Date()]);
    else {
      if (p.foto != null) sh.getRange(ln, 4).setValue(foto);
      if (p.bio != null) sh.getRange(ln, 5).setValue(t_(bio));
      sh.getRange(ln, 6).setValue(new Date());
    }
    const nome = String(p.nome || '').trim().slice(0, 80);
    if (nome.length >= 2 && nome !== u.nome) usuarios_().getRange(u.linha, 3).setValue(t_(nome));
    cache_().remove('pp_' + site);
    return json_({ ok: true });
  },
  conversas: function (p, site, u) {
    const eu = pid_(site, u.email), m = minhas_(site, eu), ps = {};
    pessoas_(site).forEach(function (x) { ps[x.id] = x; });
    const out = [];
    for (const id in m.conv) {
      const c = m.conv[id];
      if (id.indexOf('g_') === 0) out.push({ id: id, grupo: true, nome: m.gid[id].nome, membros: m.gid[id].membros.length, dono: m.gid[id].dono === eu, n: c.n, ultima: c.ultima || null });
      else {
        const outro = id.split('_').filter(function (x, i) { return i > 0 && x !== eu; })[0] || eu;
        const o = ps[outro];
        out.push({ id: id, pessoa: outro, nome: o ? o.nome : '—', papel: o ? o.papel : '', fv: o ? o.fv : '', n: c.n, ultima: c.ultima || null });
      }
    }
    out.sort(function (a, b) { return String((b.ultima || {}).id || '0') > String((a.ultima || {}).id || '0') ? 1 : -1; });
    cache_().put('un_' + site + '_' + eu, String(out.reduce(function (s, c) { return s + c.n; }, 0)), 60);
    return json_({ ok: true, conversas: out, eu: eu });
  },
  msgs: function (p, site, u) {
    const eu = pid_(site, u.email), conv = String(p.conv || ''), desde = String(p.desde || '');
    if (!membro_(site, conv, eu)) return nega_();
    const ult = cache_().get('cv_' + site + '_' + conv);
    let lido = '';
    if (conv.indexOf('d_') === 0) {
      const outro = conv.split('_').filter(function (x, i) { return i > 0 && x !== eu; })[0];
      lido = outro ? marcaDe_(site, conv, outro) : '';
    }
    if (desde && ult != null && String(ult) <= desde) return json_({ ok: true, msgs: [], lido: lido });
    const out = [];
    ultimas_(msgs_(), 8, 5000).forEach(function (r) {
      if (r[1] === site && r[2] === conv && (!desde || String(r[7]) > desde)) out.push({ id: r[7], de: r[3], nome: r[4], texto: r[5], img: r[6] });
    });
    const lista = out.slice(-80);
    if (!desde) cache_().put('cv_' + site + '_' + conv, lista.length ? String(lista[lista.length - 1].id) : '0', 21600);
    return json_({ ok: true, msgs: lista, lido: lido });
  },
  enviar: function (p, site, u) {
    const eu = pid_(site, u.email), conv = String(p.conv || '');
    if (limite_('se' + eu + Math.floor(Date.now() / 60000), 40, 120)) return json_({ ok: false, erro: 'limite' });
    const texto = String(p.texto || '').trim().slice(0, 2000), img = img_(p.img);
    if (!texto && !img) return json_({ ok: false, erro: 'dados' });
    let para = [];
    if (conv.indexOf('d_') === 0) {
      const ids = conv.split('_').slice(1);
      if (ids.length !== 2 || ids.indexOf(eu) < 0 || conv !== 'd_' + ids.slice().sort().join('_')) return json_({ ok: false, erro: 'dados' });
      const outro = ids[0] === eu ? ids[1] : ids[0];
      if (!podeDm_(u, pessoa_(site, outro), cfgDe_(site))) return nega_();
      para = [outro];
    } else {
      const g = grupo_(site, conv);
      if (!g || g.membros.indexOf(eu) < 0) return nega_();
      para = g.membros.filter(function (x) { return x !== eu; });
    }
    const id = novoId_();
    msgs_().appendRow([new Date(), t_(site), t_(conv), t_(eu), t_(u.nome), t_(texto), img, t_(id)]);
    cache_().put('cv_' + site + '_' + conv, id, 21600);
    para.forEach(function (x) { cache_().remove('un_' + site + '_' + x); });
    marcar_(site, conv, eu, id);
    return json_({ ok: true, id: id });
  },
  lido: function (p, site, u) {
    const eu = pid_(site, u.email), conv = String(p.conv || ''), ate = String(p.ate || '');
    if (!ate || (conv !== 'notif' && !membro_(site, conv, eu))) return json_({ ok: false, erro: 'dados' });
    marcar_(site, conv, eu, ate);
    cache_().remove('un_' + site + '_' + eu);
    cache_().remove('nf_' + site + '_' + eu);
    return json_({ ok: true });
  },
  grupo: function (p, site, u) {
    const cfg = cfgDe_(site), eu = pid_(site, u.email), quem = cfg.gruposQuem || 'admin';
    if (quem === 'nao' || (quem === 'admin' && u.papel !== 'admin') || (quem === 'equipe' && !equipe_(u))) return nega_();
    const nome = String(p.nome || '').trim().slice(0, 60);
    if (nome.length < 2) return json_({ ok: false, erro: 'nome' });
    const validos = {};
    pessoas_(site).forEach(function (x) { validos[x.id] = 1; });
    const membros = [eu].concat((Array.isArray(p.membros) ? p.membros : []).map(String).filter(function (x) { return validos[x] && x !== eu; })).slice(0, 300);
    const id = 'g_' + Utilities.getUuid().replace(/-/g, '').slice(0, 10);
    gruposF_().appendRow([t_(site), t_(id), t_(nome), JSON.stringify(membros), t_(eu), new Date()]);
    membros.forEach(function (x) { cache_().remove('un_' + site + '_' + x); });
    return json_({ ok: true, id: id });
  },
  grupoMembros: function (p, site, u) {
    const eu = pid_(site, u.email), g = grupo_(site, String(p.id || ''));
    if (!g || (g.dono !== eu && u.papel !== 'admin')) return nega_();
    const validos = {};
    pessoas_(site).forEach(function (x) { validos[x.id] = 1; });
    const membros = [g.dono].concat((Array.isArray(p.membros) ? p.membros : []).map(String).filter(function (x) { return validos[x] && x !== g.dono; })).slice(0, 300);
    gruposF_().getRange(g.linha, 4).setValue(JSON.stringify(membros));
    return json_({ ok: true });
  },
  sairGrupo: function (p, site, u) {
    const eu = pid_(site, u.email), g = grupo_(site, String(p.id || ''));
    if (!g || g.membros.indexOf(eu) < 0) return json_({ ok: false, erro: 'dados' });
    gruposF_().getRange(g.linha, 4).setValue(JSON.stringify(g.membros.filter(function (x) { return x !== eu; })));
    return json_({ ok: true });
  },
  mural: function (p, site, u) {
    const eu = pid_(site, u.email), antes = String(p.antes || '');
    const todos = ultimas_(mural_(), 7, 3000).filter(function (r) { return r[1] === site; }).reverse();
    const pg = todos.filter(function (r) { return !antes || String(r[2]) < antes; }).slice(0, 12);
    const info = {};
    pg.forEach(function (r) { info[r[2]] = { likes: 0, curti: false, cmts: 0 }; });
    ultimas_(curtidas_(), 7, 20000).forEach(function (r) { if (r[1] === site && info[r[2]]) { info[r[2]].likes++; if (r[3] === eu) info[r[2]].curti = true; } });
    ultimas_(coments_(), 8, 20000).forEach(function (r) { if (r[1] === site && info[r[2]]) info[r[2]].cmts++; });
    return json_({ ok: true, eu: eu, posts: pg.map(function (r) { const x = info[r[2]]; return { id: r[2], autor: r[3], nome: r[4], texto: r[5], img: r[6], likes: x.likes, curti: x.curti, cmts: x.cmts }; }), mais: todos.filter(function (r) { return !antes || String(r[2]) < antes; }).length > pg.length });
  },
  postar: function (p, site, u) {
    const cfg = cfgDe_(site), quem = cfg.postarQuem || 'todos', eu = pid_(site, u.email);
    if ((quem === 'admin' && u.papel !== 'admin') || (quem === 'equipe' && !equipe_(u))) return nega_();
    if (limite_('po' + eu + Math.floor(Date.now() / 600000), 10, 700)) return json_({ ok: false, erro: 'limite' });
    const texto = String(p.texto || '').trim().slice(0, 3000), img = img_(p.img);
    if (!texto && !img) return json_({ ok: false, erro: 'dados' });
    const id = novoId_();
    mural_().appendRow([new Date(), t_(site), t_(id), t_(eu), t_(u.nome), t_(texto), img]);
    return json_({ ok: true, id: id });
  },
  curtir: function (p, site, u) {
    const eu = pid_(site, u.email), post = String(p.post || '');
    const alvo = ultimas_(mural_(), 7, 3000).filter(function (r) { return r[1] === site && r[2] === post; })[0];
    if (!alvo) return json_({ ok: false, erro: 'dados' });
    const sh = curtidas_(), rows = valores_(sh, 7);
    for (let i = rows.length - 1; i >= 0; i--) {
      if (rows[i][1] === site && rows[i][2] === post && rows[i][3] === eu) { sh.deleteRow(i + 2); return json_({ ok: true, curti: false }); }
    }
    sh.appendRow([new Date(), t_(site), t_(post), t_(eu), t_(alvo[3]), t_(novoId_()), t_(u.nome)]);
    cache_().remove('nf_' + site + '_' + alvo[3]);
    return json_({ ok: true, curti: true });
  },
  comentarios: function (p, site, u) {
    const post = String(p.post || ''), out = [];
    ultimas_(coments_(), 8, 20000).forEach(function (r) { if (r[1] === site && r[2] === post) out.push({ id: r[3], autor: r[4], nome: r[5], texto: r[6] }); });
    return json_({ ok: true, comentarios: out.slice(-200), eu: pid_(site, u.email) });
  },
  comentar: function (p, site, u) {
    const eu = pid_(site, u.email), post = String(p.post || ''), texto = String(p.texto || '').trim().slice(0, 1000);
    if (!texto) return json_({ ok: false, erro: 'dados' });
    if (limite_('co' + eu + Math.floor(Date.now() / 60000), 30, 120)) return json_({ ok: false, erro: 'limite' });
    const alvo = ultimas_(mural_(), 7, 3000).filter(function (r) { return r[1] === site && r[2] === post; })[0];
    if (!alvo) return json_({ ok: false, erro: 'dados' });
    const id = novoId_();
    coments_().appendRow([new Date(), t_(site), t_(post), t_(id), t_(eu), t_(u.nome), t_(texto), t_(alvo[3])]);
    cache_().remove('nf_' + site + '_' + alvo[3]);
    return json_({ ok: true, id: id });
  },
  apagarPost: function (p, site, u) {
    const eu = pid_(site, u.email), post = String(p.post || ''), sh = mural_(), rows = valores_(sh, 7);
    for (let i = rows.length - 1; i >= 0; i--) {
      if (rows[i][1] === site && rows[i][2] === post) {
        if (rows[i][3] !== eu && u.papel !== 'admin') return nega_();
        sh.deleteRow(i + 2);
        return json_({ ok: true });
      }
    }
    return json_({ ok: false, erro: 'dados' });
  },
  notifs: function (p, site, u) {
    const n = notifsDe_(site, pid_(site, u.email));
    return json_({ ok: true, lista: n.lista, ate: n.ate });
  },
  pulso: function (p, site, u) {
    const eu = pid_(site, u.email);
    const k = 'nf_' + site + '_' + eu;
    let nf = cache_().get(k);
    if (nf == null) { nf = String(notifsDe_(site, eu).novas); cache_().put(k, nf, 45); }
    return json_({ ok: true, conversas: naoLidas_(site, eu), notifs: Number(nf) });
  },
  cfgset: function (p, site, u) {
    if (u.papel !== 'admin') return nega_();
    const c = p.cfg || {};
    const cfg = { chatModo: ['todos', 'equipe', 'interno'].indexOf(c.chatModo) >= 0 ? c.chatModo : 'todos', gruposQuem: ['admin', 'equipe', 'todos', 'nao'].indexOf(c.gruposQuem) >= 0 ? c.gruposQuem : 'admin', postarQuem: ['todos', 'equipe', 'admin'].indexOf(c.postarQuem) >= 0 ? c.postarQuem : 'todos' };
    const sh = config_(), rows = valores_(sh, 3);
    let ln = -1;
    rows.forEach(function (r, i) { if (r[0] === site) ln = i + 2; });
    if (ln < 0) sh.appendRow([t_(site), JSON.stringify(cfg), new Date()]);
    else sh.getRange(ln, 2, 1, 2).setValues([[JSON.stringify(cfg), new Date()]]);
    cache_().remove('cf_' + site);
    return json_({ ok: true, cfg: cfg });
  },
};
// quem escreve na planilha espera a vez (as leituras não esperam)
const ESCREVE = { add: 1, register: 1, status: 1, role: 1, reset: 1, active: 1, notice: 1, unnotice: 1, invite: 1, tsave: 1, tdel: 1, perfil: 1, enviar: 1, lido: 1, grupo: 1, grupoMembros: 1, sairGrupo: 1, postar: 1, curtir: 1, comentar: 1, apagarPost: 1, cfgset: 1 };
`;
})();
