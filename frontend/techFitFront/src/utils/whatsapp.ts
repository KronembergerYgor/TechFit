/**
 * Link do WhatsApp (wa.me) com mensagem opcional.
 * Aceita telefone com ou sem máscara; se vier sem DDI, assume Brasil (55).
 */
export function whatsappLink(telefone: string, mensagem?: string) {
  let digitos = telefone.replace(/\D/g, '');
  if (digitos.length <= 11) digitos = `55${digitos}`;
  return `https://wa.me/${digitos}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
}
