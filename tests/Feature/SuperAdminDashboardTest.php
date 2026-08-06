<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;
use Inertia\Testing\AssertableInertia as Assert;

class SuperAdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_access_global_dashboard(): void
    {
        $user = User::factory()->create([
            'is_super_admin' => true,
        ]);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page->component('SuperAdmin/Dashboard'));
    }

    public function test_super_admin_can_access_organizations_management_page(): void
    {
        $user = User::factory()->create([
            'is_super_admin' => true,
        ]);

        $response = $this->actingAs($user)->get('/super-admin/organizations');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page->component('SuperAdmin/Organizations'));
    }

    public function test_regular_user_sees_tenant_dashboard(): void
    {
        $user = User::factory()->create([
            'is_super_admin' => false,
        ]);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page->component('Dashboard'));
    }

    public function test_owner_sees_inventory_access_flag_when_module_is_enabled(): void
    {
        $organization = Organization::create([
            'name' => 'Org Inventarios',
            'legal_name' => 'Org Inventarios SAS',
            'type' => 'organizador',
            'status' => 'active',
            'settings' => [
                'currency' => 'COP',
                'timezone' => 'America/Bogota',
                'enabled_modules' => ['inventories'],
            ],
        ]);

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $ownerRole = Role::query()->create([
            'organization_id' => $organization->id,
            'name' => 'organization-owner',
            'guard_name' => 'web',
        ]);

        $ownerRole->givePermissionTo(Permission::findOrCreate('users.manage', 'web'));

        $user = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
        ]);

        $user->assignRole($ownerRole);

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('auth.user.can_access_inventories', true)
            ->where('auth.user.organization.enabled_modules.0', 'inventories'));
    }

    public function test_super_admin_can_change_status_of_registered_tenant_admin(): void
    {
        $superAdmin = User::factory()->create([
            'is_super_admin' => true,
            'status' => 'active',
        ]);

        $organization = Organization::create([
            'name' => 'Org Global',
            'legal_name' => 'Org Global SAS',
            'type' => 'organizador',
            'status' => 'active',
            'settings' => [
                'currency' => 'COP',
                'timezone' => 'America/Bogota',
            ],
        ]);

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $ownerRole = Role::query()->create([
            'organization_id' => $organization->id,
            'name' => 'organization-owner',
            'guard_name' => 'web',
        ]);

        $ownerRole->givePermissionTo(Permission::findOrCreate('users.manage', 'web'));

        $tenantAdmin = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
        ]);

        $tenantAdmin->assignRole($ownerRole);

        $response = $this->actingAs($superAdmin)->patch("/super-admin/users/{$tenantAdmin->id}/status", [
            'status' => 'inactive',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertSame('inactive', $tenantAdmin->fresh()->status);
    }

    public function test_regular_user_cannot_change_status_from_super_admin_endpoint(): void
    {
        $regularUser = User::factory()->create([
            'is_super_admin' => false,
            'status' => 'active',
        ]);

        $tenantUser = User::factory()->create([
            'is_super_admin' => false,
            'status' => 'active',
        ]);

        $this->actingAs($regularUser)->patch("/super-admin/users/{$tenantUser->id}/status", [
            'status' => 'inactive',
        ])->assertForbidden();
    }

    public function test_super_admin_cannot_change_status_of_operator_from_global_panel(): void
    {
        $superAdmin = User::factory()->create([
            'is_super_admin' => true,
            'status' => 'active',
        ]);

        $organization = Organization::create([
            'name' => 'Org Operativa',
            'legal_name' => 'Org Operativa SAS',
            'type' => 'organizador',
            'status' => 'active',
            'settings' => [
                'currency' => 'COP',
                'timezone' => 'America/Bogota',
            ],
        ]);

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $operatorRole = Role::query()->create([
            'organization_id' => $organization->id,
            'name' => 'operator',
            'guard_name' => 'web',
        ]);

        $operatorRole->givePermissionTo(Permission::findOrCreate('reports.view', 'web'));

        $operatorUser = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
        ]);

        $operatorUser->assignRole($operatorRole);

        $this->actingAs($superAdmin)->patch("/super-admin/users/{$operatorUser->id}/status", [
            'status' => 'inactive',
        ])->assertForbidden();
    }

    public function test_super_admin_can_update_email_of_registered_tenant_admin(): void
    {
        $superAdmin = User::factory()->create([
            'is_super_admin' => true,
            'status' => 'active',
        ]);

        $organization = Organization::create([
            'name' => 'Org Correo',
            'legal_name' => 'Org Correo SAS',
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

        $adminRole->givePermissionTo(Permission::findOrCreate('users.manage', 'web'));

        $tenantAdmin = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
            'email' => 'viejo-admin@test.com',
        ]);

        $tenantAdmin->assignRole($adminRole);

        $response = $this->actingAs($superAdmin)->patch("/super-admin/users/{$tenantAdmin->id}/email", [
            'email' => 'nuevo-admin@test.com',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertSame('nuevo-admin@test.com', $tenantAdmin->fresh()->email);
    }

    public function test_super_admin_cannot_update_email_of_operator_from_global_panel(): void
    {
        $superAdmin = User::factory()->create([
            'is_super_admin' => true,
            'status' => 'active',
        ]);

        $organization = Organization::create([
            'name' => 'Org Mail Operador',
            'legal_name' => 'Org Mail Operador SAS',
            'type' => 'organizador',
            'status' => 'active',
            'settings' => [
                'currency' => 'COP',
                'timezone' => 'America/Bogota',
            ],
        ]);

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $operatorRole = Role::query()->create([
            'organization_id' => $organization->id,
            'name' => 'operator',
            'guard_name' => 'web',
        ]);

        $operatorRole->givePermissionTo(Permission::findOrCreate('reports.view', 'web'));

        $operatorUser = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
        ]);

        $operatorUser->assignRole($operatorRole);

        $this->actingAs($superAdmin)->patch("/super-admin/users/{$operatorUser->id}/email", [
            'email' => 'operador-editado@test.com',
        ])->assertForbidden();
    }
}
