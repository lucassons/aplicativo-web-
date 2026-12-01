# Segurança e privacidade

A plataforma é **privada e de uso exclusivo do proprietário**. Este documento descreve as proteções implementadas e as responsabilidades de quem hospeda.

## Autenticação

- **Conta única** (`users.role = 'owner'`). Não há cadastro público.
- **Primeiro acesso**: pela web somente com `OWNER_SETUP_TOKEN` (≥ 16 caracteres, comparação em tempo constante) ou pelo terminal com `npm run owner:reset`. Sem token definido, a criação pela web fica desativada.
- **Senhas**: hash `scrypt` (N=2^15, r=8, p=1, sal aleatório de 16 bytes), mínimo de 10 caracteres. Nenhuma senha fica no código.
- **Sessões**: token aleatório de 256 bits no cookie `nexus_session` com `HttpOnly`, `SameSite=Strict`, `Path=/` e `Secure` quando acessado por HTTPS (`COOKIE_SECURE=auto`). No banco fica apenas o SHA‑256 do token. Validade de 30 dias, renovada com o uso. Logout invalida no servidor.
- **Força bruta**: após 5 falhas em 15 minutos por IP, novas tentativas são bloqueadas por 15 minutos. Usuário inexistente custa o mesmo tempo que senha errada.
- **Troca de senha** encerra todas as outras sessões; há botão para encerrar outras sessões manualmente.

## Autorização

- Tudo sob `/api` exige sessão, exceto `health`, `auth/status`, `auth/setup`, `auth/login` e `auth/logout`. Não existem endpoints administrativos abertos.
- O frontend não renderiza nem requisita nada privado antes de confirmar a sessão (`App.tsx`).

## Proteções HTTP

- **CSRF**: métodos que alteram dados exigem `X-Nexus-Request: 1` (formulários de outros sites não conseguem enviá-lo sem CORS, que não é habilitado) e, se houver `Origin`, ele precisa ser o mesmo host. Somado ao `SameSite=Strict`.
- **CSP**: `default-src 'self'`, sem scripts inline, `frame-ancestors 'none'`, `object-src 'none'`.
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Cross-Origin-Opener/Resource-Policy: same-origin`, `Permissions-Policy` restritiva, HSTS em HTTPS.
- `X-Robots-Tag: noindex` + `robots.txt` bloqueando indexação.
- Respostas da API com `Cache-Control: no-store`; imagens com `private`.
- Limite de corpo: 1 MB para JSON, `MAX_UPLOAD_MB` para uploads.

## Dados e arquivos

- Imagens em `DATA_DIR/media` (permissão `600`), fora de qualquer pasta pública, entregues apenas por `GET /api/media/:id/file` com sessão.
- Uploads verificados pelo **conteúdo** (magic bytes) — só PNG, JPEG e WEBP; nome do arquivo e tipo declarado são ignorados. Chaves de armazenamento geradas no servidor, com proteção contra path traversal.
- Validação de todas as entradas com zod (tamanhos, formatos, enums). Links de afiliado aceitam apenas `http(s)` e abrem com `rel="noopener noreferrer nofollow"`.
- Consultas SQL sempre parametrizadas.

## Chaves de API

- Somente em variáveis de ambiente do servidor (`.env`, que está no `.gitignore`).
- O frontend nunca recebe a chave: a interface mostra apenas se está definida e os 4 últimos caracteres.
- Chamadas aos provedores saem apenas do backend, com a chave em cabeçalho (nunca na URL).

## Conteúdo responsável

- Apenas personagens **fictícios e adultos**: idade ≥ 18 validada no frontend, no backend e no banco; o prompt reforça “fictional adult, never depict a minor” e “do not resemble any real person”.
- `shared/safety.ts` bloqueia termos que remetem a menores de idade em todos os textos do personagem e da cena.
- Imagens de referência exigem confirmação explícita de autorização (registrada em `reference_authorized_at`).
- Os filtros de segurança dos provedores continuam ativos.
- Ao publicar em redes sociais, sinalize publicidade (#publi) e conteúdo gerado por IA conforme as regras de cada plataforma.

## Responsabilidades de quem hospeda

- Publicar **sempre com HTTPS** (Caddy, Nginx + Let's Encrypt, ou plataforma com TLS).
- Usar `TRUST_PROXY=true` apenas atrás do seu próprio proxy reverso.
- Proteger e fazer backup do `DATA_DIR`.
- Manter Node.js e dependências atualizados (`npm audit`).
- Não reutilizar a senha do proprietário em outros serviços.

## Próximas melhorias sugeridas

2FA (TOTP), limitador de tentativas persistente, log de auditoria de acessos, criptografia do `DATA_DIR` em repouso (disco criptografado do provedor), rotação automática de sessões.
