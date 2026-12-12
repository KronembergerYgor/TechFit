// Funções de formatação de texto, número e data usadas em várias telas.

/** "Carlos Oliveira" -> "CO" */
export function initials(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  return ((partes[0][0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** 1250 -> "R$ 1.250,00" */
export function formatBRL(valor: number) {
  return brl.format(valor);
}

/** Date -> "10/06/2025" */
export function formatDate(data: Date) {
  return data.toLocaleDateString("pt-BR");
}

/** Mesmo dia do calendário (ignora horário) */
export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Máscara de celular: 11987654321 -> (11)98765-4321 */
export function maskCellPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return digits.replace(/(\d{0,2})/, '($1');
  if (digits.length <= 7) return digits.replace(/(\d{2})(\d{0,5})/, '($1)$2');
  return digits.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1)$2-$3');
}

/** Remove acentos e deixa minúsculo — para buscas e comparações ("Musculação" -> "musculacao") */
export function normalizeText(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
