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

## 6. Entregas recebidas (2026-12-01)

### Mascote Seu Neco — `Code_Generated_Image.png`
- Dimensões: 1024 × 1024 px, RGBA, **fundo transparente**. Atende.
- Cores principais: `#2C1E16` (contorno, olhos, camisa), `#E8B86B` (chapéu e pele), `#FAF6EE` (barba e bigode). São as três cores da paleta enviada. Atende à regra de 3 cores.
- Tons intermediários encontrados nas bordas são anti-aliasing, não cores do desenho.
- Pendência: o desenho não foi revisado como vetor (é imagem raster). Para o ícone de 512 px e para telas de até 200 px, serve. Se for usado em tamanhos grandes, pedir a versão SVG.

### Ilustração de login — `Gemini_Generated_Image_54zs1h54zs1h54zs.jpg`
- Dimensões: 896 × 1200 px, JPG, fundo opaco, proporção 0,75.
- **Não atende** a especificação em três pontos:
  1. A proporção pedida é 390:422 (0,92). É preciso cortar, e o corte perde parte da cena.
  2. A resolução (896 px de largura) é menor que os 1170 px pedidos para 3×. Vai ser ampliada nas telas de alta densidade.
  3. O conteúdo é uma varanda com fogão, galinhas e mesa, não o sol nascendo atrás de colinas. O sol aparece só de forma parcial, à esquerda.
- Decisão necessária: usar esta cena (com corte), ou gerar outra imagem com o sol nascendo atrás de colinas na proporção 390:422.

### Mockup da tela de login (Fase 2, rascunho)
- Arquivos: `mockup-login-390x844.png` (1×) e `mockup-login-390x844@3x.png` (1170 × 2532).
- Metade superior: ilustração cortada em 390 × 422. Metade inferior: botão "Continuar com Google", selo "Último usado", link "Continuar com e-mail" e rodapé com privacidade e termos em 14 px.
- Não é código. Não foi aplicado no app.

## 7. Decisões abertas a partir das entregas
1. **Ilustração de login:** usar a cena atual (com corte) ou gerar uma nova com o sol nascendo atrás de colinas?
2. **Botão principal do login:** o botão do Google, pela identidade visual exigida pelo Google, é neutro (branco, com o logo). A regra 1 pede que o destaque `#0b8f68` fique só no botão principal. Escolher: (a) Google neutro como principal, sem destaque; ou (b) o destaque no botão de e-mail, e o Google neutro ao lado.
3. **Mascote no login:** a especificação não coloca o mascote na tela de login. Confirmar.
