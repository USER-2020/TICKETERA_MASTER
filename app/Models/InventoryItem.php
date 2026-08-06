<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'event_id',
        'event_inventory_id',
        'name',
        'code',
        'sku',
        'barcode',
        'inventory_category_id',
        'inventory_supplier_id',
        'category',
        'supplier',
        'unit',
        'cost_price',
        'sale_price',
        'minimum_stock',
        'maximum_stock',
        'current_stock',
        'status',
        'is_visible_in_menu',
        'is_featured',
        'notes',
    ];

    protected $casts = [
        'minimum_stock' => 'integer',
        'maximum_stock' => 'integer',
        'current_stock' => 'integer',
        'cost_price' => 'decimal:2',
        'sale_price' => 'decimal:2',
        'is_visible_in_menu' => 'boolean',
        'is_featured' => 'boolean',
    ];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function inventory(): BelongsTo
    {
        return $this->belongsTo(EventInventory::class, 'event_inventory_id');
    }

    public function categoryRelation(): BelongsTo
    {
        return $this->belongsTo(InventoryCategory::class, 'inventory_category_id');
    }

    public function supplierRelation(): BelongsTo
    {
        return $this->belongsTo(InventorySupplier::class, 'inventory_supplier_id');
    }

    public function movements(): HasMany
    {
        return $this->hasMany(InventoryMovement::class)->latest('id');
    }

    public function isLowStock(): bool
    {
        return $this->current_stock <= $this->minimum_stock;
    }

    public function registerMovement(
        string $type,
        int $quantity,
        int $userId,
        ?string $reference = null,
        ?string $notes = null,
        bool $allowNegativeStock = false
    ): InventoryMovement
    {
        $delta = match ($type) {
            'stock-initial', 'purchase', 'restock', 'adjustment-positive', 'return' => $quantity,
            'sale', 'consumption', 'courtesy', 'loss', 'damage', 'adjustment-negative' => -1 * $quantity,
            default => throw ValidationException::withMessages([
                'type' => 'El tipo de movimiento no es valido.',
            ]),
        };

        return DB::transaction(function () use ($type, $quantity, $delta, $userId, $reference, $notes, $allowNegativeStock) {
            $item = self::query()->lockForUpdate()->findOrFail($this->id);
            $nextStock = $item->current_stock + $delta;

            if ($nextStock < 0 && ! $allowNegativeStock) {
                throw ValidationException::withMessages([
                    'quantity' => 'La salida supera el stock disponible para este item.',
                ]);
            }

            $item->update([
                'current_stock' => $nextStock,
            ]);

            return $item->movements()->create([
                'organization_id' => $item->organization_id,
                'event_id' => $item->event_id,
                'user_id' => $userId,
                'type' => $type,
                'quantity' => $quantity,
                'delta' => $delta,
                'balance_after' => $nextStock,
                'reference' => $reference,
                'notes' => $notes,
            ]);
        });
    }
}
