<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class EventTicket extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'event_id',
        'event_order_id',
        'event_order_item_id',
        'event_ticket_type_id',
        'ticket_code',
        'manual_validation_code',
        'qr_token',
        'qr_payload',
        'qr_path',
        'qr_png_path',
        'status',
        'buyer_name',
        'buyer_email',
        'buyer_phone',
        'ticket_name_snapshot',
        'unit_price',
        'currency',
        'sent_at',
        'checked_in_at',
        'checked_in_by',
        'last_validation_at',
        'last_validation_status',
        'meta',
    ];

    protected $casts = [
        'unit_price' => 'decimal:2',
        'sent_at' => 'datetime',
        'checked_in_at' => 'datetime',
        'last_validation_at' => 'datetime',
        'meta' => 'array',
    ];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(EventOrder::class, 'event_order_id');
    }

    public function orderItem(): BelongsTo
    {
        return $this->belongsTo(EventOrderItem::class, 'event_order_item_id');
    }

    public function ticketType(): BelongsTo
    {
        return $this->belongsTo(EventTicketType::class, 'event_ticket_type_id');
    }

    public function checkedInBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_in_by');
    }

    public function validations(): HasMany
    {
        return $this->hasMany(EventTicketValidation::class)->latest('validated_at');
    }

    public function qrUrl(): ?string
    {
        return $this->qr_path ? Storage::disk('public')->url($this->qr_path) : null;
    }

    public function qrPngUrl(): ?string
    {
        return $this->qr_png_path ? Storage::disk('public')->url($this->qr_png_path) : null;
    }
}
