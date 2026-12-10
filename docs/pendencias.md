# Pendências para produção

Estado em 27/11/2026, commit `e5309a5`. Marcar [x] só depois de testar, não só depois de publicar.

## Bloqueantes de teste
- [ ] **Pix da fatura de ponta a ponta.** (roteiro: roteiro-testes-pagamento.md, Teste 1) Criar assinatura nova, pagar o código exato do modal, confirmar `subscription.activated`, linha `active` em `subscriptions` e linha em `renewal_charges`. *Pendente — cliente vai realizar.*
- [ ] **Criação sem `grace_period_days`.** Criar assinatura nova e confirmar status 201. Se a UvviPay recusar, colocar `grace_period_days: 0`. *Pendente — cliente vai realizar.*
- [ ] **Cancelamento pelo app na tela.** (roteiro: roteiro-testes-pagamento.md, Teste 2) Confirmar pop-up, data exibida e acesso até o fim do período. *Pendente — cliente vai realizar.*
- [ ] **Estorno e chargeback reais.** (roteiro: roteiro-testes-pagamento.md, Teste 3) Confirmar `revocation_applied`, corte de acesso e cancelamento na UvviPay. *Pendente — cliente vai realizar.*
- [ ] **Planos na UvviPay conferidos.** Mensal R$ 9,90 e anual R$ 89,00. O mensal pode ainda estar em R$ 0,20 de teste. *Pendente — cliente.*

## Código e PR
- [ ] Destravar o job `edge-functions-uvvipay` (tornar obrigatório) depois de confirmar verde no PR.
- [ ] Adicionar `npm test` ao CI.
- [ ] Trocar o texto de preços escrito à mão em `PaywallView.tsx` por `PLANS` de `types/subscription.ts`.
- [ ] Alinhar `supabase/config.toml` com as funções reais (ver [limpeza-e-legado.md](limpeza-e-legado.md)).
- [ ] Revisar os 25 `console.*` do front antes de produção.

## Produto (decisões em aberto)
- [ ] **Prévia de receitas para quem não assina**: mostrar ou não, e quantas. A prévia já existe no banco (`is_preview`), mas a tela não a carrega.
- [ ] **Texto do pop-up de cancelamento.** Confirmar que o texto com a data do fim do acesso está correto.

## Legal e fiscal (revisão externa)
- [ ] Preencher os campos de `public/termos.html` e `public/privacidade.html` (razão social, CNPJ, prazo de guarda, reembolso, foro) e remover o aviso de rascunho.
- [ ] Revisão jurídica dos dois textos.
- [ ] Termos de uso publicados.
- [ ] Política de privacidade publicada (coleta de CPF, endereço, telefone e e-mail: LGPD).
- [ ] Exclusão de dados: hoje é manual pelo WhatsApp. Decidir se o app ganha a função de excluir a conta.
- [ ] Direito de arrependimento de 7 dias (CDC, art. 49) explicado e operável.
- [ ] Nota fiscal do serviço digital definida com contador.

## Infraestrutura e operação
- [ ] Confirmar variáveis de produção e `APP_ALLOWED_ORIGINS` com o domínio final.
- [ ] Ligar proteção contra senha vazada (painel do Supabase, Auth).
- [ ] Confirmar plano e política de backup do Supabase.
- [x] Keep-alive do projeto gratuito criado (job a cada 12 h). Conferência semanal do `last_ping` e do status do projeto no painel.
- [ ] Definir alertas: erro 5xx no webhook e eventos sem processamento há mais de 5 minutos.
- [ ] Apagar no painel as funções legadas do Stripe (`stripe-webhook`, `create-checkout-session`, `verify-checkout-session`, `create-customer-portal`).
- [ ] Confirmar a origem da função `rls_auto_enable` (não documentada no repositório).
- [ ] Definir branch de produção e aprovar o PR #3.
- [ ] Ambiente de produção separado? Hoje desenvolvimento e produção apontam para o mesmo projeto Supabase.

## Design (ver planejamento-design.md)
- [x] Diagnóstico da Fase 1 concluído (somente leitura).
- [x] Decisões de design respondidas em 2026-12-01 (público, destaque, preto, tema de pagamento, login, fundo creme).
- [x] Mascote Seu Neco recebido e verificado (1024 × 1024, transparente, 3 cores).
- [ ] Ilustração de login: decidir entre a cena atual (com corte) ou nova imagem com sol nascendo atrás de colinas.
- [x] Mockup da tela de login (390×844) gerado: aguardando aprovação e decisões abertas.
- [ ] Configurar o Google Cloud (OAuth Web, URI de redirecionamento) e o provedor Google no Supabase (ver configuracao-google-login.md).
- [x] Fase 2: implementação do login com Google (código pronto, ver login-google-fase2.md).
- [ ] Substituir a letra "G" provisória pelo logo oficial do Google antes de publicar (arquivo `public/brand/google-g.svg`, do kit oficial de botões do Google).
- [x] Login com Google testado no preview: funciona e retorna ao preview.
- [x] Conferido no preview: nome no perfil e selo "Último usado".
- [x] Login por e-mail: entra normalmente.
- [x] Link de redefinição de senha validado no preview (pede a nova senha).
- [ ] Fase 3: regras de design, tela por tela, com antes e depois.
- [ ] Fase 4: levantamento de sinais de IA, sem remoção antes da aprovação.

## Decisões em aberto (resumo)
1. Prévia de receitas para visitantes.
2. Ambiente de produção separado do de desenvolvimento.
3. Histórico de assinaturas (hoje uma linha por usuário).
4. Local do pedido de nome no primeiro acesso (login social não coleta nome).
