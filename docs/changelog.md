# Changelog — histórico de alterações e planejamento

Registro cronológico do que foi alterado no projeto, do que foi decidido e do que foi só planejado. Entradas mais recentes no topo.

## 2026-12-30 — Auditoria do Guia de Ingredientes (sem alteração)
- Criado `docs/auditoria-guia-ingredientes.md`: erro "MELÂNCIA" em um título, dois nomes duplicados ignorando acento, cerca de 20 plantas em partes diferentes, 67 nomes em caixa alta, 22 itens com verbos de efeito no uso.
- Dicas quase não se repetem (485 de 486). Avisos de segurança são mantidos.
- Pendente: decisões da seção 6 do documento.

## 2026-12-30 — Foco no app de receitas atuais
- Testes de busca no Redmi Note 10 (Chrome) aprovados: digitação, frases longas, "Ver mais" e ordenação.
- Expansão para app de alimentação adiada até haver clientes ativos e faturamento (decisão registrada em `decisoes.md`).

## 2026-12-30 — Busca mais rápida em frases longas
- `SearchView.tsx`: o texto de cada receita é preparado uma vez (não a cada letra). A expansão da frase e a pontuação são calculadas uma vez por busca. Filtro, pontuação e ordenação passam a acontecer numa só passagem.
- Resultados mostrados em lotes de 40, com o botão "Ver mais" para o restante.
- Pendente: teste no preview, em celular.

## 2026-12-30 — Busca: termo guardado só ao sair (correção do celular)
- `SearchView.tsx`: o termo e os filtros não são mais enviados ao App a cada letra. São guardados ao sair da busca, por exemplo ao abrir uma receita. Isso evita que o celular perca letras na digitação.
- Pendente: teste no preview, em celular.

## 2026-12-30 — Correções no celular: busca travando e modo passo a passo cortado
- `SearchView.tsx`: o campo de busca responde na hora e os resultados são recalculados logo depois (`useDeferredValue`). Evita letras fora de ordem no celular.
- `StepByStepModal.tsx`: o conteúdo do modo passo a passo rola na tela, e a faixa com Anterior e Próximo fica fixa na parte de baixo, mesmo com cronômetro e ingredientes abertos.
- Pendente: teste no preview, em celular.

## 2026-12-29 — Plano do modo guiado concluído
- Etapas 1 (cronômetro), 2 (metade e dobro) e 3 (ouvir o passo e tela acesa) testadas no preview e aprovadas.
- Próxima etapa a definir (não há etapa 4 neste plano).

## 2026-12-29 — Modo guiado: ouvir o passo e manter a tela acesa (etapa 3)
- `StepByStepModal.tsx`: botão "Ouvir este passo" com a voz em português do aparelho (API de voz do navegador, sem custo). A leitura para ao trocar de passo e ao sair.
- Botão "Manter tela acesa" (Wake Lock). Quando o aparelho não permite, aparece uma mensagem simples.
- Pendente: teste no preview.

## 2026-12-29 — Modo guiado: metade e dobro (etapa 2)
- `escalaReceita.ts`: ajusta a quantidade do começo de cada ingrediente (números, frações, ½ ¼ ¾). Quando não há número, mostra "(ajuste por conta própria)".
- `StepByStepModal.tsx`: seletor Metade / Normal / Dobro e a lista de ingredientes ajustada. Os passos mantêm as quantidades originais.
- `RecipeDetail.tsx`: passa os ingredientes ao modo guiado.
- Limitação: em ingredientes com mais de uma quantidade (ex.: "1 maço ou 30 g seco"), só a primeira é ajustada.
- Pendente: teste no preview.

## 2026-12-29 — Modo guiado: cronômetro nos passos com tempo (etapa 1)
- `StepByStepModal.tsx`: aparece "Iniciar N min" só nos passos com tempo escrito. Contagem regressiva, pausar, zerar, aviso sonoro e vibração ao terminar. O cronômetro reinicia a cada passo.
- O aviso usa o áudio do próprio navegador, sem serviço externo nem custo.
- Pendente: teste no preview.

## 2026-12-29 — Plano do modo guiado (sem alteração de código)
- Criado `docs/plano-modo-guiado.md`: cronômetro nos passos com tempo, metade e dobro com aviso para quantidades não convertidas, leitura em voz alta e tela acesa.
- Premissa: quantidades são texto livre no banco, por isso a conversão exige regras.
- Pendente: aprovação das quatro decisões do plano.

## 2026-12-29 — Lista de compras na conta, com todos os produtos das receitas
- Banco: nova tabela `minha_lista` (migration `minha_lista_por_usuario`, aplicada). Cada pessoa vê e edita só a própria lista, com proteção por linha (RLS).
- `utils/minhaLista.ts`: lista lida e gravada no banco. Catálogo com todos os ingredientes das receitas (lido em páginas). Itens do aparelho (versão anterior) são importados uma vez.
- `MinhaListaTab.tsx`: busca de produtos das receitas, adição com um toque, marcação de comprados, remover e limpar. Sincroniza entre aparelhos.
- `RecipeDetail.tsx`: o botão salva na conta; mostra erro se a pessoa não estiver logada.
- Pendente: teste no preview, em dois aparelhos com a mesma conta.

## 2026-12-29 — Uma só lista de compras
- A lista das receitas virou a aba "Minha lista", dentro do módulo "Listas de Compras" (aberta por padrão). Os modelos prontos (básica, econômica, 7 e 30 dias) continuam nas outras abas.
- Marcação de comprados na própria lista, com contagem "X de Y comprados". Remover item e limpar com confirmação.
- Um só card em Módulos e Guias ("4. Listas de Compras"). O card separado e o modal extra foram removidos (`MinhaListaModal.tsx`).
- Pendente: teste no preview.

## 2026-12-29 — Títulos em caixa normal e lista de compras
- Aprovado: títulos exibidos em caixa normal (`recipeService.ts`). O banco não foi alterado.
- Lista de compras: botão "Adicionar à lista de compras" na receita. Os ingredientes vão para a lista guardada no aparelho (`utils/minhaLista.ts`), visível no card "Minha lista de compras" em Módulos e Guias (`MinhaListaModal.tsx`). Não repete ingrediente da mesma receita.
- Não aprovado, sem alteração: "detox" no card de Sucos e linguagem de uso tradicional.
- Pendente: teste no preview. A lista fica no aparelho (não sincroniza entre aparelhos).

## 2026-12-29 — Auditoria de títulos e textos (sem alteração)
- Criado `docs/revisao-titulos-e-textos.md`: 290 de 370 títulos em caixa alta; "detox" só no card de Sucos; frases de uso tradicional com "alivia", "trata", "cura", "combate", "desintoxica" e "previne".
- "Emagrecimento" e "controle glicêmico" não aparecem nas receitas. Avisos de segurança são mantidos.
- Pendente: aprovação das propostas (caixa normal na exibição, troca de "detox", linguagem de uso tradicional em lotes).

## 2026-12-29 — Uma só seta de voltar na receita
- `App.tsx`: a barra superior deixa de mostrar seta com o título quando a receita está aberta. Mostra a marca, como nas outras telas.
- Fica só o botão "← Voltar" dentro da receita, com o nome escrito.
- Pendente: teste no preview.

## 2026-12-29 — Enviar receita pelo WhatsApp com os dados completos
- `RecipeDetail.tsx`: a mensagem traz título, categoria, tempo, rendimento, ingredientes e modo de preparo. Se passar de 2500 caracteres, mantém os cinco primeiros passos e avisa que o restante está no app.
- Inclui a frase de que o conteúdo não substitui orientação de profissional de saúde.
- Pendente: teste no preview.

## 2026-12-29 — Saudação pelo nome e ações da receita
- `HomeView.tsx`: saudação "Olá, [primeiro nome]!" quando o perfil tem nome.
- `RecipeDetail.tsx`: botões "Enviar pelo WhatsApp" (com o título e o nome do app) e "Imprimir receita". Os botões não aparecem na impressão.
- `index.css`: regra de impressão que mostra só o conteúdo da receita.
- Pendente: lista de compras a partir da receita, modo guiado com cronômetro e metade/dobro, teste no preview.

## 2026-12-29 — Pop-up de instalação removido e entrada na tela de planos
- `App.tsx`: pop-up "Instale o Seu Neco" removido da abertura do link. O componente `InstallPwaGate` continua no repositório para ser usado depois da compra.
- `PaywallView.tsx`: botão único "Já tem conta? Fazer login" trocado por "Já tenho conta: Entrar" e "Sou novo aqui: Criar conta", com o mesmo visual do modal de entrada.
- Pendente: teste no preview.

## 2026-12-28 — Entrada com duas opções e plano pendente
- `AuthModal.tsx`: "Já tenho conta: Entrar" e "Sou novo aqui: Criar conta" com o mesmo destaque, abaixo do Google. O plano escolhido aparece acima das opções.
- `PaywallView.tsx`: o plano escolhido fica guardado no navegador. Quem entra logado sem acesso vê o pagamento desse plano, uma vez por sessão. O plano pendente é descartado quando o acesso é liberado.
- Pendente: e-mail de recuperação em português e com remetente do Seu Neco (configuração do Supabase, fora do código).
- Pendente: teste no preview.

## 2026-12-28 — Busca mantém termo e filtros ao voltar de uma receita
- Causa: a tela de busca era desmontada ao abrir uma receita e reabria com o termo antigo.
- `SearchView.tsx`: avisa o App quando o termo, a categoria ou o filtro de tempo mudam.
- `App.tsx`: guarda o filtro de tempo e passa os avisos para a busca. Busca nova pela Home zera o filtro.
- Pendente: teste no preview (buscar um termo, abrir uma receita, voltar).

## 2026-12-28 — Pagamento: confiança e plano no cadastro
- `PixCheckoutModal.tsx`: nome pré-preenchido do perfil; frases explicando CPF/CNPJ e celular; garantia de 7 dias, liberação automática e WhatsApp antes do botão.
- `AuthModal.tsx`: nova prop `planLabel`, mostra o plano e o preço no cadastro.
- `PaywallView.tsx`: passa o plano escolhido ao cadastro. Importa `PLANS`.
- Pendente: teste no preview.

## 2026-12-28 — Fluxo de compra: status das correções
- Validado no preview: cadastro leva direto ao pagamento, Pix a cada renovação como padrão, pagamento sem endereço, Pix Automático com endereço, guias bloqueados.
- Criado `docs/fluxo-compra-status.md` com o status de cada item do documento de correções (P0, P1 e P2).
- Pendente: passo a passo no pagamento (item 1), texto de renovação e cancelamento (item 3), itens 9 e 10 (cliente), itens 11 a 22.

## 2026-12-24 — Login por e-mail e senha redesenhado
- `AuthModal.tsx`: formulário de e-mail (entrar, criar conta e recuperar senha) com cabeçalho em faixa verde-escuro, igual ao checkout.
- Rótulos em 16 px, botão "Entrar" com 56 px, links "Esqueci minha senha" e "Cadastre-se aqui" com área de toque de 44 px e texto de 16 px.
- Não alterados: validações, envio, mensagens de erro, recuperação de senha e o fluxo da tela de escolha.
- Pendente: teste no preview, nos dois tamanhos de tela.

## 2026-12-24 — Checkout redesenhado (mobile e desktop)
- `PixCheckoutModal.tsx`: cabeçalho em faixa verde-escuro com nome do plano, preço em destaque (valor vindo de `PLANS`) e "Cancele quando quiser".
- Três passos numerados: 1) Como você quer pagar, 2) Seus dados, 3) Endereço (só no Pix Automático, como antes).
- "Mais prático" no Pix Automático. Cartão de crédito reduzido a uma linha: "em breve".
- Campos com 54 px de altura e rótulos em 16 px. "Telefone com DDD" passou a ser "Celular com DDD".
- Botão principal: "Gerar código Pix · [valor do plano]", com 56 px de altura.
- Não alterados: integração com a UvviPay, validações, estados, campos do formulário (incluindo seletor CPF/CNPJ) e texto de autorização.
- Pendente: build local (`npm.cmd run build`) e teste no preview, nos dois tamanhos de tela.

## 2026-12-23 — Diagnóstico de produção
- Produção (`app-receitas-kappa.vercel.app`) serve a branch `main`, não `pagamento-uvvipay`.
- Problema encontrado: a `main` chama as funções do Stripe desativadas em 22/12 (`create-checkout-session`, `verify-checkout-session`). A venda em produção está quebrada desde então.
- Problema encontrado: a `main` lê prévias de receitas, que deixaram de ser liberadas no banco em 22/12.
- Decisão pendente: mesclar `pagamento-uvvipay` na `main` (PR #3), com os pré-requisitos listados em `pendencias.md`.

## 2026-12-24 — Botão de login da paywall mais visível
- Botão "Já tem conta? Fazer login" passou a ter fundo creme sólido e texto escuro, com contraste alto sobre o bloco verde escuro. Arquivo: `PaywallView.tsx`.
- Pendente: conferir o nome do app na tela de consentimento do Google (aparece o domínio do Supabase).

## 2026-12-23 — Login: ilustração como fundo do modal
- Tela de escolha do login: a ilustração ocupa o modal inteiro (`object-cover`) e os botões e textos ficam sobre a parte inferior, com degradê para o creme. Nada é cortado e o espaço branco some. Arquivo: `AuthModal.tsx`.
- Logo oficial do Google aplicado: `public/brand/google-g.png` (enviado pelo cliente, 40 × 40 px, exibido em 24 px). Ícone com fundo cinza claro (`#F0F0F0`): conferir com as diretrizes de marca antes de publicar.
- Pendente: teste no preview.

## 2026-12-22 — Prévia removida e Home reordenada
- Políticas de leitura de `recipes` e tabelas filhas recriadas sem `is_preview` (migration `remove_previa_publica_is_preview` e `politicas_previa_removida_case`, aplicadas). Visitantes não leem receitas. Assinante ativo e admin continuam com acesso. 350 receitas confirmadas no banco.
- Código: removida a marcação de prévia em `recipeService.ts` e `recipe.ts`; importador grava `is_preview: false`.
- Home: card "Receita do dia" movido para acima de "Vistas recentemente".
- Pendente: logo oficial do Google (arquivo do kit `signin-assets.zip`). Pendente: validar Home no preview.

## 2026-12-15 — Paywall: botão de login pela lei de Fitts
- Link "Fazer login" virou botão de largura total (52 px), logo abaixo dos benefícios e acima dos planos. Commit `a139f4c`.
- Pendente: teste no preview.

## 2026-12-15 — Aba Mais: conta unificada, guias compactos e contraste
- "Minha Conta" e "Minha Assinatura" unificadas em um único card no topo. Mostra nome e e-mail, status da assinatura, plano, data (próxima cobrança ou acesso até) e as ações: ver planos, cancelar (com o mesmo pop-up de confirmação) e sair.
- Texto incorreto corrigido: "sincronizar seus favoritos em múltiplos aparelhos" foi removido. Favoritos não são sincronizados.
- Cards de guias compactos, com componente `GuideCard`. Altura cerca de um terço da anterior. Título e descrição mantidos.
- Contraste corrigido: os cards 2 e 5 usavam classes de cor inexistentes no Tailwind (`to-orange-850`, `from-stone-850`). Sem elas, o gradiente não era aplicado e o texto claro ficava sobre fundo claro. Trocadas por `amber-800`/`orange-900` e `stone-800`/`stone-950`.
- Validação: estrutura verificada (tags, chaves, parênteses e identificadores). Build pendente no ambiente local.

## 2026-12-15 — Ordem da aba Mais
- Nova ordem: Minha Conta, Minha Assinatura, Painel administrador, Aparência (tema e tamanho do texto), Módulos e Guias, Suporte, Termos.
- Mudança só de ordem dos blocos em `src/views/MoreView.tsx`. Código dos blocos idêntico ao anterior; apenas comentários de seção renumerados.
- Pendente: teste no preview.

## 2026-12-14 — Melhorias de UX: movimento reduzido e confirmação do favorito
- `src/index.css`: regra de movimento reduzido (transições quase instantâneas). O spinner de carregamento continua girando.
- `RecipeCard.tsx` e `RecipeDetail.tsx`: o coração pulsa uma vez ao salvar e a troca de cor tem transição de 200 ms. O pulso só aparece logo depois de salvar.
- Correção da análise: a tela "Mais" já era dividida em seções. Sem mudança de código nessa parte. Ordem de "Minha Assinatura" pendente de decisão.
- Pendente: testar no preview (favorito e movimento reduzido ligado no aparelho).

## 2026-12-14 — Análise de melhorias de UX (planejamento)
- Analisado o checklist de micro-interações contra o código do app. Resultado em `docs/melhorias-ux.md`.
- Nenhuma alteração de código. Itens priorizados: movimento reduzido, confirmação do favorito, organização da tela "Mais".
- Observação de dados: 300 das 350 receitas estão com `is_preview = true`. Precisa de decisão antes de usar a prévia.

## 2026-12-11 — Keep-alive: segunda execução confirmada
- Execução automática das 00:00 UTC de 11/12/2026: status `succeeded`. O intervalo de 12 horas está funcionando.
- Próxima execução prevista: 12:00 UTC de 11/12/2026.

## 2026-12-10 — Keep-alive confirmado
- Primeira execução automática do job `supabase-keepalive` às 12:00 UTC: status `succeeded`, `pings = 4`, `last_ping` gravado no mesmo horário.
- Próxima execução prevista: 00:00 UTC. Conferência semanal do painel continua necessária.

## 2026-12-10 — Atualização geral da documentação
- `CONTEXTO.md` e `pendencias.md` reescritos com o estado atual (login, recuperação de senha, páginas legais, keep-alive, testes de pagamento).
- `estrutura-front.md`: telas de login, `NewPasswordModal` e contexto de autenticação atualizados.
- `banco.md`: migrations de login e keep-alive, funções `handle_new_user_profile` e `keepalive_ping`.
- `README.md`: índice com os documentos novos.

## 2026-12-10 — Keep-alive do projeto gratuito
- Criado job `supabase-keepalive` (a cada 12 horas) e a tabela `keepalive_log`, com a função `keepalive_ping()`. Aplicado no banco.
- Teste de chamada HTTP via pg_net retornou 401 com as chaves do projeto; o job foi mantido só com a escrita no banco.
- Não confirmado: se a escrita do pg_cron conta como atividade para o Supabase. A conferência semanal continua na rotina.

## 2026-12-01 — Roteiro de testes de pagamento
- Criado `docs/roteiro-testes-pagamento.md`: Pix da fatura, cancelamento pelo app, estorno e chargeback, com o que verificar em cada um e o que registrar.

## 2026-12-01 — Política de privacidade e termos: rascunho e correções
- Revisado o texto do modal "Termos e Privacidade" contra o comportamento real do sistema. Corrigido:
  - favoritos não são sincronizados entre aparelhos (ficam só no aparelho);
  - CPF, CNPJ, telefone e endereço são enviados à UvviPay e não ficam no banco;
  - "criptografia de ponta a ponta" trocado por comunicação criptografada e acesso restrito;
  - exclusão de dados não é automática no app: pedido pelo WhatsApp, em até 15 dias;
  - estorno segue o prazo da operadora.
- Criados `public/privacidade.html` e `public/termos.html` (URLs públicas para o Google Cloud). Ambos são **rascunhos** com campos a preencher (razão social, CNPJ, prazo de guarda, reembolso após 7 dias, foro) e revisão jurídica pendente.

## 2026-12-01 — Fase 2 (tela de login) concluída
- Validada no preview: login com Google, nome no perfil, selo "Último usado", login por e-mail, entradas do modal, redefinição de senha com nova senha.
- Pendente antes de produção: logo oficial do Google (substituir a letra "G" provisória), publicação do app no Google Cloud, publicação de política de privacidade e termos.

## 2026-12-01 — Recuperação de senha: detecção no carregamento
- Problema persistiu no preview: o link de redefinição ainda logava direto.
- Causa: o Supabase processa o link ao criar o cliente. O evento `PASSWORD_RECOVERY` podia disparar antes do contexto escutar, e era perdido.
- Correção: `src/lib/supabase.ts` lê o link (`type=recovery`) antes de criar o cliente e guarda em `sessionStorage`. `AuthContext` começa com `recoveryPending` a partir desse dado. A flag é limpa ao salvar a senha ou ao sair.
- Efeito: a tela de nova senha aparece mesmo se a página for recarregada.

## 2026-12-01 — Recuperação de senha: tela de nova senha
- Problema: o link de redefinição de senha logava a pessoa direto, sem pedir a nova senha.
- Causa: o evento `PASSWORD_RECOVERY` não era tratado. A sessão criada pelo link era tratada como login normal.
- Correção: o contexto detecta o evento e mantém `recoveryPending`. O app mostra `NewPasswordModal`, sem botão de fechar, com nova senha (mínimo 6), confirmação e "Sair da conta".
- Arquivos: `src/context/AuthContext.tsx`, `src/components/NewPasswordModal.tsx` (novo), `src/App.tsx`.
- Pendente: teste no preview do link de redefinição.

## 2026-12-01 — Correção: tela de login em todas as entradas
- Problema: o botão "Cadastrar Gratuitamente" da tela de planos (aba Início) abria o formulário antigo, com "Criar Nova Conta".
- Causa: o modal começava direto no e-mail quando a entrada era "cadastro".
- Correção: todas as entradas começam na tela de escolha. O modal reinicia a cada abertura. "Voltar" aparece em qualquer etapa de e-mail.
- Arquivo: `src/components/AuthModal.tsx`.

## 2026-12-01 — Login com Google validado no preview
- Ajuste no Supabase: preview adicionado em Redirect URLs (`https://app-receitas-git-pagamento-uvvipay-jonhquadros-7913.vercel.app/**`).
- Resultado: login com Google funciona e retorna ao preview.
- Pendente de checagem: nome da conta no perfil, selo "Último usado", login por e-mail.

## 2026-12-01 — Teste da Fase 2 no preview
- Login com Google abriu a conta corretamente.
- Retorno caiu em `app-receitas-jonhquadros-7913.vercel.app`, não no preview. Causa provável: endereço do preview fora de Redirect URLs no Supabase (ver guia, seção de erros).
- Ajuste de configuração no painel do Supabase, sem alteração de código.

## 2026-12-01 — Fase 2: tela de login implementada
- Tela única de escolha: ilustração no topo, "Continuar com Google" e "Continuar com e-mail" (`AuthModal.tsx`).
- Login com Google no contexto de autenticação (`AuthContext.tsx`).
- Selo "Último usado" guardado no dispositivo.
- Trigger de perfil aceita o nome do Google (migration aplicada, `migration_google_login_nome.sql`).
- Ilustração aprovada em `public/brand/login-paisagem.jpg`.
- Pendente: logo oficial do Google, testes no preview, publicação no Google Cloud.

## 2026-12-01 — Decisões da tela de login
- Ilustração atual mantida (cena da varanda, cortada em 390×422).
- Botão do Google em estilo neutro, com destaque na borda (interpretação a confirmar).
- Mascote confirmado fora da tela de login.

## 2026-12-01 — Guia de configuração do Google
- Criado `docs/configuracao-google-login.md`: passos no Google Cloud e no Supabase, URLs fixas do projeto, testes e erros comuns.
- Configuração feita pelo cliente no Google Cloud e no Supabase.

## 2026-12-01 — Entregas de imagens e mockup de login
- **Recebido:** mascote Seu Neco (1024 × 1024, transparente, 3 cores) e ilustração de login (896 × 1200, JPG).
- **Verificado:** mascote atende à especificação. Ilustração não atende proporção, resolução e conteúdo (ver `especificacao-imagens.md`, seção 6).
- **Criado (rascunho, fora do repositório):** mockup da tela de login em 390 × 844, 1× e 3×.
- **Decisões abertas:** ilustração de login, botão principal do login e mascote no login.
- **Não alterado:** nenhum código do app.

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
