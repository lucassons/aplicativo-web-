// gera o código da função do Supabase (a mesma lógica da planilha + a camada do Supabase), sem navegador
const fs = require('fs');
const path = require('path');
const gasSrc = require('./codigo-planilha.cjs');
const F = {};
new Function('window', fs.readFileSync(path.resolve(__dirname, '..', 'js', 'supa-gs.js'), 'utf8'))({ F });
module.exports = (key, admin) => F.supaCode(gasSrc(key, admin));
module.exports.sql = F.supaSql;
if (require.main === module) { const c = module.exports('K', 'a@b.com'); console.log('código:', c.length, 'caracteres; SQL:', F.supaSql.length); }
