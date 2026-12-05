// Qualquer IA: reconhece a chave, descobre o modelo, escreve o site e passa para a próxima quando uma falha
const { chromium } = require('playwright');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
function fakeFromShape(shape) {
  // monta uma resposta a partir do "formato" que o Forja mandou no texto
  const walk = (v, k) => {
    if (Array.isArray(v)) return [0, 1, 2, 3].map(() => walk(v[0], k));
    if (v && typeof v === 'object') { const o = {}; for (const x in v) o[x] = walk(v[x], x); return o; }
    if (v === 0) return '1.200+'; // número como texto: o Forja tem que consertar
    if (v === false) return 'false';
    if (typeof v === 'string' && /one of LIST/.test(v)) return k === 'icon' ? 'star' : k === 'style' ? 'luxo' : 'Inter';
    if (typeof v === 'string' && v.includes(' | ')) return v.split(' | ')[0];
    if (k === 'imageQuery') return 'gym interior night';
    if (/^(bg|surface|text|muted|primary|accent|border)$/.test(k)) return { bg: '#0d0d0f', surface: '#17171b', text: '#f5f5f5', muted: '#a1a1aa', primary: '#e11d48', accent: '#f59e0b', border: '#27272a' }[k];
    return 'IA ' + k;
  };
  return walk(shape);
}
function shapeOf(text) {
  const i = text.indexOf('exactly this shape');
  const j = text.indexOf('{', i);
  let depth = 0, end = j;
  for (let x = j; x < text.length; x++) { if (text[x] === '{') depth++; else if (text[x] === '}') { depth--; if (!depth) { end = x; break; } } }
  return JSON.parse(text.slice(j, end + 1));
}
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [], hits = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET, POST, OPTIONS' };
  const sse = (chunks) => chunks.map((c) => 'data: ' + JSON.stringify(c) + '\n\n').join('') + 'data: [DONE]\n\n';
  let groqRate = true;
  await p.route(/^https?:\/\//, async (r) => {
    const q = r.request(), url = q.url();
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors, body: '' });
    const json = (status, o) => r.fulfill({ status, headers: Object.assign({ 'content-type': 'application/json' }, cors), body: JSON.stringify(o) });
    // Gemini
    if (/generativelanguage\.googleapis\.com/.test(url)) {
      const key = new URL(url).searchParams.get('key');
      if (key !== 'AIzaSyFAKEFAKEFAKEFAKEFAKEFAKEFAKE12345') return json(400, { error: { code: 400, message: 'API key not valid. Please pass a valid API key.', status: 'INVALID_ARGUMENT', details: [{ reason: 'API_KEY_INVALID' }] } });
      if (/\/models\?/.test(url)) { hits.push('gemini:list'); return json(200, { models: [{ name: 'models/gemini-9.1-flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-9.1-flash-lite', supportedGenerationMethods: ['generateContent'] }, { name: 'models/text-embedding-9', supportedGenerationMethods: ['embedContent'] }, { name: 'models/gemini-9.1-pro-preview', supportedGenerationMethods: ['generateContent'] }] }); }
      const model = url.match(/models\/([^:]+):/)[1];
      hits.push('gemini:' + model);
      const body = JSON.parse(q.postData());
      const text = body.contents[0].parts[0].text;
      if (/Responda apenas: OK/.test(text)) return json(200, { candidates: [{ content: { parts: [{ text: 'OK' }] }, finishReason: 'STOP' }] });
      const res = JSON.stringify(fakeFromShape(shapeOf(text))).replace(/"IA title"/, '"Treine sem limites (Gemini)"');
      const parts = res.match(/[\s\S]{1,500}/g).map((t) => ({ candidates: [{ content: { parts: [{ text: t }] } }] }));
      parts[parts.length - 1].candidates[0].finishReason = 'STOP';
      return r.fulfill({ status: 200, headers: Object.assign({ 'content-type': 'text/event-stream' }, cors), body: sse(parts) });
    }
    // padrão OpenAI (Groq, OpenRouter, ChatGPT)
    const m = url.match(/^https:\/\/(api\.groq\.com\/openai|openrouter\.ai\/api|api\.openai\.com)\/v1\/(models|chat\/completions)/);
    if (m) {
      const who = m[1].split(/[./]/)[m[1].startsWith('api.') ? 1 : 0];
      const auth = q.headers()['authorization'] || '';
      if (/BAD/.test(auth)) return json(401, { error: { message: 'Invalid API Key', type: 'invalid_request_error', code: 'invalid_api_key' } });
      if (m[2] === 'models') { hits.push(who + ':list'); return json(200, { data: who === 'openrouter' ? [{ id: 'openai/gpt-9' }, { id: 'meta-llama/llama-9-70b-instruct:free' }, { id: 'openai/gpt-oss-120b:free' }] : who === 'groq' ? [{ id: 'whisper-large-v9' }, { id: 'openai/gpt-oss-120b' }, { id: 'openai/gpt-oss-20b' }, { id: 'llama-guard-9' }] : [{ id: 'gpt-9-mini' }, { id: 'gpt-9' }, { id: 'text-embedding-9' }, { id: 'gpt-9-mini-tts' }] }); }
      const body = JSON.parse(q.postData());
      hits.push(who + ':' + body.model + (body.response_format ? '+json' : ''));
      if (who === 'groq' && groqRate && body.stream) return json(429, { error: { message: 'Rate limit reached for model openai/gpt-oss-120b on tokens per day (TPD). Please try again in 7m.', type: 'tokens', code: 'rate_limit_exceeded' } });
      if (who === 'openai' && body.response_format) return json(400, { error: { message: "Invalid parameter: 'response_format' of type 'json_object' is not supported with this model.", type: 'invalid_request_error', param: 'response_format' } });
      if (who === 'openrouter' && !/:free$/.test(body.model)) return json(402, { error: { message: 'Insufficient credits. Add more using https://openrouter.ai/credits', code: 402 } });
      const user = body.messages[body.messages.length - 1].content;
      if (/Responda apenas: OK/.test(user)) return json(200, { choices: [{ message: { role: 'assistant', content: 'OK' }, finish_reason: 'stop' }] });
      const res = '```json\n' + JSON.stringify(fakeFromShape(shapeOf(user))).replace(/"IA title"/, `"Treine sem limites (${who})"`) + '\n```';
      if (!body.stream) return json(200, { choices: [{ message: { role: 'assistant', content: res }, finish_reason: 'stop' }] });
      const parts = res.match(/[\s\S]{1,400}/g).map((t) => ({ choices: [{ delta: { content: t }, finish_reason: null }] }));
      parts.push({ choices: [{ delta: {}, finish_reason: 'stop' }] });
      return r.fulfill({ status: 200, headers: Object.assign({ 'content-type': 'text/event-stream' }, cors), body: sse(parts) });
    }
    return r.abort();
  });
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);

  // 1) reconhecer a chave pelo começo
  const det = await p.evaluate(() => ['AIzaSyFAKEFAKEFAKEFAKEFAKEFAKEFAKE12345', 'gsk_abcdefghijklmnopqrstuvwxyz0123', 'sk-or-v1-abcdefabcdefabcdefabcdef', 'sk-ant-api03-abcdefghijklmnopqrstuvwxyz', 'sk-proj-abcdefghijklmnopqrstuvwxyz0123456789', 'sk-0123456789abcdef0123456789abcdef', 'xai-abcdefghijklmnopqrstuvwxyz', 'csk-abcdefghijklmnopqrstuvwxyz', 'Ab12Cd34Ef56Gh78Ij90Kl12Mn34Op56', 'qualquercoisa123456'].map((k) => (F.ai.detect(k) || { id: '?' }).id + ((F.ai.detect(k) || {}).guess ? '(?)' : '')).join(' '));
  console.log('reconhece:', det);
  ok(det === 'gemini groq openrouter openai openai deepseek xai cerebras mistral(?) ?', 'reconhece a IA pelo começo da chave (Gemini, Groq, OpenRouter, ChatGPT, DeepSeek, Grok, Cerebras; sem prefixo pergunta)');

  // 2) tela de Configurações: colar chaves
  await p.evaluate(() => document.querySelector('[data-open=settings]').click());
  await p.waitForTimeout(300);
  await p.fill('#ai-paste', 'gsk_abcdefghijklmnopqrstuvwxyz0123');
  await p.waitForTimeout(150);
  console.log('colou Groq →', await p.$eval('#ai-detect', (x) => x.textContent));
  await p.fill('#ai-paste', 'AIzaSyFAKEFAKEFAKEFAKEFAKEFAKEFAKE12345');
  await p.waitForTimeout(150);
  console.log('colou Gemini →', await p.$eval('#ai-detect', (x) => x.textContent));
  await p.fill('#ai-paste', 'Ab12Cd34Ef56Gh78Ij90Kl12Mn34Op56');
  await p.waitForTimeout(150);
  console.log('chave sem prefixo →', await p.$eval('#ai-detect', (x) => x.textContent), '| escolher visível:', await p.isVisible('#ai-pick-row'));
  await p.fill('#ai-paste', '');
  await p.dispatchEvent('#ai-paste', 'input');
  console.log('cartões colocados:', await p.$$eval('#ai-list .ai-p.on summary b', (a) => a.map((x) => x.textContent).join(', ')));
  console.log('usar primeiro:', await p.$$eval('#ai-primary option', (a) => a.map((x) => x.textContent).join(' | ')));
  await p.click('#btn-test-ai');
  await p.waitForFunction(() => !document.getElementById('btn-test-ai').disabled && /✓|✕/.test(document.getElementById('test-out').textContent), null, { timeout: 15000 });
  const tst = await p.$eval('#test-out', (x) => x.innerText.replace(/\n+/g, ' / '));
  console.log('teste:', tst);
  ok(/✓ Gemini.*gemini-9\.1-flash/.test(tst) && /✓ Groq.*gpt-oss-120b/.test(tst), 'testar minhas IAs: as duas funcionam e mostram o modelo que o Forja escolheu sozinho');
  await p.screenshot({ path: OUT + 'multi-ai-settings.png' });
  await p.evaluate(() => document.getElementById('settings-save').click());
  await p.waitForTimeout(300);
  console.log('salvo:', JSON.stringify(await p.evaluate(() => JSON.parse(localStorage.getItem('forja:settings')).ai)));
  console.log('status:', await p.$eval('#ai-status', (x) => x.textContent));

  // 3) criar site com IA: Groq é a primeira (está acima do Gemini na lista)? a ordem é a da lista do Forja: Gemini, Groq…
  const gen = async (label) => {
    await p.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
    await p.waitForTimeout(200);
    await p.fill('#quick-cmd', 'Site avançado para academia Fit Power em Natal');
    await p.evaluate(() => { const c = document.getElementById('use-ai'); if (!c.checked) c.click(); });
    hits.length = 0;
    await p.evaluate(() => document.getElementById('quick-go').click());
    await p.waitForSelector('#view-studio.on', { timeout: 60000 });
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => { const s = F.editor.site, S = (t) => s.sections.find((x) => x.type === t); const st = S('stats'); return { titulo: S('hero').data.title, stats: st ? st.data.items.map((x) => x.value).join(',') : '-', usada: F.ai.last() }; });
    console.log(label, JSON.stringify(r), '| chamadas:', hits.join(' '));
    return Object.assign(r, { hits: hits.join(' ') });
  };
  let r1 = await gen('Gemini primeiro:');
  ok(/Gemini/.test(r1.usada) && r1.titulo.includes('Gemini') && r1.stats === '-', 'escreve o site com o Gemini; números inventados pela IA ("1.200+") NÃO entram: o bloco de números só existe com dado real');
  // Groq primeiro, mas ela bate o limite → o Forja passa para a próxima
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('forja:settings')); s.ai.primary = 'groq'; localStorage.setItem('forja:settings', JSON.stringify(s)); });
  r1 = await gen('Groq no limite:');
  ok(/groq/.test(r1.hits) && /Gemini/.test(r1.usada), 'Groq no limite (429): tenta outro modelo da Groq e depois passa para o Gemini');
  // só OpenRouter sem créditos → usa um modelo grátis dele
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('forja:settings')); s.ai = { keys: { openrouter: 'sk-or-v1-abcdefabcdefabcdefabcdef' }, models: { openrouter: 'openai/gpt-9' }, primary: 'auto' }; localStorage.setItem('forja:settings', JSON.stringify(s)); localStorage.removeItem('forja:aiAuto'); });
  r1 = await gen('OpenRouter sem crédito:');
  ok(/:free/.test(r1.usada), 'OpenRouter sem crédito: muda sozinho para um modelo grátis');
  // ChatGPT que não aceita "json_object" → tenta sem
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('forja:settings')); s.ai = { keys: { openai: 'sk-proj-abcdefghijklmnopqrstuvwxyz0123456789' }, models: {}, primary: 'auto' }; localStorage.setItem('forja:settings', JSON.stringify(s)); });
  r1 = await gen('ChatGPT:');
  ok(/ChatGPT/.test(r1.usada) && /\+json openai:gpt-9-mini( |$)/.test(r1.hits), 'ChatGPT recusa o modo JSON: o Forja tenta de novo sem ele');
  // chave errada → mensagem clara e o site sai com os textos prontos
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('forja:settings')); s.ai = { keys: { groq: 'gsk_BADBADBADBADBADBADBADBAD' }, models: {}, primary: 'auto' }; localStorage.setItem('forja:settings', JSON.stringify(s)); });
  await p.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
  await p.waitForTimeout(200);
  await p.fill('#quick-cmd', 'Site para barbearia Navalha em Natal');
  await p.evaluate(() => { const c = document.getElementById('use-ai'); if (!c.checked) c.click(); });
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#view-studio.on', { timeout: 60000 });
  await p.waitForTimeout(300);
  const av = await p.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | '));
  console.log('chave errada → aviso:', av);
  ok(/chave inválida/.test(av) && /textos prontos/.test(av), 'chave errada: aviso claro e o site sai com os textos prontos');
  // editar com IA (pedido livre) usando o Gemini
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('forja:settings')); s.ai = { keys: { gemini: 'AIzaSyFAKEFAKEFAKEFAKEFAKEFAKEFAKE12345' }, models: {}, primary: 'auto' }; localStorage.setItem('forja:settings', JSON.stringify(s)); });
  const ed = await p.evaluate(async () => { const w = JSON.parse(JSON.stringify(F.editor.site)); await F.ai.editSite(w, 'deixe mais luxuoso'); return { titulo: w.sections.find((x) => x.type === 'hero').data.title, secoes: w.sections.map((s) => s.type).join(','), usada: F.ai.last() }; });
  console.log('pedido livre:', JSON.stringify(ed));
  ok(/Gemini/.test(ed.usada) && ed.secoes.includes('booking') || ed.secoes.includes('hero'), 'pedido livre com IA aplicado');
  console.log(errs.length ? errs : 'no errors');
  ok(!errs.length, 'sem erros de JavaScript');
  await b.close();
  console.log(falhas ? 'TEST FAIL: ' + falhas + ' conferências falharam' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
