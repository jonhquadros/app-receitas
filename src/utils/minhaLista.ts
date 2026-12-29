import { supabase, isSupabaseConfigured } from '../lib/supabase';

// Lista de compras da conta (tabela public.minha_lista). Cada pessoa vê só a própria lista.
export type ItemLista = { id: string; texto: string; receita: string | null; comprado: boolean };

type Linha = { id: string; texto: string; receita_titulo: string | null; comprado: boolean };

const CHAVE_LOCAL = 'neco_minha_lista';

function cliente() {
  if (!isSupabaseConfigured() || !supabase) throw new Error('Serviço indisponível no momento.');
  return supabase;
}

async function usuarioId(): Promise<string> {
  const { data } = await cliente().auth.getUser();
  const id = data.user?.id;
  if (!id) throw new Error('Entre na sua conta para usar a lista de compras.');
  return id;
}

const paraItem = (l: Linha): ItemLista => ({
  id: l.id,
  texto: l.texto,
  receita: l.receita_titulo,
  comprado: l.comprado,
});

export async function listarItens(): Promise<ItemLista[]> {
  const { data, error } = await cliente()
    .from('minha_lista')
    .select('id,texto,receita_titulo,comprado')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return ((data as Linha[]) || []).map(paraItem);
}

// Adiciona produtos. Não repete o mesmo produto para a mesma receita (ou manual).
export async function adicionarProdutos(receita: string | null, textos: string[]): Promise<number> {
  const db = cliente();
  const userId = await usuarioId();
  const existentes = await listarItens();
  const chave = (t: string, r: string | null) => `${(r ?? '').toLowerCase()}|${t.trim().toLowerCase()}`;
  const vistos = new Set(existentes.map((i) => chave(i.texto, i.receita)));
  const novos: { user_id: string; texto: string; receita_titulo: string | null; comprado: boolean }[] = [];
  for (const bruto of textos) {
    const texto = bruto.trim().slice(0, 300);
    if (!texto) continue;
    const k = chave(texto, receita);
    if (vistos.has(k)) continue;
    vistos.add(k);
    novos.push({ user_id: userId, texto, receita_titulo: receita, comprado: false });
  }
  if (novos.length > 0) {
    const { error } = await db.from('minha_lista').insert(novos);
    if (error) throw error;
  }
  return novos.length;
}

export const adicionarIngredientes = (receita: string, ingredientes: string[]) =>
  adicionarProdutos(receita, ingredientes);

export async function alternarComprado(id: string, comprado: boolean): Promise<void> {
  const { error } = await cliente().from('minha_lista').update({ comprado }).eq('id', id);
  if (error) throw error;
}

export async function removerItem(id: string): Promise<void> {
  const { error } = await cliente().from('minha_lista').delete().eq('id', id);
  if (error) throw error;
}

export async function limparLista(): Promise<void> {
  const { error } = await cliente().from('minha_lista').delete().not('id', 'is', null);
  if (error) throw error;
}

// Catálogo: todos os produtos (ingredientes) das receitas, sem repetir. Lido em páginas.
let catalogoCache: string[] | null = null;
export async function catalogoProdutos(): Promise<string[]> {
  if (catalogoCache) return catalogoCache;
  const db = cliente();
  const unicos = new Map<string, string>();
  const pagina = 1000;
  for (let de = 0; ; de += pagina) {
    const { data, error } = await db.from('recipe_ingredients').select('texto').range(de, de + pagina - 1);
    if (error) throw error;
    const linhas = (data as { texto: string }[]) || [];
    for (const l of linhas) {
      const t = (l.texto || '').trim();
      if (t && !unicos.has(t.toLowerCase())) unicos.set(t.toLowerCase(), t);
    }
    if (linhas.length < pagina) break;
  }
  catalogoCache = [...unicos.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return catalogoCache;
}

// Migração única: itens guardados no aparelho (versão anterior) vão para a conta.
export async function importarLocal(): Promise<number> {
  try {
    const v = localStorage.getItem(CHAVE_LOCAL);
    if (!v) return 0;
    const antigos = JSON.parse(v) as { texto: string; receita: string | null }[];
    if (!Array.isArray(antigos) || antigos.length === 0) {
      localStorage.removeItem(CHAVE_LOCAL);
      return 0;
    }
    let total = 0;
    const porReceita = new Map<string, string[]>();
    for (const a of antigos) {
      const r = a.receita ?? '';
      porReceita.set(r, [...(porReceita.get(r) ?? []), a.texto]);
    }
    for (const [r, textos] of porReceita) total += await adicionarProdutos(r || null, textos);
    localStorage.removeItem(CHAVE_LOCAL);
    return total;
  } catch {
    return 0;
  }
}
