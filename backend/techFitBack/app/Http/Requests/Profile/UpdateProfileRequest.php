<?php

namespace App\Http\Requests\Profile;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Edição dos dados da conta: nome, e-mail e celular */
class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // a rota já exige login
    }

    /** aceita o celular com máscara: "(11)98765-4321" -> "11987654321" */
    protected function prepareForValidation(): void
    {
        if ($this->has('cell_phone')) {
            $digitos = preg_replace('/\D/', '', (string) $this->input('cell_phone'));
            $this->merge(['cell_phone' => $digitos === '' ? null : $digitos]);
        }
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($this->user()->id)],
            'cell_phone' => ['nullable', 'string', 'size:11'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'O nome é obrigatório.',
            'name.max' => 'O nome não pode ter mais que 255 caracteres.',
            'email.required' => 'O e-mail é obrigatório.',
            'email.email' => 'Digite um e-mail válido.',
            'email.unique' => 'Esse e-mail já está cadastrado.',
            'cell_phone.size' => 'O celular informado deve ter exatamente 11 dígitos.',
        ];
    }
}
