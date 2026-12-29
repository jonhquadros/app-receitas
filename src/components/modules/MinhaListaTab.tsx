import React, { useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { lerLista, removerItem, limparLista, alternarComprado, ItemLista } from '../../utils/minhaLista';

// Aba "Minha lista": ingredientes escolhidos nas receitas, com marcação de comprado.
export const MinhaListaTab: React.FC = () => {
  const [itens, setItens] = useState<ItemLista[]>(() => lerLista());
  const [confirmarLimpar, setConfirmarLimpar] = useState(false);

  const atualizar = () => setItens(lerLista());

  if (itens.length === 0) {
    return (
      <div className="p-6">
        <p className="text-[17px] text-stone-700 dark:text-stone-300 leading-relaxed">
          Sua lista está vazia. Abra uma receita e toque em "Adicionar à lista de compras".
        </p>
      </div>
    );
  }

  const porReceita = itens.reduce<Record<string, ItemLista[]>>((acc, item) => {
    (acc[item.receita] ||= []).push(item);
    return acc;
  }, {});
  const comprados = itens.filter((i) => i.comprado).length;

  return (
    <div className="p-4 sm:p-6 space-y-5">
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
        <h3 className="text-[18px] font-bold text-stone-900 dark:text-stone-100">Minha lista</h3>
        <span className="text-[14px] font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          {comprados} de {itens.length} comprados
        </span>
      </div>

      {Object.entries(porReceita).map(([receita, lista]) => (
        <div key={receita} className="space-y-2">
          <p className="text-[16px] font-extrabold text-emerald-900 dark:text-emerald-300">{receita}</p>
          <ul className="space-y-2">
            {lista.map((item) => (
              <li
                key={item.id}
                className={`flex items-center gap-3 p-3 rounded-xl border ${
                  item.comprado
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800/80'
                    : 'bg-stone-50 dark:bg-stone-800/40 border-stone-200 dark:border-stone-700/60'
                }`}
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={!!item.comprado}
                  onClick={() => { alternarComprado(item.id); atualizar(); }}
                  className="flex-1 flex items-center gap-3 text-left min-h-[44px]"
                >
                  <span
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                      item.comprado
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-stone-400 bg-white dark:bg-stone-800'
                    }`}
                  >
                    {item.comprado && <Check className="w-4 h-4 stroke-[3]" />}
                  </span>
                  <span className={`text-[16px] ${item.comprado ? 'line-through text-stone-500 dark:text-stone-400' : 'text-stone-900 dark:text-stone-100'}`}>
                    {item.texto}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => { removerItem(item.id); atualizar(); }}
                  aria-label={`Remover ${item.texto}`}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-stone-600 hover:text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {confirmarLimpar ? (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setConfirmarLimpar(false)} className="min-h-[52px] rounded-2xl bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-bold text-[17px]">
            Não
          </button>
          <button type="button" onClick={() => { limparLista(); atualizar(); setConfirmarLimpar(false); }} className="min-h-[52px] rounded-2xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-[17px]">
            Sim, limpar
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirmarLimpar(true)} className="w-full min-h-[52px] rounded-2xl border-2 border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 font-bold text-[17px]">
          Limpar minha lista
        </button>
      )}
    </div>
  );
};
