# Plano: modo guiado com cronômetro e metade/dobro

Plano para expandir o "Modo passo a passo (guiado)" que já existe. **Nenhuma alteração de código foi feita.** Este documento precisa de aprovação antes da implementação.

## Situação atual (verificado em 29/12/2026)
- `StepByStepModal.tsx` (138 linhas): navega entre os passos, com barra de progresso e botões anterior e próximo. Não tem cronômetro, leitura em voz alta, ajuste de quantidade nem controle de tela.
- Ingredientes e passos são **texto livre** no banco (ex.: "300 ml de água filtrada", "1 colher de chá rasa de flores secas de alfazema culinária").
- Rendimento (`yield`) é um texto de exibição (ex.: "1 litro"), não um número.

## Premissas técnicas
1. **Metade e dobro dependem de interpretar o texto.** Quantidades com número no início ("300 ml", "2 xícaras", "1 colher de sopa") podem ser multiplicadas. Casos como "a gosto", "1 pitada", "1/2 limão", "1 maço ou 30 g seco" e "1 rizoma médio (100 g)" precisam de regra própria ou ficam sem ajuste.
2. **Cronômetro depende de encontrar tempo no texto do passo.** Passos com "por 10 minutos", "deixe em infusão por 15 min" ou "10 a 15 minutos" podem ganhar um botão de cronômetro. Se o passo não tiver tempo, não mostra o botão.
3. **Leitura em voz alta:** a API do navegador (speechSynthesis) funciona em celulares e computadores atuais, com vozes em português disponíveis conforme o aparelho.
4. **Manter a tela acesa:** a API de Wake Lock funciona em Android e em iPhone com versões recentes. Onde não existir, o app avisa e não trava.

## Proposta por etapa

### Etapa 1: cronômetro nos passos com tempo
- Botão grande "Iniciar 10 min" quando o passo tiver tempo.
- Contagem regressiva visível, com aviso sonoro e visual ao terminar.
- Continua funcionando se a pessoa passar para o próximo passo.
- Critério: receitas com tempo nos passos mostram o botão; receitas sem tempo não mostram nada.

### Etapa 2: metade e dobro
- Seletor "Receita: normal | metade | dobro" dentro do modo guiado.
- Quantidades com número inicial são multiplicadas. O texto mantém a unidade.
- Casos não convertidos aparecem com aviso: "Ajuste este item por conta própria."
- Não altera o rendimento de forma numérica (fica como texto, com a indicação "aprox.").

### Etapa 3: leitura em voz alta e tela acesa
- Botão "Ouvir este passo" e "Ouvir a receita".
- Tela que não apaga durante o preparo (com aviso quando não for possível).

## Decisões necessárias
1. **Metade e dobro:** aprova a conversão automática das quantidades com número inicial, com aviso nos casos que não converter?
2. **Cronômetro:** aprova o botão só quando o passo tiver tempo escrito?
3. **Voz e tela acesa:** entram na primeira versão ou depois da etapa 1?
4. **Ordem:** começar pela etapa 1 (cronômetro), que é a de menor risco?

## Cuidados
- Não usar linguagem de dose ou de tratamento nas instruções ou nos avisos. Cronômetro é apenas para o tempo de preparo (ex.: infusão).
- Os textos de cada passo continuam os mesmos no banco. A conversão de quantidades acontece só na tela.
- Testar com receitas reais de cada categoria antes de publicar.

## Critério de pronto
- Uma pessoa de 60 anos consegue iniciar um cronômetro, trocar para dobro e ouvir um passo sem ajuda.
- Nenhuma quantidade convertida aparece errada sem aviso.

## Status
- Decisões aprovadas em 29/12/2026: as quatro.
- Etapa 1 (cronômetro): implementada, aguardando teste no preview.
- Etapa 1 (cronômetro): testada no preview e aprovada.
- Etapa 2 (metade e dobro): testada no preview e aprovada.
- Etapa 3 (voz e tela acesa): testada no preview e aprovada.
- **Plano concluído em 29/12/2026.** Não há etapa 4 neste plano. Ajusta a lista de ingredientes; os passos mantêm as quantidades originais.
- Etapa 3 (voz e tela acesa): usar recursos gratuitos do navegador (Web Speech e Wake Lock), sem serviço pago.
