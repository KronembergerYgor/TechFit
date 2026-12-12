<?php

namespace App\Http\Requests\Trainer;

use Illuminate\Foundation\Http\FormRequest;

/** Registrar manualmente o pagamento de uma mensalidade (com desconto pontual opcional) */
class RegisterPaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // a rota já exige login + perfil personal
    }

    public function rules(): array
    {
        return [
            'paid_at' => ['nullable', 'date', 'before_or_equal:today'],
            'discount' => ['nullable', 'numeric', 'min:0', 'max:99999'],
            'amount' => ['nullable', 'numeric', 'min:0', 'max:99999'],
            'notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'paid_at.before_or_equal' => 'A data do pagamento não pode ser no futuro.',
            'discount.*' => 'Informe um desconto válido.',
            'amount.*' => 'Informe um valor válido.',
        ];
    }
}
