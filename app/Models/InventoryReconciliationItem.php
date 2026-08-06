<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryReconciliationItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'inventory_reconciliation_id',
        'organization_id',
        'event_id',
        'inventory_item_id',
        'theoretical_stock',
        'physical_stock',
        'difference',
        'status',
        'notes',
    ];

    public function reconciliation(): BelongsTo
    {
        return $this->belongsTo(InventoryReconciliation::class, 'inventory_reconciliation_id');
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class, 'inventory_item_id');
    }
}
