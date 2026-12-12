// Dados de exemplo da página "Controle de Pagamento".
// TODO: trocar por chamadas à API (apiGet) quando os endpoints existirem.

export type PaymentStatus = "em_dia" | "atrasado";

export interface StudentPayment {
  id: number;
  nome: string;
  valorMensal: number;
  vencimento: string; // dd/mm/aaaa
  status: PaymentStatus;
}

export const paymentsSummary = {
  /** variação da receita em relação ao mês anterior, em % */
  variacaoReceita: 12,
};

export const payments: StudentPayment[] = [
  { id: 1, nome: "Ana Carolina Silva", valorMensal: 250, vencimento: "10/06/2025", status: "em_dia" },
  { id: 2, nome: "Bruno Almeida", valorMensal: 250, vencimento: "10/06/2025", status: "em_dia" },
  { id: 3, nome: "Carla Mendes", valorMensal: 250, vencimento: "10/06/2025", status: "em_dia" },
  { id: 4, nome: "Daniel Soares", valorMensal: 250, vencimento: "05/06/2025", status: "atrasado" },
  { id: 5, nome: "Fernanda Lima", valorMensal: 250, vencimento: "03/06/2025", status: "atrasado" },
  { id: 6, nome: "Gabriel Oliveira", valorMensal: 250, vencimento: "02/06/2025", status: "atrasado" },
  { id: 7, nome: "Juliana Costa", valorMensal: 250, vencimento: "10/06/2025", status: "em_dia" },
  { id: 8, nome: "Lucas Martins", valorMensal: 200, vencimento: "15/06/2025", status: "em_dia" },
  { id: 9, nome: "Mariana Santos", valorMensal: 300, vencimento: "15/06/2025", status: "em_dia" },
  { id: 10, nome: "Pedro Henrique", valorMensal: 250, vencimento: "01/06/2025", status: "atrasado" },
  { id: 11, nome: "Rafael Costa", valorMensal: 200, vencimento: "20/06/2025", status: "em_dia" },
  { id: 12, nome: "Sofia Ribeiro", valorMensal: 300, vencimento: "20/06/2025", status: "em_dia" },
  { id: 13, nome: "Thiago Barbosa", valorMensal: 250, vencimento: "28/05/2025", status: "atrasado" },
  { id: 14, nome: "Vanessa Rocha", valorMensal: 250, vencimento: "25/06/2025", status: "em_dia" },
  { id: 15, nome: "Wagner Souza", valorMensal: 200, vencimento: "25/06/2025", status: "em_dia" },
  { id: 16, nome: "Yasmin Ferreira", valorMensal: 300, vencimento: "30/06/2025", status: "em_dia" },
];
