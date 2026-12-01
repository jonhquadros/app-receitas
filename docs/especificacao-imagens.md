# Especificação das imagens

Documento para quem vai criar as imagens do app. Valores de referência do iPhone: tela de 390×844 pontos. Imagens para tela devem ser entregues em 3× (resolução de telas Retina).

## 1. Mascote Seu Neco
| Item | Especificação |
|---|---|
| Formato preferido | **SVG** (vetor). Alternativa: PNG. |
| Tamanho de referência | **1024 × 1024 px**, quadrado. |
| Fundo | **Transparente**. |
| Margem de segurança | Deixar pelo menos 10% de margem em todos os lados. |
| Estilo | Vetor chapado, contorno grosso, sem gradiente, sem sombra. |
| Cores | **No máximo 3 cores**, contando o contorno. |
| Cor sugerida para contorno | Preto esverdeado (ver seção 4). |
| Uso no app | Até cerca de 200 px de altura em telas. |
| Ícone do app | Derivado do mascote em 512 × 512 px, sem transparência, com fundo creme `#FAF8F5`. |

Regra: o desenho precisa ser legível em tamanho pequeno (60 px). Evitar detalhes finos.

## 2. Ilustração de login (paisagem)
| Item | Especificação |
|---|---|
| Função | Metade superior da tela de login: sol nascendo atrás de colinas. |
| Área de referência | 390 × 422 pontos (metade de 390 × 844). |
| Tamanho de entrega | **1170 × 1266 px** (3×). Ou SVG com viewBox 390 × 422. |
| Fundo | Pode ser sólido ou com o céu. Sem texto dentro da imagem. |
| Cores | Pode usar tons verde claro e calmo, combinando com branco quente. Usar a cor de destaque `#0b8f68` apenas se for o elemento principal (sol), por causa da regra de cor única. |
| Estilo | Vetor chapado, sem textura, sem brilho borrado. |
| Peso | Até 150 KB se for PNG; SVG preferido. |

## 3. Ilustrações de telas de pagamento
- Tema próprio em tons de verde claro calmo, com branco quente.
- Sem personagem na tela de pagamento. O mascote aparece só em telas de conteúdo ou no ícone.
- Especificação a definir na Fase 3 (regras de design), após o mockup do login.

## 4. Paleta de referência
| Papel | Valor | Observação |
|---|---|---|
| Destaque (única) | `#0b8f68` | Botão principal de cada tela. |
| Fundo claro | `#FAF8F5` | Creme, identidade. |
| Preto da marca | Preto puxado para verde escuro | Valor exato a definir na Fase 3. Não usar `#000` nem azul marinho. |
| Branco quente | `#FAF8F5` ou mais quente | Não usar `#FFF`. |
| Verde claro calmo | A definir | Para o tema de pagamento. Sugestão: partir de `#E8F3EE` e ajustar no mockup. |

Valores finais de preto e verde claro serão definidos no mockup da Fase 2, e não devem ser usados em produção antes da aprovação.

## 5. Entrega
- Nome dos arquivos: `seu-neco-mascote.svg`, `login-paisagem.svg` (ou PNG em 3×).
- Colocar em `public/brand/` depois de aprovado. Nada entra no repositório antes da aprovação.
- Informar as cores usadas no desenho do mascote, para conferir a regra de três cores.
