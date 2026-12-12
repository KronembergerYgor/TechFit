<?php

namespace App\Http\Requests\Trainer;

use Illuminate\Foundation\Http\FormRequest;

/** Editar o vínculo com um aluno: mensalidade, vencimento, observações e se está ativo */
class UpdateStudentLinkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // a rota já exige login + perfil personal
    }

    public function rules(): array
    {
        return [
            'monthly_fee' => ['sometimes', 'numeric', 'min:0', 'max:99999'],
            'next_due_date' => ['sometimes', 'nullable', 'date'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'active' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'monthly_fee.*' => 'Informe um valor de mensalidade válido.',
            'next_due_date.date' => 'Data de vencimento inválida.',
            'notes.max' => 'As observações podem ter no máximo 2000 caracteres.',
        ];
    }
}
