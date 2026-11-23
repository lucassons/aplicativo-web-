/* Forja — banco de dados no Supabase.
   O mesmo código da planilha (js/sysui.js → script + js/social-gs.js) roda numa "Edge Function" do Supabase.
   Esta camada faz o papel do Google: as abas viram linhas da tabela forja_abas e o cache vira a tabela forja_cache.
   Assim os sites e apps conversam do mesmo jeito com a planilha ou com o Supabase.
   Texto puro: não usa crase nem ${}. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  // tabelas + função que grava tudo de uma vez (com trava contra duas gravações ao mesmo tempo)
  F.supaSql = String.raw`-- Forja — banco de dados no Supabase · cole no SQL Editor e toque em Run
create table if not exists public.forja_abas (
  nome text primary key,
  linhas jsonb not null default '[]'::jsonb,
  ver integer not null default 0,
  atualizado timestamptz not null default now()
);
create table if not exists public.forja_cache (
  k text primary key,
  v text,
  ate timestamptz not null
);
-- ninguém de fora lê nem grava: só a função do Forja (com a chave secreta do servidor)
alter table public.forja_abas enable row level security;
alter table public.forja_cache enable row level security;
revoke all on public.forja_abas, public.forja_cache from anon, authenticated;
grant all on public.forja_abas, public.forja_cache to service_role;

create or replace function public.forja_salvar(abas jsonb, cache jsonb, apagar text[])
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  a jsonb;
  n integer;
begin
  for a in select * from jsonb_array_elements(coalesce(abas, '[]'::jsonb)) loop
    if coalesce((a->>'ver')::integer, 0) = 0 then
      insert into forja_abas (nome, linhas, ver) values (a->>'nome', a->'linhas', 1) on conflict (nome) do nothing;
    else
      update forja_abas set linhas = a->'linhas', ver = ver + 1, atualizado = now()
        where nome = a->>'nome' and ver = (a->>'ver')::integer;
    end if;
    get diagnostics n = row_count;
    if n = 0 then
      raise exception 'forja_conflito';
    end if;
  end loop;
  insert into forja_cache (k, v, ate)
    select x->>'k', x->>'v', now() + make_interval(secs => greatest(1, least(21600, coalesce((x->>'s')::integer, 600))))
    from jsonb_array_elements(coalesce(cache, '[]'::jsonb)) x
    on conflict (k) do update set v = excluded.v, ate = excluded.ate;
  delete from forja_cache where k = any(coalesce(apagar, '{}'::text[]));
  if random() < 0.02 then
    delete from forja_cache where ate < now();
  end if;
  return true;
end;
$$;
revoke all on function public.forja_salvar(jsonb, jsonb, text[]) from public, anon, authenticated;
grant execute on function public.forja_salvar(jsonb, jsonb, text[]) to service_role;
`;

  // a "planilha de mentira" que guarda tudo no Supabase
  F.supaShim = String.raw`// Forja — banco de dados no Supabase (Edge Function) · o mesmo código da planilha, guardado no Supabase
// Supabase → Edge Functions → Deploy a new function → Via Editor → nome: forja → apague tudo, cole este código → Deploy.
// Depois, nos detalhes da função, desligue "Verify JWT" (Enforce JWT verification). Antes, rode o SQL do Forja no SQL Editor.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createHash, randomUUID } from 'node:crypto';

const MOTOR_ = 'supabase';
const FUSO_ = 'America/Sao_Paulo'; // fuso das datas que aparecem no painel
const SUPA_URL_ = Deno.env.get('SUPABASE_URL') || '';
function chaveServidor_() {
  const k = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (k) return k;
  try {
    const j = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
    return j.default || Object.values(j)[0] || '';
  } catch (e) {
    return '';
  }
}
const SB_ = createClient(SUPA_URL_, chaveServidor_(), { auth: { persistSession: false, autoRefreshToken: false } });
const PAINEL_ = 'https://supabase.com/dashboard/project/' + (SUPA_URL_.replace(/^https?:\/\//, '').split('.')[0] || '') + '/editor';

// leitura e gravação nas tabelas
const STORE_ = {
  async abas(nomes) {
    const ok = nomes.filter(function (n) { return !/["\\]/.test(n); });
    const res = await Promise.all([ok.length ? SB_.from('forja_abas').select('nome,linhas,ver').in('nome', ok) : { data: [] }].concat(nomes.filter(function (n) { return /["\\]/.test(n); }).map(function (n) { return SB_.from('forja_abas').select('nome,linhas,ver').eq('nome', n); })));
    let out = [];
    res.forEach(function (r) {
      if (r.error) throw new Error('supabase: ' + r.error.message);
      out = out.concat(r.data || []);
    });
    return out;
  },
  async cache(ks) {
    const { data, error } = await SB_.from('forja_cache').select('k,v').in('k', ks).gt('ate', new Date().toISOString());
    if (error) throw new Error('supabase: ' + error.message);
    return data || [];
  },
  async salvar(abas, cache, apagar) {
    const { error } = await SB_.rpc('forja_salvar', { abas: abas, cache: cache, apagar: apagar });
    if (error) throw new Error(error.message || 'supabase');
  },
  // confere se as tabelas e a função do SQL existem (usado no botão "Testar" do Forja)
  async ping() {
    const r1 = await SB_.from('forja_abas').select('nome').limit(1);
    if (r1.error) throw new Error('supabase: ' + r1.error.message);
    const r2 = await SB_.rpc('forja_salvar', { abas: [], cache: [], apagar: [] });
    if (r2.error) throw new Error(r2.error.message || 'forja_salvar');
  },
};

// ---------- o "Google" de mentira: planilha, cache e utilitários ----------
let MEM_ = null;
const FMT_ = new Intl.DateTimeFormat('pt-BR', { timeZone: FUSO_, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
function fmt_(d) {
  const p = {};
  FMT_.formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
  return p.day + '/' + p.month + '/' + p.year + ' ' + (p.hour === '24' ? '00' : p.hour) + ':' + p.minute + ':' + p.second;
}
function disp_(v) {
  if (v instanceof Date) return fmt_(v);
  if (v == null) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  const s = String(v).replace(/\u0000/g, '');
  return s.charAt(0) === "'" ? s.slice(1) : s;
}
function falta_(tipo, nome) {
  MEM_.faltas.push({ tipo: tipo, nome: nome });
  throw new Error('forja_falta');
}
function folhaDe_(nome) {
  const A = MEM_.abas[nome];
  const sh = {
    getName: function () { return nome; },
    appendRow: function (a) { A.linhas.push(a.map(disp_)); A.sujo = true; return sh; },
    getLastRow: function () { return A.linhas.length; },
    getLastColumn: function () { return A.linhas.reduce(function (m, r) { return Math.max(m, r.length); }, 0); },
    setFrozenRows: function () { return sh; },
    deleteRow: function (n) { A.linhas.splice(n - 1, 1); A.sujo = true; return sh; },
    getRange: function (r, c, nr, nc) {
      nr = nr || 1;
      nc = nc || 1;
      const rg = {
        getDisplayValues: function () {
          const out = [];
          for (let i = 0; i < nr; i++) {
            const row = A.linhas[r - 1 + i] || [];
            const o = [];
            for (let j = 0; j < nc; j++) o.push(row[c - 1 + j] == null ? '' : row[c - 1 + j]);
            out.push(o);
          }
          return out;
        },
        setValues: function (vals) {
          vals.forEach(function (row, i) {
            const rr = (A.linhas[r - 1 + i] = A.linhas[r - 1 + i] || []);
            row.forEach(function (v, j) { rr[c - 1 + j] = disp_(v); });
          });
          A.sujo = true;
          return rg;
        },
        setValue: function (v) {
          const rr = (A.linhas[r - 1] = A.linhas[r - 1] || []);
          rr[c - 1] = disp_(v);
          A.sujo = true;
          return rg;
        },
        setFontWeight: function () { return rg; },
      };
      rg.getValues = rg.getDisplayValues;
      return rg;
    },
  };
  return sh;
}
const SpreadsheetApp = {
  getActiveSpreadsheet: function () {
    return {
      getSheetByName: function (n) {
        n = String(n);
        if (!(n in MEM_.abas)) falta_('aba', n);
        return MEM_.abas[n] ? folhaDe_(n) : null;
      },
      insertSheet: function (n) {
        n = String(n);
        MEM_.abas[n] = { linhas: [], ver: 0, sujo: true };
        return folhaDe_(n);
      },
      getUrl: function () { return PAINEL_; },
    };
  },
};
const CacheService = {
  getScriptCache: function () {
    return {
      get: function (k) {
        k = String(k);
        if (!(k in MEM_.cache)) falta_('cache', k);
        return MEM_.cache[k] == null ? null : MEM_.cache[k];
      },
      put: function (k, v, s) {
        k = String(k);
        MEM_.cache[k] = String(v);
        MEM_.cput[k] = { k: k, v: String(v), s: Math.max(1, Math.min(Number(s) || 600, 21600)) };
        delete MEM_.capaga[k];
      },
      remove: function (k) {
        k = String(k);
        MEM_.cache[k] = null;
        MEM_.capaga[k] = 1;
        delete MEM_.cput[k];
      },
    };
  },
};
const LockService = { getScriptLock: function () { return { waitLock: function () {}, releaseLock: function () {} }; } };
const Utilities = {
  getUuid: function () { return randomUUID(); },
  computeDigest: function (alg, s) { return Array.from(createHash('sha256').update(String(s), 'utf8').digest()).map(function (b) { return b > 127 ? b - 256 : b; }); },
  DigestAlgorithm: { SHA_256: 'SHA_256' },
  Charset: { UTF_8: 'UTF_8' },
};
const ContentService = {
  createTextOutput: function (s) { return { conteudo: String(s), setMimeType: function () { return this; } }; },
  MimeType: { JSON: 'json' },
};

// roda o pedido: carrega só as abas e chaves que ele usa; grava tudo de uma vez no fim
const DICA_ = new Map();
async function carrega_(store, snap, abas, chaves) {
  abas = abas.filter(function (n) { return !(n in snap.abas); });
  chaves = chaves.filter(function (k) { return !(k in snap.cache); });
  const res = await Promise.all([abas.length ? store.abas(abas) : [], chaves.length ? store.cache(chaves) : []]);
  abas.forEach(function (n) { snap.abas[n] = null; });
  res[0].forEach(function (x) { snap.abas[x.nome] = { linhas: Array.isArray(x.linhas) ? x.linhas : [], ver: Number(x.ver) || 0 }; });
  chaves.forEach(function (k) { snap.cache[k] = null; });
  res[1].forEach(function (x) { snap.cache[x.k] = x.v; });
}
async function rodar_(fn, acao, token, store) {
  let snap = { abas: {}, cache: {} };
  const dica = DICA_.get(acao) || [];
  await carrega_(store, snap, dica, String(token || '').length >= 30 ? ['s_' + token] : []);
  for (let volta = 0; volta < 60; volta++) {
    MEM_ = { abas: {}, cache: Object.assign({}, snap.cache), cput: {}, capaga: {}, faltas: [] };
    Object.keys(snap.abas).forEach(function (n) {
      const x = snap.abas[n];
      MEM_.abas[n] = x ? { linhas: x.linhas.map(function (r) { return r.slice(); }), ver: x.ver, sujo: false } : null;
    });
    let out = null, erro = null;
    try {
      out = fn();
    } catch (e) {
      erro = e;
    }
    if (MEM_.faltas.length) {
      const f = MEM_.faltas[0];
      await carrega_(store, snap, f.tipo === 'aba' ? [f.nome] : [], f.tipo === 'cache' ? [f.nome] : []);
      continue;
    }
    if (erro) throw erro;
    const sujas = Object.keys(MEM_.abas).filter(function (n) { return MEM_.abas[n] && MEM_.abas[n].sujo; });
    const cput = Object.keys(MEM_.cput).map(function (k) { return MEM_.cput[k]; });
    const capaga = Object.keys(MEM_.capaga);
    if (sujas.length || cput.length || capaga.length) {
      try {
        await store.salvar(sujas.map(function (n) { return { nome: n, linhas: MEM_.abas[n].linhas, ver: MEM_.abas[n].ver }; }), cput, capaga);
      } catch (e) {
        if (!/forja_conflito/.test(String((e && e.message) || e))) throw e;
        // alguém gravou junto: lê de novo o que mudou e refaz
        const usadas = Object.keys(snap.abas);
        snap = { abas: {}, cache: {} };
        await new Promise(function (ok) { setTimeout(ok, 30 + Math.random() * 120); });
        await carrega_(store, snap, usadas, String(token || '').length >= 30 ? ['s_' + token] : []);
        continue;
      }
    }
    DICA_.set(acao, Object.keys(MEM_.abas));
    return out;
  }
  throw new Error('forja_muitas_voltas');
}
const CORS_ = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'content-type': 'application/json; charset=utf-8' };
async function atender_(req, store) {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS_ });
  try {
    const url = new URL(req.url);
    const parameter = Object.fromEntries(url.searchParams.entries());
    let out;
    if (req.method === 'GET' && (!parameter.action || parameter.action === 'ping')) await store.ping();
    if (req.method === 'POST') {
      const contents = await req.text();
      let p = {};
      try { p = JSON.parse(contents); } catch (e) {}
      out = await rodar_(function () { return doPost({ postData: { contents: contents }, parameter: parameter }); }, 'P' + String(p.action || ''), p.token, store);
    } else {
      out = await rodar_(function () { return doGet({ parameter: parameter }); }, 'G' + String(parameter.action || ''), '', store);
    }
    return new Response(out && out.conteudo != null ? out.conteudo : '{}', { headers: CORS_ });
  } catch (e) {
    console.error(e);
    const msg = String((e && e.message) || e);
    return new Response(JSON.stringify({ ok: false, erro: /forja_muitas_voltas/.test(msg) ? 'tente_de_novo' : /relation|does not exist|schema cache|forja_salvar/i.test(msg) ? 'sem_tabelas' : 'servidor', detalhe: msg.slice(0, 200) }), { headers: CORS_ });
  }
}
Deno.serve(function (req) { return atender_(req, STORE_); });

// ================= daqui para baixo: o mesmo código da planilha =================
`;

  // código completo da função (o SQL vai separado)
  F.supaCode = (script) => F.supaShim + script.replace(/^\/\/ Cole em Extensões → Apps Script.*\n/m, '');
})();
