/** Formato de erro devolvido pela API (validação do Laravel) */
export interface ApiErrorResponse {
  message: string;
  /** erros por campo: { email: ["O e-mail é obrigatório."] } */
  errors?: Record<string, string[]>;
}
