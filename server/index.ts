import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '@hono/node-server';
import { createApp } from './app';
import { loadConfig } from './config';
import { createContext } from './context';
import { openDatabase } from './db/database';
import { LocalStorageDriver } from './storage/local';

const config = loadConfig();

// Em produção o frontend compilado fica em dist/client (ao lado de dist/server).
if (!config.clientDistDir && config.env === 'production') {
  const here = path.dirname(fileURLToPath(import.meta.url));
  config.clientDistDir = path.resolve(here, '../client');
}

const dbFile = path.join(config.dataDir, 'nexus.db');
const db = openDatabase(dbFile);
const storage = new LocalStorageDriver(config.dataDir);
const ctx = createContext({ config, db, storage, dbFile });
const app = createApp(ctx);

const server = serve({ fetch: app.fetch, port: config.port, hostname: config.host }, (info) => {
  const owner = ctx.repos.users.getOwner();
  const active = ctx.providers.active(ctx.repos.settings.get());
  console.log(`\n  NEXUS AI INFLUENCERS — servidor em http://${info.address}:${info.port}`);
  console.log(`  Dados privados: ${config.dataDir}`);
  console.log(`  Geração de imagens: ${active ? `${active.name} (${active.model})` : 'não configurada'}`);
  if (!owner) {
    console.log(
      config.ownerSetupToken
        ? '  Primeiro acesso: abra o site e informe o OWNER_SETUP_TOKEN para criar a conta do proprietário.'
        : '  Primeiro acesso: defina OWNER_SETUP_TOKEN no .env ou rode "npm run owner:reset" para criar a conta.',
    );
  }
  console.log('');
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
