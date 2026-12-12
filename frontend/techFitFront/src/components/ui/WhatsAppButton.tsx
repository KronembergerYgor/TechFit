import { FaWhatsapp } from "react-icons/fa";
import { whatsappLink } from "../../utils/whatsapp";

interface WhatsAppButtonProps {
  /** telefone com ou sem máscara */
  phone: string;
  /** mensagem que já aparece digitada no WhatsApp */
  message?: string;
  label?: string;
  size?: "md" | "sm";
  className?: string;
}

/** Botão verde que abre uma conversa no WhatsApp (nova aba) */
export default function WhatsAppButton({ phone, message, label = "WhatsApp", size = "md", className = "" }: WhatsAppButtonProps) {
  return (
    <a
      className={`ui-whats${size === "sm" ? " ui-whats--sm" : ""} ${className}`.trim()}
      href={whatsappLink(phone, message)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <FaWhatsapp /> {label}
    </a>
  );
}
