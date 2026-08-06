<?php

namespace App\Support;

class PaymentGatewayCatalog
{
    public static function definitions(): array
    {
        return [
            'wompi' => [
                'key' => 'wompi',
                'label' => 'Wompi',
                'headline' => 'Checkout moderno para recaudo local',
                'description' => 'Configura llaves privadas por organizacion para pagos, validacion de integridad y webhooks.',
                'accent' => 'amber',
                'fields' => [
                    ['key' => 'public_key', 'label' => 'Public key', 'placeholder' => 'pub_test_xxx'],
                    ['key' => 'private_key', 'label' => 'Private key', 'placeholder' => 'prv_test_xxx'],
                    ['key' => 'events_secret', 'label' => 'Events secret', 'placeholder' => 'events_secret_xxx'],
                    ['key' => 'integrity_secret', 'label' => 'Integrity secret', 'placeholder' => 'integrity_xxx'],
                ],
            ],
            'mercado_pago' => [
                'key' => 'mercado_pago',
                'label' => 'Mercado Pago',
                'headline' => 'Cobro regional con access token privado',
                'description' => 'Ideal para checkout hosted y conciliacion por tenant con credenciales separadas.',
                'accent' => 'sky',
                'fields' => [
                    ['key' => 'public_key', 'label' => 'Public key', 'placeholder' => 'APP_USR-xxxx'],
                    ['key' => 'access_token', 'label' => 'Access token', 'placeholder' => 'APP_USR-xxxxxxxx'],
                ],
            ],
            'payu' => [
                'key' => 'payu',
                'label' => 'PayU',
                'headline' => 'Gateway tradicional para ticketing',
                'description' => 'Mantiene merchant, account y api key privados por organizacion.',
                'accent' => 'emerald',
                'fields' => [
                    ['key' => 'merchant_id', 'label' => 'Merchant ID', 'placeholder' => '508029'],
                    ['key' => 'account_id', 'label' => 'Account ID', 'placeholder' => '512321'],
                    ['key' => 'api_key', 'label' => 'API key', 'placeholder' => 'api_key_xxx'],
                ],
            ],
            'stripe' => [
                'key' => 'stripe',
                'label' => 'Stripe',
                'headline' => 'Pagos globales y billing flexible',
                'description' => 'Separa publishable, secret y webhook secret para cada cliente del SaaS.',
                'accent' => 'violet',
                'fields' => [
                    ['key' => 'publishable_key', 'label' => 'Publishable key', 'placeholder' => 'pk_test_xxx'],
                    ['key' => 'secret_key', 'label' => 'Secret key', 'placeholder' => 'sk_test_xxx'],
                    ['key' => 'webhook_secret', 'label' => 'Webhook secret', 'placeholder' => 'whsec_xxx'],
                ],
            ],
            'epayco' => [
                'key' => 'epayco',
                'label' => 'ePayco',
                'headline' => 'Integracion local con llaves por tenant',
                'description' => 'Permite aislar la configuracion de recaudo y credenciales privadas entre organizaciones.',
                'accent' => 'rose',
                'fields' => [
                    ['key' => 'public_key', 'label' => 'Public key', 'placeholder' => 'public_key_xxx'],
                    ['key' => 'private_key', 'label' => 'Private key', 'placeholder' => 'private_key_xxx'],
                    ['key' => 'cust_id', 'label' => 'Customer ID', 'placeholder' => '12345'],
                ],
            ],
            'placetopay' => [
                'key' => 'placetopay',
                'label' => 'PlaceToPay',
                'headline' => 'Procesamiento empresarial con login seguro',
                'description' => 'Organiza login, tranKey y endpoint privado por cuenta organizacional.',
                'accent' => 'cyan',
                'fields' => [
                    ['key' => 'login', 'label' => 'Login', 'placeholder' => 'login_xxx'],
                    ['key' => 'tran_key', 'label' => 'Tran key', 'placeholder' => 'tran_key_xxx'],
                    ['key' => 'endpoint', 'label' => 'Endpoint', 'placeholder' => 'https://test.placetopay.com/redirection'],
                ],
            ],
            'paypal' => [
                'key' => 'paypal',
                'label' => 'PayPal',
                'headline' => 'Cobros internacionales por organizacion',
                'description' => 'Configura client ID y secret privados para separar el recaudo de cada tenant.',
                'accent' => 'blue',
                'fields' => [
                    ['key' => 'client_id', 'label' => 'Client ID', 'placeholder' => 'client_id_xxx'],
                    ['key' => 'client_secret', 'label' => 'Client secret', 'placeholder' => 'client_secret_xxx'],
                ],
            ],
        ];
    }

    public static function keys(): array
    {
        return array_keys(static::definitions());
    }

    public static function has(string $gateway): bool
    {
        return array_key_exists($gateway, static::definitions());
    }

    public static function definition(string $gateway): array
    {
        return static::definitions()[$gateway];
    }

    public static function credentialKeys(string $gateway): array
    {
        return array_map(
            fn (array $field) => $field['key'],
            static::definition($gateway)['fields']
        );
    }
}
