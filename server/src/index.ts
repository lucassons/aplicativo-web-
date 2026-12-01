import { serve } from '@hono/node-server';
import { createApp } from './app';
import { createDeps } from './bootstrap';
import { loadConfig, loadDotEnv } from './config';

loadDotEnv();
const config = loadConfig();
const deps = createDeps(config);
const app = createApp(deps);

const owner = deps.repos.auth.getOwner();
const provider = deps.providers.active();

const server = serve({ fetch: app.fetch, port: config.port, hostname: config.host }, (info) => {
  console.log(`\n  NEXUS AI INFLUENCERS · API em http://${info.address}:${info.port}`);
  console.log(`  Ambiente: ${config.env} · Dados: ${config.dataDir}`);
  console.log(`  Provedor de imagens: ${provider ? `${provider.name} (${deps.providers.modelFor(provider)})` : 'não configurado'}`);
  if (!owner) {
    console.log(
      config.setupToken
        ? '  Proprietário ainda não configurado: abra a interface e use o SETUP_TOKEN.'
        : '  Proprietário ainda não configurado: execute "npm run owner:setup".',
    );
  }
  if (config.env === 'production' && !config.cookieSecure) {
    console.warn('  ATENÇÃO: COOKIE_SECURE=false em produção. Use HTTPS e COOKIE_SECURE=auto/true.');
  }
  console.log('');
});

function shutdown() {
  server.close(() => {
    deps.db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
