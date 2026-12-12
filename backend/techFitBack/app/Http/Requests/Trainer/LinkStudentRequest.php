<?php

namespace App\Http\Requests\Trainer;

use Illuminate\Foundation\Http\FormRequest;

/** Vincular ao personal um aluno que já tem conta na plataforma (pelo e-mail) */
class LinkStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // a rota já exige login + perfil personal
    }

    public function rules(): array
    {
        return [
            'email' => ['required', 'email'],
            'monthly_fee' => ['nullable', 'numeric', 'min:0', 'max:99999'],
            'next_due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'email.required' => 'Informe o e-mail do aluno.',
            'email.email' => 'Digite um e-mail válido.',
            'monthly_fee.*' => 'Informe um valor de mensalidade válido.',
            'next_due_date.date' => 'Data de vencimento inválida.',
        ];
    }
}
