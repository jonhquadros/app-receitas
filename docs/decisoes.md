# Registro de decisões

Formato: data, decisão, motivo e quem decidiu. Decisões técnicas e de produto. Quando uma decisão for revista, registrar uma nova entrada em vez de apagar a antiga.

| Data | Decisão | Motivo | Quem |

> Datas marcadas como `nov/2026` foram registradas sem o dia exato. Ajustar quando houver registro.
|---|---|---|---|
| nov/2026 | Pagamento via UvviPay, abandonando Stripe e Paddle. | Motivo não registrado no histórico. | Cliente |
| nov/2026 | Liberação de acesso **somente** pelo webhook. | A resposta da criação não garante pagamento. | Técnica |
| nov/2026 | Pix Automático como forma padrão. Pix a cada renovação também disponível. | Definido pelo cliente. Recomendação técnica registrada: Pix Automático reduz churn por esquecimento. | Cliente |
| nov/2026 | Cartão de crédito fica desabilitado ("Em breve"). | Exige aprovação de escopo PCI (comentário no código). Mantido nas decisões seguintes. | Cliente |
| nov/2026 | Uma linha de assinatura por usuário (`upsert` por `user_id`). | Simplicidade. Histórico completo fica para depois. | Cliente |
| nov/2026 | Trava: não criar segunda assinatura enquanto a atual está `active`, `trialing` ou `past_due`. | Evita cobrança duplicada sem registro no app. A UvviPay só bloqueia o mesmo plano. | Técnica |
| nov/2026 | Preços: mensal R$ 9,90, anual R$ 89,00. | Valores definidos pelo cliente. | Cliente |
| nov/2026 | **Sem carência.** `past_due` corta o acesso na hora. | Cliente pediu remoção da carência. | Cliente |
| nov/2026 | Carência de 3 dias removida da criação (`grace_period_days`). | Consequência da decisão acima. | Cliente |
| nov/2026 | Cancelamento mantém acesso até o fim do período já pago. | Quem já pagou mantém o acesso que comprou. Decisão do cliente. | Cliente |
| nov/2026 | Estorno e chargeback cortam o acesso na hora e cancelam a cobrança na UvviPay. | Não manter acesso de quem não pagou. Evitar nova cobrança. | Técnica |
| nov/2026 | Pop-up de confirmação no cancelamento, com data do fim do acesso e caixa de leitura obrigatória. | Clareza e proteção jurídica (pedido do cliente). | Cliente |
| nov/2026 | Remover Stripe do repositório e desativar as funções publicadas (410). | Pagamento agora é só UvviPay. Reduz superfície de ataque. | Cliente |
| nov/2026 | Limpeza automática das tabelas de apoio (pg_cron diário). | Crescimento das tabelas de eventos e limites. | Técnica |
| nov/2026 | Não revogar EXECUTE de `is_admin` e `has_active_subscription` para `authenticated`. | As políticas de RLS de receitas dependem delas. | Técnica |
| nov/2026 | Job de checagem de tipos das funções da UvviPay: não bloqueante por enquanto. | Ver o resultado no PR antes de tornar obrigatório. | Técnica |
| nov/2026 | `package-lock.json` fora do repositório (`.gitignore`). | O projeto usa npm no CI sem lock commitado. Evita commit acidental. | Técnica |
| nov/2026 | Branch `pagamento-uvvipay` será a branch de produção. | Decisão do cliente. O PR #3 (base `main`) só será mesclado com aprovação explícita. | Cliente |
| nov/2026 | Não ligar a prévia de receitas por enquanto (pendente). | A prévia existe no banco mas a tela não a usa. Decisão sobre o produto pendente. | — |

| 2026-12-01 | Público-alvo: 35 a 65 anos (substitui 40 a 60). | Decisão do cliente. Afeta tamanho de texto, alvos de toque e contraste. | Cliente |
| 2026-12-01 | Cor de destaque única: `#0b8f68` (esmeralda). Usada só no botão principal de cada tela. | Cor da marca e do ícone do app. Regra 1 do design. | Cliente |
| 2026-12-01 | Preto da marca: preto puxado para verde escuro (não azul marinho). Substitui o `#1E2220` onde for pura neutralidade. | Não quebrar a identidade verde. Regra 3 do design. | Cliente |
| 2026-12-01 | Telas de pagamento com tema próprio, em tons de verde claro calmo combinando com branco quente. | Distinguir o momento de pagamento. Regra 2 do design. | Cliente |
| 2026-12-01 | Login: manter e-mail e senha e acrescentar Google. Apple fica para depois (quando o app for nativo). | Login social sem exigir conta Apple agora. | Cliente |
| 2026-12-01 | Fundo creme (`#FAF8F5`) mantido como identidade. Removido da lista de sinais de IA. | É a cor de fundo do app, não um sinal de design genérico. | Cliente |
| 2026-12-01 | Mascote Seu Neco: ilustração criada pelo cliente, com regras de formato e cores (ver `docs/especificacao-imagens.md`). | Personagem central da voz do app. | Cliente |
| 2026-12-01 | Planejamento de design em fases, com aprovação antes de cada alteração (ver `docs/planejamento-design.md`). | Evitar mudanças em lote sem diagnóstico. | Cliente |

| 2026-12-01 | Mockup de login gerado antes de qualquer alteração no código (Fase 2). | Seguir o planejamento: aprovar o visual antes de implementar. | Técnica |

| nov/2026 | Prévia de receitas removida: visitantes não leem nenhuma receita. A coluna `is_preview` fica no banco, sem efeito. | Decisão do cliente (22/12/2026). Mais receitas serão adicionadas além de 350. | Cliente |

| 2026-12-29 | Títulos exibidos em caixa normal (dado no banco não muda). | Decisão do cliente. | Cliente |
| 2026-12-29 | Lista de compras guardada no aparelho, a partir de botão dentro da receita. | Decisão do cliente. Sem sincronização entre aparelhos por enquanto. | Cliente |
| 2026-12-29 | Sem alteração em "detox" e na linguagem de uso tradicional. | Decisão do cliente. | Cliente |

| 2026-12-30 | Expansão para app completo de alimentação (comidas, planejamento, nutrição) adiada. Só depois de clientes ativos e faturamento. Foco atual: melhorias do app de receitas atuais. | Decisão do cliente. Plano de referência em `plano-app-alimentacao.md`. | Cliente |

## Decisões pendentes
Ver [pendencias.md](pendencias.md), seção "Decisões em aberto".
