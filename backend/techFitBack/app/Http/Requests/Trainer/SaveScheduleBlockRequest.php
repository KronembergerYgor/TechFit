<?php

namespace App\Http\Requests\Trainer;

use Illuminate\Foundation\Http\FormRequest;

/** Travar um horário da semana na agenda */
class SaveScheduleBlockRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // a rota já exige login + perfil personal
    }

    public function rules(): array
    {
        return [
            'weekday' => ['required', 'integer', 'between:0,6'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'reason' => ['nullable', 'string', 'max:120'],
        ];
    }

    public function messages(): array
    {
        return [
            'weekday.*' => 'Dia da semana inválido (0 = segunda ... 6 = domingo).',
            'start_time.*' => 'Horário inicial no formato HH:MM.',
            'end_time.after' => 'O horário final precisa ser depois do inicial.',
            'end_time.*' => 'Horário final no formato HH:MM.',
        ];
    }
}
