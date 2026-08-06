<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class GeocodingControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_tenant_user_can_search_locations_via_geocoding_proxy(): void
    {
        Http::fake([
            'https://nominatim.openstreetmap.org/search*' => Http::response([
                [
                    'place_id' => 123,
                    'display_name' => 'Cra 7 # 71-21, Bogotá, Colombia',
                    'lat' => '4.655000',
                    'lon' => '-74.056000',
                    'type' => 'building',
                    'class' => 'place',
                    'address' => [
                        'road' => 'Cra 7',
                        'house_number' => '71-21',
                        'city' => 'Bogotá',
                        'country' => 'Colombia',
                    ],
                ],
            ], 200),
        ]);

        $user = $this->makeTenantAdminUser();

        $response = $this->actingAs($user)->get(route('geocoding.search', [
            'q' => 'Cra 7 71-21, Bogotá, Colombia',
        ]));

        $response->assertOk();
        $response->assertJsonPath('0.display_name', 'Cra 7 # 71-21, Bogotá, Colombia');
        $response->assertJsonPath('0.lat', '4.655000');
        $response->assertJsonPath('0.lon', '-74.056000');
    }

    public function test_geocoding_proxy_uses_structured_search_and_falls_back_to_free_form(): void
    {
        $calls = 0;

        Http::fake(function ($request) use (&$calls) {
            $calls++;

            if ($calls === 1) {
                $this->assertSame('Cra 7 # 71-21', $request['street']);
                $this->assertSame('Bogotá', $request['city']);
                $this->assertSame('Colombia', $request['country']);
                $this->assertSame('co', $request['countrycodes']);

                return Http::response([], 200);
            }

            $this->assertStringContainsString('Cra 7 # 71-21', (string) $request['q']);
            $this->assertSame('co', $request['countrycodes']);

            return Http::response([
                [
                    'place_id' => 987,
                    'display_name' => 'Cra 7 # 71-21, Bogotá, Colombia',
                    'lat' => '4.655000',
                    'lon' => '-74.056000',
                    'type' => 'building',
                    'class' => 'place',
                    'address' => [
                        'road' => 'Cra 7',
                        'house_number' => '71-21',
                        'city' => 'Bogotá',
                        'country' => 'Colombia',
                    ],
                ],
            ], 200);
        });

        $user = $this->makeTenantAdminUser();

        $response = $this->actingAs($user)->get(route('geocoding.search', [
            'street' => 'Cra 7 # 71-21',
            'city' => 'Bogotá',
            'country' => 'Colombia',
            'venue_name' => 'Centro de Eventos',
        ]));

        $response->assertOk();
        $response->assertJsonPath('0.place_id', 987);
        $this->assertSame(2, $calls);
    }

    protected function makeTenantAdminUser(): User
    {
        $organization = Organization::create([
            'name' => 'Geo Tenant',
            'legal_name' => 'Geo Tenant SAS',
            'type' => 'organizador',
            'status' => 'active',
            'settings' => [
                'currency' => 'COP',
                'timezone' => 'America/Bogota',
            ],
        ]);

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $adminRole = Role::query()->create([
            'organization_id' => $organization->id,
            'name' => 'admin',
            'guard_name' => 'web',
        ]);

        $adminRole->givePermissionTo(Permission::findOrCreate('events.manage', 'web'));

        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        $user->assignRole($adminRole);

        return $user;
    }
}
