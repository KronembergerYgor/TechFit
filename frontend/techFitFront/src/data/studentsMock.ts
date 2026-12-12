// Dados de exemplo da página "Meus Alunos".
// TODO: trocar por chamadas à API (apiGet) quando os endpoints existirem.

export type StudentStatus = "ativo" | "inativo";

export interface Student {
  id: number;
  nome: string;
  email: string;
  plano: string;
  vencimento: string; // dd/mm/aaaa
  status: StudentStatus;
  ultimoTreino: string; // dd/mm/aaaa
  diasDesdeTreino: number;
}

export interface StudentsSummary {
  treinosPrescritos: number;
  treinosSemana: number;
  dietasPrescritas: number;
  dietasSemana: number;
  novosNoMes: number;
}

export const studentsSummary: StudentsSummary = {
  treinosPrescritos: 128,
  treinosSemana: 18,
  dietasPrescritas: 67,
  dietasSemana: 9,
  novosNoMes: 5,
};

export const students: Student[] = [
  { id: 1, nome: "Carlos Oliveira", email: "carlos@email.com", plano: "Plano Premium", vencimento: "20/06/2025", status: "ativo", ultimoTreino: "14/05/2025", diasDesdeTreino: 1 },
  { id: 2, nome: "Mariana Santos", email: "mariana@email.com", plano: "Plano Premium", vencimento: "18/06/2025", status: "ativo", ultimoTreino: "13/05/2025", diasDesdeTreino: 2 },
  { id: 3, nome: "Rafael Costa", email: "rafael@email.com", plano: "Plano Básico", vencimento: "10/06/2025", status: "ativo", ultimoTreino: "12/05/2025", diasDesdeTreino: 3 },
  { id: 4, nome: "Juliana Lima", email: "juliana@email.com", plano: "Plano Premium", vencimento: "05/06/2025", status: "inativo", ultimoTreino: "02/05/2025", diasDesdeTreino: 13 },
  { id: 5, nome: "Bruno Ferreira", email: "bruno@email.com", plano: "Plano Básico", vencimento: "01/06/2025", status: "inativo", ultimoTreino: "28/04/2025", diasDesdeTreino: 17 },
  { id: 6, nome: "Fernanda Alves", email: "fernanda@email.com", plano: "Plano Premium", vencimento: "30/05/2025", status: "ativo", ultimoTreino: "14/05/2025", diasDesdeTreino: 1 },
  { id: 7, nome: "Lucas Martins", email: "lucas@email.com", plano: "Plano Básico", vencimento: "22/06/2025", status: "ativo", ultimoTreino: "13/05/2025", diasDesdeTreino: 2 },
  { id: 8, nome: "Patrícia Rocha", email: "patricia@email.com", plano: "Plano Premium", vencimento: "15/06/2025", status: "ativo", ultimoTreino: "14/05/2025", diasDesdeTreino: 1 },
  { id: 9, nome: "Gustavo Ribeiro", email: "gustavo@email.com", plano: "Plano Básico", vencimento: "08/06/2025", status: "ativo", ultimoTreino: "11/05/2025", diasDesdeTreino: 4 },
  { id: 10, nome: "Camila Souza", email: "camila@email.com", plano: "Plano Premium", vencimento: "03/06/2025", status: "inativo", ultimoTreino: "25/04/2025", diasDesdeTreino: 20 },
  { id: 11, nome: "Diego Carvalho", email: "diego@email.com", plano: "Plano Premium", vencimento: "27/06/2025", status: "ativo", ultimoTreino: "14/05/2025", diasDesdeTreino: 1 },
  { id: 12, nome: "Aline Mendes", email: "aline@email.com", plano: "Plano Básico", vencimento: "12/06/2025", status: "ativo", ultimoTreino: "12/05/2025", diasDesdeTreino: 3 },
  { id: 13, nome: "Thiago Barbosa", email: "thiago@email.com", plano: "Plano Premium", vencimento: "19/06/2025", status: "ativo", ultimoTreino: "13/05/2025", diasDesdeTreino: 2 },
  { id: 14, nome: "Beatriz Gomes", email: "beatriz@email.com", plano: "Plano Básico", vencimento: "06/06/2025", status: "inativo", ultimoTreino: "30/04/2025", diasDesdeTreino: 15 },
];
