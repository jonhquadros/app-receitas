# Estrutura do front

## Pontos de entrada
- `index.html` → `src/main.tsx` → `src/App.tsx`.
- `App.tsx` monta os provedores de contexto, decide o que mostrar (tela, modal de boas-vindas, paywall) e controla a aba ativa.

## Telas (`src/views/`)
| Arquivo | Função |
|---|---|
| `HomeView.tsx` | Início: receitas em destaque e recentes. |
| `SearchView.tsx` | Busca paginada por texto e categoria. |
| `FavoritesView.tsx` | Receitas favoritadas do usuário. |
| `MoreView.tsx` | Aba Mais, nesta ordem: 1) Minha Conta (conta e assinatura unificadas, com status, plano, data e ações: ver planos, cancelar com pop-up e sair); 2) Painel administrador; 3) Aparência (tema e tamanho do texto); 4) Módulos e Guias (cinco cards compactos, componente `GuideCard`); 5) Suporte; 6) Termos. |
| `AdminView.tsx` | Painel administrativo (perfil admin). |

## Componentes (`src/components/`)
**Assinatura e pagamento**
- `PaywallView.tsx`: tela de planos (mensal R$ 9,90, anual R$ 89,00). Não mostra receitas para quem não assina (ver regra de acesso acima).
- `PixCheckoutModal.tsx`: escolha da forma de pagamento (Pix Automático, Pix a cada renovação, cartão desabilitado) e exibição do QR Code e do copia e cola da criação.
- `RenewalPixModal.tsx`: Pix de renovação já gerado pela UvviPay (lido de `renewal_charges`). Mostra valor, QR, copia e cola e validade.
- `PastDueWarningBanner.tsx`: aviso quando a assinatura está em atraso, com acesso à renovação.

**Conta e acesso**
- `AuthModal.tsx`: tela única de login. Tela de escolha com ilustração no topo, "Continuar com Google" (botão neutro com borda `#0b8f68`), "Continuar com e-mail" e rodapé com privacidade e termos. Selo "Último usado" em `localStorage` (`neco_last_login_method`). A etapa de e-mail tem "Voltar", e cadastro, login e recuperação de senha. Abre sempre na tela de escolha.
- `NewPasswordModal.tsx`: tela de nova senha, sem botão de fechar. Aparece após o link de redefinição de senha, mesmo após recarregar a página (ver `AuthContext` e `lib/supabase.ts`).
- `TermsPrivacyModal.tsx`: termos e privacidade, com o conteúdo corrigido em 10/12/2026 (ver `public/privacidade.html` e `public/termos.html`).
- `TermsPrivacyModal.tsx`, `LegalDisclaimerModal.tsx`, `FirstOpeningDisclaimerModal.tsx`: termos e avisos legais.
- `InstallPwaGate.tsx`: orientação para instalar o app.

**Receitas**
- `RecipeCard.tsx`, `RecipeDetail.tsx`, `StepByStepModal.tsx`.

**Módulos extras** (`components/modules/`)
- `Calendar30DaysModal`, `IngredientGuideModal`, `MeasuresGuideModal`, `ShoppingListsModal`, `TechniquesModal`.

**Interface geral**
- `BottomNav.tsx`, `ThemeSelector.tsx`, `FontSizeControls.tsx`.

## Contextos (`src/context/`)
| Contexto | Responsabilidade |
|---|---|
| `AuthContext` | Usuário logado, perfil, papel (admin ou não). Login com Google (`signInWithGoogle`), recuperação de senha (`recoveryPending`, `completePasswordRecovery`). |
| `SubscriptionContext` | Assinatura, `hasAccess`, `isPastDue`, Pix de renovação (`pendingRenewal`), criação e cancelamento. |
| `FavoritesContext` | Favoritos guardados no `localStorage`: uma chave para visitante (`neco_anon_favorites`) e uma por usuário (`neco_favs_<id>`). A tabela `user_favorites` existe no banco, mas o front não a usa hoje. |
| `RecentRecipesContext` | Receitas abertas recentemente. |
| `ThemeContext` | Tema claro e escuro. |
| `FontSizeContext` | Tamanho de fonte ajustável. |

Regra de acesso no front: `hasAccess` vale para `active`, `trialing` e `canceled` **enquanto** `periodo_atual_fim` estiver no futuro. Administradores sempre têm acesso.

**Quem não tem acesso não recebe nenhuma receita.** Em `App.tsx`, sem `hasAccess` (e sem admin) a lista de receitas fica vazia e a tela mostra o `PaywallView`. A **prévia de receitas** está só parcialmente implementada: o banco tem `recipes.is_preview` e políticas que liberam essas receitas para visitantes, e `recipeService.ts` as marca como prévia, mas `App.tsx` não as carrega para quem não tem acesso. Ver [pendencias.md](pendencias.md).

## Serviços e utilidades
- `services/recipeService.ts`: busca paginada e mapeamento do formato do banco para o formato da UI.
- `lib/supabase.ts`: cliente Supabase (`null` se as variáveis não estiverem configuradas).
- `utils/importer.ts`: importação de lotes de receitas por CSV e JSON, com validação (usado no Admin).
- `utils/guideMatcher.ts`: encontra ingredientes e técnicas citados no texto da receita, para linkar com os guias.

## Tipos (`src/types/`)
- `recipe.ts`: receita no formato da UI.
- `modules.ts`: itens dos guias de ingredientes.
- `subscription.ts`: planos (com preços), status de assinatura, `RenewalCharge`.
- `database.ts`: tipos gerados das tabelas.

## Dados estáticos (`src/data/`)
- `ingredientGuide.ts` e `extraModulesData.ts`: guias de ingredientes e módulos. Ficam no bundle.

## Preços: onde estão
- `src/types/subscription.ts` (`PLANS`): fonte de referência do front.
- `src/components/PaywallView.tsx`: ainda tem valores escritos à mão. Alinhar com `PLANS` numa próxima limpeza.
- Os valores reais de cobrança ficam nos planos da UvviPay (`UVVIPAY_PLAN_ID_MENSAL` e `UVVIPAY_PLAN_ID_ANUAL`).

## Testes
Não há testes automatizados no front. Ver [testes-e-ci.md](testes-e-ci.md).

## Tela de planos (`PaywallView.tsx`)
- Lista de benefícios, botão "Já tem conta? Fazer login" (largura total, 52 px, logo acima dos planos) e dois cartões de plano: mensal (R$ 9,90) e anual (R$ 89,00).
- O botão de login usa a lei de Fitts: alvo grande e próximo da área de decisão.

## Componente de guia (`GuideCard`, em `MoreView.tsx`)
- Card compacto com ícone, título, selo e descrição (até duas linhas).
- Gradientes com cores válidas do Tailwind. Contraste do texto entre 6,8:1 e 18:1.

## Tela Início (`HomeView.tsx`)
Ordem atual (22/12/2026): saudação, busca, **Receita do dia**, Vistas recentemente, Explore por Categorias.

## Tela de escolha do login (atual, 23/12/2026)
A ilustração (`public/brand/login-paisagem.jpg`) é o fundo do modal, em tela cheia. Os botões "Continuar com Google" e "Continuar com e-mail" e o rodapé ficam sobre a parte inferior, com degradê para o creme do app.

- Botão "Continuar com Google": usa `public/brand/google-g.png` (logo enviado pelo cliente, 40 × 40 px).
