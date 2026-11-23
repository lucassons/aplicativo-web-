// "Supabase de mentira": roda a função do Forja (js/supa-gs.js + código da planilha) com um banco em memória.
// O banco imita as regras reais: versão por aba (conflito se duas gravações se cruzarem), cache com validade e gravação tudo-ou-nada.
const { parentPort, workerData } = require('worker_threads');
const vm = require('vm');
const crypto = require('crypto');
const { sab, port, code, opts } = workerData;
const flag = new Int32Array(sab);
const db = { abas: new Map(), cache: new Map(), conflitos: 0, gravacoes: 0, leituras: 0, semTabelas: !!(opts && opts.semTabelas) };
const tick = () => new Promise((r) => setTimeout(r, Math.random() * ((opts && opts.latencia) || 2)));
const clone = (x) => JSON.parse(JSON.stringify(x));
const store = {
  async abas(nomes) {
    await tick();
    if (db.semTabelas) throw new Error('supabase: relation "public.forja_abas" does not exist');
    db.leituras++;
    return nomes.filter((n) => db.abas.has(n)).map((n) => ({ nome: n, linhas: clone(db.abas.get(n).linhas), ver: db.abas.get(n).ver }));
  },
  async cache(ks) {
    await tick();
    if (db.semTabelas) throw new Error('supabase: relation "public.forja_cache" does not exist');
    const now = Date.now();
    return ks.filter((k) => db.cache.has(k) && db.cache.get(k).ate > now).map((k) => ({ k, v: db.cache.get(k).v }));
  },
  async ping() {
    await tick();
    if (db.semTabelas) throw new Error('supabase: Could not find the table \'public.forja_abas\' in the schema cache');
  },
  async salvar(abas, cache, apagar) {
    await tick();
    if (db.semTabelas) throw new Error('Could not find the function public.forja_salvar in the schema cache');
    // tudo ou nada
    for (const a of abas) {
      const cur = db.abas.get(a.nome);
      if (a.ver === 0 ? !!cur : !cur || cur.ver !== a.ver) {
        db.conflitos++;
        throw new Error('forja_conflito');
      }
    }
    abas.forEach((a) => db.abas.set(a.nome, { linhas: clone(a.linhas), ver: a.ver === 0 ? 1 : a.ver + 1 }));
    cache.forEach((c) => db.cache.set(c.k, { v: c.v, ate: Date.now() + Math.max(1, Math.min(c.s, 21600)) * 1000 }));
    apagar.forEach((k) => db.cache.delete(k));
    db.gravacoes++;
  },
};
const src = code.replace(/^import .*$/gm, '');
let ctx;
// "reiniciar": a função é recriada do zero (como no Supabase, que desliga e liga a função); o banco continua
function boot() {
 ctx = {
  console, URL, URLSearchParams, Request, Response, setTimeout, TextEncoder,
  createClient: () => ({}),
  createHash: (a) => crypto.createHash(a),
  randomUUID: () => crypto.randomUUID(),
  Deno: { env: { get: (k) => ({ SUPABASE_URL: 'https://abcdefgh.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'srv' }[k]) }, serve: () => {} },
};
vm.createContext(ctx);
vm.runInContext(src + '\nglobalThis.__atender = atender_;', ctx);
}
boot();
parentPort.on('message', async (m) => {
  const done = (v) => { port.postMessage({ id: m.id, v }); Atomics.store(flag, 0, 1); Atomics.notify(flag, 0); };
  try {
    if (m.kind === 'reboot') { boot(); return done(true); }
    if (m.kind === 'abas') return done(Array.from(db.abas.keys()));
    if (m.kind === 'dump') return done({ abas: Object.fromEntries(Array.from(db.abas, ([k, v]) => [k, v])), conflitos: db.conflitos, gravacoes: db.gravacoes, cache: db.cache.size });
    if (m.kind === 'tabelas') { db.semTabelas = !m.ok; return done(true); }
    const req = m.kind === 'options' ? new Request('https://abcdefgh.supabase.co/functions/v1/forja', { method: 'OPTIONS' }) : m.kind === 'post'
      ? new Request('https://abcdefgh.supabase.co/functions/v1/forja', { method: 'POST', body: JSON.stringify(m.obj) })
      : new Request('https://abcdefgh.supabase.co/functions/v1/forja?' + new URLSearchParams(m.params));
    const res = await ctx.__atender(req, store);
    done({ status: res.status, text: await res.text(), cors: res.headers.get('access-control-allow-origin') });
  } catch (e) { done({ status: 500, text: JSON.stringify({ falha: String(e && e.stack || e) }) }); }
});
