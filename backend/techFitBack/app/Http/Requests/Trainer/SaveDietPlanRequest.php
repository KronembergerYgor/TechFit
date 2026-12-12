<?php

namespace App\Http\Requests\Trainer;

use Illuminate\Foundation\Http\FormRequest;

/** Plano de alimentação: título, orientações gerais e refeições */
class SaveDietPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // a rota já exige login + perfil personal
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:120'],
            'guidelines' => ['nullable', 'string', 'max:5000'],
            'meals' => ['array', 'max:12'],
            'meals.*.name' => ['required', 'string', 'max:60'],
            'meals.*.time' => ['nullable', 'date_format:H:i'],
            'meals.*.items' => ['required', 'string', 'max:1000'],
            'is_blocked' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Dê um título ao plano.',
            'meals.max' => 'No máximo 12 refeições.',
            'meals.*.name.required' => 'Informe o nome de cada refeição (ex.: Café da manhã).',
            'meals.*.time.date_format' => 'Horário da refeição no formato HH:MM.',
            'meals.*.items.required' => 'Descreva os alimentos de cada refeição.',
        ];
    }
}
