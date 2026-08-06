<?php

namespace Database\Seeders;

use App\Models\Organization;
use Illuminate\Database\Seeder;

class OrganizationSeeder extends Seeder
{
    public function run(): void
    {
        Organization::updateOrCreate(
            ['slug' => 'ticketera-demo'],
            [
                'name' => 'TIKETERA Demo',
                'legal_name' => 'TIKETERA Demo SAS',
                'type' => 'organizador',
                'status' => 'active',
                'settings' => [
                    'currency' => 'COP',
                    'timezone' => 'America/Bogota',
                    'support_email' => 'admin@ticketera.test',
                ],
            ]
        );
    }
}
