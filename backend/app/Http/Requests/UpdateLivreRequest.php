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
        $presenceRule = $this->isMethod('put') ? 'required' : 'sometimes';

        return [
           'titre'    => [$presenceRule, 'string', 'max:255'],
           'auteur'   => [$presenceRule, 'string', 'max:150'],
           'prix'     => [$presenceRule, 'numeric', 'min:0'],
           'quantite' => [$presenceRule, 'integer', 'min:0'],
        ];
    }
}