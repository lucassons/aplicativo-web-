// Mesma interface do emulador da planilha (post/get/sheets), mas rodando a função do Supabase.
// É síncrono (thread + Atomics) para os mesmos testes da planilha rodarem sem mudar.
const { Worker, MessageChannel, receiveMessageOnPort } = require('worker_threads');
const path = require('path');
function makeGas(code, opts) {
  const sab = new SharedArrayBuffer(4);
  const flag = new Int32Array(sab);
  const { port1, port2 } = new MessageChannel();
  const w = new Worker(path.join(__dirname, 'supabase-worker.cjs'), { workerData: { sab, port: port2, code, opts }, transferList: [port2] });
  w.unref();
  process.on('exit', () => w.terminate());
  let seq = 0;
  const rpc = (msg) => {
    Atomics.store(flag, 0, 0);
    w.postMessage(Object.assign({ id: ++seq }, msg));
    if (Atomics.wait(flag, 0, 0, 60000) === 'timed-out') throw new Error('o Supabase de mentira não respondeu');
    return receiveMessageOnPort(port1).message.v;
  };
  // vários pedidos ao mesmo tempo (como milhares de pessoas usando juntas)
  const concurrent = (list) => {
    const ids = list.map((m) => { const id = ++seq; return id; });
    list.forEach((m, i) => w.postMessage(Object.assign({ id: ids[i] }, m)));
    const got = {};
    let n = 0;
    const t0 = Date.now();
    while (n < list.length) {
      Atomics.store(flag, 0, 0);
      let r;
      while ((r = receiveMessageOnPort(port1))) { got[r.message.id] = r.message.v; n++; }
      if (n >= list.length) break;
      if (Date.now() - t0 > 120000) throw new Error('tempo esgotado esperando pedidos simultâneos');
      Atomics.wait(flag, 0, 0, 5000);
    }
    return ids.map((id) => { const r = got[id]; return JSON.parse(r.text); });
  };
  const run = (msg) => { const r = rpc(msg); if (r.cors !== '*') throw new Error('faltou CORS na resposta'); return JSON.parse(r.text); };
  return {
    get sheets() { return Object.fromEntries(rpc({ kind: 'abas' }).map((n) => [n, 1])); },
    dump: () => rpc({ kind: 'dump' }),
    tabelas: (ok) => rpc({ kind: 'tabelas', ok }),
    mails: [],
    post: (obj) => run({ kind: 'post', obj }),
    get: (params) => run({ kind: 'get', params }),
    concurrent: (objs) => concurrent(objs.map((obj) => ({ kind: 'post', obj }))),
    reboot: () => rpc({ kind: 'reboot' }),
    options: () => rpc({ kind: 'options' }),
    raw: (msg) => rpc(msg),
  };
}
module.exports = { makeGas };
