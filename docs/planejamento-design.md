# Planejamento de design — Seu Neco

Plano em fases. **Nenhuma alteração no app acontece sem aprovação da fase anterior.** Cada fase registra o que foi feito em [changelog.md](changelog.md).

## Princípios
- Público de 35 a 65 anos: texto grande, alvos de toque amplos (mínimo 44 px), contraste alto, pouca animação.
- Identidade: verde natural. Cor de destaque única `#0b8f68`. Fundo creme `#FAF8F5`. Preto esverdeado.
- Clareza antes de estilo. Elementos com função (como a numeração de passos das receitas) não são removidos.
- Login e pagamento são telas de confiança: sem decoração desnecessária.

## Status das fases

| Fase | Objetivo | Status |
|---|---|---|
| 1. Diagnóstico | Ler a paleta, avaliar as 5 regras e os 20 sinais, levantar decisões | **Concluída** (somente leitura). Relatório: `fase1-diagnostico-design.md`. |
| Decisões | Responder às 7 perguntas da Fase 1 | **Concluída** em 2026-12-01 (ver [decisoes.md](decisoes.md)). |
| 1b. Especificação de imagens | Definir formato, tamanho e cores do mascote e da ilustração de login | **Em andamento** (ver [especificacao-imagens.md](especificacao-imagens.md)). |
| 2. Tela de login | Tela única com Google e e-mail, ilustração no topo, selo "Último usado", recuperação de senha com nova senha. | **Concluída** em 2026-12-01 (validada no preview). Pendente só o logo oficial do Google, antes de produção. |
| 3. Regras de design | Aplicar as 5 regras tela por tela, com antes e depois | Aguardando a Fase 2. |
| 4. Levantamento de sinais | Listar onde aparecem os sinais de IA restantes. Sem remover nada antes da aprovação. | Aguardando a Fase 3. |

## Fase 2 — tela de login (escopo aprovado)
- Métodos: e-mail e senha (atual) + Google. Apple fora desta fase.
- Layout: metade superior com a ilustração de paisagem e sol nascendo; metade inferior com os botões.
- Botões principais: "Continuar com Google" e "Continuar com e-mail". Recuperação de senha e cadastro com nome continuam disponíveis.
- Rodapé: links de Política de Privacidade e Termos de Uso, em tamanho legível (não em letra pequena).
- Selo "Último usado" no método do último login, guardado no próprio dispositivo.
- Sem texto de boas-vindas. Sem abas.
- Mockup de 390×844 (iPhone) antes de qualquer alteração no código.

## Riscos e pontos de atenção
- Login com Google exige configurar o provedor no Supabase e um cliente OAuth no Google Cloud. Isso depende de acesso aos painéis.
- Cadastro com nome: o login social não coleta nome. Definir onde o nome é pedido no primeiro acesso.
- Recuperação de senha precisa continuar no fluxo de e-mail.
- Apple: quando o app for nativo, o botão passa a ser obrigatório se houver outro login de terceiros. Fase própria.
- Mudança de login mexe em autenticação: testar cadastro, entrada, recuperação e sessão antes de publicar.

## Critérios de aceite por fase
- **Fase 2:** mockup aprovado; fluxo de entrada, cadastro e recuperação testado; texto legível em 390 px; alvos de toque de 44 px ou mais.
- **Fase 3:** cada tela com antes e depois aprovado; regra 1 (destaque único) verificada; sem preto ou branco puros.
- **Fase 4:** lista de ocorrências com tela e elemento; nada removido sem aprovação.
