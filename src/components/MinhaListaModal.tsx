import React, { useState } from 'react';
import { X, ShoppingCart, Trash2 } from 'lucide-react';
import { lerLista, removerItem, limparLista, ItemLista } from '../utils/minhaLista';

interface MinhaListaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MinhaListaModal: React.FC<MinhaListaModalProps> = ({ isOpen, onClose }) => {
  const [itens, setItens] = useState<ItemLista[]>([]);
  const [confirmarLimpar, setConfirmarLimpar] = useState(false);

  // Relê a lista sempre que o modal abre.
  React.useEffect(() => {
    if (isOpen) {
      setItens(lerLista());
      setConfirmarLimpar(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const porReceita = itens.reduce<Record<string, ItemLista[]>>((acc, item) => {
    (acc[item.receita] ||= []).push(item);
    return acc;
  }, {});

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="minha-lista-titulo"
        className="w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden rounded-3xl bg-white dark:bg-[#1E2220] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-emerald-950 text-white px-6 py-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-6 h-6 stroke-[2.5]" />
            <h2 id="minha-lista-titulo" className="text-[22px] font-extrabold">Minha lista de compras</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-emerald-100 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {itens.length === 0 ? (
            <p className="text-[17px] text-stone-700 dark:text-stone-300 leading-relaxed">
              Sua lista está vazia. Abra uma receita e toque em "Adicionar à lista de compras".
            </p>
          ) : (
            Object.entries(porReceita).map(([receita, lista]) => (
              <div key={receita} className="space-y-2">
                <p className="text-[16px] font-extrabold text-emerald-900 dark:text-emerald-300">{receita}</p>
                <ul className="space-y-2">
                  {lista.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"
                    >
                      <span className="text-[16px] text-stone-900 dark:text-stone-100">{item.texto}</span>
                      <button
                        type="button"
                        onClick={() => {
                          removerItem(item.id);
                          setItens(lerLista());
                        }}
                        aria-label={`Remover ${item.texto}`}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-stone-600 hover:text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>

        {itens.length > 0 && (
          <div className="p-6 border-t border-stone-200 dark:border-stone-800">
            {confirmarLimpar ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmarLimpar(false)}
                  className="min-h-[52px] rounded-2xl bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-bold text-[17px]"
                >
                  Não
                </button>
                <button
                  type="button"
                  onClick={() => {
                    limparLista();
                    setItens([]);
                    setConfirmarLimpar(false);
                  }}
                  className="min-h-[52px] rounded-2xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-[17px]"
                >
                  Sim, limpar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmarLimpar(true)}
                className="w-full min-h-[52px] rounded-2xl border-2 border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 font-bold text-[17px]"
              >
                Limpar lista
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
