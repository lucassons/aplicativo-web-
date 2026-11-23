// Monta dist/forja.html: o app inteiro em UM arquivo (CSS, JS e SDK embutidos).
// Uso: node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(root, p), 'utf8');
// evita que "</script" ou "<!--" dentro do JS fechem a tag <script> antes da hora
const safeJs = (s) => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');

let html = read('index.html');
html = html.replace('<link rel="stylesheet" href="assets/app.css">', () => `<style>\n${read('assets/app.css')}\n</style>`);
// confere cada arquivo antes de juntar: um erro de digitação para o build (em vez de quebrar o Forja)
const bad = [];
html.replace(/<script src="(js\/[\w.-]+\.js)"><\/script>/g, (m, src) => {
  try {
    new Function(read(src));
  } catch (e) {
    bad.push(src + ': ' + e.message);
  }
  return m;
});
if (bad.length) {
  console.error('ERRO DE DIGITAÇÃO — o Forja não foi montado:\n' + bad.join('\n'));
  process.exit(1);
}
html = html.replace(/<script src="((?:js|vendor)\/[\w.-]+\.js)"><\/script>/g, (m, src) => `<script>\n/* ${src} */\n${safeJs(read(src))}\n</script>`);
// versão de arquivo único: sem manifesto/ícones externos, SDK embutido (carregado só quando a IA é usada)
html = html
  .replace(/<link rel="manifest"[^>]*>\n?/, '')
  .replace(/<link rel="apple-touch-icon"[^>]*>\n?/, '')
  .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<script>window.FORJA_SINGLE=true</script>');
// ícones do app (usados para instalar o Forja com ícone pelo GitHub Pages)
const icon = (p) => 'data:image/png;base64,' + readFileSync(path.join(root, p)).toString('base64');
html = html.replace('</head>', () => `<script>window.FORJA_ICONS={i192:'${icon('assets/icon-192.png')}',i512:'${icon('assets/icon-512.png')}'}</script>\n</head>`);
// versão para publicar como Artifact do claude.ai (o artifact já coloca <html>, <head> e <body>):
// node tools/build.mjs --artifact <arquivo-de-saida>
const ai = process.argv.indexOf('--artifact');
if (ai > 0) {
  const out = process.argv[ai + 1];
  const head = html.slice(html.indexOf('<head>') + 6, html.indexOf('</head>'));
  const body = html.slice(html.indexOf('<body>') + 6, html.lastIndexOf('</body>'));
  const page =
    '<title>Forja</title>\n<script>window.FORJA_SINGLE=true;window.FORJA_ARTIFACT=true</script>\n' +
    head
      .replace(/<meta charset="utf-8">\n?/, '')
      .replace(/<script>window\.FORJA_SINGLE=true<\/script>\n?/, '')
      .replace(/<meta name="viewport"[^>]*>\n?/, '')
      .replace(/<title>[^<]*<\/title>\n?/, '') +
    body;
  writeFileSync(out, page);
  console.log(out, (Buffer.byteLength(page) / 1024).toFixed(0) + ' KB');
}

const sdk = safeJs(read('vendor/anthropic-sdk.min.js'));
const end = html.lastIndexOf('</body>');
html = html.slice(0, end) + `<script type="text/plain" id="forja-sdk">${sdk}</script>\n` + html.slice(end);

mkdirSync(path.join(root, 'dist'), { recursive: true });
writeFileSync(path.join(root, 'dist', 'forja.html'), html);
console.log('dist/forja.html', (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB');
