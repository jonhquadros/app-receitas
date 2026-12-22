# Contexto do projeto — ponto atual (leitura inicial)

Este arquivo existe para retomar o projeto em outra conversa sem perder o fio.
Atualizado em 15/12/2026. Último commit na branch `pagamento-uvvipay`: `a139f4c`.

## O que é
App de receitas naturais **Seu Neco**, em PWA. Com paywall: quem não tem acesso vê a tela de planos, sem receitas. Quem assina vê tudo.
Público: 35 a 65 anos. Prioridades: texto grande, contraste alto, alvos de toque amplos, pouca animação, linguagem simples.

## Onde está
- Repositório: `jonhquadros/app-receitas`. Branch de trabalho e de produção prevista: `pagamento-uvvipay`. O PR #3 aponta para `main` e não deve ser mesclado sem aprovação explícita.
- Front: Vercel. Produção: `app-receitas-kappa.vercel.app`. Preview: `app-receitas-git-pagamento-uvvipay-jonhquadros-7913.vercel.app`.
- Backend: Supabase, projeto `alvmzypczzwzotjnvflc` (plano gratuito).
- Pagamentos: UvviPay (`api.uvvipay.com.br`).

## Como trabalhamos
- A integração do GitHub usada pelo assistente **não tem escrita**. Toda alteração de código chega como **patch** gerado e testado numa árvore limpa, e aplicado pelo cmd do Windows com `git apply`.
- O assistente **não consegue rodar `npm install` nem o build** nesta sandbox (o espelho de pacotes não tem a versão de `@supabase/auth-js` que o projeto usa). A validação de compilação é feita pelo `npm.cmd run build` local e pelo job `frontend` do CI.
- Funções e migrations do Supabase são publicadas pelo assistente, depois de autorização. Apagar função é feito no painel.
- Antes de commitar, conferir `git status`. Não commitar `package-lock.json`.
- Toda alteração é registrada em `changelog.md`.

## Estado atual

### Pagamento (UvviPay)
- Criação de assinatura com Pix Automático e Pix a cada renovação. Cartão aparece desabilitado ("Em breve").
- Webhook com verificação HMAC, deduplicação e marca de conclusão. Trava contra segunda assinatura ativa.
- Revogação em estorno e chargeback, com cancelamento na UvviPay.
- Acesso: assinatura cancelada mantém acesso até o fim do período pago. Estorno corta na hora. `past_due` corta na hora (sem carência).
- **Testes de pagamento ainda não feitos** (Pix da fatura, cancelamento pelo app, estorno). Roteiro em `roteiro-testes-pagamento.md`.

### Login (Fase 2 concluída e validada no preview)
- Tela única: ilustração no topo, "Continuar com Google" (botão neutro com borda `#0b8f68`) e "Continuar com e-mail".
- Selo "Último usado". Recuperação de senha com tela de nova senha. Nome do Google no perfil.
- Pendente: logo oficial do Google no lugar da letra "G" provisória.

### Aba Mais (UX)
- Ordem: Minha Conta (unificada com Minha Assinatura), Painel administrador, Aparência, Módulos e Guias, Suporte, Termos.
- Card de conta e assinatura unificado no topo, com status, plano, data e ações.
- Cards de guias compactos (componente `GuideCard`). Contraste corrigido (gradientes inválidos substituídos).
- Movimento reduzido respeitado. Favorito com pulso ao salvar.

### Paywall (tela de planos)
- Botão "Já tem conta? Fazer login" grande (52 px) e próximo dos planos, pela lei de Fitts.

### Páginas legais
- `public/privacidade.html` e `public/termos.html`: **rascunhos**, com campos a preencher e revisão jurídica pendente.
- Textos do modal de termos já corrigidos com o comportamento real do sistema.

### Infra
- Keep-alive: job `supabase-keepalive` a cada 12 horas, com execuções confirmadas desde 10/12/2026. Último ping visto: 14/12/2026, 12:00 UTC.
- Manutenção programada do Supabase em 15/12/2026, das 11:15 às 12:15 UTC. A execução das 12:00 UTC pode falhar. Conferir se a execução seguinte restaurou o ritmo.
- CI: job `frontend` obrigatório. Job `edge-functions-uvvipay` não bloqueante.
- Stripe: removido do repositório. Funções antigas no Supabase respondem 410.

## Pendências críticas (detalhes em `pendencias.md`)
1. Testes de pagamento: Pix da fatura, cancelamento pelo app, estorno.
2. Validar no preview as mudanças de UX (aba Mais, favorito, movimento reduzido, botão de login da paywall).
3. Logo oficial do Google.
4. Textos legais: preencher campos e revisão jurídica.
5. Publicação no Google Cloud (depois dos testes de login).
6. Plano mensal da UvviPay em R$ 0,20 de teste: voltar para R$ 9,90 antes de produção.
7. Decisões em aberto: prévia de receitas (300 de 350 marcadas como `is_preview`), ambiente de produção separado, histórico de assinaturas, pedido de nome no primeiro acesso, job `edge-functions-uvvipay` obrigatório.

## Decisões principais (ver `decisoes.md`)
- Sem carência. Cancelamento mantém acesso até o fim do período pago.
- Uma linha de assinatura por usuário, com trava contra segunda assinatura ativa.
- Pix Automático é a forma padrão. Pix a cada renovação também. Cartão desabilitado.
- Login: e-mail e senha, mais Google. Apple fica para o app nativo.
- Público de 35 a 65 anos. Cor de destaque única `#0b8f68`.

## Pontos de atenção
- O Pix de renovação só existe depois que a UvviPay envia `transaction.waiting_payment` com `charge-…`. Não há geração sob demanda.
- Transações sem `charge-…` não podem ser ligadas a uma assinatura depois (confirmado pelo suporte da UvviPay).
- Favoritos, tamanho da letra, tema e receitas recentes ficam só no aparelho. Não há sincronização entre aparelhos.
- Exclusão de dados não é automática no app: é feita pelo WhatsApp.
- Projeto gratuito do Supabase pausa com pouca atividade. Conferir o painel semanalmente.
- Testes automatizados cobrem só o webhook (`npm test`). Não há testes de front.
