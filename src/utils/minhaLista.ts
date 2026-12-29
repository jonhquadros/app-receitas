// Lista de compras do usuário, guardada no aparelho (localStorage).
export type ItemLista = { id: string; texto: string; receita: string; comprado?: boolean };

const CHAVE = 'neco_minha_lista';

export function lerLista(): ItemLista[] {
  try {
    const v = localStorage.getItem(CHAVE);
    const lista = v ? JSON.parse(v) : [];
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

function salvar(lista: ItemLista[]): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
  } catch {
    /* armazenamento indisponível */
  }
}

// Adiciona os ingredientes de uma receita. Não repete o mesmo ingrediente da mesma receita.
export function adicionarIngredientes(receita: string, ingredientes: string[]): number {
  const atual = lerLista();
  let novos = 0;
  for (const bruto of ingredientes) {
    const texto = bruto.trim();
    if (!texto) continue;
    if (atual.some((i) => i.receita === receita && i.texto === texto)) continue;
    atual.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, texto, receita });
    novos++;
  }
  salvar(atual);
  return novos;
}

export function removerItem(id: string): void {
  salvar(lerLista().filter((i) => i.id !== id));
}

export function limparLista(): void {
  salvar([]);
}

// Marca ou desmarca um ingrediente como comprado.
export function alternarComprado(id: string): void {
  salvar(lerLista().map((i) => (i.id === id ? { ...i, comprado: !i.comprado } : i)));
}
