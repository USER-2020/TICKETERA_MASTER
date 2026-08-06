<?php

namespace Database\Seeders;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $organization = Organization::query()->where('slug', 'ticketera-demo')->firstOrFail();

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $adminRole = Role::query()
            ->where('organization_id', $organization->id)
            ->where('name', 'admin')
            ->firstOrFail();

        $operatorRole = Role::query()
            ->where('organization_id', $organization->id)
            ->where('name', 'operator')
            ->firstOrFail();

        $adminUser = User::query()->updateOrCreate(
            ['email' => 'admin@ticketera.test'],
            [
                'organization_id' => $organization->id,
                'name' => 'Admin TIKETERA',
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'remember_token' => Str::random(10),
            ]
        );

        $operatorUser = User::query()->updateOrCreate(
            ['email' => 'operaciones@ticketera.test'],
            [
                'organization_id' => $organization->id,
                'name' => 'Operaciones TIKETERA',
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
                'remember_token' => Str::random(10),
            ]
        );

        $adminUser->syncRoles([$adminRole]);
        $operatorUser->syncRoles([$operatorRole]);
    }
}
