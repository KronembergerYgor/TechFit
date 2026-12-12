<?php

namespace App\Http\Requests\Trainer;

use Illuminate\Foundation\Http\FormRequest;

/** Registrar o que aconteceu com uma aula numa data (realizada, falta ou desmarcada) */
class RecordLessonRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // a rota já exige login + perfil personal
    }

    public function rules(): array
    {
        return [
            'date' => ['required', 'date', 'before_or_equal:today'],
            'status' => ['required', 'in:done,missed,cancelled'],
            'notes' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'date.required' => 'Informe a data da aula.',
            'date.before_or_equal' => 'Só dá para registrar aulas de hoje ou de dias anteriores.',
            'status.in' => 'Situação inválida: use done (realizada), missed (falta) ou cancelled (desmarcada).',
        ];
    }
}
