// Banco de dados no Supabase: o mesmo código da planilha rodando numa função do Supabase.
// Testa o que é só do Supabase: várias pessoas ao mesmo tempo, função reiniciando, tabelas faltando, CORS.
const { makeGas } = require('./supabase-emu.cjs');
const code = require('./codigo-supabase.cjs');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
const g = makeGas(code('CHAVE123', 'dono@app.com'));
const S = 'site1';

// ---- ligação ----
const png = g.get({ action: 'ping', key: 'CHAVE123' });
ok(png.ok && png.forja === 1 && png.motor === 'supabase' && png.dono === true && png.versao === 5, 'ping: Forja, motor supabase, dono (chave certa), versão 5');
ok(/supabase\.com\/dashboard\/project\/abcdefgh/.test(png.planilha), 'ping dá o link do painel do projeto');
const png2 = g.get({ action: 'ping', key: 'errada' });
ok(png2.forja === 1 && png2.dono === false && !png2.planilha, 'chave errada: não é dono e não mostra o painel');
ok(g.get({ action: 'list', key: 'errada' }).erro === 'chave', 'lista bloqueada sem a chave');
ok(g.options() && g.raw({ kind: 'options' }).cors === '*' && g.raw({ kind: 'options' }).status === 200, 'CORS: o navegador pode perguntar antes (OPTIONS)');

// ---- contas e sessões ----
const A = g.post({ action: 'register', chave: 'CHAVE123', site: S, nome: 'Dono', email: 'dono@app.com', senha: 'senha123' });
ok(A.ok && A.papel === 'admin' && A.token.length >= 30, 'primeira conta (e-mail do admin) vira admin');
ok(g.post({ action: 'register', chave: 'CHAVE123', site: S, nome: 'Dono', email: 'dono@app.com', senha: 'senha123' }).erro === 'existe', 'e-mail repetido é recusado');
ok(g.post({ action: 'login', site: S, email: 'dono@app.com', senha: 'errada' }).erro === 'senha', 'senha errada não entra');
const L = g.post({ action: 'login', site: S, email: 'dono@app.com', senha: 'senha123' });
ok(L.ok && g.post({ action: 'me', site: S, token: L.token }).email === 'dono@app.com', 'login e "quem sou eu"');
const dump0 = g.dump();
ok(!JSON.stringify(dump0).includes('senha123') && dump0.abas['Usuários'].linhas[0].length === 8, 'a senha nunca é guardada: só o resumo protegido');
g.reboot();
ok(g.post({ action: 'me', site: S, token: L.token }).email === 'dono@app.com', 'função reiniciou (como no Supabase) e a pessoa continua logada');
g.post({ action: 'logout', site: S, token: L.token });
ok(g.post({ action: 'me', site: S, token: L.token }).erro === 'sessao', 'sair encerra a sessão');

// ---- agendamentos ----
const T = g.post({ action: 'login', site: S, email: 'dono@app.com', senha: 'senha123' }).token;
const ag = (nome, h) => g.post({ action: 'add', site: S, siteName: 'Barbearia', type: 'agendamento', data: { nome, contato: '84 99999-0000', servico: 'Corte', data: '2026-12-01', hora: h, dur: 30, cap: 1 } });
ok(ag('Ana', '10:00').ok, 'agendamento criado');
ok(ag('Bia', '10:15').erro === 'ocupado', 'horário que se cruza é recusado');
ok(ag('Caio', '10:30').ok, 'horário livre é aceito');
const bz = g.get({ action: 'busy', site: S, date: '2026-12-01' });
ok(bz.busy.length === 2 && bz.busy[0].h === '10:00', 'agenda mostra os 2 horários ocupados');
const all = g.post({ action: 'all', site: S, token: T });
ok(all.ok && all.rows.length === 2 && all.rows[0].nome === 'Caio', 'a equipe vê os pedidos (mais novo primeiro)');
ok(g.get({ action: 'list', key: 'CHAVE123' }).rows.length === 2, 'painel do Forja lista com a chave');
ok(/^\d\d\/\d\d\/\d{4} \d\d:\d\d:\d\d$/.test(all.rows[0].quando), 'data de recebimento legível (fuso do Brasil)');
// texto com cara de fórmula ou caracteres estranhos não quebra nada
ok(g.post({ action: 'add', site: S, siteName: "O'Brien \"Cia\"", type: 'contato', data: { nome: '=1+1', contato: '😀 acentuação çãõ', obs: "linha\ncom 'aspas' e \"duplas\" e \\barra" } }).ok, 'texto com aspas, emoji e fórmula é aceito');
ok(g.post({ action: 'all', site: S, token: T }).rows.some((r) => r.nome === '=1+1' && r.contato.includes('çãõ')), 'e volta igualzinho');

// ---- cadastros ----
const ts = g.post({ action: 'tsave', site: S, token: T, tabela: 'Alunos', campos: ['Nome', 'Turma'], v: { Nome: 'Lia', Turma: '5A' } });
ok(ts.ok && ts.id, 'cadastro: aluno salvo');
ok(g.post({ action: 'tlist', site: S, token: T, tabela: 'Alunos', campos: ['Nome', 'Turma'] }).rows[0].v.Turma === '5A', 'cadastro: aluno volta na lista');
ok(g.post({ action: 'tsave', site: S, token: T, tabela: 'Alunos', campos: ['Nome', 'Turma'], id: ts.id, v: { Turma: '6B' } }).ok && g.post({ action: 'tlist', site: S, token: T, tabela: 'Alunos', campos: ['Nome', 'Turma'] }).rows[0].v.Turma === '6B', 'cadastro: editar');
ok(g.post({ action: 'tdel', site: S, token: T, tabela: 'Alunos', campos: ['Nome', 'Turma'], id: ts.id }).ok && g.post({ action: 'tlist', site: S, token: T, tabela: 'Alunos', campos: ['Nome', 'Turma'] }).rows.length === 0, 'cadastro: apagar');
// ---- avisos ----
ok(g.post({ action: 'notice', site: S, token: T, titulo: 'Reunião', texto: 'Sexta às 19h', para: 'publico' }).ok && g.get({ action: 'avisos', site: S }).rows[0].titulo === 'Reunião', 'aviso público aparece para todo mundo, sem login');

// ---- muita gente ao mesmo tempo ----
const E0 = g.dump();
const regs = g.concurrent(Array.from({ length: 25 }, (_, i) => ({ action: 'register', chave: 'CHAVE123', site: 'sala', nome: 'Pessoa ' + i, email: 'p' + i + '@x.com', senha: 'senha123' })));
ok(regs.every((r) => r.ok), '25 pessoas criam conta ao mesmo tempo: todas conseguem' + (regs.every((r) => r.ok) ? '' : ' — erros: ' + regs.filter((r) => !r.ok).map((r) => r.erro).join(',')));
const us = g.dump().abas['Usuários'].linhas.filter((r) => r[1] === 'sala');
ok(us.length === 25 && new Set(us.map((r) => r[3])).size === 25, 'e as 25 contas estão lá, sem perder nem repetir nenhuma');
ok(g.dump().conflitos > E0.conflitos, 'houve cruzamento de gravações e o Forja refez sozinho (conflitos: ' + (g.dump().conflitos - E0.conflitos) + ')');
const brig = g.concurrent(Array.from({ length: 16 }, (_, i) => ({ action: 'add', site: S, siteName: 'Barbearia', type: 'agendamento', data: { nome: 'Cliente ' + i, contato: '1', servico: 'Corte', data: '2026-12-02', hora: '09:00', dur: 30, cap: 1 } })));
ok(brig.filter((r) => r.ok).length === 1 && brig.filter((r) => r.erro === 'ocupado').length === 15, '16 pessoas pedem o MESMO horário juntas: só 1 consegue, 15 recebem "ocupado"');
const cap3 = g.concurrent(Array.from({ length: 10 }, (_, i) => ({ action: 'add', site: S, siteName: 'Aula', type: 'reserva', data: { nome: 'Aluno ' + i, contato: '1', servico: 'Yoga', data: '2026-12-03', hora: '07:00', dur: 60, cap: 3 } })));
ok(cap3.filter((r) => r.ok).length === 3, 'turma com 3 vagas e 10 pedidos juntos: exatamente 3 vagas preenchidas');
const msgs = g.concurrent(Array.from({ length: 8 }, (_, i) => ({ action: 'add', site: S, siteName: 'X', type: 'contato', data: { nome: 'Msg ' + i, contato: '1' } })));
ok(msgs.every((r) => r.ok), '8 mensagens de contato ao mesmo tempo: todas gravadas' + (msgs.every((r) => r.ok) ? '' : ' — erros: ' + msgs.filter((r) => !r.ok).map((r) => r.erro).join(',')));
ok(g.get({ action: 'list', key: 'CHAVE123' }).rows.filter((r) => /^Msg /.test(r.nome)).length === 8, 'e as 8 aparecem no painel');

// ---- problemas de instalação: mensagens claras ----
g.tabelas(false);
const sem = g.get({ action: 'ping', key: 'CHAVE123' });
ok(sem.ok === false && sem.erro === 'sem_tabelas', 'tabelas não criadas: o Forja diz "sem_tabelas" (e mostra o passo do SQL)');
g.tabelas(true);
ok(g.get({ action: 'ping', key: 'CHAVE123' }).forja === 1, 'depois de rodar o SQL, funciona');

console.log(falhas ? 'TEST FAIL: ' + falhas + ' conferências falharam' : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
