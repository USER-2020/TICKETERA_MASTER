<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpsertOrganizationPaymentGatewayRequest;
use App\Models\OrganizationPaymentGateway;
use App\Support\PaymentGatewayCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationPaymentGatewayController extends Controller
{
    public function index(Request $request): Response
    {
        $organization = $request->user()->organization()->with('paymentGateways')->firstOrFail();
        $defaultGateway = $organization->settings['default_gateway'] ?? null;
        $credentialsUnlocked = $this->credentialsAreUnlocked($request);

        $gateways = collect(PaymentGatewayCatalog::definitions())
            ->map(function (array $definition) use ($organization, $defaultGateway, $credentialsUnlocked) {
                $record = $organization->paymentGateways
                    ->firstWhere('gateway', $definition['key']);

                $webhookUrl = route('payment-gateways.webhook', [
                    'organization' => $organization->slug,
                    'gateway' => $definition['key'],
                ]);

                $storedCredentials = collect($record?->credentials ?? []);
                $hasSavedCredentials = $storedCredentials
                    ->filter(fn ($value) => filled($value))
                    ->isNotEmpty();

                return [
                    ...$definition,
                    'display_name' => $record?->display_name ?? $definition['label'],
                    'environment' => $record?->environment ?? 'sandbox',
                    'is_enabled' => $record?->is_enabled ?? false,
                    'is_default' => $defaultGateway === $definition['key'],
                    'credentials_locked' => $hasSavedCredentials && ! $credentialsUnlocked,
                    'has_saved_credentials' => $hasSavedCredentials,
                    'credentials' => collect(PaymentGatewayCatalog::credentialKeys($definition['key']))
                        ->mapWithKeys(function (string $key) use ($record, $hasSavedCredentials, $credentialsUnlocked) {
                            $value = $record?->credentials[$key] ?? '';

                            if ($hasSavedCredentials && ! $credentialsUnlocked && filled($value)) {
                                return [$key => '••••••••••••'];
                            }

                            return [$key => $value];
                        })
                        ->all(),
                    'settings' => [
                        'webhook_url' => $webhookUrl,
                        'notes' => $record?->settings['notes'] ?? '',
                    ],
                ];
            })
            ->values();

        return Inertia::render('PaymentGateways/Index', [
            'organization' => [
                'name' => $organization->name,
                'slug' => $organization->slug,
                'default_gateway' => $defaultGateway,
                'gateways_enabled_count' => $organization->paymentGateways->where('is_enabled', true)->count(),
            ],
            'gateways' => $gateways,
            'status' => session('status'),
        ]);
    }

    public function update(UpsertOrganizationPaymentGatewayRequest $request, string $gateway): RedirectResponse
    {
        abort_unless(PaymentGatewayCatalog::has($gateway), 404);

        $organization = $request->user()->organization()->firstOrFail();
        $existingRecord = $organization->paymentGateways()
            ->where('gateway', $gateway)
            ->first();

        if ($this->gatewayHasSavedCredentials($existingRecord) && ! $this->credentialsAreUnlocked($request)) {
            throw ValidationException::withMessages([
                'password' => 'Debes confirmar tu contrasena para ver o actualizar credenciales guardadas.',
            ]);
        }

        $validated = $request->validated();
        $isDefault = $request->boolean('is_default');
        $isEnabled = $request->boolean('is_enabled') || $isDefault;

        OrganizationPaymentGateway::query()->updateOrCreate(
            [
                'organization_id' => $organization->id,
                'gateway' => $gateway,
            ],
            [
                'display_name' => $validated['display_name'] ?: PaymentGatewayCatalog::definition($gateway)['label'],
                'is_enabled' => $isEnabled,
                'environment' => $validated['environment'],
                'credentials' => $validated['credentials'] ?? [],
                'settings' => [
                    'notes' => $validated['settings']['notes'] ?? null,
                ],
            ]
        );

        $organizationSettings = $organization->settings ?? [];
        $currentDefault = $organizationSettings['default_gateway'] ?? null;

        if ($isDefault) {
            $organizationSettings['default_gateway'] = $gateway;
        } elseif ($currentDefault === $gateway) {
            unset($organizationSettings['default_gateway']);
        }

        $organization->update([
            'settings' => $organizationSettings,
        ]);

        return redirect()->route('payment-gateways.index')->with('status', 'payment-gateway-updated');
    }

    public function confirmAccess(Request $request, string $gateway): RedirectResponse
    {
        abort_unless(PaymentGatewayCatalog::has($gateway), 404);

        $request->validate([
            'password' => ['required', 'string'],
        ], [
            'password.required' => 'Debes escribir tu contrasena actual.',
        ]);

        if (! Auth::guard('web')->validate([
            'email' => $request->user()->email,
            'password' => $request->input('password'),
        ])) {
            throw ValidationException::withMessages([
                'password' => 'La contrasena no coincide con tu sesion actual.',
            ]);
        }

        $timestamp = time();

        $request->session()->put('auth.password_confirmed_at', $timestamp);
        $request->session()->put('payment_gateway_credentials_confirmed_at', $timestamp);

        return redirect()->route('payment-gateways.index')->with('status', 'payment-gateway-credentials-unlocked');
    }

    private function credentialsAreUnlocked(Request $request): bool
    {
        $confirmedAt = (int) $request->session()->get('payment_gateway_credentials_confirmed_at', 0);

        if ($confirmedAt === 0) {
            return false;
        }

        return (time() - $confirmedAt) < (int) config('auth.password_timeout', 10800);
    }

    private function gatewayHasSavedCredentials(?OrganizationPaymentGateway $record): bool
    {
        if (! $record) {
            return false;
        }

        return collect($record->credentials ?? [])
            ->filter(fn ($value) => filled($value))
            ->isNotEmpty();
    }
}
