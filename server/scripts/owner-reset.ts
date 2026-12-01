/**
 * Cria a conta do proprietário ou redefine usuário/senha pela linha de comando.
 * Uso:  npm run owner:reset
 * Todas as sessões ativas são encerradas após a troca.
 */
import path from 'node:path';
import readline from 'node:readline';
import { USERNAME_REGEX } from '../../shared/schemas';
import { loadConfig } from '../config';
import { openDatabase } from '../db/database';
import { hashPassword } from '../lib/passwords';
import { SessionsRepository } from '../repositories/sessions';
import { UsersRepository } from '../repositories/users';

function ask(question: string, hidden = false): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  return new Promise((resolve) => {
    if (hidden) {
      const rlAny = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
      rlAny._writeToOutput = (s: string) => {
        if (s.includes(question)) rlAny.output.write(s);
        else rlAny.output.write('*');
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

async function main() {
  const config = loadConfig();
  const db = openDatabase(path.join(config.dataDir, 'nexus.db'));
  const users = new UsersRepository(db);
  const sessions = new SessionsRepository(db);
  const owner = users.getOwner();

  console.log(owner ? `Redefinindo a conta do proprietário (atual: ${owner.username}).` : 'Criando a conta do proprietário.');
  const username = (await ask(`Usuário${owner ? ` [${owner.username}]` : ''}: `)).toLowerCase() || owner?.username || '';
  if (!USERNAME_REGEX.test(username)) throw new Error('Usuário inválido: use 3 a 32 caracteres (a-z, 0-9, ponto, hífen, sublinhado).');
  const password = await ask('Nova senha (mín. 10 caracteres): ', true);
  if (password.length < 10) throw new Error('A senha deve ter pelo menos 10 caracteres.');
  const confirm = await ask('Confirme a senha: ', true);
  if (password !== confirm) throw new Error('As senhas não conferem.');

  const hash = await hashPassword(password);
  if (owner) {
    users.updateCredentials(owner.id, username, hash);
    sessions.deleteAllForUser(owner.id);
  } else {
    users.createOwner(username, hash);
  }
  db.close();
  console.log('Pronto! Conta do proprietário salva. Faça login no site.');
}

main().catch((err) => {
  console.error(`Erro: ${(err as Error).message}`);
  process.exit(1);
});
