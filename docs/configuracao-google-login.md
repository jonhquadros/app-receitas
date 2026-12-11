# Configuração do login com Google

Passo a passo para habilitar "Continuar com Google" no Seu Neco. Parte 1 fica no Google Cloud Console. Parte 2 fica no painel do Supabase. A implementação no código é a Fase 2 e só começa depois destes passos.

## Dados fixos deste projeto
| Item | Valor |
|---|---|
| Projeto Supabase | `alvmzypczzwzotjnvflc` |
| URL do Supabase | `https://alvmzypczzwzotjnvflc.supabase.co` |
| URI de redirecionamento (Google) | `https://alvmzypczzwzotjnvflc.supabase.co/auth/v1/callback` |
| Produção (Vercel) | `https://app-receitas-kappa.vercel.app` (domínio do projeto `app-receitas`, confirmado no Vercel) |
| Preview da branch (Vercel) | `https://app-receitas-git-pagamento-uvvipay-jonhquadros-7913.vercel.app` |
| Desenvolvimento local | `http://localhost:3000` (porta do `npm run dev`) |

## Parte 1 — Google Cloud Console

1. Acesse https://console.cloud.google.com com a conta Google que ficará responsável pelo app.
2. No seletor de projetos (topo), clique em **Novo projeto**. Nome sugerido: `Seu Neco`.
3. Menu **APIs e serviços → Tela de consentimento OAuth**:
   - Tipo de usuário: **Externo**.
   - Nome do app: `Seu Neco — Receitas Naturais`.
   - E-mail de suporte: um e-mail que você acompanha.
   - Logotipo (opcional): versão do mascote com 120 × 120 px.
   - Domínios autorizados: `supabase.co`.
   - Links de página inicial, política de privacidade e termos: os endereços publicados do app. **Pendentes**: a política e os termos ainda precisam estar publicados (ver `pendencias.md`).
   - Escopos: `email`, `profile` e `openid`. São os padrões e não exigem verificação do Google.
   - Usuários de teste: adicione o seu e-mail. Enquanto o app estiver em "Teste", só esses usuários conseguem entrar.
4. Menu **APIs e serviços → Credenciais → Criar credenciais → ID do cliente do OAuth**:
   - Tipo de aplicativo: **Aplicativo da Web**.
   - Nome: `Seu Neco — Supabase`.
   - Origens JavaScript autorizadas: as três URLs da tabela acima (produção, preview e localhost).
   - URIs de redirecionamento autorizados: **somente** `https://alvmzypczzwzotjnvflc.supabase.co/auth/v1/callback`.
   - Clique em **Criar**. Anote o **ID do cliente** e o **Segredo do cliente**.
5. Depois dos testes, em **Tela de consentimento OAuth**, clique em **Publicar aplicativo**.

> **Segurança:** o Segredo do cliente é uma senha. Não envie em conversas, e-mails ou commits. Cole direto no painel do Supabase (Parte 2). Se ele vazar, gere outro no Google e substitua.

## Parte 2 — Painel do Supabase

1. Abra o projeto `alvmzypczzwzotjnvflc` no painel do Supabase.
2. Menu **Authentication → Sign In / Providers** (também chamado de *Providers*, conforme a versão do painel).
3. Localize **Google**, ative o provedor e cole:
   - **Client ID**: o ID do cliente do passo 4 da Parte 1.
   - **Client Secret**: o segredo do cliente, colado direto aqui.
4. Salve. O painel mostra a **Callback URL**. Confirme que é `https://alvmzypczzwzotjnvflc.supabase.co/auth/v1/callback`, a mesma cadastrada no Google.
5. Menu **Authentication → URL Configuration**:
   - **Site URL**: `https://app-receitas-kappa.vercel.app` (produção).
   - **Redirect URLs**: adicione
     - `https://app-receitas-kappa.vercel.app/**`
     - `https://app-receitas-git-pagamento-uvvipay-jonhquadros-7913.vercel.app/**`
     - `http://localhost:3000/**`

   Sem esses endereços, o Supabase recusa o retorno do login e a pessoa cai em erro.

## Parte 3 — Conferência

Depois dos passos acima, me avise e eu implemento a Fase 2. Os testes que você vai fazer no preview da Vercel são:

1. Tocar em "Continuar com Google" e escolher uma conta de teste.
2. Voltar ao app já logado.
3. Confirmar que o perfil foi criado (nome e e-mail vêm do Google).
4. Sair e entrar de novo: o selo "Último usado" deve aparecer no botão do Google.
5. Entrar com e-mail e senha continua funcionando.
6. Conferir se a primeira conta criada continua sendo a administradora, se a regra existir no banco. Esse ponto eu confirmo no código antes do teste.

## Erros comuns
| Mensagem | Causa | Solução |
|---|---|---|
| `redirect_uri_mismatch` | URI de redirecionamento diferente da cadastrada | Conferir a callback no Google (sem barra no fim, exatamente igual). |
| `Access blocked: app not verified` ou acesso negado | App em "Teste" e conta fora da lista | Adicionar a conta em Usuários de teste ou publicar o app. |
| Volta ao app e não loga | Redirect URL do Supabase não cadastrada | Adicionar o endereço em URL Configuration. |
| Erro de origem no navegador | Origem JavaScript não cadastrada no Google | Adicionar a origem em Origens JavaScript autorizadas. |
| Login funciona, mas volta para outro domínio (ex.: `app-receitas-jonhquadros-7913.vercel.app`) | O endereço do preview não está em **Redirect URLs** no Supabase, então o Supabase usa a **Site URL** | Em Authentication → URL Configuration, adicionar `https://app-receitas-git-pagamento-uvvipay-jonhquadros-7913.vercel.app/**` em Redirect URLs e conferir se a Site URL é `https://app-receitas-kappa.vercel.app`. Salvar e testar de novo. |
