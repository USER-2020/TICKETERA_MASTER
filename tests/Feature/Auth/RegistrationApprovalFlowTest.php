<?php

namespace Tests\Feature\Auth;

use App\Models\Organization;
use App\Models\User;
use App\Notifications\OrganizationAccessApprovedNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class RegistrationApprovalFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_activation_sends_welcome_notification(): void
    {
        Notification::fake();

        $superAdmin = User::factory()->create([
            'is_super_admin' => true,
            'status' => 'active',
        ]);

        $organization = Organization::create([
            'name' => 'Solicitud Demo',
            'legal_name' => 'Solicitud Demo SAS',
            'type' => 'organizador',
            'status' => 'active',
            'settings' => [
                'currency' => 'COP',
                'timezone' => 'America/Bogota',
            ],
        ]);

        $tenantAdmin = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'inactive',
        ]);

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $ownerRole = Role::query()->create([
            'organization_id' => $organization->id,
            'name' => 'organization-owner',
            'guard_name' => 'web',
        ]);

        $ownerRole->givePermissionTo(Permission::findOrCreate('users.manage', 'web'));

        $tenantAdmin->assignRole($ownerRole);

        $this->actingAs($superAdmin)->patch("/super-admin/users/{$tenantAdmin->id}/status", [
            'status' => 'active',
        ])->assertRedirect('/dashboard');

        Notification::assertSentTo($tenantAdmin, OrganizationAccessApprovedNotification::class);
    }
}
