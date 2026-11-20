// Emulador simples do Google Apps Script (planilha + cache + utilitários) para testar o código do Forja.
const vm = require('vm');
const crypto = require('crypto');

function display(v) {
  if (Object.prototype.toString.call(v) === '[object Date]') { const p = (n) => String(n).padStart(2, '0'); return p(v.getDate()) + '/' + p(v.getMonth() + 1) + '/' + v.getFullYear() + ' ' + p(v.getHours()) + ':' + p(v.getMinutes()); }
  if (v == null) return '';
  const s = String(v);
  return s.charAt(0) === "'" ? s.slice(1) : s;
}
function makeSheet(name) {
  const sh = {
    name, rows: [],
    appendRow(a) { sh.rows.push(a.map(display)); return sh; },
    getLastRow() { return sh.rows.length; },
    getLastColumn() { return sh.rows.reduce((m, r) => Math.max(m, r.length), 0); },
    setFrozenRows() { return sh; },
    deleteRow(n) { sh.rows.splice(n - 1, 1); return sh; },
    getRange(r, c, nr = 1, nc = 1) {
      return {
        getDisplayValues() {
          const out = [];
          for (let i = 0; i < nr; i++) { const row = sh.rows[r - 1 + i] || []; const o = []; for (let j = 0; j < nc; j++) o.push(row[c - 1 + j] == null ? '' : row[c - 1 + j]); out.push(o); }
          return out;
        },
        setValues(vals) { vals.forEach((row, i) => { const rr = (sh.rows[r - 1 + i] = sh.rows[r - 1 + i] || []); row.forEach((v, j) => (rr[c - 1 + j] = display(v))); }); return this; },
        setValue(v) { const rr = (sh.rows[r - 1] = sh.rows[r - 1] || []); rr[c - 1] = display(v); return this; },
        setFontWeight() { return this; },
      };
    },
  };
  return sh;
}
function makeGas(code) {
  const sheets = {};
  const cache = new Map();
  const mails = [];
  const ctx = {
    console,
    MailApp: { sendEmail: (to, subject, body) => mails.push({ to, subject, body }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => sheets[n] || null, insertSheet: (n) => (sheets[n] = makeSheet(n)), getUrl: () => 'https://docs.google.com/spreadsheets/d/TESTE' }) },
    // cache com validade (como o do Google: some depois de N segundos)
    CacheService: { getScriptCache: () => ({ get: (k) => { const x = cache.get(k); if (!x) return null; if (Date.now() > x.exp) { cache.delete(k); return null; } return x.v; }, put: (k, v, ttl) => cache.set(k, { v: String(v), exp: Date.now() + (ttl || 600) * 1000 }), remove: (k) => cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      computeDigest: (alg, s) => Array.from(crypto.createHash('sha256').update(String(s), 'utf8').digest()).map((b) => (b > 127 ? b - 256 : b)),
      DigestAlgorithm: { SHA_256: 'SHA_256' }, Charset: { UTF_8: 'UTF_8' },
    },
    ContentService: { createTextOutput: (s) => ({ content: s, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
  };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return {
    sheets, cache, mails,
    post: (obj) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(obj) } }).content),
    get: (params) => JSON.parse(ctx.doGet({ parameter: params }).content),
  };
}
module.exports = { makeGas };
