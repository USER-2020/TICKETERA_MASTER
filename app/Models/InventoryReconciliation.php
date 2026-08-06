<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryReconciliation extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'event_id',
        'created_by_user_id',
        'approved_by_user_id',
        'status',
        'items_count',
        'total_difference',
        'notes',
        'approved_at',
        'closed_at',
    ];

    protected $casts = [
        'approved_at' => 'datetime',
        'closed_at' => 'datetime',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    public function approvedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by_user_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(InventoryReconciliationItem::class);
    }
}
