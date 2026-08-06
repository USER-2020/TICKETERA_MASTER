<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class SuperAdminSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->setPermissionsTeamId(null);

        $superAdminRole = Role::query()->updateOrCreate(
            [
                'organization_id' => null,
                'name' => 'superadmin',
                'guard_name' => 'web',
            ],
            []
        );

        $superAdminRole->syncPermissions(Permission::all());

        $user = User::query()->updateOrCreate(
            ['email' => 'superadmin@ticketera.test'],
            [
                'organization_id' => null,
                'is_super_admin' => true,
                'status' => 'active',
                'name' => 'Super Admin TIKETERA',
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'remember_token' => Str::random(10),
            ]
        );
    }
}
