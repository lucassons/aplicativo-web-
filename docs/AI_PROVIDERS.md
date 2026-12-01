# Provedores de IA para geração de imagens

A geração acontece **somente no backend** (`server/services/generation.ts`). O navegador envia o pedido para `POST /api/generations`; o servidor monta o prompt com a ficha do personagem, chama o provedor com a chave guardada em variável de ambiente e salva o resultado na biblioteca privada.

> **Status:** as integrações abaixo seguem a documentação pública das APIs REST e foram testadas com respostas simuladas (`tests/providers.test.ts`). Ainda **não foram validadas com uma chave real**. Ao configurar, use **Configurações → Testar conexão** e faça uma geração de teste.

## Google Gemini / Imagen (recomendado)

1. Acesse <https://aistudio.google.com/apikey> e crie uma chave de API.
2. No `.env` do servidor:
   ```env
   GEMINI_API_KEY=sua-chave
   GEMINI_IMAGE_MODEL=gemini-2.5-flash-image
   # IMAGE_PROVIDER=gemini   (opcional: escolhido automaticamente se for a única chave)
   ```
3. Reinicie o servidor. Em **Configurações**, selecione “Google Gemini / Imagen” e clique em **Testar conexão** (consulta `GET /v1beta/models/{modelo}` — não gera imagem nem consome cota de geração).

Como funciona (`server/providers/gemini.ts`):

| Família de modelo | Endpoint | Referências | Observações |
| --- | --- | --- | --- |
| `gemini-*-image*` (ex.: `gemini-2.5-flash-image`) | `POST /v1beta/models/{modelo}:generateContent` | ✅ até 3 imagens (`inline_data`) | `generationConfig.responseModalities=["TEXT","IMAGE"]`, `imageConfig.aspectRatio`. Melhor opção para manter o mesmo rosto. |
| `imagen-*` (ex.: `imagen-4.0-generate-001`) | `POST /v1beta/models/{modelo}:predict` | ❌ | `personGeneration: "allow_adult"`. Formato 4:5 é convertido para 3:4. |

A chave vai no cabeçalho `x-goog-api-key` (nunca na URL). Bloqueios de segurança (`promptFeedback.blockReason`, `finishReason` de segurança ou filtragem RAI) viram o erro `PROVIDER_BLOCKED` com mensagem em português.

Nomes de modelos mudam com o tempo: troque em **Configurações → Modelo** (salvo no banco) ou em `GEMINI_IMAGE_MODEL`, sem alterar código.

## OpenAI Images

```env
OPENAI_API_KEY=sua-chave
OPENAI_IMAGE_MODEL=gpt-image-1
```

`server/providers/openai.ts`:

- Sem referências → `POST /v1/images/generations` (JSON).
- Com referências (modelos `gpt-image-*`) → `POST /v1/images/edits` (multipart, campo `image[]`, até 4).
- Tamanhos: 1:1 → 1024×1024; vertical (3:4, 4:5, 9:16) → 1024×1536; 16:9 → 1536×1024.
- Recusas de moderação viram `PROVIDER_BLOCKED`.

## Consistência dos personagens — o que esperar

- **Sempre**: a mesma ficha de identidade (rosto, pele, olhos, cabelo, estilo, fotografia, descrição livre e notas de identidade) é incluída em todas as gerações.
- **Com referências** (Gemini de imagem, gpt-image-1): a imagem principal e as referências marcadas como autorizadas são enviadas junto. Isso **ajuda**, mas não garante o mesmo rosto em 100% dos casos.
- **Sem referências** (Imagen, DALL·E): apenas o texto é usado; a aparência pode variar bastante entre imagens.
- Dica prática: gere algumas opções, escolha a melhor como **imagem principal** e marque 1–3 imagens boas como **referência**. As próximas gerações tendem a ficar mais coerentes.

## Erros e códigos

| Código | HTTP | Significado |
| --- | --- | --- |
| `PROVIDER_NOT_CONFIGURED` | 503 | Nenhum provedor selecionado ou chave ausente. Nada é gerado nem simulado. |
| `PROVIDER_AUTH` | 502 | Chave inválida/sem permissão. |
| `PROVIDER_RATE_LIMIT` | 429 | Cota ou limite atingido. |
| `PROVIDER_BLOCKED` | 422 | Recusado pela política de segurança do provedor. |
| `PROVIDER_TIMEOUT` | 504 | Excedeu `GENERATION_TIMEOUT_MS`. |
| `PROVIDER_BAD_REQUEST` / `PROVIDER_BAD_RESPONSE` / `PROVIDER_UNAVAILABLE` | 502 | Modelo inexistente, resposta sem imagem ou serviço fora do ar. |
| `UNSAFE_CONTENT` | 422 | Texto bloqueado pelo filtro 18+ da própria plataforma, antes de chamar o provedor. |

Todas as tentativas ficam registradas em `generations` (visível no perfil do personagem).

## Custos

Cada geração é cobrada pelo provedor na sua conta (consulte a página de preços do Google AI / OpenAI). O botão “Testar conexão” apenas consulta o modelo.

## Adicionar outro provedor

1. Crie `server/providers/<nome>.ts` implementando `ImageProvider` (`generate` e `testConnection`), usando `safeFetch`, `httpError` e `ProviderError` de `types.ts`.
2. Leia a chave de uma variável de ambiente em `server/config.ts`.
3. Registre em `server/providers/index.ts` (`get` e `status`).
4. Adicione o id em `IMAGE_PROVIDERS` / `IMAGE_PROVIDER_LABELS` (`shared/options.ts`).
5. Escreva testes com `fetch` simulado em `tests/providers.test.ts`.
