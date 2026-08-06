<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EventInventory extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'event_id',
        'status',
        'approval_status',
        'stock_policy',
        'allow_negative_stock',
        'require_reference_on_movements',
        'notes',
        'closed_at',
        'approved_by_user_id',
        'settings',
    ];

    protected $casts = [
        'allow_negative_stock' => 'boolean',
        'require_reference_on_movements' => 'boolean',
        'closed_at' => 'datetime',
        'settings' => 'array',
    ];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_user_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(InventoryItem::class);
    }
}
