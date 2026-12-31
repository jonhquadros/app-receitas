import React, { useEffect, useMemo, useState } from 'react';
import { Check, Trash2, Search, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  listarItens,
  adicionarProdutos,
  alternarComprado,
  removerItem,
  limparLista,
  catalogoProdutos,
  importarLocal,
  ItemLista,
} from '../../utils/minhaLista';

const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Aba "Minha lista": produtos das receitas, marcação de comprados, sincronizada entre aparelhos.
export const MinhaListaTab: React.FC = () => {
  const { user } = useAuth();
  const [itens, setItens] = useState<ItemLista[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [termo, setTermo] = useState('');
  const [catalogo, setCatalogo] = useState<string[]>([]);
  const [confirmarLimpar, setConfirmarLimpar] = useState(false);

  const carregar = async () => {
    try {
      setErro(null);
      setItens(await listarItens());
    } catch (e: any) {
      setErro(e?.message || 'Não foi possível carregar sua lista.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setCarregando(false);
      return;
    }
    (async () => {
      await importarLocal();
      await carregar();
      try {
        setCatalogo(await catalogoProdutos());
      } catch {
        /* a busca fica indisponível, a lista continua funcionando */
      }
    })();
  }, [user]);

  const sugestoes = useMemo(() => {
    const t = semAcento(termo.trim());
    if (t.length < 2) return [];
    return catalogo.filter((p) => semAcento(p).includes(t)).slice(0, 20);
  }, [termo, catalogo]);

  const acao = async (fn: () => Promise<unknown>) => {
    try {
      setErro(null);
      await fn();
      await carregar();
    } catch (e: any) {
      setErro(e?.message || 'Não foi possível salvar. Tente de novo.');
    }
  };

  if (!user) {
    return (
      <div className="p-6">
        <p className="text-[17px] text-stone-700 dark:text-stone-300 leading-relaxed">
          Entre na sua conta para ver e salvar sua lista de compras. Ela fica disponível em todos os seus aparelhos.
        </p>
      </div>
    );
  }

  if (carregando) {
    return <div className="p-6 text-[17px] text-stone-700 dark:text-stone-300">Carregando sua lista...</div>;
  }

  const porReceita = itens.reduce<Record<string, ItemLista[]>>((acc, item) => {
    const chave = item.receita ?? 'Itens adicionados por você';
    (acc[chave] ||= []).push(item);
    return acc;
  }, {});
  const comprados = itens.filter((i) => i.comprado).length;

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {erro && (
        <p role="alert" className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 text-[15px]">{erro}</p>
      )}

      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
        <h3 className="text-[18px] font-bold text-stone-900 dark:text-stone-100">Minha lista</h3>
        <span className="text-[14px] font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          {comprados} de {itens.length} comprados
        </span>
      </div>

      <div className="space-y-2">
        <label htmlFor="busca-produto" className="block text-[16px] font-bold text-stone-800 dark:text-stone-200">
          Adicionar produto
        </label>
        <div className="relative">
          <Search className="w-5 h-5 text-stone-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            id="busca-produto"
            type="text"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Digite: limão, hortelã, gengibre..."
            className="w-full min-h-[54px] pl-12 pr-4 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-[16px] text-stone-900 dark:text-stone-100"
          />
        </div>
        {termo.trim().length >= 2 && (
          <div className="rounded-xl border border-stone-200 dark:border-stone-800 divide-y divide-stone-200 dark:divide-stone-800 max-h-[260px] overflow-y-auto">
            {sugestoes.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => acao(() => adicionarProdutos(null, [p]))}
                className="w-full min-h-[48px] px-4 flex items-center justify-between gap-3 text-left text-[16px] text-stone-900 dark:text-stone-100 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
              >
                <span>{p}</span>
                <Plus className="w-5 h-5 text-emerald-700 shrink-0" />
              </button>
            ))}
            {sugestoes.length === 0 && (
              <button
                type="button"
                onClick={() => acao(() => adicionarProdutos(null, [termo.trim()]))}
                className="w-full min-h-[48px] px-4 flex items-center justify-between gap-3 text-left text-[16px] text-stone-900 dark:text-stone-100 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
              >
                <span>Adicionar "{termo.trim()}"</span>
                <Plus className="w-5 h-5 text-emerald-700 shrink-0" />
              </button>
            )}
          </div>
        )}
      </div>

      {itens.length === 0 && (
        <p className="text-[17px] text-stone-700 dark:text-stone-300 leading-relaxed">
          Sua lista está vazia. Digite um produto acima ou abra uma receita e toque em "Adicionar à lista de compras".
        </p>
      )}

      {Object.entries(porReceita).map(([grupo, lista]) => (
        <div key={grupo} className="space-y-2">
          <p className="text-[16px] font-extrabold text-emerald-900 dark:text-emerald-300">{grupo}</p>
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
                  aria-checked={item.comprado}
                  onClick={() => acao(() => alternarComprado(item.id, !item.comprado))}
                  className="flex-1 flex items-center gap-3 text-left min-h-[44px]"
                >
                  <span
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                      item.comprado ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-stone-400 bg-white dark:bg-stone-800'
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
                  onClick={() => acao(() => removerItem(item.id))}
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

      {itens.length > 0 &&
        (confirmarLimpar ? (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setConfirmarLimpar(false)} className="min-h-[52px] rounded-2xl bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-bold text-[17px]">
              Não
            </button>
            <button
              type="button"
              onClick={() => { setConfirmarLimpar(false); acao(() => limparLista()); }}
              className="min-h-[52px] rounded-2xl bg-rose-700 hover:bg-rose-800 text-white font-bold text-[17px]"
            >
              Sim, limpar
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmarLimpar(true)} className="w-full min-h-[52px] rounded-2xl border-2 border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 font-bold text-[17px]">
            Limpar minha lista
          </button>
        ))}
    </div>
  );
};
