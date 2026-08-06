<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\OrganizationPaymentGateway;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PaymentGatewayModuleTest extends TestCase
{
    use RefreshDatabase;

    public function test_tenant_user_can_view_payment_gateways_page(): void
    {
        $organization = $this->makeOrganization('Org Pagos');
        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        $response = $this->actingAs($user)->get('/payment-gateways');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('PaymentGateways/Index')
            ->where('organization.name', 'Org Pagos')
            ->has('gateways', 7));
    }

    public function test_tenant_user_can_store_encrypted_gateway_credentials_for_their_organization(): void
    {
        $organization = $this->makeOrganization('Org Wompi');
        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        $response = $this->actingAs($user)->put('/payment-gateways/wompi', [
            'display_name' => 'Wompi Principal',
            'environment' => 'production',
            'is_enabled' => true,
            'is_default' => true,
            'credentials' => [
                'public_key' => 'pub_live_123',
                'private_key' => 'prv_live_123',
                'events_secret' => 'evt_secret_123',
                'integrity_secret' => 'int_secret_123',
            ],
            'settings' => [
                'webhook_url' => 'https://ticketera.test/webhooks/wompi',
                'notes' => 'Gateway principal del tenant',
            ],
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/payment-gateways');

        $record = OrganizationPaymentGateway::query()
            ->where('organization_id', $organization->id)
            ->where('gateway', 'wompi')
            ->firstOrFail();

        $this->assertSame('Wompi Principal', $record->display_name);
        $this->assertTrue($record->is_enabled);
        $this->assertSame('production', $record->environment);
        $this->assertSame('pub_live_123', $record->credentials['public_key']);
        $this->assertSame('https://ticketera.test/webhooks/wompi', $record->settings['webhook_url']);
        $this->assertSame('wompi', $organization->fresh()->settings['default_gateway']);

        $rawCredentials = DB::table('organization_payment_gateways')
            ->where('id', $record->id)
            ->value('credentials');

        $this->assertIsString($rawCredentials);
        $this->assertStringNotContainsString('pub_live_123', $rawCredentials);
        $this->assertStringNotContainsString('prv_live_123', $rawCredentials);
    }

    public function test_tenant_user_updates_only_their_own_gateway_record(): void
    {
        $organization = $this->makeOrganization('Org Uno');
        $otherOrganization = $this->makeOrganization('Org Dos');
        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        OrganizationPaymentGateway::create([
            'organization_id' => $otherOrganization->id,
            'gateway' => 'wompi',
            'display_name' => 'Wompi Ajeno',
            'is_enabled' => true,
            'environment' => 'sandbox',
            'credentials' => [
                'public_key' => 'pub_other',
                'private_key' => 'prv_other',
                'events_secret' => 'evt_other',
                'integrity_secret' => 'int_other',
            ],
            'settings' => [],
        ]);

        $this->actingAs($user)->put('/payment-gateways/wompi', [
            'display_name' => 'Wompi Propio',
            'environment' => 'sandbox',
            'is_enabled' => true,
            'is_default' => false,
            'credentials' => [
                'public_key' => 'pub_self',
                'private_key' => 'prv_self',
                'events_secret' => 'evt_self',
                'integrity_secret' => 'int_self',
            ],
            'settings' => [
                'webhook_url' => '',
                'notes' => '',
            ],
        ])->assertRedirect('/payment-gateways');

        $this->assertDatabaseHas('organization_payment_gateways', [
            'organization_id' => $organization->id,
            'gateway' => 'wompi',
            'display_name' => 'Wompi Propio',
        ]);

        $this->assertDatabaseHas('organization_payment_gateways', [
            'organization_id' => $otherOrganization->id,
            'gateway' => 'wompi',
            'display_name' => 'Wompi Ajeno',
        ]);
    }

    protected function makeOrganization(string $name): Organization
    {
        return Organization::create([
            'name' => $name,
            'legal_name' => $name.' SAS',
            'type' => 'organizador',
            'status' => 'active',
            'settings' => [
                'currency' => 'COP',
                'timezone' => 'America/Bogota',
            ],
        ]);
    }
}
