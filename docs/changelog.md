# Changelog — histórico de alterações e planejamento

Registro cronológico do que foi alterado no projeto, do que foi decidido e do que foi só planejado. Entradas mais recentes no topo.

## 2026-12-01 — Planejamento de design
- **Planejado:** Fases 1 a 4 de design (`planejamento-design.md`).
- **Decidido:** 7 decisões de design (ver `decisoes.md`): público 35 a 65 anos, destaque único `#0b8f68`, preto esverdeado, tema de pagamento verde claro, login com Google além de e-mail, Apple depois, fundo creme mantido.
- **Documentado:** especificação das imagens do mascote e da ilustração de login (`especificacao-imagens.md`).
- **Corrigido:** público alterado de 40 a 60 para 35 a 65 no README e no contexto.
- **Não alterado:** nenhuma tela ou código do app.

## 2026-11-27 — Diagnóstico de design (somente leitura)
- Paleta real, avaliação das 5 regras e dos 20 sinais, estado da tela de login.
- Relatório: `fase1-diagnostico-design.md` (fora do repositório).

## 2026-11-27 — Documentação do projeto
- Criados `README.md` e a pasta `docs/` com arquitetura, fluxos, banco, Edge Functions, operação, testes, decisões, pendências e legado.
- Commit `f02c9f2`.

## 2026-11-27 — CI e legado
- Remoção das funções do Stripe do repositório (commit `808a60d`).
- Job `edge-functions-uvvipay` adicionado, não bloqueante (commit `e5309a5`).
- `.npmrc` com `legacy-peer-deps` para o CI (commit `6e2fea1`).
- `package-lock.json` no `.gitignore`.

## 2026-11-27 — Cancelamento e acesso
- Pop-up de confirmação no cancelamento, com data do fim do acesso e caixa de leitura (commit `e5309a5`).
- Migration `acesso_cancelado`: assinatura cancelada mantém acesso até o fim do período no banco (commit `e4cae6f`).

## 2026-11-26 — Revisões de produção
- Sem carência de 3 dias na criação de assinatura (commit `e73aa59`).
- Testes do webhook da UvviPay: 25 testes, `npm test` (commit `e73aa59`).
- Limpeza automática das tabelas de apoio, diária, via pg_cron.
- Lint com zero erros de tipo (commit `7bfdabe`).

## 2026-11-26 — Assinatura e webhook
- Trava contra segunda assinatura ativa na criação.
- Revogação em estorno e chargeback, com cancelamento na UvviPay.
- Webhook com marca de conclusão, timeout de 8 segundos e reenvio controlado.
- Diagnóstico de transações sem referência de fatura (log `transaction_unmapped`).

## 2026-11 — Assinatura UvviPay (base)
- Criação de assinatura com Pix Automático e Pix a cada renovação.
- Webhook com verificação HMAC e deduplicação.
- Cobranças de renovação em `renewal_charges`.
- Remoção do Stripe da lógica de pagamento.
