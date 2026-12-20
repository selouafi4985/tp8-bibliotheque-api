<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLivreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'titre' => ['sometimes', 'required', 'string', 'max:255'],
            'auteur' => ['sometimes', 'required', 'string', 'max:255'],
            'prix' => ['sometimes', 'required', 'numeric', 'min:0'],
            'quantite' => ['sometimes', 'integer', 'min:0'],
        ];
    }
}