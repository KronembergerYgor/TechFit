<?php

namespace App\Http\Requests\Trainer;

use Illuminate\Foundation\Http\FormRequest;

/** Aula semanal na agenda do personal */
class SaveLessonRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // a rota já exige login + perfil personal
    }

    public function rules(): array
    {
        return [
            'student_id' => ['required', 'integer'],
            'weekday' => ['required', 'integer', 'between:0,6'],
            'start_time' => ['required', 'date_format:H:i'],
            'duration_minutes' => ['required', 'integer', 'min:15', 'max:240'],
            'title' => ['required', 'string', 'max:120'],
            'location_name' => ['required', 'string', 'max:120'],
            'location_address' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        return [
            'student_id.required' => 'Escolha o aluno.',
            'weekday.*' => 'Dia da semana inválido (0 = segunda ... 6 = domingo).',
            'start_time.*' => 'Horário no formato HH:MM.',
            'duration_minutes.*' => 'Duração entre 15 e 240 minutos.',
            'title.required' => 'Informe o tipo de aula (ex.: Treino de força).',
            'location_name.required' => 'Informe o local da aula.',
        ];
    }
}
