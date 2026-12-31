# Pendências para produção

Estado em 15/12/2026, commit `a139f4c`. Marcar [x] só depois de testar, não só depois de publicar.

## Pagamento (bloqueantes de teste)
- [ ] **Pix da fatura de ponta a ponta.** (adiado pelo cliente em 22/12/2026) Roteiro: `roteiro-testes-pagamento.md`, Teste 1. *Cliente realiza.*
- [ ] **Criação sem `grace_period_days`.** Se a UvviPay recusar, colocar `grace_period_days: 0`. *Cliente realiza.*
- [ ] **Cancelamento pelo app na tela.** (adiado pelo cliente em 22/12/2026) Roteiro, Teste 2. *Cliente realiza.*
- [ ] **Estorno e chargeback reais.** (adiado pelo cliente em 22/12/2026) Roteiro, Teste 3. *Cliente realiza.*
- [x] **Plano mensal da UvviPay em R$ 9,90 confirmado pelo cliente em 22/12/2026.** Anual em R$ 89,00 conferido.

## Login
- [x] Fase 2 concluída e validada no preview (Google, e-mail, selo, nome no perfil, redefinição de senha).
- [x] Logo do Google aplicado (`public/brand/google-g.png`, enviado pelo cliente). Conferir no preview e confirmar a aparência com as diretrizes de marca do Google antes de publicar (ícone tem fundo cinza claro).
- [ ] Publicar o app no Google Cloud (tela de consentimento em "Publicado"), depois dos testes. *Cliente.*

## Páginas legais
- [ ] (Em revisão. Não avançar por enquanto, pedido do cliente em 22/12/2026.) Preencher em `public/termos.html` e `public/privacidade.html`: razão social, CNPJ, prazo de guarda dos dados, regra de reembolso após 7 dias, foro.
- [ ] (Em revisão. Não avançar por enquanto.) Revisão jurídica dos dois textos. Remover o aviso de rascunho.
- [ ] Publicar. Endereços para o Google Cloud: `https://app-receitas-kappa.vercel.app/privacidade.html` e `/termos.html`.
- [ ] Decidir se o app ganha a função de excluir a conta (hoje a exclusão é manual, pelo WhatsApp).

## Operação
- [x] **Keep-alive:** execuções automáticas confirmadas em 10/12/2026, 12:00 UTC, e em 11/12/2026, 00:00 UTC (ambas `succeeded`). Conferência semanal de `last_ping` e do status do projeto no painel continua necessária, porque não está confirmado que a escrita do pg_cron conta como atividade.
- [ ] Confirmar variáveis de produção e `APP_ALLOWED_ORIGINS` com o domínio final.
- [ ] Confirmar plano e política de backup do Supabase.
- [ ] Definir alertas: erro 5xx no webhook e eventos sem processamento há mais de 5 minutos.
- [ ] Apagar no painel as funções legadas do Stripe (`stripe-webhook`, `create-checkout-session`, `verify-checkout-session`, `create-customer-portal`).
- [ ] Confirmar a origem da função `rls_auto_enable` (não documentada no repositório).
- [ ] Definir a branch de produção e aprovar o PR #3.
- [ ] Decidir se desenvolvimento e produção terão projetos Supabase separados (hoje usam o mesmo).

## Código e qualidade
- [ ] Tornar obrigatório o job `edge-functions-uvvipay` (depois de confirmar verde no PR).
- [ ] Adicionar `npm test` ao CI.
- [ ] Trocar os preços escritos à mão em `PaywallView.tsx` por `PLANS` de `types/subscription.ts`.
- [ ] Alinhar `supabase/config.toml` com as funções publicadas.
- [ ] Revisar os `console.*` do front antes de produção.

## Design (ver `planejamento-design.md`)
- [x] Diagnóstico da Fase 1 e decisões de design (2026-12-01).
- [x] Mascote Seu Neco recebido e verificado.
- [x] Ilustração de login aprovada.
- [ ] Fase 3: regras de design, tela por tela, com antes e depois.
- [ ] Fase 4: levantamento de sinais de IA, sem remoção antes da aprovação.

## Melhorias de UX (ver melhorias-ux.md)
- [x] Movimento reduzido implementado (testar no preview com a opção ligada no aparelho).
- [x] Confirmação visual do favorito implementada (testar no preview).
- [x] Ordem da tela "Mais" aplicada: Minha Conta (unificada com Assinatura), Painel administrador, Aparência, Módulos e Guias, Suporte, Termos.
- [x] Testar a aba Mais no preview. Validado pelo cliente em 22/12/2026.
- [x] Testar o botão "Já tem conta? Fazer login" da tela de planos (Fitts, commit a139f4c). Validado pelo cliente em 22/12/2026.
- [x] Contraste dos cards de guias corrigido (gradientes inválidos substituídos).
- [x] Status da assinatura no topo (card unificado).
- [ ] Foco e entrada dos modais (prioridade média).
- [ ] Transição do cartão para a receita (opcional).

## Decisões em aberto
1. Prévia de receitas para visitantes: mostrar ou não, e quantas.
2. Ambiente de produção separado do de desenvolvimento.
3. Histórico de assinaturas (hoje uma linha por usuário).
4. Onde pedir o nome no primeiro acesso, já que o login com Google não coleta esse dado.
5. Destaque do botão do Google na tela de login: confirmar a interpretação "neutro com borda `#0b8f68`".
6. Marcação `is_preview` em 300 de 350 receitas: erro de cadastro ou intenção de produto?
7. Ordem da tela "Mais": "Minha Assinatura" perto do topo ou mantida no lugar atual?

## Decisões de 22/12/2026
- Prévia de receitas: removida (ver decisoes.md). Migration `remove_previa` aplicada.
- Mais receitas além de 350: planejado pelo cliente. O número de receitas exibido deve vir do banco, não de texto fixo.
- Card "Receita do dia" movido para o topo da Início, acima de "Vistas recentemente". Validar no preview.

## Login com Google: tela de consentimento
- [x] Diagnóstico (23/12/2026, pela tela Branding do Google Cloud): o nome do app está como `receitas-seu-neco` e o campo "Página inicial do aplicativo" está **vazio**. Sem página inicial, o Google mostra o domínio de redirecionamento ("Prosseguir para alvmzypczzwzotjnvflc.supabase.co").
- [ ] Preencher **Página inicial do aplicativo** com `https://app-receitas-kappa.vercel.app` (domínio já autorizado na lista).
- [ ] Trocar o **nome do app** para `Seu Neco` (hoje `receitas-seu-neco`). Salvar.
- [ ] Aguardar alguns minutos e testar de novo o login com Google no preview.
- Links de Política de Privacidade e Termos ficam vazios até a revisão jurídica (pedido do cliente). Não bloqueiam o teste.
- Opcional (mais tarde): logotipo de 120 × 120 px, em JPG, PNG ou BMP, até 1 MB, para aparecer na tela de consentimento.
- Decisão de segurança: o endereço do projeto Supabase não é segredo (já aparece no bundle público do front). A proteção está no RLS e nas chaves privadas. Domínio personalizado do Supabase seria opcional, por ser recurso pago.

## Produção (verificado em 23/12/2026)
- **Domínio de produção (`app-receitas-kappa.vercel.app`) serve a branch `main`**, último commit `8729742`. A branch `pagamento-uvvipay` ainda não foi mesclada.
- **A `main` não consegue vender agora:** o `SubscriptionContext` chama `create-checkout-session` e o `PaymentStatusModal` chama `verify-checkout-session`. Essas funções foram desativadas (respondem 410) em 22/12/2026, como parte da remoção do Stripe. Ou seja, a produção atual não consegue assinar.
- **A `main` ainda lê prévias (`is_preview`) para visitantes.** A migração de 22/12/2026 removeu esse acesso no banco. Visitantes podem receber erro de permissão em vez de receitas.
- **O banco é compartilhado** entre desenvolvimento e produção. Não há ambiente separado. Migrations e funções publicadas já afetam a produção.
- Migrar para produção = mesclar `pagamento-uvvipay` na `main` (PR #3). Antes:
  - [ ] Aprovação explícita do cliente para mesclar.
  - [ ] Teste do Pix da fatura feito no preview (envolve dinheiro real).
  - [ ] Confirmar `APP_ALLOWED_ORIGINS` incluindo `https://app-receitas-kappa.vercel.app`.
  - [ ] Confirmar a Site URL e as Redirect URLs do Supabase para o domínio de produção.
  - [ ] Termos e política de privacidade publicados (LGPD e consentimento do Google). *Pausado pelo cliente; precisa ser retomado antes da migração.*

## Correções do fluxo de compra (ver fluxo-compra-status.md)
- [x] Cadastro leva direto ao pagamento; Pix a cada renovação como padrão; guias bloqueados; garantia de 7 dias; mensagens em português.
- [ ] Passo a passo no topo do pagamento (item 1). Aguarda aprovação do texto.
- [ ] Texto de renovação e cancelamento por forma de Pix (item 3). Aguarda aprovação.
- [ ] Endereço público sem proteção da Vercel (item 9). Cliente.
- [ ] Conferir preço e número de receitas no preview (item 10). Cliente.
- [ ] Itens 11 a 22 do documento de correções.

## Foco atual (30/12/2026)
- [x] Busca mais útil, celular responsivo, busca em frases longas (validados no Redmi Note 10).
- [ ] Favoritos com anotação e sincronização com a conta (item 2 da revisão de busca/favoritos).
- [ ] Auditoria e limpeza do Guia de Ingredientes (item 3): aguarda aprovação da lista.
- [ ] Fotos reais: cliente envia as imagens.
- [ ] Painel de assinaturas e métricas do admin: plano próprio.
- [ ] Expansão para alimentação: **adiada** (ver decisoes.md).

## Guia de Ingredientes (ver docs/auditoria-guia-ingredientes.md)
- [x] Auditoria concluída. Aguarda aprovação das decisões da seção 6.
- [ ] Revisão de saúde dos 22 itens com verbos de efeito e plantas de uso externo (profissional de saúde).
