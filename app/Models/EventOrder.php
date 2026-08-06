<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EventOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'event_id',
        'order_number',
        'status',
        'buyer_name',
        'buyer_email',
        'buyer_phone',
        'currency',
        'subtotal',
        'total',
        'payment_status',
        'payment_gateway',
        'notes',
    ];

    protected $casts = [
        'subtotal' => 'decimal:2',
        'total' => 'decimal:2',
    ];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(EventOrderItem::class)->orderBy('id');
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(EventTicket::class)->orderBy('id');
    }
}
