<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Str;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id',
        'name',
        'slug',
        'status',
        'visibility',
        'summary',
        'venue_name',
        'location',
        'address',
        'city',
        'country',
        'latitude',
        'longitude',
        'currency',
        'starts_at',
        'ends_at',
        'sales_start_at',
        'sales_end_at',
        'cover_image_path',
        'banner_image_path',
        'metadata',
        'checker_access_token',
        'checker_access_enabled',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'sales_start_at' => 'datetime',
        'sales_end_at' => 'datetime',
        'latitude' => 'decimal:7',
        'longitude' => 'decimal:7',
        'metadata' => 'array',
        'checker_access_enabled' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Event $event) {
            if (! $event->slug) {
                $event->slug = Str::slug($event->name);
            }

            if (! $event->checker_access_token) {
                $event->checker_access_token = (string) Str::uuid();
            }
        });
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function ticketTypes(): HasMany
    {
        return $this->hasMany(EventTicketType::class)->orderBy('sort_order')->orderBy('id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(EventOrder::class)->latest('id');
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(EventTicket::class)->latest('id');
    }

    public function ticketValidations(): HasMany
    {
        return $this->hasMany(EventTicketValidation::class)->latest('validated_at');
    }

    public function inventoryItems(): HasMany
    {
        return $this->hasMany(InventoryItem::class)->latest('id');
    }

    public function inventoryMovements(): HasMany
    {
        return $this->hasMany(InventoryMovement::class)->latest('id');
    }

    public function inventoryCategories(): HasMany
    {
        return $this->hasMany(InventoryCategory::class)->orderBy('sort_order')->orderBy('name');
    }

    public function inventorySuppliers(): HasMany
    {
        return $this->hasMany(InventorySupplier::class)->orderBy('name');
    }

    public function inventoryReconciliations(): HasMany
    {
        return $this->hasMany(InventoryReconciliation::class)->latest('id');
    }

    public function inventoryImports(): HasMany
    {
        return $this->hasMany(InventoryImport::class)->latest('id');
    }

    public function inventory(): HasOne
    {
        return $this->hasOne(EventInventory::class);
    }

    public function digitalMenu(): HasOne
    {
        return $this->hasOne(DigitalMenu::class);
    }

    public function ensureCheckerAccessToken(): string
    {
        if (! $this->checker_access_token) {
            $this->forceFill([
                'checker_access_token' => (string) Str::uuid(),
            ])->save();
        }

        return (string) $this->checker_access_token;
    }
}
