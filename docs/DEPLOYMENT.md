# Publicação (deploy)

O NEXUS é um único processo Node.js que serve a API e o site. Ele precisa de:

1. **Node.js ≥ 22.13** (ou Docker);
2. **Disco persistente** para `DATA_DIR` (banco SQLite + imagens);
3. **HTTPS** na frente (obrigatório para uso real — o cookie de sessão fica `Secure`).

> **Não use GitHub Pages / hospedagem estática**: não executa o backend nem protege chaves.
> **Cloud Run / Vercel / Netlify Functions** têm disco temporário: os dados se perderiam a cada reinício. Só use depois de migrar banco e imagens para serviços gerenciados (ver “Evoluções”).

## Opção A — Servidor próprio / VPS com Node

```bash
git clone <seu-repositório> nexus && cd nexus
npm ci
cp .env.example .env     # NODE_ENV=production, HOST=127.0.0.1, DATA_DIR=/var/lib/nexus, OWNER_SETUP_TOKEN, chaves de IA
npm run build
npm start                # ou use systemd/pm2 para manter rodando
```

HTTPS com **Caddy** (certificado automático), arquivo `/etc/caddy/Caddyfile`:

```
seu-dominio.com {
  reverse_proxy 127.0.0.1:8787
}
```

No `.env`, use `TRUST_PROXY=true` (o Caddy envia `X-Forwarded-*`).

Exemplo de serviço systemd (`/etc/systemd/system/nexus.service`):

```ini
[Unit]
Description=NEXUS AI Influencers
After=network.target

[Service]
WorkingDirectory=/opt/nexus
ExecStart=/usr/bin/node --disable-warning=ExperimentalWarning --env-file=/opt/nexus/.env dist/server/index.js
Restart=always
User=nexus

[Install]
WantedBy=multi-user.target
```

### Google Cloud (alinhado ao ecossistema Google)

Uma VM **Compute Engine e2-micro** com disco persistente funciona bem para uso pessoal (verifique se a região escolhida se enquadra no nível gratuito vigente). Instale Node 22 ou Docker, siga a Opção A ou B e aponte seu domínio para o IP da VM.

## Opção B — Docker

> O `Dockerfile` foi escrito mas **ainda não foi testado** (o ambiente de desenvolvimento não tinha o daemon Docker). Teste antes de usar em produção.

```bash
docker build -t nexus-ai-influencers .
docker run -d --name nexus --restart unless-stopped \
  -p 127.0.0.1:8787:8787 \
  -v nexus-data:/data \
  --env-file .env \
  -e NODE_ENV=production -e HOST=0.0.0.0 -e DATA_DIR=/data \
  nexus-ai-influencers
```

Coloque o Caddy/Nginx na frente (HTTPS) e use `TRUST_PROXY=true`.

## Opção C — Plataformas com volume persistente

Railway, Fly.io e Render (planos com disco) funcionam com o `Dockerfile`:

- monte um volume em `/data` e defina `DATA_DIR=/data`;
- defina as variáveis do `.env.example` no painel da plataforma (nunca no repositório);
- `TRUST_PROXY=true` (a plataforma faz o TLS);
- verificação de saúde: `GET /api/health`.

## Primeiro acesso em produção

1. Defina `OWNER_SETUP_TOKEN` e publique.
2. Abra o site via HTTPS, informe o token e crie usuário/senha.
3. Remova `OWNER_SETUP_TOKEN` das variáveis e reinicie (opcional, recomendado).

## Backup e restauração

- **Backup**: copie `DATA_DIR` inteiro. Com o servidor rodando, use o SQLite para gerar uma cópia consistente:
  ```bash
  sqlite3 /var/lib/nexus/nexus.db "VACUUM INTO '/backups/nexus-$(date +%F).db'"
  rsync -a /var/lib/nexus/media/ /backups/media/
  ```
- **Restauração**: pare o servidor, restaure `nexus.db` e `media/` no `DATA_DIR`, inicie.
- Guarde os backups em local privado (ex.: bucket com acesso restrito).

## Atualizações

```bash
git pull
npm ci
npm run check        # typecheck + testes + build
# reinicie o serviço
```

As migrações do banco rodam automaticamente ao iniciar.

## Evoluções para nuvem gerenciada

Para rodar em ambientes sem disco persistente (ex.: Cloud Run):

- implemente um `StorageDriver` para Google Cloud Storage (bucket privado);
- migre os repositórios para Postgres (Cloud SQL / Supabase) ou Firestore;
- mantenha as chaves em um gerenciador de segredos (ex.: Secret Manager).
