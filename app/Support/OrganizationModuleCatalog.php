<?php

namespace App\Support;

class OrganizationModuleCatalog
{
    public const INVENTORIES = 'inventories';
    public const CHECKINS = 'checkins';

    public static function all(): array
    {
        return [
            self::INVENTORIES => [
                'key' => self::INVENTORIES,
                'label' => 'Inventarios',
                'description' => 'Controla stock, disponibilidad y operacion comercial de activos asociados al tenant.',
                'allowed_roles' => ['organization-owner', 'admin'],
            ],
            self::CHECKINS => [
                'key' => self::CHECKINS,
                'label' => 'Check-ins QR',
                'description' => 'Emite, valida y audita accesos por QR o codigo manual en eventos de la organizacion.',
                'allowed_roles' => ['organization-owner', 'admin', 'operario'],
            ],
        ];
    }

    public static function keys(): array
    {
        return array_keys(static::all());
    }
}
