// Compila o backend (server/ + shared/) em um único arquivo ESM: dist/server/index.js
import { build } from 'esbuild';

await build({
  entryPoints: ['server/index.ts'],
  outfile: 'dist/server/index.js',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  sourcemap: true,
  logLevel: 'info',
  banner: { js: '// NEXUS AI INFLUENCERS — servidor compilado. Não edite: gere com "npm run build".' },
});
