# Fase 2 — Tela de login (implementada)

Status: **implementada, aguardando teste no preview.** Nenhum merge em produção.

## O que mudou
| Arquivo | Mudança |
|---|---|
| `src/context/AuthContext.tsx` | Nova função `signInWithGoogle` (OAuth, redireciona para o Google e volta ao app). |
| `src/components/AuthModal.tsx` | Tela única de escolha: ilustração no topo (390:422), botão "Continuar com Google", link "Continuar com e-mail", rodapé com privacidade e termos. Selo "Último usado" guardado em `localStorage` (`neco_last_login_method`). E-mail e senha viram uma etapa com botão "Voltar". |
| `public/brand/login-paisagem.jpg` | Ilustração aprovada, cortada em 896 × 970 (proporção 390:422). |
| `supabase/migration_google_login_nome.sql` | Trigger de perfil aceita o nome vindo do Google (`full_name` e `name`). Aplicada no banco. |

## Regras mantidas
- Primeira conta criada continua sendo administradora.
- Login e cadastro por e-mail e senha continuam iguais.
- Recuperação de senha continua em "Esqueci minha senha", dentro da etapa de e-mail.
- Cadastro por e-mail continua pedindo nome.

## Decisões aplicadas (confirmar)
- **Botão do Google:** neutro (fundo branco) com borda de 2 px na cor de destaque `#0b8f68`. Esta é a interpretação (a) de "Google neutro com destaque". Se preferir outra, é um ajuste visual.
- **Título:** a tela de escolha não tem título nem texto de boas-vindas.
- **Mascote:** fora da tela de login.

## Pendências desta fase
- [ ] **Logo oficial do Google** no lugar da letra "G" provisória (`TODO` no código). A marca exige o logo oficial antes de publicar.
- [ ] Teste no preview: login com Google, retorno ao app, perfil criado com o nome do Google, selo "Último usado", login por e-mail.
- [ ] Publicar o app no Google Cloud (depois dos testes) e publicar política e termos.
- [ ] Apple: fase separada, quando o app for nativo.

## Teste sugerido (preview)
1. Abrir o preview e tocar em "Continuar com Google". Escolher uma conta de teste.
2. Voltar ao app logado, com o nome da conta Google no perfil.
3. Sair e abrir o login de novo: o selo "Último usado" deve estar no Google.
4. Tocar em "Continuar com e-mail", entrar com e-mail e senha. O selo passa para "e-mail".
5. "Voltar" retorna à tela de escolha. "Esqueci minha senha" envia o e-mail.
