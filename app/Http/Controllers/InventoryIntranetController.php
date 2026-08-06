<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInventoryItemRequest;
use App\Http\Requests\StoreInventoryMovementRequest;
use App\Http\Requests\UpdateInventoryItemRequest;
use App\Models\DigitalMenu;
use App\Models\Event;
use App\Models\EventInventory;
use App\Models\InventoryCategory;
use App\Models\InventoryImport;
use App\Models\InventoryItem;
use App\Models\InventoryMovement;
use App\Models\InventoryReconciliation;
use App\Models\InventorySupplier;
use App\Models\Organization;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InventoryIntranetController extends Controller
{
    public function portal(Request $request, int $organization): Response
    {
        [$tenant] = $this->resolveTenantContext($request, $organization);

        return Inertia::render('InventoryIntranet/Portal', [
            'organization' => [
                'id' => $tenant->id,
                'name' => $tenant->name,
                'slug' => $tenant->slug,
            ],
            'events' => $this->tenantEvents($tenant->id)->map(fn (Event $event) => [
                'id' => $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
                'status' => $event->status,
                'starts_at' => $event->starts_at?->format('Y-m-d H:i'),
                'inventory_status' => $event->inventory?->status,
                'inventory_exists' => (bool) $event->inventory,
                'inventory_url' => route('inventory.summary', [
                    'organization' => $tenant->id,
                    'event' => $event->id,
                ]),
            ])->values(),
        ]);
    }

    public function summary(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'summary');
    }

    public function products(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'products');
    }

    public function categories(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'categories');
    }

    public function entries(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'entries');
    }

    public function exits(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'exits');
    }

    public function adjustments(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'adjustments');
    }

    public function suppliers(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'suppliers');
    }

    public function movements(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'movements');
    }

    public function alerts(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'alerts');
    }

    public function reports(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'reports');
    }

    public function settings(Request $request, int $organization, int $event): Response
    {
        return $this->renderSection($request, $organization, $event, 'settings');
    }

    public function createInventory(Request $request, int $organization, int $event): RedirectResponse
    {
        [, $selectedEvent] = $this->resolveTenantContext($request, $organization, $event);

        EventInventory::query()->firstOrCreate(
            [
                'organization_id' => $organization,
                'event_id' => $selectedEvent->id,
            ],
            [
                'status' => 'open',
                'approval_status' => 'pending',
                'stock_policy' => 'strict',
                'allow_negative_stock' => false,
                'require_reference_on_movements' => false,
            ]
        );

        return redirect()
            ->route('inventory.summary', ['organization' => $organization, 'event' => $selectedEvent->id])
            ->with('status', 'inventory-created');
    }

    public function storeItem(StoreInventoryItemRequest $request, int $organization, int $event): RedirectResponse
    {
        [, $selectedEvent, $inventory] = $this->inventoryContext($request, $organization, $event);
        $initialStock = (int) $request->validated('current_stock');
        $category = $this->resolveCategory($organization, $selectedEvent->id, $request->input('inventory_category_id'));
        $supplier = $this->resolveSupplier($organization, $selectedEvent->id, $request->input('inventory_supplier_id'));

        $item = InventoryItem::create([
            ...$request->safe()->except(['current_stock']),
            'organization_id' => $organization,
            'event_id' => $selectedEvent->id,
            'event_inventory_id' => $inventory->id,
            'inventory_category_id' => $category?->id,
            'inventory_supplier_id' => $supplier?->id,
            'category' => $category?->name ?? $request->validated('category'),
            'supplier' => $supplier?->name ?? $request->validated('supplier'),
            'current_stock' => 0,
        ]);

        $item->update([
            'code' => $this->generateInventoryItemCode($item->name),
            'sku' => $this->generateInventoryItemSku($item->id),
        ]);

        if ($initialStock > 0) {
            $item->registerMovement(
                'stock-initial',
                $initialStock,
                $request->user()->id,
                'stock-inicial',
                'Carga inicial del producto al crear el inventario del evento.',
                (bool) $inventory->allow_negative_stock
            );
        }

        return $this->redirectToSection($organization, $selectedEvent->id, 'products', 'inventory-item-created');
    }

    public function updateItem(UpdateInventoryItemRequest $request, int $organization, int $event, int $item): RedirectResponse
    {
        [, $selectedEvent] = $this->inventoryContext($request, $organization, $event);
        $inventoryItem = InventoryItem::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($item);

        $category = $this->resolveCategory($organization, $selectedEvent->id, $request->input('inventory_category_id'));
        $supplier = $this->resolveSupplier($organization, $selectedEvent->id, $request->input('inventory_supplier_id'));

        $inventoryItem->update([
            ...$request->validated(),
            'inventory_category_id' => $category?->id,
            'inventory_supplier_id' => $supplier?->id,
            'category' => $category?->name ?? $request->validated('category'),
            'supplier' => $supplier?->name ?? $request->validated('supplier'),
        ]);

        return $this->redirectToSection($organization, $selectedEvent->id, 'products', 'inventory-item-updated');
    }

    public function destroyItem(Request $request, int $organization, int $event, int $item): RedirectResponse
    {
        [, $selectedEvent] = $this->inventoryContext($request, $organization, $event);
        $inventoryItem = InventoryItem::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($item);

        $inventoryItem->delete();

        return $this->redirectToSection($organization, $selectedEvent->id, 'products', 'inventory-item-deleted');
    }

    public function storeCategory(Request $request, int $organization, int $event): RedirectResponse
    {
        [, $selectedEvent] = $this->inventoryContext($request, $organization, $event);
        $validated = $request->validate($this->categoryRules($organization, $selectedEvent->id));

        InventoryCategory::create([
            ...$validated,
            'code' => $this->generateInventoryCategoryCode($validated['name']),
            'sort_order' => $this->nextInventoryCategorySortOrder($organization, $selectedEvent->id),
            'organization_id' => $organization,
            'event_id' => $selectedEvent->id,
        ]);

        return $this->redirectToSection($organization, $selectedEvent->id, 'categories', 'inventory-category-created');
    }

    public function updateCategory(Request $request, int $organization, int $event, int $category): RedirectResponse
    {
        [, $selectedEvent] = $this->inventoryContext($request, $organization, $event);
        $inventoryCategory = InventoryCategory::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($category);

        $validated = $request->validate($this->categoryRules($organization, $selectedEvent->id, $inventoryCategory->id));
        $inventoryCategory->update($validated);

        InventoryItem::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->where('inventory_category_id', $inventoryCategory->id)
            ->update(['category' => $inventoryCategory->name]);

        return $this->redirectToSection($organization, $selectedEvent->id, 'categories', 'inventory-category-updated');
    }

    public function destroyCategory(Request $request, int $organization, int $event, int $category): RedirectResponse
    {
        [, $selectedEvent] = $this->inventoryContext($request, $organization, $event);
        $inventoryCategory = InventoryCategory::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($category);

        $inventoryCategory->delete();

        return $this->redirectToSection($organization, $selectedEvent->id, 'categories', 'inventory-category-deleted');
    }

    public function storeSupplier(Request $request, int $organization, int $event): RedirectResponse
    {
        [, $selectedEvent] = $this->inventoryContext($request, $organization, $event);
        $validated = $request->validate($this->supplierRules($organization, $selectedEvent->id));

        InventorySupplier::create([
            ...$validated,
            'organization_id' => $organization,
            'event_id' => $selectedEvent->id,
        ]);

        return $this->redirectToSection($organization, $selectedEvent->id, 'suppliers', 'inventory-supplier-created');
    }

    public function updateSupplier(Request $request, int $organization, int $event, int $supplier): RedirectResponse
    {
        [, $selectedEvent] = $this->inventoryContext($request, $organization, $event);
        $inventorySupplier = InventorySupplier::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($supplier);

        $validated = $request->validate($this->supplierRules($organization, $selectedEvent->id, $inventorySupplier->id));
        $inventorySupplier->update($validated);

        InventoryItem::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->where('inventory_supplier_id', $inventorySupplier->id)
            ->update(['supplier' => $inventorySupplier->name]);

        return $this->redirectToSection($organization, $selectedEvent->id, 'suppliers', 'inventory-supplier-updated');
    }

    public function destroySupplier(Request $request, int $organization, int $event, int $supplier): RedirectResponse
    {
        [, $selectedEvent] = $this->inventoryContext($request, $organization, $event);
        $inventorySupplier = InventorySupplier::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($supplier);

        $inventorySupplier->delete();

        return $this->redirectToSection($organization, $selectedEvent->id, 'suppliers', 'inventory-supplier-deleted');
    }

    public function storeMovement(StoreInventoryMovementRequest $request, int $organization, int $event): RedirectResponse
    {
        [, $selectedEvent, $inventory] = $this->inventoryContext($request, $organization, $event);
        $item = InventoryItem::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($request->validated('inventory_item_id'));

        abort_if($inventory->status === 'closed', 422, 'El inventario del evento esta cerrado.');

        if ($inventory->require_reference_on_movements && blank($request->validated('reference'))) {
            return back()->withErrors([
                'reference' => 'La referencia es obligatoria para este inventario.',
            ]);
        }

        $item->registerMovement(
            $request->validated('type'),
            (int) $request->validated('quantity'),
            $request->user()->id,
            $request->validated('reference'),
            $request->validated('notes'),
            (bool) $inventory->allow_negative_stock
        );

        return $this->redirectToSection($organization, $selectedEvent->id, 'movements', 'inventory-movement-created');
    }

    public function storeReconciliation(Request $request, int $organization, int $event): RedirectResponse
    {
        [, $selectedEvent, $inventory] = $this->inventoryContext($request, $organization, $event);
        $validated = $request->validate([
            'notes' => ['nullable', 'string', 'max:1500'],
        ]);

        $items = InventoryItem::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->get();

        InventoryReconciliation::create([
            'organization_id' => $organization,
            'event_id' => $selectedEvent->id,
            'created_by_user_id' => $request->user()->id,
            'status' => $inventory->status === 'closed' ? 'closed' : 'pending',
            'items_count' => $items->count(),
            'total_difference' => 0,
            'notes' => $validated['notes'] ?? null,
        ]);

        return $this->redirectToSection($organization, $selectedEvent->id, 'reports', 'inventory-reconciliation-created');
    }

    public function approveReconciliation(Request $request, int $organization, int $event, int $reconciliation): RedirectResponse
    {
        [, $selectedEvent, $inventory] = $this->inventoryContext($request, $organization, $event);
        $reconciliationModel = InventoryReconciliation::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($reconciliation);

        abort_if((int) $reconciliationModel->created_by_user_id === (int) $request->user()->id, 422, 'El mismo usuario que crea el cuadre no puede aprobarlo.');

        $reconciliationModel->update([
            'status' => 'approved',
            'approved_by_user_id' => $request->user()->id,
            'approved_at' => now(),
            'closed_at' => now(),
        ]);

        $inventory->update([
            'status' => 'closed',
            'approval_status' => 'approved',
            'closed_at' => now(),
            'approved_by_user_id' => $request->user()->id,
        ]);

        return $this->redirectToSection($organization, $selectedEvent->id, 'reports', 'inventory-reconciliation-approved');
    }

    public function updateSettings(Request $request, int $organization, int $event): RedirectResponse
    {
        [, $selectedEvent, $inventory] = $this->inventoryContext($request, $organization, $event);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['draft', 'open', 'closed'])],
            'approval_status' => ['required', Rule::in(['pending', 'approved', 'rejected'])],
            'stock_policy' => ['required', Rule::in(['strict', 'flexible'])],
            'allow_negative_stock' => ['nullable', 'boolean'],
            'require_reference_on_movements' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1500'],
            'menu_title' => ['nullable', 'string', 'max:255'],
            'menu_description' => ['nullable', 'string', 'max:1500'],
            'menu_accent_color' => ['nullable', 'string', 'max:20'],
            'menu_background_color' => ['nullable', 'string', 'max:20'],
            'menu_show_out_of_stock' => ['nullable', 'boolean'],
            'menu_published' => ['nullable', 'boolean'],
        ]);

        $inventory->update([
            'status' => $validated['status'],
            'approval_status' => $validated['approval_status'],
            'stock_policy' => $validated['stock_policy'],
            'allow_negative_stock' => (bool) ($validated['allow_negative_stock'] ?? false),
            'require_reference_on_movements' => (bool) ($validated['require_reference_on_movements'] ?? false),
            'notes' => $validated['notes'] ?? null,
            'closed_at' => $validated['status'] === 'closed' ? now() : null,
        ]);

        $menu = DigitalMenu::query()->firstOrCreate(
            [
                'organization_id' => $organization,
                'event_id' => $selectedEvent->id,
            ],
            [
                'title' => $selectedEvent->name,
                'description' => $selectedEvent->summary,
                'accent_color' => '#f59e0b',
                'background_color' => '#06070a',
                'show_out_of_stock' => false,
                'published' => false,
            ]
        );

        $published = (bool) ($validated['menu_published'] ?? false);

        $menu->update([
            'title' => $validated['menu_title'] ?: $selectedEvent->name,
            'description' => $validated['menu_description'] ?: $selectedEvent->summary,
            'accent_color' => $validated['menu_accent_color'] ?: $menu->accent_color,
            'background_color' => $validated['menu_background_color'] ?: $menu->background_color,
            'show_out_of_stock' => (bool) ($validated['menu_show_out_of_stock'] ?? false),
            'published' => $published,
            'published_at' => $published ? now() : null,
        ]);

        return $this->redirectToSection($organization, $selectedEvent->id, 'settings', 'inventory-settings-updated');
    }

    protected function renderSection(Request $request, int $organization, int $event, string $section): Response
    {
        [$tenant, $selectedEvent] = $this->resolveTenantContext($request, $organization, $event);
        $inventory = EventInventory::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->first();
        $menu = DigitalMenu::query()
            ->where('organization_id', $organization)
            ->where('event_id', $selectedEvent->id)
            ->first();

        $items = collect();
        $categories = collect();
        $suppliers = collect();
        $recentMovements = collect();
        $reconciliations = collect();
        $imports = collect();

        if ($inventory) {
            $items = InventoryItem::query()
                ->where('organization_id', $organization)
                ->where('event_id', $selectedEvent->id)
                ->with(['categoryRelation:id,name', 'supplierRelation:id,name'])
                ->latest()
                ->get();

            $categories = InventoryCategory::query()
                ->where('organization_id', $organization)
                ->where('event_id', $selectedEvent->id)
                ->withCount('items')
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get();

            $suppliers = InventorySupplier::query()
                ->where('organization_id', $organization)
                ->where('event_id', $selectedEvent->id)
                ->withCount('items')
                ->orderBy('name')
                ->get();

            $recentMovements = InventoryMovement::query()
                ->where('organization_id', $organization)
                ->where('event_id', $selectedEvent->id)
                ->with(['item:id,name,unit', 'user:id,name'])
                ->latest()
                ->take(20)
                ->get();

            $reconciliations = InventoryReconciliation::query()
                ->where('organization_id', $organization)
                ->where('event_id', $selectedEvent->id)
                ->with(['createdBy:id,name', 'approvedBy:id,name'])
                ->latest()
                ->get();

            $imports = InventoryImport::query()
                ->where('organization_id', $organization)
                ->where('event_id', $selectedEvent->id)
                ->with('user:id,name')
                ->latest()
                ->take(10)
                ->get();
        }

        $sections = [
            ['key' => 'summary', 'label' => 'Resumen', 'route' => route('inventory.summary', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'products', 'label' => 'Productos', 'route' => route('inventory.products', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'categories', 'label' => 'Categorias', 'route' => route('inventory.categories', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'entries', 'label' => 'Entradas', 'route' => route('inventory.entries', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'exits', 'label' => 'Salidas', 'route' => route('inventory.exits', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'adjustments', 'label' => 'Ajustes', 'route' => route('inventory.adjustments', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'suppliers', 'label' => 'Proveedores', 'route' => route('inventory.suppliers', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'movements', 'label' => 'Movimientos', 'route' => route('inventory.movements', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'alerts', 'label' => 'Alertas', 'route' => route('inventory.alerts', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'reports', 'label' => 'Reportes', 'route' => route('inventory.reports', ['organization' => $organization, 'event' => $selectedEvent->id])],
            ['key' => 'settings', 'label' => 'Configuracion', 'route' => route('inventory.settings', ['organization' => $organization, 'event' => $selectedEvent->id])],
        ];

        return Inertia::render('InventoryIntranet/Show', [
            'organization' => [
                'id' => $tenant->id,
                'name' => $tenant->name,
                'slug' => $tenant->slug,
                'panel_url' => route('dashboard'),
                'inventory_portal_url' => route('inventory.portal', ['organization' => $tenant->id]),
            ],
            'events' => $this->tenantEvents($tenant->id)->map(fn (Event $item) => [
                'id' => $item->id,
                'name' => $item->name,
                'status' => $item->status,
                'starts_at' => $item->starts_at?->format('Y-m-d H:i'),
                'inventory_url' => route('inventory.summary', ['organization' => $tenant->id, 'event' => $item->id]),
                'inventory_status' => $item->inventory?->status,
            ])->values(),
            'selectedEvent' => [
                'id' => $selectedEvent->id,
                'name' => $selectedEvent->name,
                'slug' => $selectedEvent->slug,
                'status' => $selectedEvent->status,
                'starts_at' => $selectedEvent->starts_at?->format('Y-m-d H:i'),
                'public_menu_url' => route('public-menus.show', [
                    'organizationSlug' => $tenant->slug,
                    'eventSlug' => $selectedEvent->slug,
                ]),
            ],
            'inventory' => $inventory ? [
                'id' => $inventory->id,
                'status' => $inventory->status,
                'approval_status' => $inventory->approval_status,
                'stock_policy' => $inventory->stock_policy,
                'allow_negative_stock' => $inventory->allow_negative_stock,
                'require_reference_on_movements' => $inventory->require_reference_on_movements,
                'notes' => $inventory->notes,
                'closed_at' => $inventory->closed_at?->format('Y-m-d H:i'),
            ] : null,
            'digitalMenu' => $menu ? [
                'title' => $menu->title,
                'description' => $menu->description,
                'accent_color' => $menu->accent_color,
                'background_color' => $menu->background_color,
                'show_out_of_stock' => $menu->show_out_of_stock,
                'published' => $menu->published,
            ] : null,
            'sections' => $sections,
            'currentSection' => $section,
            'canCreateInventory' => ! $inventory,
            'summary' => [
                'items_count' => $items->count(),
                'active_items_count' => $items->where('status', 'active')->count(),
                'total_units' => $items->sum('current_stock'),
                'low_stock_count' => $items->filter(fn (InventoryItem $item) => $item->isLowStock())->count(),
                'categories_count' => $categories->count(),
                'suppliers_count' => $suppliers->count(),
                'inventory_value' => $items->sum(fn (InventoryItem $item) => ((float) $item->cost_price) * $item->current_stock),
                'published_products_count' => $items->where('is_visible_in_menu', true)->count(),
            ],
            'items' => $items->map(fn (InventoryItem $item) => [
                'id' => $item->id,
                'name' => $item->name,
                'code' => $item->code,
                'sku' => $item->sku,
                'barcode' => $item->barcode,
                'inventory_category_id' => $item->inventory_category_id,
                'inventory_supplier_id' => $item->inventory_supplier_id,
                'category' => $item->categoryRelation?->name ?? $item->category,
                'supplier' => $item->supplierRelation?->name ?? $item->supplier,
                'unit' => $item->unit,
                'minimum_stock' => $item->minimum_stock,
                'maximum_stock' => $item->maximum_stock,
                'current_stock' => $item->current_stock,
                'cost_price' => $item->cost_price,
                'sale_price' => $item->sale_price,
                'status' => $item->status,
                'notes' => $item->notes,
                'is_low_stock' => $item->isLowStock(),
                'is_visible_in_menu' => $item->is_visible_in_menu,
                'is_featured' => $item->is_featured,
            ])->values(),
            'categories' => $categories->map(fn (InventoryCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'code' => $category->code,
                'description' => $category->description,
                'sort_order' => $category->sort_order,
                'status' => $category->status,
                'is_visible_in_menu' => $category->is_visible_in_menu,
                'items_count' => $category->items_count,
            ])->values(),
            'suppliers' => $suppliers->map(fn (InventorySupplier $supplier) => [
                'id' => $supplier->id,
                'name' => $supplier->name,
                'contact_name' => $supplier->contact_name,
                'email' => $supplier->email,
                'phone' => $supplier->phone,
                'city' => $supplier->city,
                'address' => $supplier->address,
                'notes' => $supplier->notes,
                'status' => $supplier->status,
                'items_count' => $supplier->items_count,
            ])->values(),
            'recentMovements' => $recentMovements->map(fn (InventoryMovement $movement) => [
                'id' => $movement->id,
                'item_name' => $movement->item?->name,
                'item_unit' => $movement->item?->unit ?? 'unidad',
                'user_name' => $movement->user?->name,
                'type' => $movement->type,
                'quantity' => $movement->quantity,
                'delta' => $movement->delta,
                'balance_after' => $movement->balance_after,
                'reference' => $movement->reference,
                'notes' => $movement->notes,
                'created_at' => $movement->created_at?->format('Y-m-d H:i'),
            ])->values(),
            'reconciliations' => $reconciliations->map(fn (InventoryReconciliation $reconciliation) => [
                'id' => $reconciliation->id,
                'status' => $reconciliation->status,
                'items_count' => $reconciliation->items_count,
                'total_difference' => $reconciliation->total_difference,
                'notes' => $reconciliation->notes,
                'created_by_name' => $reconciliation->createdBy?->name,
                'approved_by_name' => $reconciliation->approvedBy?->name,
                'approved_at' => $reconciliation->approved_at?->format('Y-m-d H:i'),
                'can_approve' => $reconciliation->status !== 'approved',
            ])->values(),
            'imports' => $imports->map(fn (InventoryImport $import) => [
                'id' => $import->id,
                'file_name' => $import->file_name,
                'status' => $import->status,
                'rows_total' => $import->rows_total,
                'rows_processed' => $import->rows_processed,
                'rows_rejected' => $import->rows_rejected,
                'user_name' => $import->user?->name,
                'created_at' => $import->created_at?->format('Y-m-d H:i'),
            ])->values(),
            'status' => session('status'),
        ]);
    }

    protected function resolveTenantContext(Request $request, int $organizationId, ?int $eventId = null): array
    {
        abort_unless((int) $request->user()->organization_id === $organizationId, 403);
        abort_unless(
            $request->user()->can('events.manage')
            || $request->user()->can('inventories.manage')
            || $request->user()->hasRole('organization-owner'),
            403
        );

        $organization = Organization::query()->findOrFail($organizationId);

        if ($eventId === null) {
            return [$organization];
        }

        $event = Event::query()
            ->where('organization_id', $organizationId)
            ->findOrFail($eventId);

        return [$organization, $event];
    }

    protected function inventoryContext(Request $request, int $organizationId, int $eventId): array
    {
        [$organization, $event] = $this->resolveTenantContext($request, $organizationId, $eventId);
        $inventory = EventInventory::query()
            ->where('organization_id', $organizationId)
            ->where('event_id', $event->id)
            ->first();

        abort_unless($inventory, 422, 'Debes crear el inventario del evento antes de operar este modulo.');

        return [$organization, $event, $inventory];
    }

    protected function tenantEvents(int $organizationId)
    {
        return Event::query()
            ->where('organization_id', $organizationId)
            ->with('inventory')
            ->latest('starts_at')
            ->latest('id')
            ->get();
    }

    protected function resolveCategory(int $organizationId, int $eventId, mixed $categoryId): ?InventoryCategory
    {
        if (blank($categoryId)) {
            return null;
        }

        return InventoryCategory::query()
            ->where('organization_id', $organizationId)
            ->where('event_id', $eventId)
            ->find($categoryId);
    }

    protected function resolveSupplier(int $organizationId, int $eventId, mixed $supplierId): ?InventorySupplier
    {
        if (blank($supplierId)) {
            return null;
        }

        return InventorySupplier::query()
            ->where('organization_id', $organizationId)
            ->where('event_id', $eventId)
            ->find($supplierId);
    }

    protected function categoryRules(int $organizationId, int $eventId, ?int $ignoreId = null): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique(InventoryCategory::class, 'name')
                    ->ignore($ignoreId)
                    ->where(fn ($query) => $query
                        ->where('organization_id', $organizationId)
                        ->where('event_id', $eventId)),
            ],
            'description' => ['nullable', 'string', 'max:1500'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
            'is_visible_in_menu' => ['nullable', 'boolean'],
        ];
    }

    protected function supplierRules(int $organizationId, int $eventId, ?int $ignoreId = null): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique(InventorySupplier::class, 'name')
                    ->ignore($ignoreId)
                    ->where(fn ($query) => $query
                        ->where('organization_id', $organizationId)
                        ->where('event_id', $eventId)),
            ],
            'contact_name' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'city' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:1500'],
            'status' => ['required', Rule::in(['active', 'inactive'])],
        ];
    }

    protected function redirectToSection(int $organizationId, int $eventId, string $section, string $status): RedirectResponse
    {
        return redirect()
            ->route("inventory.{$section}", ['organization' => $organizationId, 'event' => $eventId])
            ->with('status', $status);
    }

    protected function generateInventoryItemCode(string $name): string
    {
        $baseName = Str::upper(Str::slug(Str::limit($name, 80, ''), '-'));

        return "{$baseName}-".Str::upper((string) Str::uuid());
    }

    protected function generateInventoryItemSku(int $itemId): string
    {
        return "PRO-{$itemId}-".Str::upper((string) Str::uuid());
    }

    protected function generateInventoryCategoryCode(string $name): string
    {
        $letters = Str::upper(Str::substr(preg_replace('/[^A-Za-z0-9]/', '', $name) ?: 'CAT', 0, 3));
        $prefix = Str::padRight($letters, 3, 'X');

        return "{$prefix}-".Str::upper((string) Str::uuid());
    }

    protected function nextInventoryCategorySortOrder(int $organizationId, int $eventId): int
    {
        return (int) InventoryCategory::query()
            ->where('organization_id', $organizationId)
            ->where('event_id', $eventId)
            ->max('sort_order') + 1;
    }
}
