<?php

namespace App\Http\Requests\Profile;

use Illuminate\Foundation\Http\FormRequest;

/** Upload da foto de perfil (até 2 MB) */
class UpdatePhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'photo.required' => 'Selecione uma imagem.',
            'photo.image' => 'O arquivo precisa ser uma imagem.',
            'photo.mimes' => 'Use uma imagem JPG, PNG ou WEBP.',
            'photo.max' => 'A imagem pode ter no máximo 2 MB.',
        ];
    }
}
