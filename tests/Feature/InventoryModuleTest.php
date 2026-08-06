<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\EventInventory;
use App\Models\InventoryCategory;
use App\Models\InventoryItem;
use App\Models\InventorySupplier;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class InventoryModuleTest extends TestCase
{
    use RefreshDatabase;

    public function test_super_admin_can_enable_inventories_module_for_an_organization(): void
    {
        $superAdmin = User::factory()->create([
            'organization_id' => null,
            'is_super_admin' => true,
            'status' => 'active',
        ]);

        $organization = $this->makeOrganization('Inventarios Tenant');

        $response = $this->actingAs($superAdmin)->patch("/super-admin/organizations/{$organization->id}/modules", [
            'modules' => ['inventories'],
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertSame(['inventories'], $organization->fresh()->enabledModules());
    }

    public function test_admin_can_open_inventory_workspace_and_see_event_selector(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $organization->updateEnabledModules(['inventories']);
        $event = $this->makeEvent($organization, 'Festival Solar');

        $response = $this->actingAs($adminUser)->get("/organizations/{$organization->id}/inventory");

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('InventoryIntranet/Portal')
            ->where('events.0.id', $event->id)
            ->where('organization.id', $organization->id));
    }

    public function test_admin_can_access_inventory_module_when_enabled_for_event(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $organization->updateEnabledModules(['inventories']);
        $event = $this->makeEvent($organization, 'Inventario Evento');

        $response = $this->actingAs($adminUser)->get("/organizations/{$organization->id}/events/{$event->id}/inventory");

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('InventoryIntranet/Show')
            ->where('selectedEvent.name', $event->name)
            ->where('inventory', null));
    }

    public function test_admin_cannot_access_inventory_module_when_disabled_for_organization(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $event = $this->makeEvent($organization, 'Evento sin modulo');

        $response = $this->actingAs($adminUser)->get("/organizations/{$organization->id}/events/{$event->id}/inventory");

        $response->assertForbidden();
        $this->assertSame([], $organization->enabledModules());
    }

    public function test_operator_cannot_access_inventory_module_even_if_enabled(): void
    {
        $organization = $this->makeOrganization('Inventarios Operador');
        $organization->updateEnabledModules(['inventories']);
        $event = $this->makeEvent($organization, 'Evento Operador');

        $operatorRole = Role::query()->create([
            'organization_id' => $organization->id,
            'name' => 'operario',
            'guard_name' => 'web',
        ]);
        $operatorRole->givePermissionTo(Permission::findOrCreate('reports.view', 'web'));

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $operatorUser = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        $operatorUser->assignRole($operatorRole);

        $this->actingAs($operatorUser)->get("/organizations/{$organization->id}/events/{$event->id}/inventory")->assertForbidden();
    }

    public function test_admin_can_create_inventory_item_and_initial_stock_movement_for_event(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $organization->updateEnabledModules(['inventories']);
        $event = $this->makeEvent($organization, 'Evento Stock');

        $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$event->id}/inventory")->assertRedirect("/organizations/{$organization->id}/events/{$event->id}/inventory");

        $response = $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$event->id}/inventory/products", [
            'name' => 'Camiseta negra',
            'sku' => 'CAM-NEG-001',
            'category' => 'Merch',
            'supplier' => 'Marca central',
            'unit' => 'unidad',
            'minimum_stock' => 5,
            'maximum_stock' => 30,
            'current_stock' => 20,
            'status' => 'active',
            'is_visible_in_menu' => true,
            'notes' => 'Merch oficial',
        ]);

        $response->assertRedirect("/organizations/{$organization->id}/events/{$event->id}/inventory/products");

        $item = InventoryItem::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $event->id)
            ->first();

        $this->assertNotNull($item);
        $this->assertSame(20, $item->current_stock);
        $this->assertDatabaseHas('inventory_movements', [
            'organization_id' => $organization->id,
            'event_id' => $event->id,
            'inventory_item_id' => $item->id,
            'user_id' => $adminUser->id,
            'type' => 'stock-initial',
            'quantity' => 20,
            'delta' => 20,
            'balance_after' => 20,
        ]);
    }

    public function test_admin_can_register_output_movement_without_crossing_event_boundaries(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $organization->updateEnabledModules(['inventories']);
        $event = $this->makeEvent($organization, 'Evento A');
        $otherEvent = $this->makeEvent($organization, 'Evento B');

        $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$event->id}/inventory");
        $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$otherEvent->id}/inventory");

        $item = InventoryItem::create([
            'organization_id' => $organization->id,
            'event_id' => $event->id,
            'name' => 'Manilla VIP',
            'sku' => 'VIP-001',
            'category' => 'Acceso',
            'unit' => 'unidad',
            'minimum_stock' => 10,
            'current_stock' => 40,
            'status' => 'active',
        ]);

        $response = $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$otherEvent->id}/inventory/movements", [
            'inventory_item_id' => $item->id,
            'type' => 'sale',
            'quantity' => 7,
            'reference' => 'Evento apertura',
            'notes' => 'Entrega al equipo de acceso',
        ]);

        $response->assertSessionHasErrors('inventory_item_id');
        $this->assertSame(40, $item->fresh()->current_stock);
    }

    public function test_admin_can_register_negative_movement_inside_same_event(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $organization->updateEnabledModules(['inventories']);
        $event = $this->makeEvent($organization, 'Evento Salidas');

        $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$event->id}/inventory");

        $item = InventoryItem::create([
            'organization_id' => $organization->id,
            'event_id' => $event->id,
            'name' => 'Sticker',
            'sku' => 'STK-001',
            'category' => 'Merch',
            'unit' => 'unidad',
            'minimum_stock' => 0,
            'current_stock' => 10,
            'status' => 'active',
        ]);

        $response = $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$event->id}/inventory/movements", [
            'inventory_item_id' => $item->id,
            'type' => 'consumption',
            'quantity' => 3,
        ]);

        $response->assertRedirect("/organizations/{$organization->id}/events/{$event->id}/inventory/movements");
        $this->assertSame(7, $item->fresh()->current_stock);
        $this->assertDatabaseHas('inventory_movements', [
            'organization_id' => $organization->id,
            'event_id' => $event->id,
            'inventory_item_id' => $item->id,
            'type' => 'consumption',
            'delta' => -3,
            'balance_after' => 7,
        ]);
    }

    public function test_admin_can_crud_categories_and_suppliers_inside_same_event(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $organization->updateEnabledModules(['inventories']);
        $event = $this->makeEvent($organization, 'Evento CRUD');

        $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$event->id}/inventory");

        $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$event->id}/inventory/categories", [
            'name' => 'Bebidas',
            'code' => 'BEB',
            'description' => 'Categoria principal',
            'sort_order' => 1,
            'status' => 'active',
            'is_visible_in_menu' => true,
        ])->assertRedirect("/organizations/{$organization->id}/events/{$event->id}/inventory/categories");

        $category = InventoryCategory::query()->where('event_id', $event->id)->first();
        $this->assertNotNull($category);

        $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$event->id}/inventory/suppliers", [
            'name' => 'Distribuciones Norte',
            'contact_name' => 'Ana',
            'email' => 'ana@example.com',
            'phone' => '3000000000',
            'city' => 'Bogota',
            'status' => 'active',
        ])->assertRedirect("/organizations/{$organization->id}/events/{$event->id}/inventory/suppliers");

        $supplier = InventorySupplier::query()->where('event_id', $event->id)->first();
        $this->assertNotNull($supplier);

        $this->actingAs($adminUser)->put("/organizations/{$organization->id}/events/{$event->id}/inventory/categories/{$category->id}", [
            'name' => 'Bebidas frias',
            'code' => 'BFR',
            'description' => 'Categoria actualizada',
            'sort_order' => 2,
            'status' => 'active',
            'is_visible_in_menu' => false,
        ])->assertRedirect("/organizations/{$organization->id}/events/{$event->id}/inventory/categories");

        $this->actingAs($adminUser)->put("/organizations/{$organization->id}/events/{$event->id}/inventory/suppliers/{$supplier->id}", [
            'name' => 'Distribuciones Centro',
            'contact_name' => 'Ana Maria',
            'email' => 'ana@example.com',
            'phone' => '3111111111',
            'city' => 'Bogota',
            'address' => 'Calle 1',
            'notes' => 'Preferido',
            'status' => 'active',
        ])->assertRedirect("/organizations/{$organization->id}/events/{$event->id}/inventory/suppliers");

        $this->assertDatabaseHas('inventory_categories', [
            'id' => $category->id,
            'event_id' => $event->id,
            'name' => 'Bebidas frias',
        ]);

        $this->assertDatabaseHas('inventory_suppliers', [
            'id' => $supplier->id,
            'event_id' => $event->id,
            'name' => 'Distribuciones Centro',
        ]);
    }

    public function test_admin_can_update_inventory_settings_and_publish_digital_menu(): void
    {
        [$organization, $adminUser] = $this->makeAdminUser();
        $organization->updateEnabledModules(['inventories']);
        $event = $this->makeEvent($organization, 'Evento Menu');

        $this->actingAs($adminUser)->post("/organizations/{$organization->id}/events/{$event->id}/inventory");
        $this->actingAs($adminUser)->get("/organizations/{$organization->id}/events/{$event->id}/inventory")->assertOk();

        $this->actingAs($adminUser)->put("/organizations/{$organization->id}/events/{$event->id}/inventory/settings", [
            'status' => 'open',
            'approval_status' => 'approved',
            'stock_policy' => 'flexible',
            'allow_negative_stock' => true,
            'require_reference_on_movements' => true,
            'notes' => 'Configuracion operativa',
            'menu_title' => 'Menu Roots',
            'menu_description' => 'Oferta del evento',
            'menu_accent_color' => '#ffaa00',
            'menu_background_color' => '#050505',
            'menu_show_out_of_stock' => true,
            'menu_published' => true,
        ])->assertRedirect("/organizations/{$organization->id}/events/{$event->id}/inventory/settings");

        $inventory = EventInventory::query()->where('event_id', $event->id)->first();

        $this->assertNotNull($inventory);
        $this->assertTrue($inventory->allow_negative_stock);
        $this->assertTrue($inventory->require_reference_on_movements);
        $this->assertSame('flexible', $inventory->stock_policy);

        $this->assertDatabaseHas('digital_menus', [
            'organization_id' => $organization->id,
            'event_id' => $event->id,
            'title' => 'Menu Roots',
            'published' => true,
        ]);
    }

    protected function makeAdminUser(): array
    {
        $organization = $this->makeOrganization('Tenant Inventarios');

        app(PermissionRegistrar::class)->setPermissionsTeamId($organization->id);

        $ownerRole = Role::query()->create([
            'organization_id' => $organization->id,
            'name' => 'organization-owner',
            'guard_name' => 'web',
        ]);

        foreach ([
            'users.manage',
            'events.manage',
            'payment-gateways.manage',
            'inventories.manage',
            'reports.view',
        ] as $permissionName) {
            $ownerRole->givePermissionTo(Permission::findOrCreate($permissionName, 'web'));
        }

        $adminUser = User::factory()->create([
            'organization_id' => $organization->id,
            'is_super_admin' => false,
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        $adminUser->assignRole($ownerRole);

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

    protected function makeEvent(Organization $organization, string $name): Event
    {
        return Event::create([
            'organization_id' => $organization->id,
            'name' => $name,
            'status' => 'published',
            'visibility' => 'public',
            'starts_at' => now()->addWeek(),
            'currency' => 'COP',
            'metadata' => [
                'inventory_status' => 'open',
                'digital_menu' => [
                    'published' => false,
                ],
            ],
        ]);
    }
}
