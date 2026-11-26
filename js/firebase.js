/* Forja — Firebase (Firestore) como terceiro banco: a reserva de segurança dos pedidos, agendamentos e formulários.
   Não precisa de código no servidor: o site publicado fala direto com o Firestore (REST) e as "regras" do Firebase
   deixam só CRIAR registros (ninguém de fora consegue ler nem apagar os pedidos). Quem lê é o dono, no console do Firebase. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  // regras para colar em Firestore → Regras → Publicar
  const RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // pedidos, agendamentos, orçamentos e mensagens: o site só consegue CRIAR (ler, mudar e apagar só você, no console)
    match /registros/{id} {
      allow create: if request.resource.data.keys().hasOnly(['site','siteName','tipo','nome','contato','item','data','hora','dur','pessoas','total','obs','resumo','saida','criado'])
        && request.resource.data.keys().hasAll(['site','tipo','nome','criado'])
        && request.resource.data.site is string && request.resource.data.site.size() <= 80
        && request.resource.data.tipo is string && request.resource.data.tipo.size() <= 20
        && request.resource.data.nome is string && request.resource.data.nome.size() <= 200
        && (!('contato' in request.resource.data) || (request.resource.data.contato is string && request.resource.data.contato.size() <= 200))
        && (!('obs' in request.resource.data) || (request.resource.data.obs is string && request.resource.data.obs.size() <= 2000))
        && (!('resumo' in request.resource.data) || (request.resource.data.resumo is string && request.resource.data.resumo.size() <= 2000))
        && (!('item' in request.resource.data) || (request.resource.data.item is string && request.resource.data.item.size() <= 800));
      allow read, update, delete: if false;
    }
    // horários já marcados: qualquer um vê (para sumirem da agenda), o site só cria, e cada vaga só pode ser criada uma vez
    match /ocupados/{id} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasOnly(['site','data','hora','dur','n'])
        && request.resource.data.site is string && request.resource.data.site.size() <= 80
        && request.resource.data.data is string && request.resource.data.data.size() == 10
        && request.resource.data.hora is string && request.resource.data.hora.size() == 5;
      allow update, delete: if false;
    }
  }
}`;

  const validP = (p) => /^[a-z0-9][a-z0-9-]{3,38}[a-z0-9]$/.test(String(p || '').trim());
  const validK = (k) => /^[A-Za-z0-9_-]{20,90}$/.test(String(k || '').trim());
  const valid = (p, k) => validP(p) && validK(k);

  // lê o texto do erro do Firestore e diz, em português, o que falta fazer
  function explain(status, body) {
    const e = (body && body.error) || {};
    const msg = String(e.message || '');
    const st = String(e.status || '');
    if (/API key not valid|API_KEY_INVALID/i.test(msg + JSON.stringify(e.details || ''))) return 'A chave da API não confere. Copie de novo em Configurações do projeto → Geral → “Chave de API da Web”.';
    if (status === 404 || /does not exist|NOT_FOUND/i.test(st + msg)) return 'Não achei esse projeto ou o Firestore não foi criado. Confira o ID do projeto e, no menu “Criação” → “Firestore Database”, toque em “Criar banco de dados”.';
    if (/SERVICE_DISABLED|has not been used|is disabled/i.test(msg + JSON.stringify(e.details || ''))) return 'O Firestore ainda não está ligado neste projeto. No menu “Criação” → “Firestore Database”, toque em “Criar banco de dados”.';
    if (status === 403 || st === 'PERMISSION_DENIED') return 'O Firebase recusou: as regras ainda não foram publicadas. Em Firestore → aba “Regras”, apague tudo, cole as regras do passo 3 e toque em “Publicar”.';
    if (status === 400) return 'O Firebase não aceitou o pedido. Confira o ID do projeto e a chave da API.';
    return 'O Firebase respondeu com erro (' + status + '). Confira o ID do projeto, a chave e as regras.';
  }

  /* testa de verdade: lê os horários e grava UM registro de teste (tipo "teste") — dá para apagar depois no console */
  async function test(p, k) {
    p = String(p || '').trim();
    k = String(k || '').trim();
    if (!validP(p)) return { ok: false, msg: 'O ID do projeto parece errado. Ele fica em Configurações do projeto → Geral (ex.: minha-loja-1a2b3).' };
    if (!validK(k)) return { ok: false, msg: 'A chave da API parece errada. Ela fica em Configurações do projeto → Geral → “Chave de API da Web”.' };
    const base = 'https://firestore.googleapis.com/v1/projects/' + p + '/databases/(default)/documents';
    const key = '?key=' + encodeURIComponent(k);
    const post = (path, body) => fetch(base + path + key, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    let r;
    try {
      r = await post(':runQuery', { structuredQuery: { from: [{ collectionId: 'ocupados' }], limit: 1 } });
    } catch (e) {
      return { ok: false, msg: 'Não consegui falar com o Firebase.' + (window.FORJA_ARTIFACT ? ' No link do Claude a internet fica bloqueada: ligue aqui mesmo e teste pelo forja.html no Chrome.' : ' Confira a internet.') };
    }
    if (!r.ok) return { ok: false, msg: explain(r.status, await r.json().catch(() => null)) };
    const id = 'teste' + Date.now().toString(36);
    const S = (v) => ({ stringValue: v });
    const w = await post(':commit', { writes: [{ update: { name: 'projects/' + p + '/databases/(default)/documents/registros/' + id, fields: { site: S('teste'), siteName: S('Teste do Forja'), tipo: S('teste'), nome: S('Teste do Forja'), contato: S(''), obs: S('Pode apagar: foi só um teste de conexão.'), criado: { timestampValue: new Date().toISOString() } } }, currentDocument: { exists: false } }] });
    if (!w.ok) return { ok: false, msg: 'Consegui ler, mas não gravar: ' + explain(w.status, await w.json().catch(() => null)) };
    return { ok: true, msg: 'Funcionando ✓ Firebase ligado. (Gravei um registro de teste em “registros”; pode apagar no console.)' };
  }

  const consoleUrl = (p) => 'https://console.firebase.google.com/project/' + encodeURIComponent(p) + '/firestore/data/~2Fregistros';

  F.fb = { RULES, validP, validK, valid, test, explain, consoleUrl };
})();
