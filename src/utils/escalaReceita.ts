// Ajusta a quantidade de um ingrediente (metade ou dobro).
// Converte só a quantidade do começo do texto. O que não for número fica com aviso.

const FRACOES: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75 };

function lerQuantidade(t: string): { valor: number; resto: string } | null {
  let m = t.match(/^(\d+)\s*([½¼¾])\s*(.*)$/);
  if (m) return { valor: parseInt(m[1], 10) + FRACOES[m[2]], resto: m[3] };
  m = t.match(/^([½¼¾])\s*(.*)$/);
  if (m) return { valor: FRACOES[m[1]], resto: m[2] };
  m = t.match(/^(\d+)\s+(\d+)\/(\d+)\s*(.*)$/);
  if (m) return { valor: parseInt(m[1], 10) + parseInt(m[2], 10) / parseInt(m[3], 10), resto: m[4] };
  m = t.match(/^(\d+)\/(\d+)\s*(.*)$/);
  if (m) return { valor: parseInt(m[1], 10) / parseInt(m[2], 10), resto: m[3] };
  m = t.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if (m) return { valor: parseFloat(m[1].replace(',', '.')), resto: m[2] };
  return null;
}

function formatar(v: number): string {
  const inteiro = Math.floor(v);
  const frac = v - inteiro;
  const quartos = Math.round(frac * 4) / 4;
  if (Math.abs(frac - quartos) < 0.01) {
    const simbolo = quartos === 0.5 ? '½' : quartos === 0.25 ? '¼' : quartos === 0.75 ? '¾' : '';
    if (quartos === 0) return String(inteiro);
    if (simbolo) return inteiro > 0 ? `${inteiro}${simbolo}` : simbolo;
  }
  return v.toFixed(1).replace('.', ',');
}

export function escalarIngrediente(texto: string, fator: number): { texto: string; ajustado: boolean } {
  if (fator === 1) return { texto, ajustado: true };
  const q = lerQuantidade(texto.trim());
  if (!q) return { texto: `${texto} (ajuste por conta própria)`, ajustado: false };
  return { texto: `${formatar(q.valor * fator)} ${q.resto}`.trim(), ajustado: true };
}
