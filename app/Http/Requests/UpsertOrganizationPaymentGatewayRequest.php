<?php

namespace App\Http\Requests;

use App\Support\PaymentGatewayCatalog;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertOrganizationPaymentGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $gateway = (string) $this->route('gateway');
        abort_unless(PaymentGatewayCatalog::has($gateway), 404);

        $rules = [
            'display_name' => ['nullable', 'string', 'max:255'],
            'is_enabled' => ['required', 'boolean'],
            'is_default' => ['required', 'boolean'],
            'environment' => ['required', Rule::in(['sandbox', 'production'])],
            'settings.notes' => ['nullable', 'string', 'max:500'],
        ];

        foreach (PaymentGatewayCatalog::credentialKeys($gateway) as $credentialKey) {
            $rules["credentials.{$credentialKey}"] = [
                Rule::requiredIf(fn () => $this->boolean('is_enabled')),
                'nullable',
                'string',
                'max:255',
            ];
        }

        return $rules;
    }

    protected function prepareForValidation(): void
    {
        $credentials = collect($this->input('credentials', []))
            ->map(fn ($value) => is_string($value) ? trim($value) : $value)
            ->all();

        $this->merge([
            'credentials' => $credentials,
            'display_name' => $this->filled('display_name') ? trim((string) $this->input('display_name')) : null,
            'is_enabled' => $this->boolean('is_enabled'),
            'is_default' => $this->boolean('is_default'),
            'settings' => [
                'notes' => $this->filled('settings.notes') ? trim((string) $this->input('settings.notes')) : null,
            ],
        ]);
    }
}
