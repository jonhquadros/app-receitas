# Testes, lint, build e CI

## Comandos locais
| Comando | O que faz | Resultado esperado |
|---|---|---|
| `npm install` (com `.npmrc`) | Instala dependências. | Sem erro. |
| `npm run lint` | `tsc --noEmit`: checagem de tipos do front. | Zero erros. |
| `npm run build` | Build de produção com Vite. | Gera `dist/`. |
| `npm test` | Testes do webhook da UvviPay. | 25 testes passando. |
| `npm run dev` | Servidor de desenvolvimento, porta 3000. | — |

No Windows, prefira `npm.cmd` no PowerShell.

## Testes automatizados
Arquivo: `supabase/functions/_shared/webhook.test.ts`. Usa `node:test`, executado com `tsx`.

O que cobre:
- **Assinatura HMAC:** aceita válida; rejeita corpo alterado, segredo errado, timestamp fora da janela (passado ou futuro), cabeçalhos ausentes, timestamp inválido e segredo vazio. Verifica o limite exato da tolerância.
- **`externalReference`:** lê `charge-<fatura>-<tentativa>`, normaliza UUID em maiúsculas, rejeita formatos inválidos.
- **Classificação de eventos:** renovação, revogação e assinatura.
- **Mapeamento de status:** ativação, renovação, atraso, cancelamento e conclusão. Criação e trial não alteram status.
- **Fluxos com `fetch` e banco simulados:**
  - transação sem referência não toca no banco;
  - `waiting_payment` sem código Pix pede reenvio;
  - `paid` grava só o status e **não apaga** o código Pix;
  - falha na consulta da fatura pede reenvio;
  - revogação sem referência não altera nada;
  - revogação corta o acesso e cancela na UvviPay;
  - cancelamento com 5xx pede reenvio;
  - cancelamento com 4xx não repete;
  - revogação cancela mesmo sem linha no banco.

Limites: não cobre o front, nem as funções de criação e cancelamento, nem o banco real.

## CI (GitHub Actions)
Arquivo: `.github/workflows/security-build.yml`. Roda em pull requests para `main`.

| Job | Passos | Obrigatório |
|---|---|---|
| `frontend` | `npm install` → `npm run lint` → `npm run build` | **Sim.** |
| `edge-functions-uvvipay` | `deno check` em `create-uvvipay-subscription`, `uvvipay-webhook` e `cancel-uvvipay-subscription` | Não (`continue-on-error`). Passou no commit `e5309a5`. |

Observações:
- O workflow não roda `npm test`. Os testes do webhook são locais por enquanto. Adicionar ao CI é uma melhoria pendente.
- O workflow dispara só para `pull_request` e `push` em `main`. A branch `pagamento-uvvipay` não dispara CI por push.
- O `.npmrc` com `legacy-peer-deps=true` é necessário para o `npm install` no CI, pelo conflito entre `vite` 8 e `esbuild` (ver [operacao.md](operacao.md)).
- Os logs do GitHub Actions não estão acessíveis pelas ferramentas do assistente. O resultado do CI é conferido na aba **Checks** do PR.

## Como verificar a saúde do projeto antes de um merge
1. `npm run lint` → zero erros.
2. `npm run build` → termina sem erro.
3. `npm test` → 25 passando.
4. PR: job `frontend` verde e `edge-functions-uvvipay` verde (ou com motivo conhecido).
5. Preview da Vercel em READY.

## Lacunas conhecidas
- Nenhum teste de front (componentes, fluxos de tela, cálculo de acesso).
- Nenhum teste de integração com o Supabase em CI.
- Scripts em `scripts/` (auditorias e testes contra o banco real) não rodam no CI e dependem de credenciais. Ver [limpeza-e-legado.md](limpeza-e-legado.md).
