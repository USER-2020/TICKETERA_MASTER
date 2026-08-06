<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EventTicketType extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'name',
        'description',
        'price',
        'quantity_total',
        'quantity_sold',
        'sort_order',
        'status',
    ];

    protected $casts = [
        'price' => 'decimal:2',
    ];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(EventOrderItem::class, 'event_ticket_type_id');
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(EventTicket::class, 'event_ticket_type_id')->latest('id');
    }

    public function availableQuantity(): int
    {
        return max(0, (int) $this->quantity_total - (int) $this->quantity_sold);
    }
}
