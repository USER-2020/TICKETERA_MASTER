<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrganizationModuleTest extends TestCase
{
    use RefreshDatabase;

    public function test_tenant_user_can_view_their_organization_settings(): void
    {
        $organization = $this->makeOrganization('Promotor Prime');
        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        $response = $this->actingAs($user)->get('/organization');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Organization/Edit')
            ->where('organization.name', 'Promotor Prime')
            ->where('organization.slug', 'promotor-prime'));
    }

    public function test_tenant_user_can_update_their_organization_settings(): void
    {
        $organization = $this->makeOrganization('Venue House');
        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        $response = $this->actingAs($user)->patch('/organization', [
            'name' => 'Venue House Pro',
            'legal_name' => 'Venue House SAS',
            'type' => 'venue',
            'status' => 'active',
            'support_email' => 'ops@venuehouse.test',
            'currency' => 'usd',
            'timezone' => 'America/New_York',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/organization');

        $organization->refresh();

        $this->assertSame('Venue House Pro', $organization->name);
        $this->assertSame('Venue House SAS', $organization->legal_name);
        $this->assertSame('venue', $organization->type);
        $this->assertSame('ops@venuehouse.test', $organization->settings['support_email']);
        $this->assertSame('USD', $organization->settings['currency']);
        $this->assertSame('America/New_York', $organization->settings['timezone']);
    }

    public function test_super_admin_cannot_access_tenant_organization_settings(): void
    {
        $user = User::factory()->create([
            'is_super_admin' => true,
            'organization_id' => null,
        ]);

        $this->actingAs($user)->get('/organization')->assertForbidden();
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
