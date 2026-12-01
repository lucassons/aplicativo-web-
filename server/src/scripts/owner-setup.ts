/**
 * Cria ou redefine o proprietário da plataforma pelo terminal do servidor.
 *
 *   npm run owner:setup
 *   npm run owner:setup -- --username admin --password-stdin < senha.txt
 *   npm run owner:setup -- --reset          (redefine usuário/senha e encerra sessões)
 */
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { passwordSchema, usernameSchema } from '@nexus/shared';
import { hashPassword } from '../auth/password';
import { loadConfig, loadDotEnv } from '../config';
import { openDatabase } from '../db/database';
import { createAuthRepo } from '../repositories/auth';

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

function ask(question: string, hidden = false): Promise<string> {
  return new Promise((resolve) => {
    // Saída "silenciável": ao digitar a senha nada é ecoado no terminal.
    let muted = false;
    const output = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) process.stdout.write(chunk, encoding as BufferEncoding);
        callback();
      },
    });
    const rl = createInterface({ input: process.stdin, output, terminal: true });
    process.stdout.write(question);
    muted = hidden;
    rl.question('', (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer);
    });
  });
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8').replace(/\r?\n$/, '');
}

async function main() {
  loadDotEnv();
  const config = loadConfig();
  const db = openDatabase(config.dbFile);
  const repo = createAuthRepo(db);
  const existing = repo.getOwner();

  if (existing && !flag('reset')) {
    console.log(`Já existe um proprietário ("${existing.username}"). Use --reset para redefinir usuário e senha.`);
    process.exit(1);
  }

  const usernameRaw = arg('username') ?? (await ask('Usuário do proprietário: '));
  const username = usernameSchema.safeParse(usernameRaw);
  if (!username.success) {
    console.error(username.error.issues[0]?.message);
    process.exit(1);
  }

  let password: string;
  if (flag('password-stdin')) {
    password = await readStdin();
  } else {
    password = await ask('Senha (mínimo 10 caracteres): ', true);
    const confirm = await ask('Confirme a senha: ', true);
    if (password !== confirm) {
      console.error('As senhas não conferem.');
      process.exit(1);
    }
  }
  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) {
    console.error(parsed.error.issues[0]?.message);
    process.exit(1);
  }

  repo.upsertOwner(username.data, await hashPassword(parsed.data));
  const revoked = repo.deleteOtherSessions(null);
  db.close();
  console.log(`Proprietário "${username.data}" configurado com sucesso.${revoked ? ` ${revoked} sessão(ões) encerrada(s).` : ''}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
