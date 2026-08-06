<?php

namespace Tests\Feature;

use App\Models\Organization;
use App\Models\User;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class OrganizationUserModuleTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_view_users_module(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();

        $response = $this->actingAs($adminUser)->get('/users');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Users/Index')
            ->where('organization.name', $organization->name)
            ->has('users'));
    }

    public function test_admin_can_create_operario_user_in_own_organization(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();

        $response = $this->actingAs($adminUser)->post('/users', [
            'name' => 'Nuevo Operario',
            'email' => 'nuevo-operario@test.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'operario',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/users');

        $createdUser = User::query()->where('email', 'nuevo-operario@test.com')->firstOrFail();

        $this->assertSame($organization->id, $createdUser->organization_id);
        $this->assertTrue(Hash::check('password', $createdUser->password));

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);
        $this->assertTrue($createdUser->hasRole('operario'));
    }

    public function test_admin_can_create_admin_user_in_own_organization(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();

        $response = $this->actingAs($adminUser)->post('/users', [
            'name' => 'Nuevo Admin',
            'email' => 'nuevo-admin@test.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'admin',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/users');

        $createdUser = User::query()->where('email', 'nuevo-admin@test.com')->firstOrFail();

        $this->assertSame($organization->id, $createdUser->organization_id);
        $this->assertTrue(Hash::check('password', $createdUser->password));

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);
        $this->assertTrue($createdUser->hasRole('admin'));
    }

    public function test_operator_cannot_access_users_module(): void
    {
        $organization = $this->makeOrganization('Tenant Operador');
        $operatorRole = $this->makeOperarioRole($organization);
        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $operatorUser = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
        ]);

        $operatorUser->assignRole($operatorRole);

        $this->actingAs($operatorUser)->get('/users')->assertForbidden();
    }

    public function test_admin_can_update_user_profile_data(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $operatorUser = $this->makeOperatorUser($organization);

        $response = $this->actingAs($adminUser)->put("/users/{$operatorUser->id}", [
            'name' => 'Operario Editado',
            'email' => 'operario-editado@test.com',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/users');

        $operatorUser->refresh();

        $this->assertSame('Operario Editado', $operatorUser->name);
        $this->assertSame('operario-editado@test.com', $operatorUser->email);
    }

    public function test_admin_can_change_user_role_from_users_table(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $operatorUser = $this->makeOperatorUser($organization);

        $response = $this->actingAs($adminUser)->patch("/users/{$operatorUser->id}/role", [
            'role' => 'promotor',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/users');

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);
        $this->assertTrue($operatorUser->fresh()->hasRole('promotor'));
    }

    public function test_admin_can_deactivate_user_and_inactive_user_cannot_log_in(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $operatorUser = $this->makeOperatorUser($organization);

        $response = $this->actingAs($adminUser)->patch("/users/{$operatorUser->id}/status", [
            'status' => 'inactive',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/users');

        $this->assertSame('inactive', $operatorUser->fresh()->status);

        auth()->logout();

        $loginResponse = $this->post('/login', [
            'email' => $operatorUser->email,
            'password' => 'password',
        ]);

        $loginResponse->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_admin_can_send_password_reset_link_for_tenant_user(): void
    {
        Notification::fake();

        [$organization, $adminUser] = $this->makeAdminUser();
        $operatorUser = $this->makeOperatorUser($organization);

        $response = $this->actingAs($adminUser)->post("/users/{$operatorUser->id}/password-reset");

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/users');

        Notification::assertSentTo($operatorUser, ResetPasswordNotification::class);
    }

    public function test_admin_can_filter_users_by_role(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $this->makeOperatorUser($organization, [
            'email' => 'operario-filtro@test.com',
        ]);
        $this->makePromotorUser($organization, [
            'email' => 'promotor-filtro@test.com',
        ]);

        $response = $this->actingAs($adminUser)->get('/users?role=admin');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Users/Index')
            ->where('filters.role', 'admin')
            ->has('users', 1)
            ->where('users.0.email', $adminUser->email));
    }

    public function test_admin_filter_includes_owner_users(): void
    {
        $organization = $this->makeOrganization('Tenant Owner');
        $adminRole = $this->makeAdminRole($organization);
        $ownerRole = Role::query()->firstOrCreate([
            'organization_id' => $organization->id,
            'name' => 'organization-owner',
            'guard_name' => 'web',
        ]);
        $this->makeOperarioRole($organization);
        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $adminUser = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'email' => 'admin-owner-filter@test.com',
            'email_verified_at' => now(),
        ]);
        $adminUser->assignRole($adminRole);

        $ownerUser = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'email' => 'owner-filter@test.com',
            'email_verified_at' => now(),
        ]);
        $ownerUser->assignRole($ownerRole);

        $response = $this->actingAs($adminUser)->get('/users?role=admin');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Users/Index')
            ->where('filters.role', 'admin')
            ->has('users', 2));
    }

    public function test_admin_can_create_promotor_user_in_own_organization(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();

        $response = $this->actingAs($adminUser)->post('/users', [
            'name' => 'Promotor Ticketera',
            'email' => 'promotor@test.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'promotor',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/users');

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);
        $this->assertTrue(User::query()->where('email', 'promotor@test.com')->firstOrFail()->hasRole('promotor'));
    }

    public function test_admin_can_create_socio_user_in_own_organization(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();

        $response = $this->actingAs($adminUser)->post('/users', [
            'name' => 'Socio Ticketera',
            'email' => 'socio@test.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'socio',
        ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertRedirect('/users');

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);
        $this->assertTrue(User::query()->where('email', 'socio@test.com')->firstOrFail()->hasRole('socio'));
    }

    public function test_superadmin_dashboard_includes_admins_by_organization(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();

        $superAdmin = User::factory()->create([
            'organization_id' => null,
            'is_super_admin' => true,
        ]);

        $response = $this->actingAs($superAdmin)->get('/dashboard');

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('SuperAdmin/Dashboard')
            ->where('organizations.0.name', $organization->name)
            ->where('organizations.0.admins.0.email', $adminUser->email));
    }

    protected function makeAdminUser(): array
    {
        $organization = $this->makeOrganization('Tenant Admin');
        $adminRole = $this->makeAdminRole($organization);
        $this->makeOperarioRole($organization);
        $this->makePromotorRole($organization);
        $this->makeSocioRole($organization);
        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $adminUser = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'email_verified_at' => now(),
        ]);

        $adminUser->assignRole($adminRole);

        return [$organization, $adminUser];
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

    protected function makeAdminRole(Organization $organization): Role
    {
        $role = Role::query()->create([
            'organization_id' => $organization->id,
            'name' => 'admin',
            'guard_name' => 'web',
        ]);

        foreach ([
            'users.manage',
            'events.manage',
            'payment-gateways.manage',
            'inventories.manage',
            'reports.view',
        ] as $permissionName) {
            $role->givePermissionTo(Permission::findOrCreate($permissionName, 'web'));
        }

        return $role;
    }

    protected function makeOperarioRole(Organization $organization): Role
    {
        $role = Role::query()->firstOrCreate([
            'organization_id' => $organization->id,
            'name' => 'operario',
            'guard_name' => 'web',
        ]);

        $role->givePermissionTo(Permission::findOrCreate('reports.view', 'web'));

        return $role;
    }

    protected function makePromotorRole(Organization $organization): Role
    {
        $role = Role::query()->firstOrCreate([
            'organization_id' => $organization->id,
            'name' => 'promotor',
            'guard_name' => 'web',
        ]);

        $role->givePermissionTo(Permission::findOrCreate('reports.view', 'web'));

        return $role;
    }

    protected function makeSocioRole(Organization $organization): Role
    {
        $role = Role::query()->firstOrCreate([
            'organization_id' => $organization->id,
            'name' => 'socio',
            'guard_name' => 'web',
        ]);

        $role->givePermissionTo(Permission::findOrCreate('reports.view', 'web'));

        return $role;
    }

    protected function makeOperatorUser(Organization $organization, array $attributes = []): User
    {
        $operatorRole = $this->makeOperarioRole($organization);
        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $user = User::factory()->create(array_merge([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
        ], $attributes));

        $user->assignRole($operatorRole);

        return $user;
    }

    protected function makePromotorUser(Organization $organization, array $attributes = []): User
    {
        $promotorRole = $this->makePromotorRole($organization);
        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $user = User::factory()->create(array_merge([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
        ], $attributes));

        $user->assignRole($promotorRole);

        return $user;
    }
}
