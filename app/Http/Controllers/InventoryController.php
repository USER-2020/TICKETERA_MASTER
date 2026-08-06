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
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InventoryController extends Controller
{
    public function index(Request $request): Response
    {
        $organization = $request->user()->organization()->firstOrFail();
        $events = $this->tenantEvents($organization->id);

        return $this->renderInventoryWorkspace(
            $organization,
            $events,
            null,
            $request->string('section')->toString() ?: 'summary'
        );
    }

    public function show(Request $request, int $event): Response
    {
        $organization = $request->user()->organization()->firstOrFail();
        $events = $this->tenantEvents($organization->id);
        $selectedEvent = $events->firstWhere('id', $event);

        abort_unless($selectedEvent, 404);

        return $this->renderInventoryWorkspace(
            $organization,
            $events,
            $selectedEvent,
            $request->string('section')->toString() ?: 'summary'
        );
    }

    public function storeItem(StoreInventoryItemRequest $request, int $event): RedirectResponse
    {
        [$organization, $selectedEvent, $inventory] = $this->inventoryContext($request, $event);
        $initialStock = (int) $request->validated('current_stock');
        $category = $this->resolveCategory($organization->id, $selectedEvent->id, $request->input('inventory_category_id'));
        $supplier = $this->resolveSupplier($organization->id, $selectedEvent->id, $request->input('inventory_supplier_id'));

        $item = InventoryItem::create([
            ...$request->safe()->except(['current_stock']),
            'organization_id' => $organization->id,
            'event_id' => $selectedEvent->id,
            'event_inventory_id' => $inventory->id,
            'inventory_category_id' => $category?->id,
            'inventory_supplier_id' => $supplier?->id,
            'category' => $category?->name ?? $request->validated('category'),
            'supplier' => $supplier?->name ?? $request->validated('supplier'),
            'current_stock' => 0,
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

        return $this->redirectToSection($selectedEvent->id, 'products', 'inventory-item-created');
    }

    public function updateItem(UpdateInventoryItemRequest $request, int $event, int $item): RedirectResponse
    {
        [$organization, $selectedEvent] = $this->inventoryContext($request, $event);
        $inventoryItem = InventoryItem::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($item);

        $category = $this->resolveCategory($organization->id, $selectedEvent->id, $request->input('inventory_category_id'));
        $supplier = $this->resolveSupplier($organization->id, $selectedEvent->id, $request->input('inventory_supplier_id'));

        $inventoryItem->update([
            ...$request->validated(),
            'inventory_category_id' => $category?->id,
            'inventory_supplier_id' => $supplier?->id,
            'category' => $category?->name ?? $request->validated('category'),
            'supplier' => $supplier?->name ?? $request->validated('supplier'),
        ]);

        return $this->redirectToSection($selectedEvent->id, 'products', 'inventory-item-updated');
    }

    public function destroyItem(Request $request, int $event, int $item): RedirectResponse
    {
        [$organization, $selectedEvent] = $this->inventoryContext($request, $event);
        $inventoryItem = InventoryItem::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($item);

        $inventoryItem->delete();

        return $this->redirectToSection($selectedEvent->id, 'products', 'inventory-item-deleted');
    }

    public function storeCategory(Request $request, int $event): RedirectResponse
    {
        [$organization, $selectedEvent] = $this->inventoryContext($request, $event);
        $validated = $request->validate($this->categoryRules($organization->id, $selectedEvent->id));

        InventoryCategory::create([
            ...$validated,
            'organization_id' => $organization->id,
            'event_id' => $selectedEvent->id,
        ]);

        return $this->redirectToSection($selectedEvent->id, 'categories', 'inventory-category-created');
    }

    public function updateCategory(Request $request, int $event, int $category): RedirectResponse
    {
        [$organization, $selectedEvent] = $this->inventoryContext($request, $event);
        $inventoryCategory = InventoryCategory::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($category);

        $validated = $request->validate($this->categoryRules($organization->id, $selectedEvent->id, $inventoryCategory->id));

        $inventoryCategory->update($validated);

        InventoryItem::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $selectedEvent->id)
            ->where('inventory_category_id', $inventoryCategory->id)
            ->update(['category' => $inventoryCategory->name]);

        return $this->redirectToSection($selectedEvent->id, 'categories', 'inventory-category-updated');
    }

    public function destroyCategory(Request $request, int $event, int $category): RedirectResponse
    {
        [$organization, $selectedEvent] = $this->inventoryContext($request, $event);
        $inventoryCategory = InventoryCategory::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($category);

        $inventoryCategory->delete();

        return $this->redirectToSection($selectedEvent->id, 'categories', 'inventory-category-deleted');
    }

    public function storeSupplier(Request $request, int $event): RedirectResponse
    {
        [$organization, $selectedEvent] = $this->inventoryContext($request, $event);
        $validated = $request->validate($this->supplierRules($organization->id, $selectedEvent->id));

        InventorySupplier::create([
            ...$validated,
            'organization_id' => $organization->id,
            'event_id' => $selectedEvent->id,
        ]);

        return $this->redirectToSection($selectedEvent->id, 'suppliers', 'inventory-supplier-created');
    }

    public function updateSupplier(Request $request, int $event, int $supplier): RedirectResponse
    {
        [$organization, $selectedEvent] = $this->inventoryContext($request, $event);
        $inventorySupplier = InventorySupplier::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($supplier);

        $validated = $request->validate($this->supplierRules($organization->id, $selectedEvent->id, $inventorySupplier->id));

        $inventorySupplier->update($validated);

        InventoryItem::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $selectedEvent->id)
            ->where('inventory_supplier_id', $inventorySupplier->id)
            ->update(['supplier' => $inventorySupplier->name]);

        return $this->redirectToSection($selectedEvent->id, 'suppliers', 'inventory-supplier-updated');
    }

    public function destroySupplier(Request $request, int $event, int $supplier): RedirectResponse
    {
        [$organization, $selectedEvent] = $this->inventoryContext($request, $event);
        $inventorySupplier = InventorySupplier::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $selectedEvent->id)
            ->findOrFail($supplier);

        $inventorySupplier->delete();

        return $this->redirectToSection($selectedEvent->id, 'suppliers', 'inventory-supplier-deleted');
    }

    public function storeMovement(StoreInventoryMovementRequest $request, int $event): RedirectResponse
    {
        [$organization, $selectedEvent, $inventory] = $this->inventoryContext($request, $event);
        $item = InventoryItem::query()
            ->where('organization_id', $organization->id)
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

        return $this->redirectToSection($selectedEvent->id, 'movements', 'inventory-movement-created');
    }

    public function storeReconciliation(Request $request, int $event): RedirectResponse
    {
        [$organization, $selectedEvent, $inventory] = $this->inventoryContext($request, $event);
        $validated = $request->validate([
            'notes' => ['nullable', 'string', 'max:1500'],
        ]);

        $items = InventoryItem::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $selectedEvent->id)
            ->get();

        InventoryReconciliation::create([
            'organization_id' => $organization->id,
            'event_id' => $selectedEvent->id,
            'created_by_user_id' => $request->user()->id,
            'status' => $inventory->status === 'closed' ? 'closed' : 'pending',
            'items_count' => $items->count(),
            'total_difference' => 0,
            'notes' => $validated['notes'] ?? null,
        ]);

        return $this->redirectToSection($selectedEvent->id, 'reconciliation', 'inventory-reconciliation-created');
    }

    public function approveReconciliation(Request $request, int $event, int $reconciliation): RedirectResponse
    {
        [$organization, $selectedEvent, $inventory] = $this->inventoryContext($request, $event);
        $reconciliationModel = InventoryReconciliation::query()
            ->where('organization_id', $organization->id)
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

        return $this->redirectToSection($selectedEvent->id, 'reconciliation', 'inventory-reconciliation-approved');
    }

    public function storeImport(Request $request, int $event): RedirectResponse
    {
        [$organization, $selectedEvent] = $this->inventoryContext($request, $event);
        $validated = $request->validate([
            'file_name' => ['required', 'string', 'max:255'],
            'file_type' => ['nullable', Rule::in(['csv', 'xls', 'xlsx'])],
            'rows_total' => ['nullable', 'integer', 'min:0'],
            'rows_processed' => ['nullable', 'integer', 'min:0'],
            'rows_rejected' => ['nullable', 'integer', 'min:0'],
            'status' => ['nullable', Rule::in(['pending', 'processing', 'completed', 'failed'])],
            'notes' => ['nullable', 'string', 'max:1500'],
        ]);

        InventoryImport::create([
            'organization_id' => $organization->id,
            'event_id' => $selectedEvent->id,
            'user_id' => $request->user()->id,
            'file_name' => $validated['file_name'],
            'file_type' => $validated['file_type'] ?? 'xlsx',
            'status' => $validated['status'] ?? 'completed',
            'rows_total' => $validated['rows_total'] ?? 0,
            'rows_processed' => $validated['rows_processed'] ?? ($validated['rows_total'] ?? 0),
            'rows_rejected' => $validated['rows_rejected'] ?? 0,
            'notes' => $validated['notes'] ?? null,
            'meta' => [
                'source' => 'manual-log',
            ],
        ]);

        return $this->redirectToSection($selectedEvent->id, 'imports', 'inventory-import-created');
    }

    public function updateDigitalMenu(Request $request, int $event): RedirectResponse
    {
        [$organization, $selectedEvent, $inventory, $menu] = $this->inventoryContext($request, $event, true);
        $validated = $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1500'],
            'accent_color' => ['required', 'string', 'max:20'],
            'background_color' => ['required', 'string', 'max:20'],
            'show_out_of_stock' => ['nullable', 'boolean'],
            'published' => ['nullable', 'boolean'],
        ]);

        $published = (bool) ($validated['published'] ?? false);

        $menu->update([
            'organization_id' => $organization->id,
            'event_id' => $selectedEvent->id,
            'title' => $validated['title'] ?: $selectedEvent->name,
            'description' => $validated['description'] ?: $selectedEvent->summary,
            'accent_color' => $validated['accent_color'],
            'background_color' => $validated['background_color'],
            'show_out_of_stock' => (bool) ($validated['show_out_of_stock'] ?? false),
            'published' => $published,
            'published_at' => $published ? now() : null,
        ]);

        if ($published && $inventory->status === 'draft') {
            $inventory->update(['status' => 'open']);
        }

        return $this->redirectToSection($selectedEvent->id, 'digital-menu', 'inventory-digital-menu-updated');
    }

    public function updateSettings(Request $request, int $event): RedirectResponse
    {
        [, $selectedEvent, $inventory] = $this->inventoryContext($request, $event);
        $validated = $request->validate([
            'status' => ['required', Rule::in(['draft', 'open', 'closed'])],
            'approval_status' => ['required', Rule::in(['pending', 'approved', 'rejected'])],
            'stock_policy' => ['required', Rule::in(['strict', 'flexible'])],
            'allow_negative_stock' => ['nullable', 'boolean'],
            'require_reference_on_movements' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:1500'],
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

        return $this->redirectToSection($selectedEvent->id, 'settings', 'inventory-settings-updated');
    }

    public function publicMenu(string $organizationSlug, string $eventSlug): Response
    {
        $organization = Organization::query()->where('slug', $organizationSlug)->firstOrFail();
        $event = Event::query()
            ->where('organization_id', $organization->id)
            ->where('slug', $eventSlug)
            ->firstOrFail();
        $menu = $event->digitalMenu()->first();

        abort_unless($menu?->published === true, 404);

        $itemsQuery = InventoryItem::query()
            ->where('organization_id', $organization->id)
            ->where('event_id', $event->id)
            ->where('status', 'active')
            ->where('is_visible_in_menu', true);

        if (! $menu->show_out_of_stock) {
            $itemsQuery->where('current_stock', '>', 0);
        }

        $items = $itemsQuery
            ->orderByDesc('is_featured')
            ->orderBy('name')
            ->get();

        return Inertia::render('Inventories/PublicMenu', [
            'organization' => [
                'name' => $organization->name,
                'slug' => $organization->slug,
            ],
            'event' => [
                'name' => $event->name,
                'slug' => $event->slug,
                'status' => $event->status,
            ],
            'menu' => [
                'title' => $menu->title ?: $event->name,
                'description' => $menu->description ?: $event->summary,
            ],
            'items' => $items->map(fn (InventoryItem $item) => [
                'id' => $item->id,
                'name' => $item->name,
                'sku' => $item->sku,
                'category' => $item->category,
                'unit' => $item->unit,
                'price' => $item->sale_price,
                'is_featured' => $item->is_featured,
                'current_stock' => $item->current_stock,
            ])->values(),
        ]);
    }

    protected function renderInventoryWorkspace(Organization $organization, $events, ?Event $selectedEvent, string $section): Response
    {
        $sections = [
            ['key' => 'summary', 'label' => 'Resumen'],
            ['key' => 'products', 'label' => 'Productos'],
            ['key' => 'categories', 'label' => 'Categorias'],
            ['key' => 'suppliers', 'label' => 'Proveedores'],
            ['key' => 'stock', 'label' => 'Stock'],
            ['key' => 'entries', 'label' => 'Entradas'],
            ['key' => 'outputs', 'label' => 'Salidas'],
            ['key' => 'movements', 'label' => 'Movimientos'],
            ['key' => 'reconciliation', 'label' => 'Cuadre'],
            ['key' => 'digital-menu', 'label' => 'Menu digital'],
            ['key' => 'imports', 'label' => 'Importaciones'],
            ['key' => 'reports', 'label' => 'Reportes'],
            ['key' => 'settings', 'label' => 'Configuracion'],
        ];

        $items = collect();
        $recentMovements = collect();
        $categories = collect();
        $suppliers = collect();
        $reconciliations = collect();
        $imports = collect();
        $inventory = null;
        $digitalMenu = null;
        $summary = [
            'items_count' => 0,
            'active_items_count' => 0,
            'total_units' => 0,
            'low_stock_count' => 0,
            'categories_count' => 0,
            'suppliers_count' => 0,
            'published_products_count' => 0,
            'inventory_value' => 0,
        ];

        if ($selectedEvent) {
            $inventory = $this->ensureInventory($organization->id, $selectedEvent);
            $digitalMenu = $this->ensureDigitalMenu($organization->id, $selectedEvent);

            $items = InventoryItem::query()
                ->where('organization_id', $organization->id)
                ->where('event_id', $selectedEvent->id)
                ->with(['categoryRelation:id,name', 'supplierRelation:id,name'])
                ->latest()
                ->get();

            $recentMovements = InventoryMovement::query()
                ->where('organization_id', $organization->id)
                ->where('event_id', $selectedEvent->id)
                ->with(['item:id,name,unit', 'user:id,name'])
                ->latest()
                ->take(20)
                ->get();

            $categories = InventoryCategory::query()
                ->where('organization_id', $organization->id)
                ->where('event_id', $selectedEvent->id)
                ->withCount('items')
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get();

            $suppliers = InventorySupplier::query()
                ->where('organization_id', $organization->id)
                ->where('event_id', $selectedEvent->id)
                ->withCount('items')
                ->orderBy('name')
                ->get();

            $reconciliations = InventoryReconciliation::query()
                ->where('organization_id', $organization->id)
                ->where('event_id', $selectedEvent->id)
                ->with(['createdBy:id,name', 'approvedBy:id,name'])
                ->latest()
                ->get();

            $imports = InventoryImport::query()
                ->where('organization_id', $organization->id)
                ->where('event_id', $selectedEvent->id)
                ->with('user:id,name')
                ->latest()
                ->get();

            $summary = [
                'items_count' => $items->count(),
                'active_items_count' => $items->where('status', 'active')->count(),
                'total_units' => $items->sum('current_stock'),
                'low_stock_count' => $items->filter(fn (InventoryItem $item) => $item->isLowStock())->count(),
                'categories_count' => $categories->count(),
                'suppliers_count' => $suppliers->count(),
                'published_products_count' => $items->where('is_visible_in_menu', true)->count(),
                'inventory_value' => $items->sum(fn (InventoryItem $item) => ((float) $item->cost_price) * $item->current_stock),
            ];
        }

        return Inertia::render('Inventories/Index', [
            'organization' => [
                'id' => $organization->id,
                'name' => $organization->name,
                'slug' => $organization->slug,
            ],
            'events' => $events->map(fn (Event $event) => [
                'id' => $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
                'status' => $event->status,
                'starts_at' => $event->starts_at?->format('Y-m-d H:i'),
                'inventory_status' => $event->inventory?->status ?? 'draft',
                'inventory_url' => route('inventories.show', ['event' => $event->id]),
                'public_menu_url' => route('public-menus.show', [
                    'organizationSlug' => $organization->slug,
                    'eventSlug' => $event->slug,
                ]),
            ])->values(),
            'selectedEvent' => $selectedEvent ? [
                'id' => $selectedEvent->id,
                'name' => $selectedEvent->name,
                'slug' => $selectedEvent->slug,
                'status' => $selectedEvent->status,
                'starts_at' => $selectedEvent->starts_at?->format('Y-m-d H:i'),
                'inventory_status' => $inventory?->status ?? 'draft',
                'public_menu_url' => route('public-menus.show', [
                    'organizationSlug' => $organization->slug,
                    'eventSlug' => $selectedEvent->slug,
                ]),
            ] : null,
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
            'digitalMenu' => $digitalMenu ? [
                'id' => $digitalMenu->id,
                'title' => $digitalMenu->title,
                'description' => $digitalMenu->description,
                'accent_color' => $digitalMenu->accent_color,
                'background_color' => $digitalMenu->background_color,
                'show_out_of_stock' => $digitalMenu->show_out_of_stock,
                'published' => $digitalMenu->published,
                'published_at' => $digitalMenu->published_at?->format('Y-m-d H:i'),
                'url' => $selectedEvent ? route('public-menus.show', [
                    'organizationSlug' => $organization->slug,
                    'eventSlug' => $selectedEvent->slug,
                ]) : null,
            ] : null,
            'sections' => $sections,
            'currentSection' => collect($sections)->pluck('key')->contains($section) ? $section : 'summary',
            'summary' => $summary,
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
                'closed_at' => $reconciliation->closed_at?->format('Y-m-d H:i'),
                'can_approve' => $reconciliation->status !== 'approved',
            ])->values(),
            'imports' => $imports->map(fn (InventoryImport $import) => [
                'id' => $import->id,
                'file_name' => $import->file_name,
                'file_type' => $import->file_type,
                'status' => $import->status,
                'rows_total' => $import->rows_total,
                'rows_processed' => $import->rows_processed,
                'rows_rejected' => $import->rows_rejected,
                'notes' => $import->notes,
                'user_name' => $import->user?->name,
                'created_at' => $import->created_at?->format('Y-m-d H:i'),
            ])->values(),
            'status' => session('status'),
        ]);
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

    protected function inventoryContext(Request $request, int $eventId, bool $withMenu = false): array
    {
        $organization = $request->user()->organization()->firstOrFail();
        $event = $this->findTenantEvent($organization->id, $eventId);
        $inventory = $this->ensureInventory($organization->id, $event);
        $menu = $withMenu ? $this->ensureDigitalMenu($organization->id, $event) : null;

        return [$organization, $event, $inventory, $menu];
    }

    protected function findTenantEvent(int $organizationId, int $eventId): Event
    {
        return Event::query()
            ->where('organization_id', $organizationId)
            ->findOrFail($eventId);
    }

    protected function ensureInventory(int $organizationId, Event $event): EventInventory
    {
        return EventInventory::query()->firstOrCreate(
            [
                'organization_id' => $organizationId,
                'event_id' => $event->id,
            ],
            [
                'status' => 'open',
                'approval_status' => 'pending',
                'stock_policy' => 'strict',
                'allow_negative_stock' => false,
                'require_reference_on_movements' => false,
            ]
        );
    }

    protected function ensureDigitalMenu(int $organizationId, Event $event): DigitalMenu
    {
        return DigitalMenu::query()->firstOrCreate(
            [
                'organization_id' => $organizationId,
                'event_id' => $event->id,
            ],
            [
                'title' => $event->name,
                'description' => $event->summary,
                'accent_color' => '#f59e0b',
                'background_color' => '#06070a',
                'show_out_of_stock' => false,
                'published' => false,
            ]
        );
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
            'code' => ['nullable', 'string', 'max:100'],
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

    protected function redirectToSection(int $eventId, string $section, string $status): RedirectResponse
    {
        return redirect()
            ->route('inventories.show', ['event' => $eventId, 'section' => $section])
            ->with('status', $status);
    }
}
