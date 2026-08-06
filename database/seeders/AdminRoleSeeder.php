<?php

namespace Database\Seeders;

use App\Models\Organization;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class AdminRoleSeeder extends Seeder
{
    public function run(): void
    {
        $organization = Organization::query()->where('slug', 'ticketera-demo')->firstOrFail();

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $adminRole = Role::query()->updateOrCreate(
            [
                'organization_id' => $organization->id,
                'name' => 'admin',
                'guard_name' => 'web',
            ],
            []
        );

        $operatorRole = Role::query()->updateOrCreate(
            [
                'organization_id' => $organization->id,
                'name' => 'operator',
                'guard_name' => 'web',
            ],
            []
        );

        $adminRole->syncPermissions(Permission::all());
        $operatorRole->syncPermissions([
            'events.manage',
            'orders.manage',
            'attendees.manage',
            'checkins.manage',
            'qr.validate',
            'reports.view',
        ]);

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
