<?php

namespace App\Http\Requests\Trainer;

use Illuminate\Foundation\Http\FormRequest;

/** Configurações profissionais do personal (CREF, cidade, bio, especialidades, mensalidade padrão) */
class UpdateTrainerProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // a rota já exige login + perfil personal
    }

    public function rules(): array
    {
        return [
            'cref' => ['nullable', 'string', 'max:30'],
            'city' => ['nullable', 'string', 'max:120'],
            'bio' => ['nullable', 'string', 'max:1000'],
            'show_whatsapp' => ['boolean'],
            'default_monthly_fee' => ['nullable', 'numeric', 'min:0', 'max:99999'],
            'specialties' => ['array', 'max:10'],
            'specialties.*' => ['string', 'distinct', 'max:60'],
        ];
    }

    public function messages(): array
    {
        return [
            'bio.max' => 'A apresentação pode ter no máximo 1000 caracteres.',
            'default_monthly_fee.*' => 'Informe um valor de mensalidade válido.',
            'specialties.max' => 'Escolha no máximo 10 especialidades.',
            'specialties.*.distinct' => 'Especialidade repetida.',
        ];
    }
}
