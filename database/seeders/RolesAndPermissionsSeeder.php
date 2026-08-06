<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;

class RolesAndPermissionsSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            'organizations.manage',
            'users.manage',
            'roles.manage',
            'events.manage',
            'tickets.manage',
            'orders.manage',
            'courtesies.manage',
            'attendees.manage',
            'checkins.manage',
            'qr.validate',
            'reports.view',
            'payment-gateways.manage',
            'inventories.manage',
            'landing.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }
    }
}
