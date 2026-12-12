// Notificações de exemplo da barra superior.
// TODO: trocar por chamada à API (apiGet) quando o endpoint de notificações existir.

export interface AppNotification {
  id: number;
  titulo: string;
  descricao: string;
  quando: string;
  lida: boolean;
}

export const notifications: AppNotification[] = [
  { id: 1, titulo: "Pagamento recebido", descricao: "Carlos Oliveira pagou a mensalidade de junho.", quando: "Há 10 min", lida: false },
  { id: 2, titulo: "Plano vencendo", descricao: "O plano de Fernanda Alves vence em 3 dias.", quando: "Há 1 hora", lida: false },
  { id: 3, titulo: "Novo agendamento", descricao: "Mariana Santos agendou um treino amanhã às 16:00.", quando: "Há 3 horas", lida: false },
  { id: 4, titulo: "Treino concluído", descricao: "Rafael Costa concluiu o treino de pernas.", quando: "Ontem", lida: true },
];
