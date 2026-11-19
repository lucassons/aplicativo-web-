/* Forja — Gerador de prompt DA FORJA: você escolhe e ele escreve o comando completo
   que a própria Forja entende (nicho, nome, cidade, nível, capa, estilo, cor, seções,
   sistemas, páginas, idioma e contatos). Um toque e o site é criado. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = u.esc;
  const I = (n) => F.icon(n, 'class="ic"');

  const NIVEIS = { personalizado: 'Personalizado ⭐ (nível das referências)', avancado: 'Avançado', intermediario: 'Intermediário', basico: 'Básico' };
  const NIVTXT = { personalizado: 'personalizado', avancado: 'avançado', intermediario: 'intermediário', basico: 'básico' };
  const CAPAS = { auto: 'Automática (a Forja escolhe a melhor)', scroll: 'Vídeo no scroll', film: 'Cinema (vídeos em sequência)', cinematic: 'Normal' };
  const CAPATXT = { scroll: 'capa com vídeo no scroll', film: 'capa cinema', cinematic: 'capa normal' };
  const ESTILOS = { auto: 'Automático', cinematico: 'Cinematográfico', luxo: 'Luxo', minimal: 'Minimalista', editorial: 'Editorial', tech: 'Tecnológico', vibrante: 'Vibrante', organico: 'Natural', corporativo: 'Corporativo', artistico: 'Artístico' };
  const ESTTXT = { cinematico: 'cinematográfico', luxo: 'luxo', minimal: 'minimalista', editorial: 'editorial', tech: 'tecnológico', vibrante: 'vibrante', organico: 'natural', corporativo: 'corporativo', artistico: 'artístico' };
  const CORES = ['', 'dourado', 'preto', 'branco', 'vermelho', 'azul', 'verde', 'rosa', 'roxo', 'laranja', 'amarelo', 'bege', 'marrom', 'cinza'];
  const SECOES = [['planos', 'Planos'], ['cardápio', 'Cardápio / preços'], ['galeria', 'Galeria'], ['galeria 3D', 'Galeria 3D'], ['depoimentos', 'Depoimentos'], ['perguntas frequentes', 'Perguntas frequentes'], ['equipe', 'Equipe'], ['como funciona', 'Como funciona'], ['números', 'Números'], ['seletor interativo', 'Seletor interativo'], ['texto gigante', 'Faixa de texto gigante'], ['manifesto', 'Manifesto']];
  // frase que a Forja entende para cada sistema
  const SIS = { agenda: 'agendamento online', mesa: 'reserva de mesa', estadia: 'reserva de estadia', order: 'pedidos online', quote: 'pedido de orçamento', shop: 'loja com sacola', calc: 'calculadora online', chat: 'atendimento automático', 'form-matricula': 'pré-matrícula online', 'form-inscricao': 'inscrição online', 'form-vip': 'lista VIP', 'form-pesquisa': 'pesquisa de satisfação', 'form-vagas': 'trabalhe conosco', 'form-livre': 'formulário personalizado' };
  const IDIOMAS = { pt: 'Português', en: 'Inglês', es: 'Espanhol' };
  const IDEIAS = [
    ['academia', 'Titan', 'Recife'], ['construtora', 'Norte Engenharia', 'Curitiba'], ['hotel boutique', 'Amélia', 'Salvador'], ['restaurante italiano', 'Giorgio', 'São Paulo'],
    ['barbearia', 'Navalha de Ouro', 'Belo Horizonte'], ['loja de roupas', 'Bella Moda', 'Fortaleza'], ['clínica odontológica', 'Sorriso Prime', 'Goiânia'], ['pet shop', 'Patas Felizes', 'Porto Alegre'], ['escola', 'Colégio Horizonte', 'Recife'],
  ];
  const st = { nicho: '', nome: '', cidade: '', nivel: 'personalizado', capa: 'auto', estilo: 'auto', cor: '', secoes: [], sis: [], paginas: 5, idioma: 'pt', wa: '', ig: '', end: '' };

  // a "receita incrível" para o nicho: o melhor que a Forja sabe fazer
  function incrivel() {
    const det = F.niches.detect(st.nicho || 'negócio');
    const pack = F.niches.packFor(det);
    const ex = pack.extras || [];
    // respeita a categoria escolhida (Básico, Intermediário, Avançado ou Personalizado)
    st.capa = 'auto';
    st.estilo = 'auto';
    // nicho com sistema próprio (escola → pré-matrícula): só ele; senão, os sugeridos do tipo de negócio
    const sug = det.niche && det.niche.autoSys ? det.niche.autoSys.slice() : F.sys.suggest(det.archetype);
    if (st.nivel === 'basico') {
      st.secoes = ['galeria'];
      st.sis = sug.slice(0, 1);
    } else if (st.nivel === 'intermediario') {
      st.secoes = ['galeria', 'depoimentos', 'perguntas frequentes'].concat(ex.includes('catalog') ? ['cardápio'] : [], ex.includes('pricing') ? ['planos'] : []);
      st.sis = sug.slice(0, 1).concat(['chat']);
    } else {
      st.secoes = ['galeria', 'depoimentos', 'perguntas frequentes', 'números'].concat(ex.includes('catalog') ? ['cardápio'] : [], ex.includes('pricing') ? ['planos'] : [], ex.includes('process') ? ['como funciona'] : [], ex.includes('selector') ? ['seletor interativo'] : []);
      st.sis = sug.slice(0, 2).concat(['chat']);
    }
    st.paginas = 5;
  }
  function texto() {
    if (!st.nicho.trim()) return '';
    const p = [`Site ${NIVTXT[st.nivel]} para ${st.nicho.trim()}${st.nome.trim() ? ` "${st.nome.trim()}"` : ''}${st.cidade.trim() ? ` em ${st.cidade.trim().replace(/^./, (c) => c.toUpperCase())}` : ''}`];
    if (st.estilo !== 'auto') p.push(`estilo ${ESTTXT[st.estilo]}`);
    if (st.cor) p.push(`cor ${st.cor}`);
    if (st.nivel === 'personalizado' && st.capa !== 'auto') p.push(CAPATXT[st.capa]);
    const com = st.secoes.concat(st.sis.map((k) => SIS[k]));
    if (st.nivel === 'personalizado' && st.paginas && st.paginas !== 5) com.push(`${st.paginas} páginas`);
    if (com.length) p.push('com ' + (com.length > 1 ? com.slice(0, -1).join(', ') + ' e ' + com[com.length - 1] : com[0]));
    if (st.idioma === 'en') p.push('em inglês');
    if (st.idioma === 'es') p.push('em espanhol');
    if (st.wa.trim()) p.push(`WhatsApp ${st.wa.trim()}`);
    if (st.ig.trim()) p.push(`Instagram @${st.ig.trim().replace(/^@/, '')}`);
    if (st.end.trim()) p.push(`endereço: ${st.end.trim()}`);
    return p.join(', ');
  }

  function dialog() {
    let d = $('#dlg-fprompt');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'dlg-fprompt';
    d.className = 'dlg dlg-wide';
    document.body.appendChild(d);
    d.addEventListener('click', onClick);
    d.addEventListener('input', onInput);
    return d;
  }
  const chips = (key, map, cur, multi) => `<div class="gp-seg">${Object.entries(map).map(([k, v]) => `<button type="button" data-fp="${key}" data-v="${esc(k)}"${multi ? ' data-multi="1"' : ''} class="${(multi ? cur.includes(k) : cur === k) ? 'on' : ''}">${esc(v)}</button>`).join('')}</div>`;
  function render() {
    const d = dialog();
    const sisMap = Object.fromEntries(F.sys.KINDS.map((k) => [k.id, k.name]));
    const corMap = Object.fromEntries(CORES.map((c) => [c, c ? u.cap(c) : 'Automática']));
    const per = st.nivel === 'personalizado';
    d.innerHTML = `<div class="dlg-in">
<header><h2>${I('wand')}Gerador de prompt da Forja</h2><button class="ib" data-close title="Fechar">${I('x')}</button></header>
<p class="hint">Escolha tudo aqui e o gerador escreve o pedido completo para a Forja. Toque em <b>Usar este prompt</b>: ele vai para a caixa da tela de criar, e aí é só tocar em <b>Criar site</b>. Quanto mais detalhes, mais incrível ele fica.</p>
<div class="fld">Ideias prontas<div class="gp-seg">${IDEIAS.map((x, i) => `<button type="button" data-idea="${i}">${esc(u.cap(x[0]))}</button>`).join('')}</div></div>
<section class="gp-opts">
<div class="row2"><label class="fld">Nicho (o que é o negócio) *<input id="fp-nicho" class="inp" value="${esc(st.nicho)}" placeholder="ex.: academia, pizzaria, advogado"></label><label class="fld">Nome do negócio<input id="fp-nome" class="inp" value="${esc(st.nome)}" placeholder="ex.: Titan"></label></div>
<div class="row2"><label class="fld">Cidade<input id="fp-cidade" class="inp" value="${esc(st.cidade)}" placeholder="ex.: Recife"></label><div class="fld">&nbsp;<button type="button" class="btn-gen" data-incrivel style="justify-content:center">${I('sparkles')}Deixar incrível para este nicho</button></div></div>
<div class="fld">Nível${chips('nivel', NIVEIS, st.nivel)}</div>
${per ? `<div class="fld">Capa${chips('capa', CAPAS, st.capa)}</div>` : ''}
<div class="fld">Estilo${chips('estilo', ESTILOS, st.estilo)}</div>
<div class="fld">Cor principal${chips('cor', corMap, st.cor)}</div>
<div class="fld">Seções extras${chips('secoes', Object.fromEntries(SECOES), st.secoes, true)}</div>
<div class="fld">Sistemas dentro do site${chips('sis', sisMap, st.sis, true)}</div>
${per ? `<label class="fld">Páginas do scroll-telling<input id="fp-paginas" class="inp" type="number" min="1" max="30" value="${st.paginas}"></label>` : ''}
<div class="fld">Idioma do site${chips('idioma', IDIOMAS, st.idioma)}</div>
<div class="row2"><label class="fld">WhatsApp<input id="fp-wa" class="inp" inputmode="tel" value="${esc(st.wa)}" placeholder="(11) 99999-8888"></label><label class="fld">Instagram<input id="fp-ig" class="inp" value="${esc(st.ig)}" placeholder="@perfil"></label></div>
<label class="fld">Endereço<input id="fp-end" class="inp" value="${esc(st.end)}" placeholder="Rua, número, bairro"></label>
</section>
<div class="gp-card"><div class="gp-h"><b>Seu prompt para a Forja</b><button type="button" class="btn-s" data-fpcopy>${I('copy')}Copiar</button></div><textarea id="fp-out" class="inp" rows="4" readonly></textarea><small class="gp-onde" id="fp-check"></small></div>
<div class="row-btns"><button type="button" class="btn-gen" data-fpfill>${I('check')}Usar este prompt</button><button type="button" class="btn-s" data-fpgo>${I('sparkles')}Criar site agora</button></div>
</div>`;
    upd();
  }
  // mostra o prompt e confere o que a Forja entendeu
  function upd() {
    const t = texto();
    const o = $('#fp-out');
    if (!o) return;
    o.value = t || 'Escreva o nicho para começar.';
    const ck = $('#fp-check');
    if (!t) return (ck.textContent = '');
    const r = F.cmd.parseCreate(t);
    const parts = [`nicho: ${r.input.niche}`];
    if (r.input.name) parts.push(`nome: ${r.input.name}`);
    if (r.input.city) parts.push(`cidade: ${r.input.city}`);
    if (r.input.level) parts.push(`nível: ${NIVTXT[r.input.level] || r.input.level}`);
    if (r.input.hero) parts.push(`capa: ${{ scroll: 'vídeo no scroll', film: 'cinema', cinematic: 'normal' }[r.input.hero]}`);
    if (r.actions.length) parts.push(r.actions.length + ' ajustes (cor, seções e sistemas)');
    ck.textContent = 'A Forja entendeu → ' + parts.join(' · ');
  }
  function onInput(e) {
    const map = { 'fp-nicho': 'nicho', 'fp-nome': 'nome', 'fp-cidade': 'cidade', 'fp-wa': 'wa', 'fp-ig': 'ig', 'fp-end': 'end', 'fp-paginas': 'paginas' };
    const k = map[e.target.id];
    if (!k) return;
    st[k] = k === 'paginas' ? Math.max(1, Math.min(30, +e.target.value || 5)) : e.target.value;
    upd();
  }
  function go(create) {
    const t = texto();
    if (!t) return u.toast('Escreva o nicho primeiro.', 'warn');
    dialog().close();
    const q = $('#quick-cmd');
    q.value = t;
    q.dispatchEvent(new Event('input', { bubbles: true }));
    if (create) $('#quick-go').click();
    else {
      $('#quick-fill').click();
      q.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const g = $('#quick-go');
      g.classList.add('pulse');
      setTimeout(() => g.classList.remove('pulse'), 2400);
      u.toast('Prompt na caixa ✓ Agora toque em Criar site.', 'ok', 3500);
    }
  }
  async function onClick(e) {
    const d = dialog();
    if (e.target.closest('[data-close]') || e.target === d) return d.close();
    const b = e.target.closest('[data-fp]');
    if (b) {
      const k = b.dataset.fp,
        v = b.dataset.v;
      if (b.dataset.multi) st[k] = st[k].includes(v) ? st[k].filter((x) => x !== v) : st[k].concat(v);
      else st[k] = v;
      return render();
    }
    const idea = e.target.closest('[data-idea]');
    if (idea) {
      const [n, nome, cid] = IDEIAS[+idea.dataset.idea];
      Object.assign(st, { nicho: n, nome, cidade: cid });
      incrivel();
      return render();
    }
    if (e.target.closest('[data-incrivel]')) {
      if (!st.nicho.trim()) return u.toast('Escreva o nicho primeiro.', 'warn');
      incrivel();
      return render();
    }
    if (e.target.closest('[data-fpcopy]')) {
      try {
        await navigator.clipboard.writeText(texto());
        u.toast('Prompt copiado ✓');
      } catch (er) {
        $('#fp-out').select();
        u.toast('Segure no texto → Copiar.', 'warn');
      }
      return;
    }
    if (e.target.closest('[data-fpgo]')) return go(true);
    if (e.target.closest('[data-fpfill]')) return go(false);
  }
  function open() {
    const niche = ($('#in-niche') && $('#in-niche').value.trim()) || '';
    if (niche && !st.nicho) st.nicho = niche;
    // a categoria tocada na tela de criar já vem marcada
    const lv = document.querySelector('#quick-lv .on');
    if (lv && NIVEIS[lv.dataset.qlv]) st.nivel = lv.dataset.qlv;
    render();
    dialog().showModal();
  }
  // botão na tela de criar
  function mount() {
    const own = document.getElementById('quick-gp');
    if (own) {
      if (!own._fp) own.addEventListener('click', open);
      own._fp = true;
      return;
    }
    const box = document.querySelector('#st-quick .quick-btns');
    if (!box || box.querySelector('[data-fpopen]')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-s pub-b';
    b.setAttribute('data-fpopen', '1');
    b.innerHTML = `${I('wand')}Gerador de prompt`;
    b.addEventListener('click', open);
    box.insertBefore(b, box.firstChild);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  F.fprompt = { open, texto, st };
})();
