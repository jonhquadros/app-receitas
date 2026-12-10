# Contexto do projeto — leitura inicial

Este arquivo existe para retomar o projeto em uma nova conversa sem perder o fio.
Atualizado em 10/12/2026, commit `2724d3d` (branch `pagamento-uvvipay`).

## O que é
App de receitas naturais (Seu Neco), com paywall. Quem não assina não vê receitas e vê a tela de planos. Quem assina vê tudo. A prévia de receitas existe no banco, mas não aparece na tela (decisão pendente).
Público de 35 a 65 anos: interface simples, texto grande, alto contraste, alvos de toque amplos.

## Onde está o código
- Repositório: `jonhquadros/app-receitas` (GitHub).
- Branch de trabalho e de produção prevista: `pagamento-uvvipay`. O PR #3 aponta para `main` e não deve ser mesclado sem aprovação explícita.
- Front: Vercel. Produção: `app-receitas-kappa.vercel.app`. Preview da branch: `app-receitas-git-pagamento-uvvipay-jonhquadros-7913.vercel.app`.
- Backend: Supabase, projeto `alvmzypczzwzotjnvflc` (plano gratuito).
- Pagamentos: UvviPay (`api.uvvipay.com.br`).

## Como trabalhamos
- A integração do GitHub usada pelo assistente **não tem permissão de escrita**. Toda alteração de código chega como **patch**, gerado e testado numa árvore limpa, e aplicado pelo cmd do Windows com `git apply`.
- Funções e migrations do Supabase são publicadas pelo assistente, depois de autorização. Apagar função não é possível pelas ferramentas: é feito no painel.
- Antes de commitar, conferir `git status`. Não commitar `package-lock.json`.
- Toda alteração registrada em `changelog.md`, com planejamento em `planejamento-design.md`.

## Estado atual
- **Pagamento UvviPay:** criação de assinatura (Pix Automático e Pix a cada renovação), webhook com verificação HMAC, trava contra segunda assinatura ativa, revogação em estorno e chargeback com cancelamento na UvviPay, cancelamento com pop-up de confirmação.
- **Acesso:** assinatura cancelada mantém acesso até o fim do período pago. Estorno corta na hora. `past_due` corta na hora (sem carência).
- **Login (Fase 2 concluída):** tela única com "Continuar com Google" e "Continuar com e-mail". Selo "Último usado". Recuperação de senha pede a nova senha antes de liberar o app. Validado no preview.
- **Design:** cor de destaque única `#0b8f68`. Mascote Seu Neco recebido (fora da tela de login). Ilustração de login aprovada (cena da varanda).
- **Páginas legais:** `public/privacidade.html` e `public/termos.html` existem como **rascunho**, com campos a preencher e revisão jurídica pendente.
- **Keep-alive:** job `supabase-keepalive` a cada 12 horas. Primeira execução automática prevista para 12:00 UTC de 10/12/2026. Verificação pendente.
- **CI:** job `frontend` obrigatório. Job `edge-functions-uvvipay` não bloqueante.
- **Stripe:** removido do repositório. Funções antigas no Supabase respondem 410.

## Pendências críticas (ver pendencias.md)
1. Testes de pagamento: Pix da fatura, cancelamento pelo app, estorno. Roteiro em `roteiro-testes-pagamento.md`.
2. Verificar a execução do keep-alive (12:00 UTC de 10/12).
3. Logo oficial do Google no botão (substituir a letra "G" provisória).
4. Preencher e revisar termos e política de privacidade.
5. Publicar o app no Google Cloud (depois dos testes de login).
6. Decidir se o job `edge-functions-uvvipay` vira obrigatório.
7. Plano mensal da UvviPay em R$ 0,20 de teste: voltar para R$ 9,90 antes de produção.

## Decisões já tomadas
Ver `decisoes.md`. As principais:
- Sem carência: `past_due` corta acesso.
- Cancelamento mantém acesso até o fim do período pago.
- Uma linha de assinatura por usuário, com trava contra segunda assinatura ativa.
- Pix Automático é a forma padrão; Pix a cada renovação também fica disponível. Cartão desabilitado.
- Login: e-mail e senha mais Google. Apple fica para o app nativo.
- Público de 35 a 65 anos.

## Pontos de atenção para novas conversas
- O Pix de renovação só existe depois que a UvviPay envia `transaction.waiting_payment` com `charge-…`. Não há geração sob demanda.
- Transações sem `charge-…` não podem ser ligadas a uma assinatura depois (confirmado pelo suporte da UvviPay).
- Eventos de transação não trazem `event_id`: a deduplicação usa hash do corpo.
- Favoritos, tamanho da letra, tema e receitas recentes ficam só no aparelho (localStorage). Não há sincronização entre aparelhos.
- Exclusão de dados não é automática no app: é feita pelo WhatsApp.
- Projeto gratuito do Supabase pausa com pouca atividade de banco. Pausado pode ser restaurado pelo painel (documentação atual indica 90 dias).
- Testes automatizados cobrem só o webhook (`npm test`). Não há testes de front.
