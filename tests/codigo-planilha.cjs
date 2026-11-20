// gera o código da planilha a partir do sysui.js (sem navegador)
const fs = require('fs');
const src = fs.readFileSync(require('path').resolve(__dirname, '..', 'js', 'sysui.js'), 'utf8');
const i = src.indexOf('  function script(key, admin) {');
const j = src.indexOf('  const q = (url, params)', i);
const fn = new Function('return (' + src.slice(i, j).trim().replace(/^function script/, 'function') + ')')();
module.exports = (key, admin) => fn(key, admin);
if (require.main === module) { const c = module.exports('K', 'a@b.com'); new Function(c); console.log('syntax ok', c.length, 'chars'); console.log(c.match(/function nomeAba_.*\n/)[0], c.match(/\.join\('.*?'\)/g)); }
